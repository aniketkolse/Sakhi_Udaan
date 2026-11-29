import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  LanguageCode,
  SakhiChatNavAction,
  SakhiChatResponse,
} from '../../../shared/types';
import {
  isSpeechRecognitionSupported,
  speakText,
  startVoiceCapture,
  stopSpeaking,
} from '../../utils/speech';
import type { NavDestination } from '../layout/FloatingNavCard';

interface SakhiAiChatTabProps {
  language: LanguageCode;
  onNavigate: (dest: NavDestination) => void;
  onLogChatInteraction?: (topic: string) => void;
}

interface ChatBubble {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spokenSummary?: string;
  urgentRedFlag?: boolean;
  actions?: SakhiChatNavAction[];
  followUps?: string[];
  sourceMode?: 'gemini' | 'fallback';
}

interface ChatCopy {
  badge: string;
  title: string;
  subtitle: string;
  voiceReplyOn: string;
  voiceReplyOff: string;
  tapToSpeak: string;
  listeningNow: string;
  stopListening: string;
  inputPlaceholder: string;
  sendLabel: string;
  thinkingText: string;
  listenBtn: string;
  stopAudioBtn: string;
  takeMeThereHint: string;
  starterTitle: string;
  welcomeText: string;
  welcomeSpoken: string;
  starters: string[];
  defaultActions: SakhiChatNavAction[];
  errorMsg: string;
  emergencyCall112: string;
  emergencyCall181: string;
  languageSyncBadge: string;
}

