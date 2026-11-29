import type { LanguageCode } from '../../shared/types';
import { UI_STRINGS } from '../data/i18n';
import {
  detectSpokenLanguage,
  getLocalePriorityQueue,
  shouldRetryRecognitionError,
} from './speechDetection';

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  mr: 'mr-IN',
  hi: 'hi-IN',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onaudiostart?: (() => void) | null;
  onspeechstart?: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

const WAVEFORM_BAR_COUNT = 12;

function createOrganicPulseBars(tick: number): number[] {
  const bars: number[] = [];
  for (let i = 0; i < WAVEFORM_BAR_COUNT; i += 1) {
    const wave =
      0.34 +
      0.26 * Math.sin(tick * 0.28 + i * 0.75) +
      0.18 * Math.cos(tick * 0.17 - i * 0.45);
    bars.push(Math.max(0.14, Math.min(0.95, wave)));
  }
  return bars;
}

interface WaveformMonitor {
  stop: () => void;
}

/**
 * Starts a non-blocking real-time 12-band waveform visualizer.
 * Uses AnalyserNode over getUserMedia when permitted; if the browser's Web Speech engine
 * holds exclusive mic access, smoothly animates a live listening pulse so feedback never freezes.
 */
function startWaveformMonitor(onBars: (bars: number[]) => void): WaveformMonitor {
  let stopped = false;
  let tick = 0;
  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let freqData: Uint8Array<ArrayBuffer> | null = null;

  const timer = window.setInterval(() => {
    if (stopped) return;
    tick += 1;

    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      const bars: number[] = [];
      const usableBins = Math.min(freqData.length, 48);
      const step = Math.max(1, Math.floor(usableBins / WAVEFORM_BAR_COUNT));
      let energySum = 0;
      for (let i = 0; i < WAVEFORM_BAR_COUNT; i += 1) {
        let sum = 0;
        for (let j = 0; j < step; j += 1) {
          sum += freqData[i * step + j] || 0;
        }
        const normalized = Math.min(1, (sum / step / 255) * 2.1);
        energySum += normalized;
        bars.push(Math.max(0.14, normalized));
      }
      // If hardware mic is quiet/idle, keep a subtle breathing wave so user sees it is listening
      if (energySum < 0.35) {
        onBars(createOrganicPulseBars(tick).map((v) => v * 0.48));
      } else {
        onBars(bars);
      }
      return;
    }

    onBars(createOrganicPulseBars(tick));
  }, 85);

  if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
    void navigator.mediaDevices
      .getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((mediaStream) => {
        if (stopped) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioCtx = new AudioCtx();
          stream = mediaStream;
          const src = audioCtx.createMediaStreamSource(mediaStream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.72;
          src.connect(analyser);
          freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        } catch {
          mediaStream.getTracks().forEach((t) => t.stop());
        }
      })
      .catch(() => {
        // Ignore — fallback pulse keeps visual waveform alive without disrupting SpeechRecognition
      });
  }

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(timer);
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
      if (audioCtx) {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      analyser = null;
      freqData = null;
      onBars([]);
    },
  };
}

export interface WebSpeechStreamOptions {
  language: LanguageCode;
  continuous?: boolean;
  maxRetries?: number;
  onInterim?: (transcript: string, detectedLanguage: LanguageCode) => void;
  onFinal?: (transcript: string, detectedLanguage: LanguageCode) => void;
  onDetectedLanguage?: (language: LanguageCode) => void;
  onWaveform?: (bars: number[]) => void;
  onRetryStatus?: (attempt: number) => void;
  onEnd?: (finalTranscript: string, detectedLanguage: LanguageCode) => void;
  onError?: (message: string) => void;
}

export interface WebSpeechStreamHandle {
  stop: () => { transcript: string; detectedLanguage: LanguageCode };
  cancel: () => void;
}

/**
 * Native Web Speech API streaming engine with:
 * - Enhanced Marathi (mr-IN), Hindi (hi-IN), and English (en-IN) language detection
 * - Robust try-catch stream connection retry logic with exponential backoff
 * - Real-time 12-band audio waveform feedback while the microphone is active
 */
