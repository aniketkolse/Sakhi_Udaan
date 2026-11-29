import { useState } from 'react';
import {
  BookmarkPlus,
  Loader2,
  MapPin,
  Mic,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Video,
  Volume2,
  VolumeX,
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
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<DoctorPrepResponse | null>(null);
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const handleSubmit = async (customQuery?: string) => {
    const activeText = (customQuery ?? query).trim();
    if (activeText.length < 2) {
      setError(ta.prepErrorEmpty);
      return;
    }
    setError('');
    setSavedConfirmed(false);
    setLoading(true);
    stopSpeaking();
    setSpeaking(false);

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
        setResult(data as DoctorPrepResponse);
        onLogZeroPii(data.urgent_red_flag ? 'emergency_helpline' : 'doctor_visit_prep');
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

  const handleListenAudio = () => {
    if (!result) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const textToRead = [
      result.urgent_red_flag ? result.urgent_action_message : '',
      result.topic_title,
      ...result.plain_language_explainer,
      ...result.questions_for_doctor,
    ]
      .filter(Boolean)
      .join('. ');
    setSpeaking(true);
    speakText(textToRead, language, () => setSpeaking(false));
  };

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

        {/* Quick 1-Tap Demo & Guardrail Test Prompts */}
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
              className="px-3 py-1.5 rounded-[4px] bg-paper-white border border-forest-canopy/15 text-xs font-medium text-forest-canopy hover:border-forest-canopy/40 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-base tracking-[-0.36px] hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{loading ? ta.prepLoadingBtn : ta.prepSubmitBtn}</span>
          </button>
        </div>
      </div>

      {/* Result Card */}
      {result && (
        <div className="space-y-4">
          {/* Emergency Red-Flag Override */}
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
                  {speaking ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{speaking ? t.audioStop : t.audioListen}</span>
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
