import { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  FileText,
  MessageCircle,
  Mic,
  Printer,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  CareerBridgeResponse,
  KaamParichayDraft,
  LanguageCode,
  PrivateLocalVault,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { localizeDemoKaamDraft } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { speakText, startVoiceCapture, stopSpeaking } from '../../utils/speech';
import { VoiceWaveformIndicator } from '../common/VoiceWaveformIndicator';
import { buildWhatsAppUrl, formatKaamParichayWhatsApp } from '../../utils/whatsappShare';
import { BrandLogo } from '../layout/BrandLogo';

interface KaamParichayBuilderProps {
  language: LanguageCode;
  bandwidth: PrivateLocalVault['lifeStageBandwidth'];
  savedDraft?: KaamParichayDraft;
  onSaveDraft: (draft: KaamParichayDraft) => void;
  onTogglePlanStep: (index: number) => void;
  onLogPathwayStarted: (category: string) => void;
}

const DEFAULT_SAMPLES: Record<
  LanguageCode,
  { summary: string; skills: string; workType: string }
> = {
  en: {
    summary:
      'Managed home stitching, village school uniform repairs, and family budgeting for 3 years. Ready for 3-4 hours daytime local work or Bachat Gat cooperative.',
    skills: 'Tailoring, Marathi/Hindi Communication, Record Keeping',
    workType: 'Daytime local role near Palna crèche or SHG unit',
  },
  mr: {
    summary:
      'गेली 3 वर्षे घरगुती शिवणकाम, शाळेच्या गणवेशाची दुरुस्ती आणि घरचा हिशोब सांभाळला. दिवसा 3-4 तास गावाजवळ काम किंवा बचत गटात काम करायचे आहे.',
    skills: 'शिवणकाम, मराठी/हिंदी संवाद, हिशोब ठेवणे',
    workType: 'पाळणाघराजवळ दिवसाचे काम किंवा बचत गट उद्योग',
  },
  hi: {
    summary:
      'पिछले 3 साल से घर पर सिलाई, स्कूल ड्रेस की मरम्मत और घर का हिसाब संभाला। दिन में 3-4 घंटे गाँव के पास या बचत गट में काम करना चाहती हूं।',
    skills: 'सिलाई, हिंदी/मराठी बोलना, हिसाब-किताब रखना',
    workType: 'पालना घर के पास दिन का काम या बचत गट',
  },
};

export function KaamParichayBuilder({
  language,
  bandwidth,
  savedDraft,
  onSaveDraft,
  onTogglePlanStep,
  onLogPathwayStarted,
}: KaamParichayBuilderProps) {
  const t = UI_STRINGS[language];
  const tv = TABS_STRINGS[language].vault;
  const tl = TABS_STRINGS[language].livelihood;

  const effectiveDraft = localizeDemoKaamDraft(savedDraft, language);

  const [customSummary, setCustomSummary] = useState<string | null>(null);
  const [customSkills, setCustomSkills] = useState<string | null>(null);
  const [customWorkType, setCustomWorkType] = useState<string | null>(null);

  useEffect(() => {
    setCustomSummary(null);
    setCustomSkills(null);
    setCustomWorkType(null);
  }, [savedDraft?.spokenSummary]);

  const spokenSummary =
    customSummary ?? effectiveDraft?.spokenSummary ?? DEFAULT_SAMPLES[language].summary;
  const skillsInput =
    customSkills ??
    (effectiveDraft ? effectiveDraft.skills.join(', ') : DEFAULT_SAMPLES[language].skills);
  const preferredWorkType =
    customWorkType ?? effectiveDraft?.preferredWorkType ?? DEFAULT_SAMPLES[language].workType;

  const [isListening, setIsListening] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const [detectedLang, setDetectedLang] = useState<LanguageCode>(language);
  const [voiceNote, setVoiceNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [viewMode, setViewMode] = useState<'kaam_card' | 'ats_resume'>('kaam_card');
  const [sourceMode, setSourceMode] = useState<'gemini' | 'fallback' | null>(null);

  const handleVoiceSpeak = () => {
    setVoiceNote('');
    setDetectedLang(language);
    setIsListening(true);
    startVoiceCapture({
      language,
      onInterim: (_txt, detLang) => {
        if (detLang) setDetectedLang(detLang);
      },
      onWaveform: (bars) => setWaveformBars(bars),
      onResult: (transcript, detLang) => {
        if (detLang) setDetectedLang(detLang);
        setCustomSummary((prev) => {
          const base = prev ?? '';
          return base ? `${base} ${transcript}` : transcript;
        });
      },
      onEnd: () => {
        setIsListening(false);
        setWaveformBars([]);
      },
      onError: (msg) => setVoiceNote(msg),
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (spokenSummary.trim().length < 10) {
      setErrorMsg(tl.kaamErrorShort);
      return;
    }

    setLoading(true);
    try {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/career-bridge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spokenSummary: spokenSummary.trim(),
          skills,
          preferredWorkType: preferredWorkType.trim(),
          dailyFreeHours: bandwidth.dailyFreeHours,
          lifeStage: bandwidth.stage,
          deviceAccess: bandwidth.deviceAccess,
          language,
        }),
      });
      const data = (await res.json()) as CareerBridgeResponse & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || tl.kaamErrorShort);
      } else {
        setSourceMode(data.source_mode || 'fallback');
        const nextDraft: KaamParichayDraft = {
          spokenSummary: spokenSummary.trim(),
          skills: skills.length > 0 ? skills : data.transferable_strengths,
          preferredWorkType: preferredWorkType.trim(),
          generatedCardText: data.kaam_parichay_summary,
          headlineEncouragement: data.headline_encouragement,
          transferableStrengths: data.transferable_strengths,
          formalResumeBullets: data.formal_resume_bullets,
          recommendedRoles: data.recommended_roles,
          matchedSchemeTags: data.matched_scheme_tags,
          thirtyDayPlan: data.thirty_day_steps.map((s) => ({ ...s, done: false })),
        };
        onSaveDraft(nextDraft);
        onLogPathwayStarted('kaam_parichay_built');
      }
    } catch {
      setErrorMsg(tl.kaamErrorShort);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-forest-canopy/10 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tl.kaamBadge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-forest-canopy">
            {tl.kaamTitle}
          </h2>
        </div>

        <div className="bg-paper-white rounded-[4px] px-3.5 py-2 border border-forest-canopy/12 text-xs text-moss-ink">
          {tl.syncedPrefix}{' '}
          <strong className="text-forest-canopy">{tv.stageOptions[bandwidth.stage]}</strong> ·{' '}
          <strong className="text-forest-canopy">
            {bandwidth.dailyFreeHours} {tv.hrsUnit}
          </strong>{' '}
          ·{' '}
          <strong className="text-forest-canopy">
            {tv.deviceOptions[bandwidth.deviceAccess]}
          </strong>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="kaam-spoken" className="text-sm font-medium text-forest-canopy">
              {tl.kaamPromptLabel}
            </label>
            <button
              type="button"
              onClick={handleVoiceSpeak}
              disabled={isListening}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] text-xs font-medium transition-calm cursor-pointer ${
                isListening
                  ? 'bg-emergency-red text-paper-white'
                  : 'bg-forest-canopy text-paper-white hover:opacity-90'
              }`}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>{isListening ? t.voiceListening : tl.kaamSpeakBtn}</span>
            </button>
          </div>
          <VoiceWaveformIndicator
            active={isListening}
            bars={waveformBars}
            language={language}
            detectedLanguage={detectedLang}
            compact
          />
          <textarea
            id="kaam-spoken"
            rows={3}
            value={spokenSummary}
            onChange={(e) => setCustomSummary(e.target.value)}
            className="w-full px-3.5 py-3 bg-linen border border-forest-canopy/20 rounded-[4px] text-sm text-forest-canopy leading-relaxed"
            placeholder={tl.kaamPlaceholder}
          />
          {voiceNote && <p className="text-xs text-moss-ink">{voiceNote}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs font-medium text-moss-ink">{tl.kaamSkillsLabel}</span>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setCustomSkills(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[46px] bg-linen border border-forest-canopy/20 rounded-[4px] text-sm text-forest-canopy"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-moss-ink">{tl.kaamWorkTypeLabel}</span>
            <input
              type="text"
              value={preferredWorkType}
              onChange={(e) => setCustomWorkType(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[46px] bg-linen border border-forest-canopy/20 rounded-[4px] text-sm text-forest-canopy"
            />
          </label>
        </div>

        {errorMsg && <p className="text-sm text-emergency-red">{errorMsg}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Briefcase className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? tl.kaamLoadingBtn : tl.kaamBuildBtn}</span>
          </button>
          {sourceMode && (
            <span className="text-xs text-quiet-gray">
              {tl.kaamSavedLocal} ·{' '}
              {sourceMode === 'gemini' ? tl.kaamModeAi : tl.kaamModeOffline}
            </span>
          )}
        </div>
      </form>

      {/* Output Card (Pre-populated if savedDraft exists, e.g., Sunita Tai demo) */}
      {effectiveDraft && (
        <div className="space-y-5 pt-3 border-t border-forest-canopy/12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-[4px] border border-forest-canopy/15 overflow-hidden text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('kaam_card')}
                className={`px-3.5 py-2.5 min-h-[42px] cursor-pointer ${
                  viewMode === 'kaam_card'
                    ? 'bg-forest-canopy text-paper-white'
                    : 'bg-paper-white text-forest-canopy'
                }`}
              >
                {tl.kaamTabCard}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ats_resume')}
                className={`px-3.5 py-2.5 min-h-[42px] cursor-pointer ${
                  viewMode === 'ats_resume'
                    ? 'bg-forest-canopy text-paper-white'
                    : 'bg-paper-white text-forest-canopy'
                }`}
              >
                {tl.kaamTabResume}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  speakText(effectiveDraft.generatedCardText, language);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-[4px] border border-forest-canopy/20 bg-linen text-forest-canopy text-xs font-medium cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
                {t.audioListen}
              </button>
              <a
                href={buildWhatsAppUrl(undefined, formatKaamParichayWhatsApp(effectiveDraft, language))}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-[4px] bg-jade-fill text-paper-white text-xs font-medium hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                {tl.kaamShareWa}
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-[4px] border border-forest-canopy/20 bg-paper-white text-forest-canopy text-xs font-medium cursor-pointer"
              >
                <Printer className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
                {tl.kaamPrintCard}
              </button>
            </div>
          </div>

          {viewMode === 'kaam_card' ? (
            <div className="bg-linen rounded-[8px] p-5 border border-forest-canopy/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <BrandLogo variant="print" language={language} />
                {effectiveDraft.headlineEncouragement && (
                  <p className="text-sm font-medium text-clinic-teal">
                    {effectiveDraft.headlineEncouragement}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wide font-semibold text-quiet-gray">
                  {tl.kaamSummaryEyebrow}
                </p>
                <p className="text-base text-forest-canopy leading-relaxed">
                  {effectiveDraft.generatedCardText}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(effectiveDraft.transferableStrengths?.length
                  ? effectiveDraft.transferableStrengths
                  : effectiveDraft.skills
                ).map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-[4px] bg-paper-white border border-forest-canopy/15 text-xs font-medium text-forest-canopy"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-linen rounded-[8px] p-5 border border-forest-canopy/15 space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-forest-canopy">
                <FileText className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
                <h3>{tl.kaamResumeTitle}</h3>
              </div>
              <ul className="list-disc list-inside space-y-2 text-sm text-moss-ink leading-relaxed">
                {effectiveDraft.formalResumeBullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Flexible Roles */}
          {effectiveDraft.recommendedRoles && effectiveDraft.recommendedRoles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {effectiveDraft.recommendedRoles.map((role) => (
                <div
                  key={role.role_title}
                  className="bg-paper-white rounded-[8px] p-4 border border-forest-canopy/12 space-y-1.5"
                >
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-clinic-teal">
                    {role.flexibility_type}
                  </span>
                  <h4 className="text-sm font-semibold text-forest-canopy">{role.role_title}</h4>
                  <p className="text-xs text-moss-ink leading-relaxed">{role.why_it_fits}</p>
                </div>
              ))}
            </div>
          )}

          {/* Checkable 30-Day Micro-Skill Plan (Bucket A Local) */}
          {effectiveDraft.thirtyDayPlan.length > 0 && (
            <div className="bg-paper-white rounded-[8px] p-4 sm:p-5 border border-forest-canopy/15 space-y-3">
              <h3 className="text-base font-medium text-forest-canopy">
                {tl.kaamPlanTitle} ({bandwidth.dailyFreeHours} {tv.hrsUnit})
              </h3>
              <div className="space-y-2">
                {effectiveDraft.thirtyDayPlan.map((step, idx) => (
                  <button
                    key={`${step.week}-${idx}`}
                    type="button"
                    onClick={() => onTogglePlanStep(idx)}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-[8px] border transition-calm cursor-pointer ${
                      step.done
                        ? 'bg-linen/70 border-clinic-teal/30 opacity-80'
                        : 'bg-linen border-forest-canopy/12 hover:border-clinic-teal'
                    }`}
                  >
                    {step.done ? (
                      <CheckSquare className="w-5 h-5 text-clinic-teal shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-5 h-5 text-moss-ink shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-clinic-teal">
                        {step.week} · {step.focus}
                      </p>
                      <p
                        className={`text-sm ${
                          step.done ? 'line-through text-quiet-gray' : 'text-forest-canopy'
                        }`}
                      >
                        {step.action}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
