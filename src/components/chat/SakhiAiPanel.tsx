import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  AudioLines,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AskResponseMode,
  LanguageCode,
  SakhiChatNavAction,
  SakhiChatResponse,
} from '../../../shared/types';
import {
  startAudioClipRecording,
  startGeminiLiveVoice,
  type AudioRecorderHandle,
  type LiveVoiceHandle,
} from '../../utils/liveAudioClient';
import {
  speakText,
  stopSpeaking,
} from '../../utils/speech';
import { hasExplicitNavigationCommand } from '../../utils/speechDetection';
import { VoiceWaveformIndicator } from '../common/VoiceWaveformIndicator';
import type { NavDestination } from '../layout/FloatingNavCard';
import { SakhiAiAvatar } from './SakhiAiAvatar';

interface SakhiAiPanelProps {
  language: LanguageCode;
  onNavigate: (dest: NavDestination) => void;
  onLogChatInteraction?: (topic: string) => void;
  variant?: 'floating' | 'page';
  onClose?: () => void;
}

interface ChatBubble {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spokenSummary?: string;
  urgentRedFlag?: boolean;
  responseMode?: AskResponseMode;
  actions?: SakhiChatNavAction[];
  followUps?: string[];
}

interface CompactCopy {
  title: string;
  langPill: string;
  liveStart: string;
  liveConnecting: string;
  liveStop: string;
  liveActiveHint: string;
  recordStart: string;
  recordStop: string;
  recordingHint: string;
  transcribing: string;
  noVoiceHeard: string;
  micDenied: string;
  micUnavailable: string;
  placeholder: string;
  sendAria: string;
  thinking: string;
  welcome: string;
  quickPrompts: string[];
  errorMsg: string;
  call14416: string;
  call112: string;
  call181: string;
  youLabel: string;
  ariaAutoSpeakOn: string;
  ariaAutoSpeakOff: string;
  ariaReadAloud: string;
  ariaStopAudio: string;
  ariaClosePanel: string;
}

