import type { LanguageCode } from '../../shared/types';
import {
  computeRmsLevel,
  concatFloat32Arrays,
  downsampleTo16k,
  encodePcm16Wav,
  float32ToPcm16,
} from './pcmAudioUtils';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function pcm16Base64ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

function createAudioContext(preferredRate?: number): AudioContext {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (preferredRate) {
    try {
      return new AudioCtx({ sampleRate: preferredRate });
    } catch {
      return new AudioCtx();
    }
  }
  return new AudioCtx();
}

const PCM_WORKLET_CODE = `
class SakhiPcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = [];
    this._targetFrames = 2048;
  }
  process(inputs) {
    const input = inputs[0];
    if (input && input[0] && input[0].length > 0) {
      const ch = input[0];
      const copy = new Float32Array(ch.length);
      copy.set(ch);
      this._buffer.push(copy);
      let total = 0;
      for (let i = 0; i < this._buffer.length; i++) total += this._buffer[i].length;
      if (total >= this._targetFrames) {
        const merged = new Float32Array(total);
        let off = 0;
        for (let i = 0; i < this._buffer.length; i++) {
          merged.set(this._buffer[i], off);
          off += this._buffer[i].length;
        }
        this._buffer = [];
        this.port.postMessage(merged, [merged.buffer]);
      }
    }
    return true;
  }
}
registerProcessor('sakhi-pcm-capture', SakhiPcmCaptureProcessor);
`;

interface PcmCapturePipeline {
  stop: () => void;
}

/**
 * Attaches an AudioWorklet (modern, never drops frames or gets muted by Chrome optimizers)
 * with an automatic ScriptProcessorNode fallback + AnalyserNode live volume meter.
 */
async function attachPcmCapture(
  ctx: AudioContext,
  stream: MediaStream,
  onSamples: (samples: Float32Array, sampleRate: number) => void,
  onAudioLevel?: (level: number) => void
): Promise<PcmCapturePipeline> {
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  source.connect(analyser);

  const timeData = new Float32Array(analyser.fftSize);
  let levelTimer: number | null = null;
  if (onAudioLevel) {
    levelTimer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(timeData);
      onAudioLevel(computeRmsLevel(timeData));
    }, 80);
  }

  let workletNode: AudioWorkletNode | null = null;
  let scriptNode: ScriptProcessorNode | null = null;
  let silentGain: GainNode | null = null;
  let blobUrl: string | null = null;

  try {
    if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      const blob = new Blob([PCM_WORKLET_CODE], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobUrl);
      workletNode = new AudioWorkletNode(ctx, 'sakhi-pcm-capture');
      workletNode.port.onmessage = (ev: MessageEvent<Float32Array>) => {
        if (ev.data && ev.data.length > 0) {
          onSamples(ev.data, ctx.sampleRate);
        }
      };
      source.connect(workletNode);
      // Connect through near-silent gain so all browsers keep the worklet clock active
      silentGain = ctx.createGain();
      silentGain.gain.value = 0.00001;
      workletNode.connect(silentGain);
      silentGain.connect(ctx.destination);
    } else {
      throw new Error('AudioWorklet unavailable');
    }
  } catch {
    scriptNode = ctx.createScriptProcessor(4096, 1, 1);
    silentGain = ctx.createGain();
    silentGain.gain.value = 0.00001;
    scriptNode.onaudioprocess = (ev) => {
      const raw = ev.inputBuffer.getChannelData(0);
      const copy = new Float32Array(raw.length);
      copy.set(raw);
      onSamples(copy, ctx.sampleRate);
    };
    source.connect(scriptNode);
    scriptNode.connect(silentGain);
    silentGain.connect(ctx.destination);
  }

  return {
    stop: () => {
      if (levelTimer !== null) {
        window.clearInterval(levelTimer);
        levelTimer = null;
      }
      onAudioLevel?.(0);
      try {
        workletNode?.port.close();
        workletNode?.disconnect();
        scriptNode?.disconnect();
        silentGain?.disconnect();
        analyser.disconnect();
        source.disconnect();
      } catch {
        // ignore disconnect errors
      }
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
    },
  };
}

export interface LiveVoiceHandlers {
  language: LanguageCode;
  onReady: () => void;
  onAudioLevel?: (level: number) => void;
  onInputTranscript: (text: string) => void;
  onOutputTranscript: (text: string) => void;
  onTurnComplete: () => void;
  onError: (message: string) => void;
  onClose: () => void;
}