const CHAT_COPY: Record<LanguageCode, ChatCopy> = {
  en: {
    badge: 'Sakhi Voice & Chat Guide',
    title: 'Talk to Sakhi AI',
    subtitle:
      'Ask any doubt in simple English by speaking or typing. I know every hospital, Jan Aushadhi store, work hub, and tool on this site—and I can take you right there.',
    voiceReplyOn: 'Voice Reply: ON',
    voiceReplyOff: 'Voice Reply: OFF',
    tapToSpeak: 'Tap to Speak',
    listeningNow: 'Listening... speak now',
    stopListening: 'Stop Mic',
    inputPlaceholder: 'Ask about Pimpri/Pune hospitals, cheap medicines, work, or any doubt...',
    sendLabel: 'Send',
    thinkingText: 'Sakhi AI is checking verified Pune, Pimpri & website details...',
    listenBtn: 'Listen',
    stopAudioBtn: 'Stop',
    takeMeThereHint: 'Tap to go directly to this page:',
    starterTitle: 'Popular questions — tap any to ask:',
    welcomeText:
      'Namaste! I am Sakhi AI. Tap the mic button to speak, or tap any question below. Whether you need a government hospital in Pimpri-Chinchwad or Pune, a cheap Jan Aushadhi store, Bachat Gat help, or a fake WhatsApp job check, I will answer clearly and open the right page for you.',
    welcomeSpoken:
      'Namaste! I am Sakhi AI. Tap the mic button to speak or tap any question below, and I will guide you right to the right page.',
    starters: [
      'Which free government hospitals are in Pimpri-Chinchwad?',
      'Find the nearest Jan Aushadhi store in Pimpri or Pune',
      'How do I check if a WhatsApp job message is fake?',
      'Where can I get free RSETI training or Bachat Gat help in Pune?',
    ],
    defaultActions: [
      { label: 'Pimpri & Pune Hospitals on Map', tab: 'map', mapCategory: 'clinic_aam' },
      { label: 'Talk to a Verified Female Doctor', tab: 'ask', askSub: 'video' },
      { label: 'Build 60-Sec Work Card', tab: 'livelihood', livelihoodSub: 'kaam' },
    ],
    errorMsg: 'Network was slow. Please tap Send again or choose a quick button below.',
    emergencyCall112: 'Call 112 (Emergency)',
    emergencyCall181: 'Call 181 (Women Help)',
    languageSyncBadge: 'Answering in English',
  },
  mr: {
    badge: 'सखी बोलणारी मदत',
    title: 'सखी AI शी बोला',
    subtitle:
      'कोणतीही शंका साध्या मराठीत बोलून किंवा लिहून विचारा. पिंपरी-चिंचवड व पुण्यातील दवाखाने, जन औषधी दुकाने, बचत गट, काम आणि वेबसाईटवरील प्रत्येक भागाची मला माहिती आहे — मी तुम्हाला थेट तिथे नेईन.',
    voiceReplyOn: 'आवाजात उत्तर: चालू',
    voiceReplyOff: 'आवाजात उत्तर: बंद',
    tapToSpeak: 'बोलण्यासाठी दाबा',
    listeningNow: 'ऐकत आहे... मराठीत बोला',
    stopListening: 'माइक थांबवा',
    inputPlaceholder: 'पिंपरी/पुणे दवाखाना, स्वस्त औषध, काम किंवा कोणतीही शंका विचारा...',
    sendLabel: 'पाठवा',
    thinkingText: 'सखी AI पुणे, पिंपरी व वेबसाईटची खरी माहिती तपासत आहे...',
    listenBtn: 'ऐका',
    stopAudioBtn: 'थांबवा',
    takeMeThereHint: 'थेट त्या पानावर जाण्यासाठी खाली दाबा:',
    starterTitle: 'सोपे प्रश्न — विचारण्यासाठी दाबा:',
    welcomeText:
      'नमस्कार ताई! मी सखी AI आहे. तुम्ही खालील माइक दाबून मराठीत बोलू शकता किंवा प्रश्न निवडू शकता. पिंपरी-चिंचवड किंवा पुण्यातील सरकारी रुग्णालय, स्वस्त जन औषधी दुकान, बचत गट किंवा फसवा WhatsApp मेसेज तपासणे — मी सोप्या मराठीत उत्तर देईन आणि थेट त्या पानावर नेईन.',
    welcomeSpoken:
      'नमस्कार ताई! मी सखी AI आहे. माइक दाबून मराठीत बोला किंवा खालील प्रश्न निवडा.',
    starters: [
      'पिंपरी-चिंचवडमध्ये मोफत सरकारी रुग्णालय कुठे आहे?',
      'पिंपरी किंवा पुण्यात स्वस्त जन औषधी दुकान दाखवा',
      'फसवा WhatsApp जॉब मेसेज कसा तपासायचा?',
      'पुणे व पिंपरीत बचत गट किंवा मोफत RSETI प्रशिक्षण कुठे आहे?',
    ],
    defaultActions: [
      { label: 'पिंपरी व पुणे दवाखाने नकाशावर पहा', tab: 'map', mapCategory: 'clinic_aam' },
      { label: 'महिला डॉक्टरांशी बोला', tab: 'ask', askSub: 'video' },
      { label: '60-सेकंद काम कार्ड बनवा', tab: 'livelihood', livelihoodSub: 'kaam' },
    ],
    errorMsg: 'नेटवर्क थोडे हळू होते. कृपया पुन्हा पाठवा दाबा किंवा खालील पर्याय निवडा.',
    emergencyCall112: '112 वर कॉल करा (तातडीची मदत)',
    emergencyCall181: '181 वर कॉल करा (महिला मदत)',
    languageSyncBadge: 'मराठीत उत्तर देत आहे',
  },
  hi: {
    badge: 'सखी बोलने वाला मददगार',
    title: 'सखी AI से बात करें',
    subtitle:
      'कोई भी सवाल आसान हिंदी में बोलकर या लिखकर पूछें। पिंपरी-चिंचवड और पुणे के अस्पताल, जन औषधि दुकान, बचत गट, काम और वेबसाइट के हर हिस्से की पूरी जानकारी मेरे पास है — मैं आपको सीधे वहाँ ले जाऊंगी।',
    voiceReplyOn: 'आवाज़ में जवाब: चालू',
    voiceReplyOff: 'आवाज़ में जवाब: बंद',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listeningNow: 'सुन रहे हैं... हिंदी में बोलें',
    stopListening: 'माइक रोकें',
    inputPlaceholder: 'पिंपरी/पुणे अस्पताल, सस्ती दवा, काम या कोई भी सवाल पूछें...',
    sendLabel: 'भेजें',
    thinkingText: 'सखी AI पुणे, पिंपरी और वेबसाइट की पक्की जानकारी देख रही है...',
    listenBtn: 'सुनें',
    stopAudioBtn: 'रोकें',
    takeMeThereHint: 'सीधे उस पेज पर जाने के लिए दबाएं:',
    starterTitle: 'आम सवाल — पूछने के लिए किसी पर भी दबाएं:',
    welcomeText:
      'नमस्ते बहन! मैं सखी AI हूँ। आप नीचे माइक दबाकर हिंदी में बोल सकती हैं या कोई सवाल चुन सकती हैं। पिंपरी-चिंचवड या पुणे में सरकारी अस्पताल, सस्ती जन औषधि दुकान, बचत गट या फर्जी WhatsApp मेसेज जांचना — मैं आसान हिंदी में जवाब दूंगी और सीधे सही पेज खोल दूंगी।',
    welcomeSpoken:
      'नमस्ते बहन! मैं सखी AI हूँ। माइक दबाकर हिंदी में बोलें या नीचे दिया कोई भी सवाल चुनें।',
    starters: [
      'पिंपरी-चिंचवड में मुफ़्त सरकारी अस्पताल कहाँ है?',
      'पिंपरी या पुणे में सस्ती जन औषधि दुकान दिखाएं',
      'फर्जी WhatsApp जॉब मेसेज कैसे जांचें?',
      'पुणे व पिंपरी में बचत गट या मुफ़्त RSETI ट्रेनिंग कहाँ है?',
    ],
    defaultActions: [
      { label: 'पिंपरी व पुणे अस्पताल नक्शे पर देखें', tab: 'map', mapCategory: 'clinic_aam' },
      { label: 'महिला डॉक्टर से बात करें', tab: 'ask', askSub: 'video' },
      { label: '60-सेकंड काम कार्ड बनाएं', tab: 'livelihood', livelihoodSub: 'kaam' },
    ],
    errorMsg: 'नेटवर्क थोड़ा धीमा था। कृपया फिर से भेजें दबाएं या नीचे का बटन चुनें।',
    emergencyCall112: '112 पर कॉल करें (तुरंत मदद)',
    emergencyCall181: '181 पर कॉल करें (महिला हेल्पलाइन)',
    languageSyncBadge: 'हिंदी में जवाब दे रही है',
  },
};

