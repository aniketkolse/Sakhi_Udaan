import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Pill,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LanguageCode, MedicineCheckResponse } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { VERIFIED_MEDICINES } from '../../data/verifiedMedicines';
import { speakText, stopSpeaking } from '../../utils/speech';

interface VerifiedMedicinePanelProps {
  language: LanguageCode;
  onJumpToMapPharmacies: () => void;
  onLogMedicineChecked: () => void;
}

export function VerifiedMedicinePanel({
  language,
  onJumpToMapPharmacies,
  onLogMedicineChecked,
}: VerifiedMedicinePanelProps) {
  const t = UI_STRINGS[language];
  const ta = TABS_STRINGS[language].ask;

  const [query, setQuery] = useState('Ferrous Ascorbate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MedicineCheckResponse | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');

  const runLookup = async (nameToLookup?: string) => {
    const target = (nameToLookup ?? query).trim();
    if (target.length < 2) {
      setError(ta.medErrorEmpty);
      return;
    }
    setError('');
    setLoading(true);
    stopSpeaking();
    setSpeaking(false);

    try {
      const res = await fetch('/api/medicine-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicineName: target, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || ta.medErrorFail);
      } else {
        setResult(data as MedicineCheckResponse);
        onLogMedicineChecked();
      }
    } catch {
      setError(ta.medErrorFail);
    } finally {
      setLoading(false);
    }
  };

  const handleListen = () => {
    if (!result) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const script = [
      result.disclaimer,
      result.entry
        ? `${result.entry.genericSalt}. ₹${result.entry.estimatedBrandINR} vs ₹${result.entry.estimatedJanAushadhiINR} (${result.savingsPercent}%).`
        : result.localizedStorageNote,
      ...result.pharmacistChecklist,
    ].join('. ');
    setSpeaking(true);
    speakText(script, language, () => setSpeaking(false));
  };

  return (
    <div className="space-y-6">
      <div className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{ta.medBadge}</span>
          </div>
          <h2 className="text-xl font-medium text-forest-canopy">
            {ta.medHeading}
          </h2>
          <p className="text-sm text-moss-ink">
            {ta.medDesc}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runLookup();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ta.medPlaceholder}
            aria-label={ta.medPlaceholder}
            className="flex-1 px-4 py-3 min-h-[48px] bg-linen/45 border border-forest-canopy/20 rounded-[4px] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-sm whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pill className="w-4 h-4" />}
            <span>{ta.medSubmitBtn}</span>
          </button>
        </form>

        {error && <p className="text-sm text-emergency-red">{error}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-quiet-gray">{ta.medCommonLabel}</span>
          {VERIFIED_MEDICINES.map((med) => (
            <button
              key={med.id}
              type="button"
              onClick={() => {
                setQuery(med.brandExamples[0]);
                void runLookup(med.brandExamples[0]);
              }}
              className="px-3 py-1.5 rounded-[4px] bg-linen border border-forest-canopy/15 text-xs font-medium text-forest-canopy hover:border-clinic-teal cursor-pointer"
            >
              {med.brandExamples[0]} ({med.genericSalt.split('(')[0].trim()})
            </button>
          ))}
        </div>
      </div>

      {result && (
        <div className="bg-paper-white rounded-[8px] p-5 sm:p-6 border border-forest-canopy/12 space-y-5">
          <div className="p-3.5 rounded-[6px] bg-oat-paper text-sm text-forest-canopy font-medium">
            {result.disclaimer}
          </div>

          {result.matched && result.entry ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <p className="text-xs text-quiet-gray">{result.entry.category}</p>
                  <h3 className="text-xl font-semibold text-forest-canopy mt-0.5">
                    {result.entry.genericSalt}
                  </h3>
                  <p className="text-xs text-moss-ink mt-1">
                    {result.entry.brandExamples.join(', ')}
                  </p>
                </div>

                {/* Price Savings Comparison */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-linen/70 rounded-[8px] p-4 border border-forest-canopy/10">
                    <p className="text-xs text-quiet-gray">{ta.medBrandedMrp}</p>
                    <p className="text-2xl font-light text-forest-canopy tabular-nums mt-1">
                      ₹{result.entry.estimatedBrandINR}
                    </p>
                  </div>
                  <div className="bg-forest-canopy text-paper-white rounded-[8px] p-4">
                    <p className="text-xs text-paper-white/75">{ta.medJanAushadhiEst}</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <p className="text-2xl font-semibold text-paper-white tabular-nums">
                        ₹{result.entry.estimatedJanAushadhiINR}
                      </p>
                      <span className="text-xs font-medium text-paper-white/90">
                        ~{result.savingsPercent}{ta.medSavedSuffix}
                      </span>
                    </div>
                  </div>
                </div>

                {result.entry.phcFreeAvailable && (
                  <p className="text-sm font-medium text-clinic-teal flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ta.medPhcFreeNotice}</span>
                  </p>
                )}

                <p className="text-xs text-quiet-gray">
                  {t.verifiedSourceLabel}: {result.verifiedSource} · {t.lastUpdatedLabel}: {result.lastUpdatedISO}
                </p>
              </div>

              <div className="lg:col-span-6 bg-canvas-ivory rounded-[8px] p-5 border border-forest-canopy/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-forest-canopy">
                    {ta.medChecklistTitle}
                  </h4>
                  <button
                    type="button"
                    onClick={handleListen}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-forest-canopy text-paper-white text-xs font-medium cursor-pointer"
                  >
                    {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speaking ? t.audioStop : t.audioListen}</span>
                  </button>
                </div>

                <ol className="list-decimal list-inside space-y-2 text-sm text-forest-canopy leading-relaxed">
                  {result.pharmacistChecklist.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>

                <p className="text-xs text-moss-ink pt-2 border-t border-forest-canopy/10">
                  <strong>{ta.medStorageLabel}</strong> {result.localizedStorageNote}
                </p>

                <button
                  type="button"
                  onClick={onJumpToMapPharmacies}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium cursor-pointer"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>{ta.medFindPharmacyBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-forest-canopy">{result.localizedStorageNote}</p>
              <ul className="list-disc list-inside space-y-1.5 text-sm text-moss-ink">
                {result.pharmacistChecklist.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onJumpToMapPharmacies}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium cursor-pointer"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>{ta.medLocateKendraBtn}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