export function startWebSpeechStream(
  options: WebSpeechStreamOptions
): WebSpeechStreamHandle | null {
  const t = UI_STRINGS[options.language];
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError?.(t.speechUnsupported);
    options.onEnd?.('', options.language);
    return null;
  }

  const maxRetries = options.maxRetries ?? 3;
  const localeQueue = getLocalePriorityQueue(options.language);
  let localeIdx = 0;

  let recognition: SpeechRecognitionLike | null = null;
  let retryTimer: number | null = null;
  let retryAttempt = 0;
  let userStopped = false;
  let cancelled = false;
  let finalized = false;

  const committedSegments: string[] = [];
  let liveInterim = '';
  let detectedLanguage: LanguageCode = options.language;

  const waveform = options.onWaveform ? startWaveformMonitor(options.onWaveform) : null;

  const getCombinedTranscript = () =>
    [...committedSegments, liveInterim]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

  const cleanup = () => {
    if (retryTimer !== null) {
      window.clearTimeout(retryTimer);
      retryTimer = null;
    }
    waveform?.stop();
    if (recognition) {
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort ? recognition.abort() : recognition.stop();
      } catch {
        // Ignore stop errors during cleanup
      }
      recognition = null;
    }
  };

  const finishOnce = () => {
    if (finalized) return;
    finalized = true;
    const finalTranscript = getCombinedTranscript();
    cleanup();
    if (!cancelled) {
      options.onEnd?.(finalTranscript, detectedLanguage);
    }
  };

  const scheduleRetry = (reasonCode: string) => {
    if (userStopped || cancelled || finalized) return;

    // If locale is unsupported by OS speech pack, rotate to next locale in Marathi/Hindi/English queue
    if (reasonCode === 'language-not-supported' && localeIdx + 1 < localeQueue.length) {
      localeIdx += 1;
      retryTimer = window.setTimeout(() => {
        if (!userStopped && !cancelled) {
          connectStream();
        }
      }, 250);
      return;
    }

    const decision = shouldRetryRecognitionError(reasonCode, retryAttempt, maxRetries);
    if (decision.shouldRetry) {
      retryAttempt += 1;
      options.onRetryStatus?.(retryAttempt);
      retryTimer = window.setTimeout(() => {
        if (!userStopped && !cancelled) {
          connectStream();
        }
      }, decision.delayMs);
      return;
    }

    // Permanent or retries exhausted
    if (decision.fatal || reasonCode === 'not-allowed') {
      options.onError?.(t.speechMicBlocked);
    } else if (!getCombinedTranscript()) {
      options.onError?.(t.speechTryAgain);
    }
    finishOnce();
  };

  const connectStream = () => {
    if (userStopped || cancelled || finalized) return;

    // Tear down any previous instance cleanly before reconnecting
    if (recognition) {
      try {
        recognition.onstart = null;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.abort ? recognition.abort() : recognition.stop();
      } catch {
        // Ignore teardown errors
      }
      recognition = null;
    }

    try {
      const instance = new Ctor();
      recognition = instance;
      instance.lang = localeQueue[localeIdx] || LOCALE_MAP[options.language];
      instance.interimResults = true;
      instance.maxAlternatives = 3;
      instance.continuous = options.continuous ?? true;

      instance.onstart = () => {
        retryAttempt = 0;
        options.onRetryStatus?.(0);
      };

      instance.onresult = (event) => {
        let interimPiece = '';
        const startIndex = typeof event.resultIndex === 'number' ? event.resultIndex : 0;

        for (let i = startIndex; i < event.results.length; i += 1) {
          const res = event.results[i];
          const text = res?.[0]?.transcript?.trim() || '';
          if (!text) continue;
          if (res.isFinal) {
            committedSegments.push(text);
          } else {
            interimPiece = interimPiece ? `${interimPiece} ${text}` : text;
          }
        }

        liveInterim = interimPiece;
        const fullText = getCombinedTranscript();
        if (fullText) {
          const detection = detectSpokenLanguage(fullText, options.language);
          if (detection.confidence !== 'fallback' || fullText.length > 4) {
            detectedLanguage = detection.language;
            options.onDetectedLanguage?.(detectedLanguage);
          }
          options.onInterim?.(fullText, detectedLanguage);
          if (committedSegments.length > 0 && !interimPiece) {
            options.onFinal?.(fullText, detectedLanguage);
          }
        }
      };

      instance.onerror = (event) => {
        const code = event.error || 'unknown';
        // No-speech in continuous mode simply reconnects gently without alarming user
        if (code === 'no-speech' && options.continuous !== false && !userStopped) {
          scheduleRetry('no-speech');
          return;
        }
        scheduleRetry(code);
      };

      instance.onend = () => {
        if (userStopped || cancelled || finalized) {
          finishOnce();
          return;
        }
        // In single-utterance mode (e.g. short form fields), finish once we have captured words
        if (options.continuous === false && getCombinedTranscript().length > 0) {
          finishOnce();
          return;
        }
        // In continuous mode, browsers auto-end after pauses; reconnect smoothly via try-catch
        if (options.continuous !== false && retryAttempt < maxRetries) {
          retryTimer = window.setTimeout(() => {
            if (!userStopped && !cancelled) {
              connectStream();
            }
          }, 220);
          return;
        }
        finishOnce();
      };

      // Robust try-catch around native start() to handle InvalidStateError or audio lock races
      try {
        instance.start();
      } catch {
        scheduleRetry('start-failed');
      }
    } catch {
      scheduleRetry('start-failed');
    }
  };

  connectStream();

  return {
    stop: () => {
      userStopped = true;
      const snapshot = getCombinedTranscript();
      const langSnapshot = detectedLanguage;
      try {
        recognition?.stop();
      } catch {
        // Ignore stop errors
      }
      finishOnce();
      return { transcript: snapshot, detectedLanguage: langSnapshot };
    },
    cancel: () => {
      cancelled = true;
      userStopped = true;
      cleanup();
    },
  };
}