function createWelcomeBubble(language: LanguageCode): ChatBubble {
  const c = CHAT_COPY[language];
  return {
    id: `welcome-${language}`,
    role: 'assistant',
    text: c.welcomeText,
    spokenSummary: c.welcomeSpoken,
    actions: c.defaultActions,
    followUps: c.starters,
  };
}

export function SakhiAiChatTab({
  language,
  onNavigate,
  onLogChatInteraction,
}: SakhiAiChatTabProps) {
  const c = CHAT_COPY[language];
  const [messages, setMessages] = useState<ChatBubble[]>(() => [createWelcomeBubble(language)]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const stopMicRef = useRef<(() => void) | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Automatically sync welcome greeting & language when user toggles EN / मराठी / हिन्दी
  useEffect(() => {
    stopSpeaking();
    setSpeakingId(null);
    setVoiceError(null);
    setMessages((prev) => {
      const hasUserTurns = prev.some((m) => m.role === 'user');
      if (!hasUserTurns) {
        return [createWelcomeBubble(language)];
      }
      // Keep conversation but append a clean notice bubble in the new active language
      const switchMsg: ChatBubble = {
        id: `lang-sync-${language}-${Date.now()}`,
        role: 'assistant',
        text: c.welcomeText,
        spokenSummary: c.welcomeSpoken,
        actions: c.defaultActions,
        followUps: c.starters,
      };
      return [...prev, switchMsg];
    });
  }, [language, c.welcomeText, c.welcomeSpoken, c.defaultActions, c.starters]);

  useEffect(() => {
    if (messages.length > 1 || isLoading) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleSpeakBubble = (id: string, textToRead: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    const ok = speakText(textToRead, language, () => setSpeakingId(null));
    if (!ok) {
      setSpeakingId(null);
    }
  };

  const sendMessage = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    stopSpeaking();
    setSpeakingId(null);
    setVoiceError(null);
    setInputText('');

    const userMsg: ChatBubble = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => !m.id.startsWith('welcome-') && !m.id.startsWith('lang-sync-'))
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
          language,
          activeTab: 'chat',
          history: nextHistory,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as SakhiChatResponse;
      const assistantId = `ai-${Date.now()}`;
      const assistantBubble: ChatBubble = {
        id: assistantId,
        role: 'assistant',
        text: data.reply,
        spokenSummary: data.spoken_summary || data.reply,
        urgentRedFlag: data.urgent_red_flag,
        actions: data.suggested_actions,
        followUps: data.follow_up_prompts,
        sourceMode: data.source_mode,
      };

      setMessages((prev) => [...prev, assistantBubble]);

      if (autoSpeak) {
        setSpeakingId(assistantId);
        speakText(data.spoken_summary || data.reply, language, () => setSpeakingId(null));
      }
    } catch {
      const errId = `err-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: errId,
          role: 'assistant',
          text: c.errorMsg,
          actions: c.defaultActions,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopMicRef.current?.();
      stopMicRef.current = null;
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setSpeakingId(null);
    setVoiceError(null);
    setIsListening(true);

    stopMicRef.current = startVoiceCapture({
      language,
      onResult: (transcript) => {
        setIsListening(false);
        stopMicRef.current = null;
        void sendMessage(transcript);
      },
      onEnd: () => {
        setIsListening(false);
        stopMicRef.current = null;
      },
      onError: (msg) => {
        setVoiceError(msg);
        setIsListening(false);
        stopMicRef.current = null;
      },
    });
  };

  const handleJumpAction = (action: SakhiChatNavAction) => {
    stopSpeaking();
    setSpeakingId(null);
    onNavigate({
      tab: action.tab,
      askSub: action.askSub,
      livelihoodSub: action.livelihoodSub,
      mapCategory: action.mapCategory,
      mapPinId: action.mapPinId,
    });
  };

  const voiceSupported = isSpeechRecognitionSupported();

  return (
    <div className="max-w-[1040px] mx-auto px-3 sm:px-6 py-3 sm:py-5 pb-24 lg:pb-10">
      <section className="bg-paper-white rounded-[12px] border border-forest-canopy/12 overflow-hidden flex flex-col">
        {/* Compact Dark-Green Luxury Header Bar (Fits Mobile + Desktop Without Pushing Mic Below Fold) */}
        <div className="bg-forest-canopy text-paper-white px-4 sm:px-7 py-3.5 sm:py-5 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-paper-white/80">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{c.badge}</span>
              <span className="opacity-50">·</span>
              <span className="truncate">{c.languageSyncBadge}</span>
            </div>
            <h1 className="text-[22px] sm:text-[30px] font-light leading-tight tracking-tight">
              {c.title}
            </h1>
            <p className="hidden sm:block text-xs sm:text-sm text-paper-white/85 max-w-2xl leading-relaxed">
              {c.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) {
                stopSpeaking();
                setSpeakingId(null);
              }
              setAutoSpeak((v) => !v);
            }}
            aria-pressed={autoSpeak}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 min-h-[42px] rounded-[4px] bg-paper-white/12 border border-paper-white/25 text-paper-white text-xs sm:text-sm font-medium hover:bg-paper-white/20 transition-calm shrink-0 cursor-pointer"
          >
            {autoSpeak ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{autoSpeak ? c.voiceReplyOn : c.voiceReplyOff}</span>
            <span className="sm:hidden">{autoSpeak ? c.listenBtn : c.stopAudioBtn}</span>
          </button>
        </div>

        {/* Conversation Thread (Viewport-Sized So Composer Stays Completely Above Mobile Dock) */}
        <div
          aria-live="polite"
          className="p-3.5 sm:p-5 space-y-4 bg-canvas-ivory/60 h-[calc(100dvh-385px)] sm:h-[400px] min-h-[220px] overflow-y-auto"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSpeakingThis = speakingId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-[10px] p-4 sm:p-5 space-y-3.5 ${
                    isUser
                      ? 'bg-forest-canopy text-paper-white'
                      : 'bg-paper-white text-forest-canopy border border-forest-canopy/12'
                  }`}
                >
                  {/* Emergency Banner inside Chat if Red Flag detected */}
                  {!isUser && msg.urgentRedFlag && (
                    <div className="bg-red-50 border border-red-200 rounded-[6px] p-3.5 space-y-2.5">
                      <div className="flex items-center gap-2 text-red-900 font-semibold text-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>112 / 181</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href="tel:112"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] bg-red-700 text-paper-white text-xs sm:text-sm font-medium"
                        >
                          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{c.emergencyCall112}</span>
                        </a>
                        <a
                          href="tel:181"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] bg-paper-white border border-red-300 text-red-900 text-xs sm:text-sm font-medium"
                        >
                          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{c.emergencyCall181}</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Main Reply Text */}
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed whitespace-pre-line ${
                        isUser ? 'text-paper-white' : 'text-forest-canopy'
                      }`}
                    >
                      {msg.text}
                    </p>

                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleSpeakBubble(msg.id, msg.spokenSummary || msg.text)}
                        aria-label={isSpeakingThis ? c.stopAudioBtn : c.listenBtn}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] text-xs font-medium border shrink-0 transition-calm cursor-pointer ${
                          isSpeakingThis
                            ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                            : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/15 hover:border-forest-canopy'
                        }`}
                      >
                        {isSpeakingThis ? (
                          <Square className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isSpeakingThis ? c.stopAudioBtn : c.listenBtn}</span>
                      </button>
                    )}
                  </div>

                  {/* Direct One-Tap Navigation Buttons ("Take me right there") */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="pt-2 border-t border-forest-canopy/10 space-y-2">
                      <p className="text-[11px] font-medium text-quiet-gray">
                        {c.takeMeThereHint}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.actions.map((action, idx) => (
                          <button
                            key={`${msg.id}-act-${idx}`}
                            type="button"
                            onClick={() => handleJumpAction(action)}
                            className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-[4px] bg-forest-canopy text-paper-white text-xs sm:text-sm font-medium hover:bg-forest-canopy/90 transition-calm cursor-pointer"
                          >
                            {action.tab === 'map' ? (
                              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>{action.label}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Tappable Follow-Up Prompts */}
                  {!isUser && msg.followUps && msg.followUps.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {msg.followUps.map((prompt) => (
                        <button
                          key={`${msg.id}-fu-${prompt}`}
                          type="button"
                          disabled={isLoading}
                          onClick={() => void sendMessage(prompt)}
                          className="text-left px-3 py-2 min-h-[38px] rounded-[4px] bg-canvas-ivory border border-forest-canopy/14 text-xs text-moss-ink hover:border-forest-canopy hover:text-forest-canopy transition-calm cursor-pointer disabled:opacity-50"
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

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-paper-white border border-forest-canopy/12 rounded-[10px] px-4 py-3.5 text-sm text-moss-ink inline-flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-forest-canopy animate-pulse" />
                <span>{c.thinkingText}</span>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Voice + Text Composer Bar (Always Visible On-Screen with Big Rural-Friendly Tap Targets) */}
        <div className="bg-paper-white border-t border-forest-canopy/12 p-3 sm:p-4 space-y-2">
          {voiceError && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-[4px] px-3 py-2">
              {voiceError}
            </p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputText);
            }}
            className="flex items-center gap-2"
          >
            {/* Prominent Big Dark-Green Voice Mic Button */}
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={!voiceSupported && !isListening}
              aria-label={isListening ? c.stopListening : c.tapToSpeak}
              className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 min-h-[48px] rounded-[4px] text-xs sm:text-sm font-medium transition-calm shrink-0 cursor-pointer disabled:opacity-50 ${
                isListening
                  ? 'bg-red-700 text-paper-white'
                  : 'bg-forest-canopy text-paper-white hover:bg-forest-canopy/90'
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isListening ? c.stopListening : c.tapToSpeak}
              </span>
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isListening ? c.listeningNow : c.inputPlaceholder}
              aria-label={c.inputPlaceholder}
              className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[48px] rounded-[4px] bg-canvas-ivory border border-forest-canopy/15 text-sm sm:text-base text-forest-canopy focus:bg-paper-white focus:outline-none focus:border-forest-canopy"
            />

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              aria-label={c.sendLabel}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-xs sm:text-sm font-medium hover:opacity-90 transition-calm shrink-0 cursor-pointer disabled:opacity-45"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{c.sendLabel}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
