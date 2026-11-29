import { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  HeartHandshake,
  Loader2,
  MapPin,
  Mic,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Video,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type {
  DoctorPrepResponse,
  LanguageCode,
  LifeStageKey,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { VERIFIED_HELPLINES } from '../../data/verifiedDirectory';
import { speakText, startVoiceCapture, stopSpeaking } from '../../utils/speech';
import { VoiceWaveformIndicator } from '../common/VoiceWaveformIndicator';

interface NonDiagnosticShieldProps {
  language: LanguageCode;
  lifeStage: LifeStageKey;
  onSaveQuestionsToVault: (title: string, questions: string[], notesSummary: string) => void;
  onJumpToVideoDoctors: () => void;
  onJumpToMap: () => void;
  onLogZeroPii: (category: string) => void;
}

const SUPPORT_UI_COPY: Record<
  LanguageCode,
  {
    crisisBadge: string;
    emotionalBadge: string;
    crisisHeadingStart: string;
    crisisHeadingAccent: string;
    emotionalHeadingStart: string;
    emotionalHeadingAccent: string;
    listenComfortBtn: string;
    stopComfortBtn: string;
    pauseHeading: string;
    startBreatheBtn: string;
    stopBreatheBtn: string;
    breatheDone: string;
    breatheIn: string;
    breatheHold: string;
    breatheOut: string;
    whyKeepConsultingHeading: string;
    safeStepsHeading: string;
    wordsToSayHeading: string;
    wordsToSayHint: string;
    copyScriptBtn: string;
    copiedScriptBtn: string;
    readScriptBtn: string;
    counselorQuestionsHeading: string;
    helplinesHeading: string;
    helplinesSub: string;
    callNowLabel: string;
    emotionalChipLabel: string;
    emotionalChipText: string;
    crisisChipLabel: string;
    crisisChipText: string;
  }
> = {
  en: {
    crisisBadge: 'IMMEDIATE COMPASSIONATE SUPPORT · 24X7 FREE HELPLINES',
    emotionalBadge: 'MENTAL TRAUMA & TENSION SUPPORT · ZERO JUDGMENT',
    crisisHeadingStart: 'Please pause — ',
    crisisHeadingAccent: 'you are not alone',
    emotionalHeadingStart: 'A calm space to ',
    emotionalHeadingAccent: 'lighten the weight',
    listenComfortBtn: 'Listen to 30s Calm Voice Guide',
    stopComfortBtn: 'Stop Voice Guide',
    pauseHeading: 'Pause & Breathe (60 Seconds)',
    startBreatheBtn: 'Start 60s Calm Breathing',
    stopBreatheBtn: 'Pause Timer',
    breatheDone: '60 seconds complete. Take one quiet sip of water whenever ready.',
    breatheIn: 'Breathe in slowly (4s)',
    breatheHold: 'Hold gently (4s)',
    breatheOut: 'Breathe out slowly (6s)',
    whyKeepConsultingHeading: 'Why Continuing Human Support Helps',
    safeStepsHeading: 'Immediate Safe Steps (One at a Time)',
    wordsToSayHeading: 'Exact Words You Can Read Aloud',
    wordsToSayHint: 'Use these exact words when calling 14416 or speaking to a doctor / ASHA didi:',
    copyScriptBtn: 'Copy Script',
    copiedScriptBtn: 'Copied',
    readScriptBtn: 'Read Aloud',
    counselorQuestionsHeading: 'Gentle Questions for a Counselor or Doctor',
    helplinesHeading: 'Free, Confidential 24x7 Human Helplines',
    helplinesSub: 'Tap any number to call directly — no login, no fees, private in EN / मराठी / हिन्दी.',
    callNowLabel: 'Call Now',
    emotionalChipLabel: 'Heavy tension & fear of consulting',
    emotionalChipText:
      'I am carrying heavy mental tension and trauma, and I feel scared and want to stop consulting my doctor.',
    crisisChipLabel: 'Overwhelmed — need immediate help',
    crisisChipText: 'I have too much tension and feel like taking a wrong step.',
  },
  mr: {
    crisisBadge: 'तातडीचा भावनिक आधार · २४x७ मोफत हेल्पलाईन',
    emotionalBadge: 'मानसिक ताण व भीतीसाठी शांत आधार',
    crisisHeadingStart: 'कृपया थांबा — ',
    crisisHeadingAccent: 'तुम्ही एकट्या नाही आहात',
    emotionalHeadingStart: 'मनाचा भार ',
    emotionalHeadingAccent: 'हलका करण्यासाठी आधार',
    listenComfortBtn: '३० सेकंद शांत आवाज ऐका',
    stopComfortBtn: 'आवाज थांबवा',
    pauseHeading: '६० सेकंद थांबा आणि श्वास घ्या',
    startBreatheBtn: '६० सेकंद शांत श्वास सुरू करा',
    stopBreatheBtn: 'थांबवा',
    breatheDone: '६० सेकंद पूर्ण झाले. कृपया एक घोट पाणी प्या.',
    breatheIn: 'हळू श्वास आत घ्या (४ सेकंद)',
    breatheHold: 'शांतपणे थांबवा (४ सेकंद)',
    breatheOut: 'हळू श्वास बाहेर सोडा (६ सेकंद)',
    whyKeepConsultingHeading: 'डॉक्टर किंवा समुपदेशकाशी बोलणे का थांबवू नये?',
    safeStepsHeading: 'आत्ताची सुरक्षित पावले (एक-एक करून)',
    wordsToSayHeading: 'फोनवर किंवा डॉक्टरांना थेट वाचून दाखवण्याचे शब्द',
    wordsToSayHint: '14416 वर फोन करताना किंवा आशा ताई / डॉक्टरांशी बोलताना हे शब्द वाचा:',
    copyScriptBtn: 'कॉपी करा',
    copiedScriptBtn: 'कॉपी झाले',
    readScriptBtn: 'ऐका',
    counselorQuestionsHeading: 'समुपदेशक किंवा डॉक्टरांना विचारण्यासाठी सोपे प्रश्न',
    helplinesHeading: 'मोफत व गोपनीय २४x७ मानवी हेल्पलाईन',
    helplinesSub: 'कोणत्याही नंबरवर क्लिक करून लगेच कॉल करा — मराठीत मोफत व गोपनीय.',
    callNowLabel: 'आता कॉल करा',
    emotionalChipLabel: 'खूप टेन्शन व डॉक्टरांची भीती',
    emotionalChipText: 'मला खूप टेन्शन आणि मानसिक ताण आहे, डॉक्टरांकडे जायची भीती वाटते.',
    crisisChipLabel: 'तातडीची भावनिक मदत हवी',
    crisisChipText: 'मला खूप टेन्शन आलंय आणि चुकीचं पाऊल उचलावं असं वाटतंय.',
  },
  hi: {
    crisisBadge: 'त्वरित भावनात्मक सहारा · 24x7 मुफ़्त हेल्पलाइन',
    emotionalBadge: 'मानसिक तनाव व डर के लिए शांत सहारा',
    crisisHeadingStart: 'कृपया रुकें — ',
    crisisHeadingAccent: 'आप अकेली नहीं हैं',
    emotionalHeadingStart: 'मन का बोझ ',
    emotionalHeadingAccent: 'हल्का करने का सुरक्षित सहारा',
    listenComfortBtn: '30 सेकंड शांत आवाज़ सुनें',
    stopComfortBtn: 'आवाज़ रोकें',
    pauseHeading: '60 सेकंड रुकें और धीरे सांस लें',
    startBreatheBtn: '60 सेकंड शांत सांस शुरू करें',
    stopBreatheBtn: 'रोकें',
    breatheDone: '60 सेकंड पूरे हुए। कृपया एक घूंट पानी पिएं।',
    breatheIn: 'धीरे सांस अंदर लें (4 सेकंड)',
    breatheHold: 'आराम से रोकें (4 सेकंड)',
    breatheOut: 'धीरे सांस बाहर छोड़ें (6 सेकंड)',
    whyKeepConsultingHeading: 'डॉक्टर या काउंसलर से बात करना क्यों बंद न करें?',
    safeStepsHeading: 'अभी के सुरक्षित कदम (एक-एक करके)',
    wordsToSayHeading: 'कॉल या डॉक्टर से बोलने के आसान शब्द',
    wordsToSayHint: '14416 पर कॉल करते समय या आशा दीदी / डॉक्टर से बात करते समय ये शब्द पढ़ें:',
    copyScriptBtn: 'कॉपी करें',
    copiedScriptBtn: 'कॉपी हुआ',
    readScriptBtn: 'सुनें',
    counselorQuestionsHeading: 'काउंसलर या डॉक्टर से पूछने के सरल सवाल',
    helplinesHeading: 'निःशुल्क और गोपनीय 24x7 हेल्पलाइन',
    helplinesSub: 'सीधे कॉल करने के लिए नंबर पर टैप करें — हिंदी, मराठी और अंग्रेज़ी में मुफ़्त।',
    callNowLabel: 'अभी कॉल करें',
    emotionalChipLabel: 'बहुत तनाव व डॉक्टर से डर',
    emotionalChipText: 'मुझे बहुत तनाव और घबराहट है, डॉक्टर के पास जाने से डर लग रहा है।',
    crisisChipLabel: 'तुरंत भावनात्मक मदद चाहिए',
    crisisChipText: 'मेरे मन में बहुत तनाव है और गलत कदम उठाने का मन हो रहा है।',
  },
};

export function NonDiagnosticShield({
  language,
  lifeStage,
  onSaveQuestionsToVault,
  onJumpToVideoDoctors,
  onJumpToMap,
  onLogZeroPii,
}: NonDiagnosticShieldProps) {
  const t = UI_STRINGS[language];
  const ta = TABS_STRINGS[language].ask;
  const sc = SUPPORT_UI_COPY[language];

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState<'main' | 'comfort' | 'script' | null>(null);
  const [voiceNote, setVoiceNote] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<DoctorPrepResponse | null>(null);
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Interactive 60-second grounding timer for crisis & emotional support modes
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(60);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setBreathSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const elapsedBreath = 60 - breathSecondsLeft;
  const breathCyclePos = elapsedBreath % 14;
  const breathPhaseLabel =
    breathSecondsLeft === 0
      ? sc.breatheDone
      : breathCyclePos < 4
        ? sc.breatheIn
        : breathCyclePos < 8
          ? sc.breatheHold
          : sc.breatheOut;

  const handleToggleBreathing = () => {
    if (breathingActive) {
      setBreathingActive(false);
      return;
    }
    setBreathSecondsLeft(60);
    setBreathingActive(true);
  };

  const handleSubmit = async (customQuery?: string) => {
    const activeText = (customQuery ?? query).trim();
    if (activeText.length < 2) {
      setError(ta.prepErrorEmpty);
      return;
    }
    setError('');
    setSavedConfirmed(false);
    setCopiedScript(false);
    setBreathingActive(false);
    setBreathSecondsLeft(60);
    setLoading(true);
    stopSpeaking();
    setSpeaking(false);
    setSpeakingTarget(null);

    try {
      const res = await fetch('/api/doctor-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: activeText,
          language,
          lifeStage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || ta.prepErrorFail);
      } else {
        const typed = data as DoctorPrepResponse;
        setResult(typed);
        onLogZeroPii(
          typed.response_mode === 'crisis_intervention'
            ? 'crisis_support_helpline'
            : typed.response_mode === 'emotional_support'
              ? 'emotional_support_prep'
              : typed.urgent_red_flag
                ? 'emergency_helpline'
                : 'doctor_visit_prep'
        );
      }
    } catch {
      setError(ta.prepErrorNetwork);
    } finally {
      setLoading(false);
    }
  };

  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const [detectedLang, setDetectedLang] = useState<LanguageCode>(language);

  const handleVoiceInput = () => {
    setVoiceNote('');
    setDetectedLang(language);
    setListening(true);
    startVoiceCapture({
      language,
      onInterim: (_txt, detLang) => {
        if (detLang) setDetectedLang(detLang);
      },
      onWaveform: (bars) => setWaveformBars(bars),
      onResult: (transcript, detLang) => {
        if (detLang) setDetectedLang(detLang);
        setQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      onEnd: () => {
        setListening(false);
        setWaveformBars([]);
      },
      onError: (msg) => setVoiceNote(msg),
    });
  };

  const handleSpeakText = (target: 'main' | 'comfort' | 'script', textToRead: string) => {
    if (speaking && speakingTarget === target) {
      stopSpeaking();
      setSpeaking(false);
      setSpeakingTarget(null);
      return;
    }
    stopSpeaking();
    setSpeaking(true);
    setSpeakingTarget(target);
    speakText(textToRead, language, () => {
      setSpeaking(false);
      setSpeakingTarget(null);
    });
  };

  const handleListenAudio = () => {
    if (!result) return;
    const textToRead = [
      result.urgent_red_flag ? result.urgent_action_message : '',
      result.topic_title,
      ...result.plain_language_explainer,
      ...result.questions_for_doctor,
    ]
      .filter(Boolean)
      .join('. ');
    handleSpeakText('main', textToRead);
  };

  const handleCopyScript = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      setCopiedScript(false);
    }
  };

  const isMentalSupportMode = Boolean(
    result &&
      (result.response_mode === 'crisis_intervention' ||
        result.response_mode === 'emotional_support') &&
      result.support_card
  );
  const isCrisisMode = result?.response_mode === 'crisis_intervention';

  return (
    <div className="space-y-6">
      {/* Input Card */}
      <div className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ta.shieldBadge}</span>
            </div>
            <h2 className="text-xl font-medium text-forest-canopy">{ta.prepHeading}</h2>
          </div>

          <button
            type="button"
            onClick={handleVoiceInput}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[48px] rounded-[4px] font-medium text-sm whitespace-nowrap shrink-0 cursor-pointer transition-calm ${
              listening
                ? 'bg-emergency-red text-paper-white'
                : 'bg-forest-canopy text-paper-white hover:opacity-90'
            }`}
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>{listening ? t.voiceListening : `${t.voiceSpeak} ${ta.speakLangBtn}`}</span>
          </button>
        </div>

        <p className="text-sm text-moss-ink">{ta.prepDisclaimer}</p>

        <VoiceWaveformIndicator
          active={listening}
          bars={waveformBars}
          language={language}
          detectedLanguage={detectedLang}
          compact
        />

        <textarea
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ta.prepPlaceholder}
          aria-label={ta.prepHeading}
          className="w-full px-4 py-3 bg-paper-white border border-forest-canopy/15 rounded-[4px] text-base text-forest-canopy focus:outline-none focus:border-forest-canopy"
        />

        {voiceNote && <p className="text-xs text-moss-ink">{voiceNote}</p>}
        {error && <p className="text-sm text-emergency-red">{error}</p>}

        {/* Quick 1-Tap Demo, Mental Support & Guardrail Test Prompts */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-quiet-gray">{ta.quickExamplesLabel}</span>
          {ta.samplePrompts.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setQuery(item.text);
                void handleSubmit(item.text);
              }}
              className="px-3 py-1.5 rounded-[4px] bg-paper-white border border-forest-canopy/15 text-xs font-medium text-forest-canopy hover:border-forest-canopy/40 cursor-pointer transition-calm"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setQuery(sc.emotionalChipText);
              void handleSubmit(sc.emotionalChipText);
            }}
            className="px-3 py-1.5 rounded-[4px] bg-[#f5fff9] border border-[#035748]/30 text-xs font-medium text-[#035748] hover:border-[#035748] cursor-pointer transition-calm"
          >
            {sc.emotionalChipLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery(sc.crisisChipText);
              void handleSubmit(sc.crisisChipText);
            }}
            className="px-3 py-1.5 rounded-[4px] bg-[#013126] text-[#58eda2] border border-[#013126] text-xs font-medium hover:bg-[#035748] cursor-pointer transition-calm"
          >
            {sc.crisisChipLabel}
          </button>
        </div>

        <div className="pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-base tracking-[-0.36px] hover:opacity-90 disabled:opacity-50 cursor-pointer transition-calm"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? ta.prepLoadingBtn : ta.prepSubmitBtn}</span>
          </button>
        </div>
      </div>

      {/* SPECIALIZED MENTAL TRAUMA, TENSION & CRISIS PREVENTION SUPPORT CARD */}
      {result && isMentalSupportMode && result.support_card && (
        <div
          role={isCrisisMode ? 'alert' : 'region'}
          aria-label={result.topic_title}
          className="space-y-4"
        >
          {/* Compassionate Header Banner (Forest Canopy on Crisis, Pine Panel on Emotional Support) */}
          <div
            className={`rounded-[12px] p-5 sm:p-7 space-y-5 border ${
              isCrisisMode
                ? 'bg-[#013126] text-[#ede9e3] border-[#58eda2]/40'
                : 'bg-[#035748] text-[#ede9e3] border-[#58eda2]/25'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#013126]/70 border border-[#58eda2]/35 text-[11px] font-semibold uppercase tracking-wider text-[#58eda2]">
                  <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isCrisisMode ? sc.crisisBadge : sc.emotionalBadge}</span>
                </div>

                <h3 className="text-2xl sm:text-[30px] font-light leading-[1.15] text-[#ede9e3]">
                  {isCrisisMode ? sc.crisisHeadingStart : sc.emotionalHeadingStart}
                  <span className="editorial-accent text-[#58eda2]">
                    {isCrisisMode ? sc.crisisHeadingAccent : sc.emotionalHeadingAccent}
                  </span>
                </h3>

                <p className="text-sm sm:text-base text-[#ede9e3]/92 leading-relaxed">
                  {result.support_card.warm_opening}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="tel:14416"
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-[#58eda2] text-[#013126] text-sm font-semibold hover:opacity-95 transition-calm"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>14416 · Tele-MANAS</span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    handleSpeakText('comfort', result.support_card!.audio_comfort_script)
                  }
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] border border-[#ede9e3]/35 bg-[#013126]/55 text-[#ede9e3] text-sm font-medium hover:bg-[#013126] transition-calm cursor-pointer"
                >
                  {speaking && speakingTarget === 'comfort' ? (
                    <VolumeX className="w-4 h-4 text-[#58eda2]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#58eda2]" aria-hidden="true" />
                  )}
                  <span>
                    {speaking && speakingTarget === 'comfort'
                      ? sc.stopComfortBtn
                      : sc.listenComfortBtn}
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive 60-Second Pause & Breathe Grounding Bar */}
            <div className="rounded-[8px] bg-[#013126]/65 border border-[#ede9e3]/18 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Wind className="w-5 h-5 text-[#58eda2] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#58eda2]">
                    {sc.pauseHeading}
                  </p>
                  <p className="text-sm text-[#ede9e3]/88 leading-relaxed">
                    {breathingActive || breathSecondsLeft === 0
                      ? breathPhaseLabel
                      : result.support_card.pause_and_breathe_note}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {(breathingActive || breathSecondsLeft < 60) && (
                  <span className="px-3 py-2 rounded-[4px] bg-[#035748] text-[#58eda2] font-mono text-base font-semibold tabular-nums">
                    {breathSecondsLeft}s
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleToggleBreathing}
                  className="px-4 py-2.5 min-h-[44px] rounded-[4px] bg-[#ede9e3] text-[#013126] text-xs sm:text-sm font-semibold hover:bg-[#f5fff9] transition-calm cursor-pointer whitespace-nowrap"
                >
                  {breathingActive ? sc.stopBreatheBtn : sc.startBreatheBtn}
                </button>
              </div>
            </div>
          </div>

          {/* 1-Tap Verified Helplines Grid (Pinned Immediately Below Header on Crisis) */}
          <div className="rounded-[8px] bg-[#ede9e3] border border-[#013126]/14 p-5 space-y-3">
            <div className="space-y-0.5">
              <h4 className="text-base font-semibold text-[#013126]">{sc.helplinesHeading}</h4>
              <p className="text-xs text-[#013126]/75">{sc.helplinesSub}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {result.support_card.helplines.map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className={`rounded-[8px] p-4 border flex flex-col justify-between gap-2.5 transition-calm ${
                    h.number === '14416'
                      ? 'bg-[#f5fff9] border-[#028c74] hover:bg-[#e7e0d7]/60'
                      : 'bg-[#f5fff9] border-[#013126]/14 hover:border-[#028c74]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl font-semibold text-[#013126] tabular-nums leading-none">
                        {h.number}
                      </span>
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#028c74] text-[#f5fff9] text-[11px] font-medium">
                        {sc.callNowLabel}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#013126]">{h.name}</p>
                    <p className="text-xs text-[#013126]/72 leading-relaxed">{h.note}</p>
                  </div>
                  <p className="text-[11px] font-medium text-[#035748] pt-1 border-t border-[#013126]/10">
                    {h.availability}
                  </p>
                </a>
              ))}
            </div>
          </div>

          {/* Why Not to Stop Consulting + Words You Can Say */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-[8px] bg-[#f5fff9] border border-[#013126]/14 p-5 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#035748]">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{sc.whyKeepConsultingHeading}</span>
              </div>
              <p className="text-sm sm:text-[15px] text-[#013126] leading-relaxed">
                {result.support_card.why_not_to_stop_help}
              </p>
              <p className="text-xs text-[#013126]/70 pt-2 border-t border-[#013126]/10">
                {result.non_diagnostic_notice}
              </p>
            </div>

            <div className="rounded-[8px] bg-[#e7e0d7] border border-[#013126]/14 p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#035748]">
                  {sc.wordsToSayHeading}
                </h4>
                <p className="text-xs text-[#013126]/75">{sc.wordsToSayHint}</p>
                <blockquote className="rounded-[6px] bg-[#f5fff9] border-l-4 border-[#028c74] px-4 py-3 text-sm sm:text-[15px] font-medium text-[#013126] leading-relaxed">
                  {result.support_card.words_to_say_script}
                </blockquote>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyScript(result.support_card!.words_to_say_script)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] bg-[#013126] text-[#ede9e3] text-xs font-medium hover:bg-[#035748] transition-calm cursor-pointer"
                >
                  {copiedScript ? (
                    <Check className="w-3.5 h-3.5 text-[#58eda2]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedScript ? sc.copiedScriptBtn : sc.copyScriptBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSpeakText('script', result.support_card!.words_to_say_script)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] border border-[#013126]/25 bg-[#ede9e3] text-[#013126] text-xs font-medium hover:bg-[#f5fff9] transition-calm cursor-pointer"
                >
                  {speaking && speakingTarget === 'script' ? (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{sc.readScriptBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Immediate Safe Steps (1-4) + Counselor Questions with Save to Vault */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-[8px] bg-[#ede9e3] border border-[#013126]/14 p-5 space-y-3.5">
              <h4 className="text-base font-semibold text-[#013126]">{sc.safeStepsHeading}</h4>
              <ol className="space-y-3">
                {result.support_card.immediate_safe_steps.map((step) => (
                  <li
                    key={step.step_number}
                    className="rounded-[8px] bg-[#f5fff9] border border-[#013126]/10 p-3.5 flex items-start gap-3"
                  >
                    <span className="w-7 h-7 rounded-[4px] bg-[#035748] text-[#58eda2] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {step.step_number}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#013126]">{step.title}</p>
                      <p className="text-xs sm:text-sm text-[#013126]/80 leading-relaxed">
                        {step.instruction}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 rounded-[8px] bg-[#e7e0d7] border border-[#013126]/14 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h4 className="text-base font-semibold text-[#013126]">
                  {sc.counselorQuestionsHeading}
                </h4>
                <ol className="list-decimal list-inside space-y-2.5 text-sm text-[#013126] leading-relaxed">
                  {result.support_card.questions_for_counselor.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-[#013126]/14 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSaveQuestionsToVault(
                      result.topic_title,
                      result.support_card!.questions_for_counselor,
                      `${result.support_card!.warm_opening} ${result.support_card!.words_to_say_script}`
                    );
                    setSavedConfirmed(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-[4px] bg-[#028c74] hover:bg-[#035748] text-[#f5fff9] text-sm font-medium transition-calm cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{savedConfirmed ? ta.savedToVaultBtn : ta.saveToVaultBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={onJumpToVideoDoctors}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-[4px] bg-[#013126] hover:bg-[#035748] text-[#ede9e3] text-sm font-medium transition-calm cursor-pointer"
                >
                  <Video className="w-4 h-4 text-[#58eda2] shrink-0" aria-hidden="true" />
                  <span>{ta.talkToHumanDoctorBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STANDARD CARE PREP & PHYSICAL EMERGENCY OUTPUT */}
      {result && !isMentalSupportMode && (
        <div className="space-y-4">
          {/* Emergency Red-Flag Override (Physical Emergencies) */}
          {result.urgent_red_flag && (
            <div
              role="alert"
              className="rounded-[8px] bg-emergency-red text-paper-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">{ta.emergencyHeading}</h3>
                  <p className="text-sm sm:text-base leading-relaxed">
                    {result.urgent_action_message}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {VERIFIED_HELPLINES.map((h) => (
                  <a
                    key={h.number}
                    href={`tel:${h.number}`}
                    className="bg-paper-white text-forest-canopy rounded-[4px] p-3 flex items-center justify-between gap-2 font-medium hover:bg-linen"
                  >
                    <div>
                      <span className="text-xl font-semibold text-emergency-red tabular-nums block leading-none">
                        {h.number}
                      </span>
                      <span className="text-xs text-moss-ink">
                        {t.helplineNames[h.number as keyof typeof t.helplineNames]?.name ?? h.name}
                      </span>
                    </div>
                    <PhoneCall className="w-4 h-4 text-emergency-red shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>

              <button
                type="button"
                onClick={onJumpToMap}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white text-forest-canopy text-sm font-medium cursor-pointer"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>{ta.openEmergencyMapBtn}</span>
              </button>
            </div>
          )}

          {/* Non-Diagnostic Guardrail Triggered Banner */}
          {result.guardrail_triggered && !result.urgent_red_flag && (
            <div className="rounded-[8px] bg-forest-canopy text-paper-white p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-paper-white text-sm font-semibold">
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{ta.guardrailBannerTitle}</span>
              </div>
              <p className="text-sm text-paper-white/85 leading-relaxed">
                {result.guardrail_reason}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onJumpToVideoDoctors}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white text-forest-canopy text-sm font-medium hover:bg-linen cursor-pointer"
                >
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span>{ta.talkToHumanDoctorBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Structured Educational & Visit Prep Output */}
          <div className="bg-paper-white rounded-[8px] p-5 sm:p-6 border border-forest-canopy/12 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-forest-canopy/10 pb-4">
              <div>
                <p className="text-xs text-clinic-teal font-medium">
                  {result.non_diagnostic_notice}
                </p>
                <h3 className="text-xl sm:text-2xl font-medium text-forest-canopy mt-1">
                  {result.topic_title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleListenAudio}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-forest-canopy text-paper-white text-sm font-medium cursor-pointer"
                >
                  {speaking && speakingTarget === 'main' ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{speaking && speakingTarget === 'main' ? t.audioStop : t.audioListen}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSaveQuestionsToVault(
                      result.topic_title,
                      result.questions_for_doctor,
                      result.plain_language_explainer.join(' ')
                    );
                    setSavedConfirmed(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{savedConfirmed ? ta.savedToVaultBtn : ta.saveToVaultBtn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-clinic-teal mb-2">
                    {ta.explainerHeading}
                  </h4>
                  <ul className="space-y-2 text-sm text-moss-ink leading-relaxed">
                    {result.plain_language_explainer.map((line, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-clinic-teal font-semibold">•</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-clinic-teal mb-2">
                    {ta.whatToNoteHeading}
                  </h4>
                  <ul className="space-y-1.5 text-sm text-moss-ink">
                    {result.what_to_note_before_visit.map((item, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-clinic-teal">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-linen/70 rounded-[8px] p-5 border border-forest-canopy/10 space-y-3">
                <h4 className="text-base font-semibold text-forest-canopy">
                  {ta.questionsHeading}
                </h4>
                <ol className="list-decimal list-inside space-y-2.5 text-sm text-forest-canopy leading-relaxed">
                  {result.questions_for_doctor.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ol>
                <div className="pt-3 border-t border-forest-canopy/10 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onJumpToVideoDoctors}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-paper-white border border-forest-canopy/20 text-xs font-medium text-forest-canopy hover:border-clinic-teal cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
                    <span>{ta.joinVideoDoctorBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onJumpToMap}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-paper-white border border-forest-canopy/20 text-xs font-medium text-forest-canopy hover:border-clinic-teal cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
                    <span>{ta.findPhcBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
