import type { LanguageCode } from '../../shared/types';
import {
  computeRmsLevel,
  concatFloat32Arrays,
  downsampleTo16k,
  encodePcm16Wav,
  float32ToPcm16,
} from './pcmAudioUtils';

const SPEECH_LOCALE: Record<LanguageCode, string> = {
  en: 'en-IN',
  mr: 'mr-IN',
  hi: 'hi-IN',
};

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
 * Always resamples hardware mic rate (44.1kHz/48kHz) -> exact 16kHz PCM16 LE and schedules 24kHz PCM output gaplessly.
 */
export async function startGeminiLiveVoice(handlers: LiveVoiceHandlers): Promise<LiveVoiceHandle> {
  if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone access is not supported in this browser.');
  }

  // Create AudioContexts synchronously inside the user click gesture so they never stay suspended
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

  const micSource = inputCtx.createMediaStreamSource(stream);
  const processor = inputCtx.createScriptProcessor(4096, 1, 1);
  // Silent sink keeps onaudioprocess ticking WITHOUT playing the user's mic through speakers
  const muteGain = inputCtx.createGain();
  muteGain.gain.value = 0;

  processor.onaudioprocess = (event) => {
    if (stopped) return;
    const rawChannel = event.inputBuffer.getChannelData(0);
    handlers.onAudioLevel?.(computeRmsLevel(rawChannel));

    if (!sessionReady || ws.readyState !== WebSocket.OPEN) return;
    const resampled16k = downsampleTo16k(rawChannel, inputCtx.sampleRate);
    const pcm16 = float32ToPcm16(resampled16k);
    const base64Audio = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);
    ws.send(JSON.stringify({ audio: base64Audio }));
  };

  micSource.connect(processor);
  processor.connect(muteGain);
  muteGain.connect(inputCtx.destination);

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    sessionReady = false;
    clearPlaybackQueue();
    handlers.onAudioLevel?.(0);
    try {
      processor.disconnect();
      micSource.disconnect();
      muteGain.disconnect();
    } catch {
      // ignore disconnect errors
    }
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
}

interface BrowserSpeechRecLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

/**
 * Records clean 16kHz mono WAV PCM audio from the microphone and transcribes via Gemini
 * (/api/transcribe -> gemini-3.5-transcribe + gemini-4-hydrogen backup), while also running
 * browser SpeechRecognition (en-IN / mr-IN / hi-IN) in parallel for instant live captions & fallback.
 */
export async function startAudioClipRecording(
  options: AudioClipRecordingOptions
): Promise<AudioRecorderHandle> {
  if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone recording is not supported in this browser.');
  }

  // Create AudioContext synchronously inside click handler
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

  const capturedChunks16k: Float32Array[] = [];
  let peakLevel = 0;
  let browserTranscript = '';
  let stopped = false;

  const micSource = recordCtx.createMediaStreamSource(stream);
  const processor = recordCtx.createScriptProcessor(4096, 1, 1);
  const muteGain = recordCtx.createGain();
  muteGain.gain.value = 0;

  processor.onaudioprocess = (event) => {
    if (stopped) return;
    const raw = event.inputBuffer.getChannelData(0);
    const level = computeRmsLevel(raw);
    if (level > peakLevel) peakLevel = level;
    options.onAudioLevel?.(level);

    // Copy + downsample to exact 16kHz mono
    const copy = new Float32Array(raw.length);
    copy.set(raw);
    capturedChunks16k.push(downsampleTo16k(copy, recordCtx.sampleRate));
  };

  micSource.connect(processor);
  processor.connect(muteGain);
  muteGain.connect(recordCtx.destination);

  // Optional parallel browser SpeechRecognition for instant live captions (EN / MR / HI) + resilience
  let speechRec: BrowserSpeechRecLike | null = null;
  try {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecLike;
      webkitSpeechRecognition?: new () => BrowserSpeechRecLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (Ctor) {
      speechRec = new Ctor();
      speechRec.lang = SPEECH_LOCALE[options.language];
      speechRec.interimResults = true;
      speechRec.continuous = true;
      speechRec.maxAlternatives = 1;
      speechRec.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i += 1) {
          const txt = ev.results[i]?.[0]?.transcript;
          if (txt) parts.push(txt);
        }
        const combined = parts.join(' ').trim();
        if (combined) {
          browserTranscript = combined;
          options.onInterimText?.(combined);
        }
      };
      speechRec.onerror = () => {
        // Ignore browser speech errors; Gemini WAV transcription remains primary
      };
      speechRec.start();
    }
  } catch {
    speechRec = null;
  }

  const teardownMic = () => {
    if (stopped) return;
    stopped = true;
    options.onAudioLevel?.(0);
    try {
      speechRec?.stop();
    } catch {
      // ignore
    }
    try {
      processor.disconnect();
      micSource.disconnect();
      muteGain.disconnect();
    } catch {
      // ignore
    }
    stream.getTracks().forEach((track) => track.stop());
    void recordCtx.close().catch(() => {});
  };

  return {
    cancel: () => {
      teardownMic();
    },
    stopAndTranscribe: async (): Promise<string> => {
      teardownMic();
      const merged16k = concatFloat32Arrays(capturedChunks16k);

      // If audio is extremely short (<0.2s) and browser heard nothing, return empty
      if (merged16k.length < 3200 && !browserTranscript) {
        return '';
      }

      // If mic captured pure digital silence and browser heard nothing, return empty early
      if (peakLevel < 0.015 && !browserTranscript) {
        return '';
      }

      try {
        const wavBuffer = encodePcm16Wav(merged16k, 16000);
        const audioBase64 = arrayBufferToBase64(wavBuffer);

        const res = await fetch('/api/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64,
            mimeType: 'audio/wav',
            language: options.language,
          }),
        });

        const rawText = await res.text();
        let data: { transcript?: string; error?: string } = {};
        try {
          data = rawText ? (JSON.parse(rawText) as { transcript?: string; error?: string }) : {};
        } catch {
          if (browserTranscript) return browserTranscript;
          throw new Error('Voice service was briefly busy. Please tap the mic and try again.');
        }

        if (!res.ok) {
          if (browserTranscript) return browserTranscript;
          throw new Error(data.error || 'Transcription failed.');
        }

        const serverTranscript = (data.transcript || '').trim();
        return serverTranscript || browserTranscript;
      } catch (err) {
        if (browserTranscript) {
          return browserTranscript;
        }
        throw err instanceof Error ? err : new Error('Transcription failed.');
      }
    },
  };
}