export interface LiveVoiceHandle {
  stop: () => void;
}

/**
 * Starts a real-time 2-way voice conversation over WebSocket bridged to Gemini Live API (gemini-3.8-live).
 */
export async function startGeminiLiveVoice(handlers: LiveVoiceHandlers): Promise<LiveVoiceHandle> {
  if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone access is not supported in this browser.');
  }

  const inputCtx = createAudioContext();
  const outputCtx = createAudioContext(24000);

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    void inputCtx.close().catch(() => {});
    void outputCtx.close().catch(() => {});
    throw err;
  }

  await Promise.all([
    inputCtx.state === 'suspended' ? inputCtx.resume() : Promise.resolve(),
    outputCtx.state === 'suspended' ? outputCtx.resume() : Promise.resolve(),
  ]);

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/api/live-voice?lang=${handlers.language}`;
  const ws = new WebSocket(wsUrl);

  let nextStartTime = 0;
  const activeSources: AudioBufferSourceNode[] = [];
  let stopped = false;
  let sessionReady = false;

  const clearPlaybackQueue = () => {
    while (activeSources.length > 0) {
      const src = activeSources.pop();
      try {
        src?.stop();
      } catch {
        // already stopped
      }
    }
    nextStartTime = outputCtx.currentTime;
  };

  const playPcm24kChunk = (base64Pcm: string) => {
    if (stopped) return;
    if (outputCtx.state === 'suspended') {
      void outputCtx.resume();
    }
    const samples = pcm16Base64ToFloat32(base64Pcm);
    if (samples.length === 0) return;

    const buffer = outputCtx.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outputCtx.destination);

    const now = outputCtx.currentTime;
    if (nextStartTime < now) {
      nextStartTime = now + 0.02;
    }
    source.start(nextStartTime);
    nextStartTime += buffer.duration;
    activeSources.push(source);
    source.onended = () => {
      const idx = activeSources.indexOf(source);
      if (idx !== -1) activeSources.splice(idx, 1);
    };
  };

  const capture = await attachPcmCapture(
    inputCtx,
    stream,
    (samples, sampleRate) => {
      if (stopped || !sessionReady || ws.readyState !== WebSocket.OPEN) return;
      const resampled16k = downsampleTo16k(samples, sampleRate);
      const pcm16 = float32ToPcm16(resampled16k);
      const base64Audio = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);
      ws.send(JSON.stringify({ audio: base64Audio }));
    },
    handlers.onAudioLevel
  );

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    sessionReady = false;
    clearPlaybackQueue();
    capture.stop();
    stream.getTracks().forEach((track) => track.stop());
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
    void inputCtx.close().catch(() => {});
    void outputCtx.close().catch(() => {});
    handlers.onClose();
  };

  ws.onmessage = (event) => {
    if (stopped) return;
    try {
      const msg = JSON.parse(String(event.data)) as {
        type?: string;
        data?: string;
        text?: string;
        message?: string;
      };
      if (msg.type === 'ready') {
        sessionReady = true;
        handlers.onReady();
      } else if (msg.type === 'audio' && msg.data) {
        playPcm24kChunk(msg.data);
      } else if (msg.type === 'input_transcript' && msg.text) {
        handlers.onInputTranscript(msg.text);
      } else if (msg.type === 'output_transcript' && msg.text) {
        handlers.onOutputTranscript(msg.text);
      } else if (msg.type === 'interrupted') {
        clearPlaybackQueue();
      } else if (msg.type === 'turn_complete') {
        handlers.onTurnComplete();
      } else if (msg.type === 'error') {
        handlers.onError(msg.message || 'Live voice session encountered an error.');
        cleanup();
      } else if (msg.type === 'closed') {
        cleanup();
      }
    } catch {
      // ignore malformed frames
    }
  };

  ws.onerror = () => {
    if (!stopped) {
      handlers.onError('Could not connect to live voice server.');
      cleanup();
    }
  };

  ws.onclose = () => {
    cleanup();
  };

  return { stop: cleanup };
}

export interface AudioRecorderHandle {
  stopAndTranscribe: () => Promise<string>;
  cancel: () => void;
}

export interface AudioClipRecordingOptions {
  language: LanguageCode;
  onAudioLevel?: (level: number) => void;
  onInterimText?: (text: string) => void;
  /**
   * Skip the WebSocket live stream and the periodic HTTPS preview loop, so only ONE
   * transcription request is sent when the user stops recording. Cheaper and more
   * predictable on free speech-to-text tiers.
   */
  disableLivePreview?: boolean;
}

async function postTranscribeAudio(
  audioBase64: string,
  mimeType: string,
  language: LanguageCode,
  signal?: AbortSignal
): Promise<{ ok: boolean; status: number; transcript: string; error?: string; isHtml?: boolean }> {
  const res = await fetch('/api/transcribe', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioBase64, mimeType, language }),
    signal,
  });

  const rawText = await res.text();
  let data: { transcript?: string; error?: string } = {};
  try {
    data = rawText ? (JSON.parse(rawText) as { transcript?: string; error?: string }) : {};
  } catch {
    return {
      ok: false,
      status: res.status,
      transcript: '',
      isHtml: true,
      error: `Voice service returned HTTP ${res.status}. Please tap the mic and try again.`,
    };
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      transcript: '',
      error: data.error || `Transcription failed (HTTP ${res.status}).`,
    };
  }

  return {
    ok: true,
    status: res.status,
    transcript: (data.transcript || '').trim(),
  };
}

/**
 * Triple-resilient voice dictation with ZERO mic contention:
 * 1. Streams real-time 16kHz PCM to /api/live-transcribe (gemini-3.5-transcribe-live) so spoken
 *    English, Marathi, or Hindi words type down live into the input box as you speak.
 * 2. If WebSockets are unavailable/blocked behind a proxy or iframe, automatically activates an
 *    HTTPS chunked live-typing loop over /api/transcribe so words STILL type live as you speak.
 * 3. Simultaneously captures clean 16kHz PCM WAV + MediaRecorder audio on the exact same MediaStream,
 *    flushing MediaRecorder BEFORE stopping mic tracks and retrying across WAV/WebM if needed.
 */
export async function startAudioClipRecording(
  options: AudioClipRecordingOptions
): Promise<AudioRecorderHandle> {
  if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone recording is not supported in this browser.');
  }

  const recordCtx = createAudioContext();

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    void recordCtx.close().catch(() => {});
    throw err;
  }

  if (recordCtx.state === 'suspended') {
    await recordCtx.resume();
  }

  // 1. Live streaming transcription WebSocket (types words live as you speak!)
  const livePreviewEnabled = options.disableLivePreview !== true;
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/api/live-transcribe?lang=${options.language}`;
  let liveWs: WebSocket | null = null;
  let liveReady = false;
  let wsFailed = !livePreviewEnabled;
  const pendingLiveChunks: string[] = [];
  const committedParts: string[] = [];
  let currentInterim = '';
  let httpLiveTranscript = '';
  let httpLiveSampleCount = 0;

  const buildLiveText = () => {
    const wsJoined = [...committedParts, currentInterim]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    return wsJoined || httpLiveTranscript;
  };

  if (livePreviewEnabled) {
    try {
      liveWs = new WebSocket(wsUrl);
      liveWs.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as { type?: string; text?: string };
          if (msg.type === 'ready') {
            liveReady = true;
            while (pendingLiveChunks.length > 0 && liveWs && liveWs.readyState === WebSocket.OPEN) {
              const chunk = pendingLiveChunks.shift();
              if (chunk) {
                liveWs.send(JSON.stringify({ audio: chunk }));
              }
            }
          } else if (msg.type === 'interim' && typeof msg.text === 'string') {
            currentInterim = msg.text.trim();
            const combined = buildLiveText();
            if (combined) options.onInterimText?.(combined);
          } else if (msg.type === 'final' && typeof msg.text === 'string') {
            const piece = msg.text.trim();
            if (piece) committedParts.push(piece);
            currentInterim = '';
            const combined = buildLiveText();
            if (combined) options.onInterimText?.(combined);
          } else if (msg.type === 'error') {
            wsFailed = true;
          }
        } catch {
          // ignore malformed frames
        }
      };
      liveWs.onerror = () => {
        wsFailed = true;
      };
      liveWs.onclose = () => {
        if (!liveReady) {
          wsFailed = true;
        }
      };
    } catch {
      wsFailed = true;
      liveWs = null;
    }
  } else {
    wsFailed = true;
    liveWs = null;
  }

  // 2. Native MediaRecorder on the SAME stream
  let mediaRecorder: MediaRecorder | null = null;
  let recordedMime = 'audio/webm';
  const mediaChunks: Blob[] = [];
  if (typeof MediaRecorder !== 'undefined') {
    const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    const supported = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t));
    try {
      mediaRecorder = supported ? new MediaRecorder(stream, { mimeType: supported }) : new MediaRecorder(stream);
      recordedMime = mediaRecorder.mimeType || supported || 'audio/webm';
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          mediaChunks.push(ev.data);
        }
      };
      mediaRecorder.start(250);
    } catch {
      mediaRecorder = null;
    }
  }

  // 3. Modern AudioWorklet capture for 16kHz live streaming + WAV buffer + AnalyserNode meter
  const capturedChunks16k: Float32Array[] = [];
  let totalSamples16k = 0;
  let stopped = false;

  const capture = await attachPcmCapture(
    recordCtx,
    stream,
    (samples, sampleRate) => {
      if (stopped) return;
      const resampled16k = downsampleTo16k(samples, sampleRate);
      capturedChunks16k.push(resampled16k);
      totalSamples16k += resampled16k.length;

      if (!wsFailed && liveWs) {
        const pcm16 = float32ToPcm16(resampled16k);
        const base64Audio = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);
        if (liveReady && liveWs.readyState === WebSocket.OPEN) {
          liveWs.send(JSON.stringify({ audio: base64Audio }));
        } else if (pendingLiveChunks.length < 40) {
          pendingLiveChunks.push(base64Audio);
        }
      }
    },
    options.onAudioLevel
  );

  // 4. Automatic HTTPS Chunked Live-Typing Fallback:
  // If WebSocket did not reach 'ready' (e.g. proxy/iframe blocked wss://), periodically
  // transcribe the growing 16kHz WAV over plain HTTPS so words STILL appear live in the box!
  let httpPreviewInFlight = false;
  let httpPreviewAbort: AbortController | null = null;
  let lastPreviewedSamples = 0;

  const httpPreviewTimer = window.setInterval(() => {
    if (!livePreviewEnabled) return;
    if (stopped || liveReady || httpPreviewInFlight) return;
    // Wait until either WebSocket clearly failed or ~1.2s of audio has been captured without WS ready
    if (!wsFailed && totalSamples16k < 19200) return;
    // Require at least ~0.8s of new audio since the previous live preview request
    if (totalSamples16k - lastPreviewedSamples < 12800) return;

    const snapshotChunks = capturedChunks16k.slice();
    const snapshotCount = totalSamples16k;
    if (snapshotChunks.length === 0) return;

    httpPreviewInFlight = true;
    lastPreviewedSamples = snapshotCount;
    httpPreviewAbort = new AbortController();

    const merged = concatFloat32Arrays(snapshotChunks);
    // Keep preview payload fast (cap at most recent 20 seconds of 16kHz audio)
    const slice = merged.length > 320000 ? merged.subarray(merged.length - 320000) : merged;
    const wavBuf = encodePcm16Wav(slice, 16000);
    const wavB64 = arrayBufferToBase64(wavBuf);

    void postTranscribeAudio(wavB64, 'audio/wav', options.language, httpPreviewAbort.signal)
      .then((res) => {
        if (stopped || liveReady) return;
        if (res.ok && res.transcript) {
          httpLiveTranscript = res.transcript;
          httpLiveSampleCount = snapshotCount;
          options.onInterimText?.(res.transcript);
        }
      })
      .catch(() => {
        // Ignore aborted or transient preview polls; final Stop & Send handles full clip
      })
      .finally(() => {
        httpPreviewInFlight = false;
      });
  }, 1600);

  const stopMediaRecorderSafely = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      if (!mediaRecorder || mediaRecorder.state === 'inactive') {
        resolve(mediaChunks.length > 0 ? new Blob(mediaChunks, { type: recordedMime }) : null);
        return;
      }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve(mediaChunks.length > 0 ? new Blob(mediaChunks, { type: recordedMime }) : null);
      };
      const safetyTimer = window.setTimeout(finish, 1200);
      mediaRecorder.onstop = () => {
        window.clearTimeout(safetyTimer);
        finish();
      };
      try {
        mediaRecorder.stop();
      } catch {
        window.clearTimeout(safetyTimer);
        finish();
      }
    });

  const teardownHardware = () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(httpPreviewTimer);
    httpPreviewAbort?.abort();
    httpPreviewAbort = null;
    capture.stop();
    stream.getTracks().forEach((track) => track.stop());
    void recordCtx.close().catch(() => {});
  };

  return {
    cancel: () => {
      try {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop();
        }
      } catch {
        // ignore
      }
      teardownHardware();
      if (liveWs && (liveWs.readyState === WebSocket.OPEN || liveWs.readyState === WebSocket.CONNECTING)) {
        liveWs.close();
      }
    },
    stopAndTranscribe: async (): Promise<string> => {
      window.clearInterval(httpPreviewTimer);
      httpPreviewAbort?.abort();
      httpPreviewAbort = null;

      // Flush final live stream turn cleanly before closing socket
      if (liveWs && liveWs.readyState === WebSocket.OPEN) {
        try {
          liveWs.send(JSON.stringify({ audioStreamEnd: true }));
        } catch {
          // ignore
        }
      }

      // CRITICAL: Await MediaRecorder.onstop BEFORE stopping MediaStream tracks
      // so the final Opus/WebM cluster is flushed cleanly and never truncated!
      const mediaBlob = await stopMediaRecorderSafely();
      const finalSampleCount = totalSamples16k;
      teardownHardware();

      if (liveReady && liveWs) {
        await new Promise((r) => window.setTimeout(r, 350));
      }
      if (liveWs && (liveWs.readyState === WebSocket.OPEN || liveWs.readyState === WebSocket.CONNECTING)) {
        liveWs.close();
      }

      // If WebSocket live transcription already captured speech, return immediately
      const wsJoined = [...committedParts, currentInterim]
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (wsJoined.length > 0) {
        return wsJoined;
      }

      // Build both clean 16kHz PCM WAV (universally decoded, zero container corruption)
      // and MediaRecorder WebM/MP4 blob so we can retry seamlessly if one fails.
      const candidates: Array<{ base64: string; mime: string }> = [];

      if (capturedChunks16k.length > 0 && finalSampleCount > 1600) {
        const merged16k = concatFloat32Arrays(capturedChunks16k);
        // Cap at 45 seconds of 16kHz WAV (~1.44MB) to stay super fast on village mobile data
        const trimmed16k = merged16k.length > 720000 ? merged16k.subarray(merged16k.length - 720000) : merged16k;
        const wavBuffer = encodePcm16Wav(trimmed16k, 16000);
        candidates.push({
          base64: arrayBufferToBase64(wavBuffer),
          mime: 'audio/wav',
        });
      }

      if (mediaBlob && mediaBlob.size > 300) {
        const buf = await mediaBlob.arrayBuffer();
        candidates.push({
          base64: arrayBufferToBase64(buf),
          mime: recordedMime || 'audio/webm',
        });
      }

      if (candidates.length === 0) {
        return httpLiveTranscript;
      }

      // If HTTPS live preview already transcribed almost the whole clip (<0.5s left), keep it as fallback
      const hasFreshHttpPreview =
        httpLiveTranscript.length > 0 && finalSampleCount - httpLiveSampleCount < 8000;
      if (hasFreshHttpPreview) {
        return httpLiveTranscript;
      }

      let lastError: string | null = null;
      for (const candidate of candidates) {
        let result = await postTranscribeAudio(candidate.base64, candidate.mime, options.language);
        // If a proxy warmup/HTML page happened transiently, retry once after 700ms
        if (!result.ok && result.isHtml) {
          await new Promise((r) => window.setTimeout(r, 700));
          result = await postTranscribeAudio(candidate.base64, candidate.mime, options.language);
        }
        if (result.ok) {
          if (result.transcript) return result.transcript;
          // Clean empty response -> try secondary candidate if available, else return empty
          continue;
        }
        lastError = result.error || 'Could not transcribe voice clip.';
      }

      if (httpLiveTranscript) {
        return httpLiveTranscript;
      }
      if (lastError) {
        throw new Error(lastError);
      }
      return '';
    },
  };
}