/**
 * Backward-compatible single-field voice capture helper powered by the refactored
 * native Web Speech API stream with Marathi/Hindi/English detection, retry logic, and waveform callback.
 */
export function startVoiceCapture(options: {
  language: LanguageCode;
  onResult: (transcript: string, detectedLanguage?: LanguageCode) => void;
  onInterim?: (transcript: string, detectedLanguage?: LanguageCode) => void;
  onWaveform?: (bars: number[]) => void;
  onEnd: () => void;
  onError: (message: string) => void;
}): (() => void) | null {
  let delivered = false;
  const handle = startWebSpeechStream({
    language: options.language,
    continuous: false,
    maxRetries: 3,
    onInterim: (txt, lang) => options.onInterim?.(txt, lang),
    onFinal: (txt, lang) => {
      if (txt && !delivered) {
        delivered = true;
        options.onResult(txt, lang);
      }
    },
    onWaveform: options.onWaveform,
    onError: options.onError,
    onEnd: (finalTxt, lang) => {
      if (finalTxt && !delivered) {
        delivered = true;
        options.onResult(finalTxt, lang);
      }
      options.onEnd();
    },
  });

  if (!handle) return null;
  return () => {
    handle.stop();
  };
}

// Active neural audio playback state (ElevenLabs / Gemini TTS + Web Speech fallback)
let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeTtsAbort: AbortController | null = null;
let activePlaybackToken = 0;

function stopNeuralAudioOnly(): void {
  if (activeTtsAbort) {
    activeTtsAbort.abort();
    activeTtsAbort = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = '';
    } catch {
      // ignore pause errors
    }
    activeAudioEl = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
}

function speakWithBrowserSynthesis(
  text: string,
  language: LanguageCode,
  token: number,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = LOCALE_MAP[language];
    utterance.lang = targetLang;
    utterance.rate = 0.94;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
      voices.find((v) => v.lang.toLowerCase().includes('in'));
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      if (token === activePlaybackToken) onEnd?.();
    };
    utterance.onerror = () => {
      if (token === activePlaybackToken) onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    if (token === activePlaybackToken) onEnd?.();
    return false;
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

/**
 * Speaks Sakhi AI replies aloud using our server-side ElevenLabs Multilingual v2 voice
 * (with automatic Gemini TTS fallback and offline browser speechSynthesis fallback).
 */
export function speakText(
  text: string,
  language: LanguageCode,
  onEnd?: () => void
): boolean {
  const cleanText = text.trim().slice(0, 600);
  if (!cleanText || typeof window === 'undefined') {
    onEnd?.();
    return false;
  }

  stopSpeaking();
  const token = ++activePlaybackToken;
  const controller = new AbortController();
  activeTtsAbort = controller;

  void fetch('/api/tts', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: cleanText, language }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (token !== activePlaybackToken) return;
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (!data.audioBase64) throw new Error('Empty audioBase64');

      const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/mpeg');
      if (token !== activePlaybackToken) {
        URL.revokeObjectURL(blobUrl);
        return;
      }

      activeAudioUrl = blobUrl;
      const audio = new Audio(blobUrl);
      activeAudioEl = audio;
      audio.onended = () => {
        if (token === activePlaybackToken) {
          stopNeuralAudioOnly();
          onEnd?.();
        }
      };
      audio.onerror = () => {
        if (token === activePlaybackToken) {
          stopNeuralAudioOnly();
          speakWithBrowserSynthesis(cleanText, language, token, onEnd);
        }
      };
      await audio.play();
    })
    .catch((err) => {
      if (token !== activePlaybackToken) return;
      if (err instanceof DOMException && err.name === 'AbortError') return;
      // Seamless browser speechSynthesis fallback if offline or autoplay blocked
      speakWithBrowserSynthesis(cleanText, language, token, onEnd);
    });

  return true;
}

export function stopSpeaking(): void {
  activePlaybackToken += 1;
  stopNeuralAudioOnly();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
