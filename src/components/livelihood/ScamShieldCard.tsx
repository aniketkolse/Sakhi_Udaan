import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mic,
  ShieldAlert,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import type { LanguageCode, ScamShieldResponse } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { speakText, startVoiceCapture, stopSpeaking } from '../../utils/speech';

interface ScamShieldCardProps {
  language: LanguageCode;
  onLogScamChecked: (verdict: 'GREEN' | 'AMBER' | 'RED') => void;
}

export function ScamShieldCard({ language, onLogScamChecked }: ScamShieldCardProps) {
  const t = UI_STRINGS[language];
  const tl = TABS_STRINGS[language].livelihood;

  const [messageText, setMessageText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<ScamShieldResponse | null>(null);

  const checkMessage = async (textToCheck: string) => {
    const trimmed = textToCheck.trim();
    setMessageText(trimmed);
    setErrorMsg('');
    if (trimmed.length < 8) {
      setErrorMsg(tl.scamErrorShort);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/scam-shield', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText: trimmed,
          language,
        }),
      });
      const data = (await res.json()) as ScamShieldResponse & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || tl.scamErrorShort);
      } else {
        setResult(data);
        onLogScamChecked(data.verdict);
      }
    } catch {
      setErrorMsg(tl.scamRedTitle);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    setIsListening(true);
    startVoiceCapture({
      language,
      onResult: (transcript) => setMessageText((prev) => (prev ? `${prev} ${transcript}` : transcript)),
      onEnd: () => setIsListening(false),
      onError: (msg) => setErrorMsg(msg),
    });
  };

  const verdictStyle =
    result?.verdict === 'RED'
      ? {
          box: 'bg-red-50 border-emergency-red',
          badge: 'bg-emergency-red text-paper-white',
          title: tl.scamRedTitle,
          Icon: ShieldAlert,
        }
      : result?.verdict === 'AMBER'
        ? {
            box: 'bg-amber-50 border-amber-600',
            badge: 'bg-amber-800 text-paper-white',
            title: tl.scamAmberTitle,
            Icon: AlertTriangle,
          }
        : {
            box: 'bg-canvas-ivory border-clinic-teal',
            badge: 'bg-forest-canopy text-paper-white',
            title: tl.scamGreenTitle,
            Icon: CheckCircle2,
          };

  return (
    <section className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tl.scamBadge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-forest-canopy">
            {tl.scamTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleVoiceInput}
          disabled={isListening}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] text-xs font-medium cursor-pointer self-start lg:self-auto ${
            isListening
              ? 'bg-emergency-red text-paper-white'
              : 'bg-forest-canopy text-paper-white hover:opacity-90'
          }`}
        >
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span>{isListening ? t.voiceListening : tl.scamSpeakBtn}</span>
        </button>
      </div>

      {/* 1-Click Demo Scam Buttons */}
      <div className="flex flex-wrap gap-2">
        {tl.scamSamples.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => void checkMessage(sample.text)}
            className="px-3 py-2 min-h-[40px] rounded-[4px] border border-forest-canopy/20 bg-linen text-forest-canopy text-xs font-medium hover:border-clinic-teal cursor-pointer"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void checkMessage(messageText);
        }}
        className="space-y-3"
      >
        <label htmlFor="scam-message-input" className="sr-only">
          {tl.scamPlaceholder}
        </label>
        <textarea
          id="scam-message-input"
          rows={3}
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          placeholder={tl.scamPlaceholder}
          className="w-full px-3.5 py-3 bg-linen border border-forest-canopy/20 rounded-[4px] text-sm text-forest-canopy"
        />

        {errorMsg && <p className="text-sm text-emergency-red">{errorMsg}</p>}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>{loading ? tl.scamScanning : tl.scamCheckBtn}</span>
        </button>
      </form>

      {result && (
        <div
          role="status"
          className={`rounded-[8px] p-5 border-2 space-y-4 ${verdictStyle.box}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] text-xs font-semibold ${verdictStyle.badge}`}
              >
                <verdictStyle.Icon className="w-4 h-4" aria-hidden="true" />
                {result.verdict}
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-forest-canopy">
                {verdictStyle.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                speakText(result.spoken_warning_script, language);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-[4px] bg-forest-canopy text-paper-white text-xs font-medium cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              {tl.scamListenBtn}
            </button>
          </div>

          <p className="text-sm text-forest-canopy leading-relaxed">{result.plain_explanation}</p>

          {result.risk_signals.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-moss-ink">
                {tl.scamSignalsHeading}
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-forest-canopy">
                {result.risk_signals.map((sig, idx) => (
                  <li key={idx}>{sig}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-paper-white rounded-[8px] p-3.5 border border-forest-canopy/12 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-clinic-teal">
              {tl.scamNextStepsHeading}
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-moss-ink">
              {result.safe_next_steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
            <p className="text-xs text-quiet-gray pt-1">
              {tl.scamReportLine} <strong>1930</strong> ·{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noreferrer"
                className="underline text-clinic-teal"
              >
                cybercrime.gov.in
              </a>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