const COPY: Record<LanguageCode, CompactCopy> = {
  en: {
    title: 'Sakhi AI',
    langPill: 'EN',
    liveStart: 'Live Voice',
    liveConnecting: 'Connecting...',
    liveStop: 'End Call',
    liveActiveHint: 'Live voice active — speak naturally',
    recordStart: 'Speak to transcribe',
    recordStop: 'Stop & send',
    recordingHint: 'Listening in English — tap red mic to send',
    transcribing: 'Transcribing voice...',
    noVoiceHeard: 'No voice detected. Speak closer to the mic and tap the mic button again.',
    micDenied: 'Microphone is blocked. Allow mic access for this site in your browser, then tap the mic again.',
    micUnavailable: 'Could not open the microphone. Please try again.',
    placeholder: 'Ask about hospitals, medicines, work...',
    sendAria: 'Send',
    thinking: 'Checking...',
    welcome: 'Hi! Ask about Pune & Pimpri hospitals, Jan Aushadhi stores, local work, or schemes.',
    quickPrompts: ['Pimpri govt hospitals', 'Jan Aushadhi near me', 'Check fake job message'],
    errorMsg: 'Connection hiccup. Please try sending again.',
    call14416: 'Call 14416 (Tele-MANAS)',
    call112: 'Call 112',
    call181: 'Call 181',
    youLabel: 'You',
    ariaAutoSpeakOn: 'Mute auto voice reply',
    ariaAutoSpeakOff: 'Enable auto voice reply',
    ariaReadAloud: 'Read aloud',
    ariaStopAudio: 'Stop audio',
    ariaClosePanel: 'Close Sakhi AI',
  },
  mr: {
    title: 'सखी AI',
    langPill: 'मराठी',
    liveStart: 'थेट बोला',
    liveConnecting: 'जोडत आहे...',
    liveStop: 'कॉल थांबवा',
    liveActiveHint: 'थेट बोलणे सुरू — मराठीत बोला',
    recordStart: 'बोलून लिहा',
    recordStop: 'थांबा व पाठवा',
    recordingHint: 'मराठी ऐकत आहे — बोलून झाल्यावर लाल माईक दाबा',
    transcribing: 'आवाज वाचत आहे...',
    noVoiceHeard: 'आवाज ऐकू आला नाही. कृपया माईकजवळ स्पष्ट बोलून पुन्हा प्रयत्न करा.',
    micDenied: 'माईक बंद आहे. ब्राउझरमध्ये या साइटसाठी माईकला परवानगी द्या आणि पुन्हा माईक दाबा.',
    micUnavailable: 'माईक उघडता आला नाही. कृपया पुन्हा प्रयत्न करा.',
    placeholder: 'दवाखाना, स्वस्त औषध किंवा काम विचारा...',
    sendAria: 'पाठवा',
    thinking: 'तपासत आहे...',
    welcome: 'नमस्कार ताई! पुणे व पिंपरीतील दवाखाने, जन औषधी, काम किंवा योजनेबद्दल विचारा.',
    quickPrompts: ['पिंपरी सरकारी हॉस्पिटल', 'स्वस्त जन औषधी दुकान', 'फसवा जॉब मेसेज तपासा'],
    errorMsg: 'नेटवर्क हळू होते. कृपया पुन्हा प्रयत्न करा.',
    call14416: '14416 टेली-मानस',
    call112: '112 कॉल',
    call181: '181 कॉल',
    youLabel: 'तुम्ही',
    ariaAutoSpeakOn: 'आपोआप वाचणे बंद करा',
    ariaAutoSpeakOff: 'आपोआप वाचणे सुरू करा',
    ariaReadAloud: 'मोठ्याने वाचा',
    ariaStopAudio: 'आवाज थांबवा',
    ariaClosePanel: 'सखी AI बंद करा',
  },
  hi: {
    title: 'सखी AI',
    langPill: 'हिन्दी',
    liveStart: 'लाइव बात',
    liveConnecting: 'जुड़ रहा है...',
    liveStop: 'कॉल बंद करें',
    liveActiveHint: 'लाइव आवाज़ चालू — हिंदी में बोलें',
    recordStart: 'बोलकर लिखें',
    recordStop: 'रोकें व भेजें',
    recordingHint: 'हिंदी सुन रहे हैं — बोलने के बाद लाल माइक दबाएं',
    transcribing: 'आवाज़ पढ़ रहे हैं...',
    noVoiceHeard: 'आवाज़ सुनाई नहीं दी। कृपया माइक के पास स्पष्ट बोलकर फिर कोशिश करें।',
    micDenied: 'माइक बंद है। ब्राउज़र में इस साइट के लिए माइक की अनुमति दें, फिर माइक दबाएं।',
    micUnavailable: 'माइक खुल नहीं सका। कृपया फिर कोशिश करें।',
    placeholder: 'अस्पताल, सस्ती दवा या काम पूछें...',
    sendAria: 'भेजें',
    thinking: 'देख रहे हैं...',
    welcome: 'नमस्ते बहन! पुणे व पिंपरी के अस्पताल, जन औषधि, काम या योजना के बारे में पूछें।',
    quickPrompts: ['पिंपरी सरकारी अस्पताल', 'सस्ती जन औषधि दुकान', 'फर्जी जॉब मेसेज जांचें'],
    errorMsg: 'नेटवर्क धीमा था। कृपया फिर से भेजें।',
    call14416: '14416 टेली-मानस',
    call112: '112 कॉल',
    call181: '181 कॉल',
    youLabel: 'आप',
    ariaAutoSpeakOn: 'अपने आप पढ़ना बंद करें',
    ariaAutoSpeakOff: 'अपने आप पढ़ना शुरू करें',
    ariaReadAloud: 'ज़ोर से पढ़ें',
    ariaStopAudio: 'आवाज़ रोकें',
    ariaClosePanel: 'सखी AI बंद करें',
  },
};

function makeWelcome(language: LanguageCode): ChatBubble {
  const c = COPY[language];
  return {
    id: `welcome-${language}`,
    role: 'assistant',
    text: c.welcome,
    followUps: c.quickPrompts,
  };
}

export function SakhiAiPanel({
  language,
  onNavigate,
  onLogChatInteraction,
  variant = 'floating',
  onClose,
}: SakhiAiPanelProps) {
  const c = COPY[language];
  const [messages, setMessages] = useState<ChatBubble[]>(() => [makeWelcome(language)]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Voice dictation state (server-side ElevenLabs Scribe transcription + waveform)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const [detectedVoiceLang, setDetectedVoiceLang] = useState<LanguageCode>(language);
  const [retryCount, setRetryCount] = useState(0);
  const recorderRef = useRef<AudioRecorderHandle | null>(null);
  // Hands-free dictation: stop and send automatically once the user has spoken and gone quiet.
  const recordingRef = useRef(false);
  const silenceRef = useRef<{ spoken: boolean; lastVoiceAt: number; startedAt: number; timer: number | null }>({
    spoken: false,
    lastVoiceAt: 0,
    startedAt: 0,
    timer: null,
  });

  // Real-time Gemini Live voice state (gemini-3.8-live)
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [liveUserCaption, setLiveUserCaption] = useState('');
  const [liveAiCaption, setLiveAiCaption] = useState('');
  const liveHandleRef = useRef<LiveVoiceHandle | null>(null);
  // Two-way live voice needs GEMINI_API_KEY on the server; stays hidden until the server confirms it.
  const [liveVoiceConfigured, setLiveVoiceConfigured] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/voice-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { liveVoiceConfigured?: boolean } | null) => {
        if (!cancelled && data && typeof data.liveVoiceConfigured === 'boolean') {
          setLiveVoiceConfigured(data.liveVoiceConfigured);
        }
      })
      .catch(() => {
        /* keep the control available if status cannot be read */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Automatically sync chat language when user toggles EN / मराठी / हिन्दी
  useEffect(() => {
    stopSpeaking();
    setSpeakingId(null);
    setNotice(null);
    setDetectedVoiceLang(language);
    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
      setIsRecording(false);
      setWaveformBars([]);
      setRetryCount(0);
      clearSilenceWatch();
    }
    if (liveHandleRef.current) {
      liveHandleRef.current.stop();
      liveHandleRef.current = null;
      setLiveStatus('idle');
    }
    setMessages((prev) => {
      const hasUserTurns = prev.some((m) => m.role === 'user');
      if (!hasUserTurns) return [makeWelcome(language)];
      return [...prev, { ...makeWelcome(language), id: `lang-${language}-${Date.now()}` }];
    });
  }, [language]);

  useEffect(() => {
    if (messages.length > 1 || isLoading) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      liveHandleRef.current?.stop();
      stopSpeaking();
      if (silenceRef.current.timer !== null) {
        window.clearInterval(silenceRef.current.timer);
        silenceRef.current.timer = null;
      }
    };
  }, []);

  // Mirror the recording flag into a ref so the silence timer never reads stale state.
  useEffect(() => {
    recordingRef.current = isRecording;
  }, [isRecording]);

  const clearSilenceWatch = () => {
    const w = silenceRef.current;
    if (w.timer !== null) {
      window.clearInterval(w.timer);
      w.timer = null;
    }
    w.spoken = false;
  };

  // Level meter callback: remember when the user was last actually speaking.
  const noteVoiceActivity = (level: number) => {
    if (level > 0.045) {
      silenceRef.current.spoken = true;
      silenceRef.current.lastVoiceAt = Date.now();
    }
  };

  // Hands-free dictation: send automatically after ~1.8s of silence, so users never have to
  // find the stop button. Gives up after 9s if nothing was heard at all.
  const startSilenceWatch = () => {
    clearSilenceWatch();
    const w = silenceRef.current;
    w.startedAt = Date.now();
    w.lastVoiceAt = w.startedAt;
    w.timer = window.setInterval(() => {
      if (!recordingRef.current) {
        clearSilenceWatch();
        return;
      }
      const now = Date.now();
      if (now - w.startedAt < 1200) return;
      if (!w.spoken) {
        if (now - w.startedAt > 9000) {
          clearSilenceWatch();
          void handleToggleTranscribeMic();
        }
        return;
      }
      if (now - w.lastVoiceAt > 1800) {
        clearSilenceWatch();
        void handleToggleTranscribeMic();
      }
    }, 250);
  };

  const handleToggleSpeak = (id: string, textToRead: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const ok = speakText(textToRead, language, () => setSpeakingId(null));
    if (!ok) setSpeakingId(null);
  };

  const sendMessage = async (
    raw: string,
    speakReply = false,
    overrideLang?: LanguageCode
  ) => {
    const trimmed = raw.trim();
    if (!trimmed || isLoading) return;

    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
      setIsRecording(false);
      setAudioLevel(0);
      clearSilenceWatch();
    }

    stopSpeaking();
    setSpeakingId(null);
    setNotice(null);
    setInputText('');

    const replyLang = overrideLang || language;
    const shouldAutoJump = hasExplicitNavigationCommand(trimmed);

    const userMsg: ChatBubble = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => !m.id.startsWith('welcome-') && !m.id.startsWith('lang-'))
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 580) }));

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    onLogChatInteraction?.('sakhi_ai_chat');

    try {
      const res = await fetch('/api/sakhi-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: replyLang,
          activeTab: 'chat',
          history: nextHistory,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = (await res.json()) as SakhiChatResponse;
      const aiId = `a-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiId,
          role: 'assistant',
          text: data.reply,
          spokenSummary: data.spoken_summary || data.reply,
          urgentRedFlag: data.urgent_red_flag,
          responseMode: data.response_mode,
          actions: data.suggested_actions?.slice(0, 2),
          followUps: data.follow_up_prompts?.slice(0, 2),
        },
      ]);

      if (autoSpeak || speakReply) {
        setSpeakingId(aiId);
        speakText(data.spoken_summary || data.reply, replyLang, () => setSpeakingId(null));
      }

      // If user explicitly gave a voice/text navigation command ("open map", "नकाशा उघडा"), jump automatically
      if (shouldAutoJump && data.suggested_actions && data.suggested_actions.length > 0) {
        const primaryAction = data.suggested_actions[0];
        onNavigate({
          tab: primaryAction.tab,
          askSub: primaryAction.askSub,
          livelihoodSub: primaryAction.livelihoodSub,
          mapCategory: primaryAction.mapCategory,
          mapPinId: primaryAction.mapPinId,
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: 'assistant', text: c.errorMsg },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTranscribeMic = async () => {
    setNotice(null);

    // 1. Stop recording and transcribe on the server (ElevenLabs Scribe)
    if (recorderRef.current) {
      clearSilenceWatch();
      const handle = recorderRef.current;
      recorderRef.current = null;
      setIsRecording(false);
      setAudioLevel(0);
      setWaveformBars([]);
      setRetryCount(0);
      setIsTranscribing(true);
      try {
        const transcript = (await handle.stopAndTranscribe()).trim();
        if (transcript) {
          setInputText('');
          void sendMessage(transcript, true, language);
        } else {
          setNotice(c.noVoiceHeard);
        }
      } catch (err) {
        setNotice(err instanceof Error ? err.message : c.errorMsg);
      } finally {
        setIsTranscribing(false);
      }
      return;
    }

    // Stop Live Voice if it was open before starting voice input
    if (liveHandleRef.current) {
      liveHandleRef.current.stop();
      liveHandleRef.current = null;
      setLiveStatus('idle');
    }

    stopSpeaking();
    setDetectedVoiceLang(language);
    setRetryCount(0);

    // Dictation: capture audio in the browser, transcribe on the server with ElevenLabs
    // Scribe. This works in every browser and auto-detects Marathi/Hindi/English, so it no
    // longer depends on the browser's Web Speech API (which fails on many Chrome builds).
    try {
      const handle = await startAudioClipRecording({
        language,
        disableLivePreview: true,
        onAudioLevel: (lvl) => {
          setAudioLevel(lvl);
          setWaveformBars(
            [0.35, 0.65, 0.9, 0.55, 1, 0.72, 0.85, 0.45, 0.78, 0.5, 0.68, 0.3].map((s) =>
              Math.max(0.14, Math.min(1, lvl * s * 1.4))
            )
          );
          noteVoiceActivity(lvl);
        },
      });
      recorderRef.current = handle;
      setIsRecording(true);
      startSilenceWatch();
    } catch (err) {
      clearSilenceWatch();
      const msg = err instanceof Error ? err.message : '';
      setNotice(/denied|not allowed|permission|NotAllowed/i.test(msg) ? c.micDenied : msg || c.micUnavailable);
    }
  };

  const handleToggleLiveVoice = async () => {
    setNotice(null);
    if (liveStatus !== 'idle') {
      liveHandleRef.current?.stop();
      liveHandleRef.current = null;
      setLiveStatus('idle');
      setAudioLevel(0);
      return;
    }

    // Stop active voice dictation before starting 2-way Live Voice
    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
      setIsRecording(false);
      setWaveformBars([]);
      setRetryCount(0);
    }

    stopSpeaking();
    setLiveStatus('connecting');
    setLiveUserCaption('');
    setLiveAiCaption('');

    try {
      const handle = await startGeminiLiveVoice({
        language,
        onReady: () => setLiveStatus('live'),
        onAudioLevel: (lvl) => setAudioLevel(lvl),
        onInputTranscript: (txt) => setLiveUserCaption((prev) => `${prev}${txt}`.slice(-180)),
        onOutputTranscript: (txt) => setLiveAiCaption((prev) => `${prev}${txt}`.slice(-240)),
        onTurnComplete: () => {
          setLiveUserCaption('');
        },
        onError: (msg) => {
          setNotice(msg);
          setLiveStatus('idle');
          setAudioLevel(0);
        },
        onClose: () => {
          setLiveStatus('idle');
          setAudioLevel(0);
          liveHandleRef.current = null;
        },
      });
      liveHandleRef.current = handle;
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not open microphone for Live Voice.');
      setLiveStatus('idle');
      setAudioLevel(0);
    }
  };

  const handleJump = (action: SakhiChatNavAction) => {
    stopSpeaking();
    onNavigate({
      tab: action.tab,
      askSub: action.askSub,
      livelihoodSub: action.livelihoodSub,
      mapCategory: action.mapCategory,
      mapPinId: action.mapPinId,
    });
    if (variant === 'floating') {
      onClose?.();
    }
  };

  const isFloating = variant === 'floating';

  return (
    <section
      aria-label={c.title}
      className={`bg-paper-white border border-forest-canopy/15 overflow-hidden flex flex-col ${
        isFloating
          ? 'rounded-[14px] shadow-[0_18px_48px_rgba(1,49,38,0.22)] w-[calc(100vw-24px)] sm:w-[400px] h-[min(560px,calc(100dvh-140px))]'
          : 'rounded-[12px] h-[min(640px,calc(100dvh-210px))] min-h-[440px]'
      }`}
    >
      {/* Sleek Single-Row Dark-Green Header with Circular Light-Green Logo */}
      <div className="bg-forest-canopy text-paper-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <SakhiAiAvatar size="sm" />
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-[15px] font-medium tracking-tight truncate">{c.title}</h2>
            <span className="text-[11px] text-paper-white/70 shrink-0">· {c.langPill}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Real-Time Live Voice Call Button (gemini-3.8-live) — only when Gemini key is configured */}
          {liveVoiceConfigured && (
            <button
              type="button"
              onClick={() => void handleToggleLiveVoice()}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-[4px] text-xs font-medium transition-calm cursor-pointer whitespace-nowrap ${
                liveStatus === 'live'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-[#86efac] text-[#013126] hover:bg-[#58eda2]'
              }`}
            >
              {liveStatus === 'live' ? (
                <PhoneOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AudioLines className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {liveStatus === 'live'
                  ? c.liveStop
                  : liveStatus === 'connecting'
                    ? c.liveConnecting
                    : c.liveStart}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) {
                stopSpeaking();
                setSpeakingId(null);
              }
              setAutoSpeak((v) => !v);
            }}
            aria-label={autoSpeak ? c.ariaAutoSpeakOn : c.ariaAutoSpeakOff}
            aria-pressed={autoSpeak}
            className="w-8 h-8 rounded-[4px] bg-paper-white/10 hover:bg-paper-white/20 flex items-center justify-center text-paper-white cursor-pointer"
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-75" />}
          </button>

          {isFloating && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={c.ariaClosePanel}
              className="w-8 h-8 rounded-[4px] bg-paper-white/10 hover:bg-paper-white/20 flex items-center justify-center text-paper-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live Voice Call Strip (Shown only during active gemini-3.8-live conversation) */}
      {liveStatus !== 'idle' && (
        <div className="bg-[#f0fdf4] border-b border-forest-canopy/12 px-4 py-2.5 space-y-1.5 shrink-0">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-forest-canopy">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              {liveStatus === 'live' ? c.liveActiveHint : c.liveConnecting}
            </span>
            {liveStatus === 'live' && (
              <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                {[0.4, 0.8, 1, 0.6].map((scale, idx) => (
                  <span
                    key={idx}
                    className="w-1 rounded-full bg-emerald-600 transition-all duration-75"
                    style={{ height: `${Math.max(3, Math.round(audioLevel * 14 * scale))}px` }}
                  />
                ))}
              </span>
            )}
          </div>
          {liveUserCaption && (
            <p className="text-xs text-moss-ink truncate">{c.youLabel}: {liveUserCaption}</p>
          )}
          {liveAiCaption && (
            <p className="text-xs font-medium text-forest-canopy line-clamp-2">{liveAiCaption}</p>
          )}
        </div>
      )}

      {/* Clean Scrollable Message Thread */}
      <div
        aria-live="polite"
        className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-canvas-ivory/50"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isSpeakingThis = speakingId === msg.id;

          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-[10px] px-3.5 py-2.5 space-y-2.5 ${
                  isUser
                    ? 'bg-forest-canopy text-paper-white'
                    : 'bg-paper-white text-forest-canopy border border-forest-canopy/10'
                }`}
              >
                {!isUser &&
                  (msg.urgentRedFlag ||
                    msg.responseMode === 'crisis_intervention' ||
                    msg.responseMode === 'emotional_support') && (
                    <div
                      className={`rounded-[6px] p-2.5 flex flex-wrap items-center gap-1.5 border ${
                        msg.responseMode === 'crisis_intervention'
                          ? 'bg-[#013126] border-[#58eda2]/40 text-[#ede9e3]'
                          : msg.responseMode === 'emotional_support'
                            ? 'bg-[#f5fff9] border-[#028c74]/35 text-[#013126]'
                            : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          msg.responseMode === 'crisis_intervention'
                            ? 'text-[#58eda2]'
                            : msg.responseMode === 'emotional_support'
                              ? 'text-[#028c74]'
                              : 'text-red-700'
                        }`}
                        aria-hidden="true"
                      />
                      {(msg.responseMode === 'crisis_intervention' ||
                        msg.responseMode === 'emotional_support') && (
                        <a
                          href="tel:14416"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] text-xs font-semibold ${
                            msg.responseMode === 'crisis_intervention'
                              ? 'bg-[#58eda2] text-[#013126]'
                              : 'bg-[#028c74] text-[#f5fff9]'
                          }`}
                        >
                          <PhoneCall className="w-3 h-3" aria-hidden="true" />
                          {c.call14416}
                        </a>
                      )}
                      {msg.urgentRedFlag && (
                        <a
                          href="tel:112"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] text-xs font-medium ${
                            msg.responseMode === 'crisis_intervention'
                              ? 'bg-[#035748] text-[#ede9e3] border border-[#ede9e3]/25'
                              : 'bg-red-700 text-white'
                          }`}
                        >
                          <PhoneCall className="w-3 h-3" aria-hidden="true" />
                          {c.call112}
                        </a>
                      )}
                      <a
                        href="tel:181"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] text-xs font-medium ${
                          msg.responseMode === 'crisis_intervention'
                            ? 'bg-[#ede9e3] text-[#013126]'
                            : msg.responseMode === 'emotional_support'
                              ? 'bg-[#ede9e3] border border-[#013126]/20 text-[#013126]'
                              : 'bg-white border border-red-300 text-red-900'
                        }`}
                      >
                        {c.call181}
                      </a>
                    </div>
                  )}

                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13.5px] sm:text-sm leading-relaxed whitespace-pre-line">
                    {msg.text}
                  </p>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => handleToggleSpeak(msg.id, msg.spokenSummary || msg.text)}
                      aria-label={isSpeakingThis ? c.ariaStopAudio : c.ariaReadAloud}
                      className="p-1 rounded text-moss-ink hover:text-forest-canopy shrink-0 cursor-pointer"
                    >
                      {isSpeakingThis ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {/* Compact Direct Navigation Links */}
                {!isUser && msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {msg.actions.map((action, idx) => (
                      <button
                        key={`${msg.id}-a-${idx}`}
                        type="button"
                        onClick={() => handleJump(action)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-forest-canopy text-paper-white text-xs font-medium hover:bg-forest-canopy/90 transition-calm cursor-pointer"
                      >
                        {action.tab === 'map' && (
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{action.label}</span>
                        <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Minimal Tappable Quick Prompts */}
                {!isUser && msg.followUps && msg.followUps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {msg.followUps.map((prompt) => (
                      <button
                        key={`${msg.id}-f-${prompt}`}
                        type="button"
                        disabled={isLoading}
                        onClick={() => void sendMessage(prompt)}
                        className="px-2.5 py-1 rounded-[4px] bg-canvas-ivory border border-forest-canopy/12 text-xs text-moss-ink hover:border-forest-canopy hover:text-forest-canopy transition-calm cursor-pointer disabled:opacity-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {(isLoading || isTranscribing) && (
          <div className="flex justify-start">
            <div className="bg-paper-white border border-forest-canopy/10 rounded-[10px] px-3 py-2 text-xs text-moss-ink">
              {isTranscribing ? c.transcribing : c.thinking}
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Compact Single-Row Composer with Audio Transcription Mic + Text Input + Send */}
      <div className="bg-paper-white border-t border-forest-canopy/10 p-2.5 sm:p-3 space-y-2 shrink-0">
        <VoiceWaveformIndicator
          active={isRecording}
          bars={waveformBars}
          language={language}
          detectedLanguage={detectedVoiceLang}
          retryCount={retryCount}
          interimPreview={inputText}
          onStop={() => void handleToggleTranscribeMic()}
        />

        {notice && (
          <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
            {notice}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(inputText);
          }}
          className="flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => void handleToggleTranscribeMic()}
            disabled={isTranscribing || isLoading}
            aria-label={isRecording ? c.recordStop : c.recordStart}
            title={isRecording ? c.recordStop : c.recordStart}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-calm cursor-pointer disabled:opacity-50 ${
              isRecording
                ? 'bg-red-600 text-white'
                : 'bg-[#86efac] text-[#013126] hover:bg-[#58eda2] border border-[#013126]/15'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isRecording ? c.recordStop : c.placeholder}
            aria-label={c.placeholder}
            className="flex-1 min-w-0 px-3 py-2 h-10 rounded-[6px] bg-canvas-ivory border border-forest-canopy/15 text-sm text-forest-canopy focus:bg-paper-white focus:outline-none focus:border-forest-canopy"
          />

          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            aria-label={c.sendAria}
            className="w-10 h-10 rounded-[6px] bg-forest-canopy text-paper-white flex items-center justify-center shrink-0 hover:bg-forest-canopy/90 transition-calm cursor-pointer disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
