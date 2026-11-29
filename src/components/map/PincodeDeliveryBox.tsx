import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Package,
  PhoneCall,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { LanguageCode, PincodeDeliveryResponse } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { buildWhatsAppUrl } from '../../utils/whatsappShare';

interface PincodeDeliveryBoxProps {
  defaultPincode?: string;
  language: LanguageCode;
  onLogMedicineCheck?: () => void;
}

export function PincodeDeliveryBox({
  defaultPincode = '412108',
  language,
  onLogMedicineCheck,
}: PincodeDeliveryBoxProps) {
  const t = UI_STRINGS[language];
  const tm = TABS_STRINGS[language].map;

  const [pincode, setPincode] = useState(defaultPincode);
  const [medicineName, setMedicineName] = useState('Iron + Folic Acid (IFA)');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<PincodeDeliveryResponse | null>(null);

  const runCheck = async (targetPin: string) => {
    const cleaned = targetPin.replace(/[^0-9]/g, '').slice(0, 6);
    setPincode(cleaned);
    setErrorMsg('');

    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setErrorMsg(tm.pinInvalidErr);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/pincode-delivery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincode: cleaned,
          medicineName: medicineName.trim() || undefined,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || tm.pinInvalidErr);
      } else {
        setResult(data as PincodeDeliveryResponse);
        onLogMedicineCheck?.();
      }
    } catch {
      setErrorMsg(tm.pinNetworkErr);
    } finally {
      setLoading(false);
    }
  };

  const waStockMsg =
    language === 'mr'
      ? `नमस्कार, पिनकोड ${result?.pincode || pincode} साठी "${medicineName || 'जेनेरिक गोळी'}" आज ${result?.nearestOfflineKendra.name || ''} मध्ये उपलब्ध आहे का?`
      : language === 'hi'
        ? `नमस्ते, पिनकोड ${result?.pincode || pincode} के लिए "${medicineName || 'जेनेरिक दवा'}" आज ${result?.nearestOfflineKendra.name || ''} में उपलब्ध है क्या?`
        : `Namaste, I am checking generic medicine stock for "${medicineName || 'prescribed generic'}" for pincode ${result?.pincode || pincode}. Is it available today at ${result?.nearestOfflineKendra.name || ''}?`;

  return (
    <section className="bg-paper-white rounded-[12px] p-5 sm:p-7 border border-forest-canopy/10 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <Package className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tm.pinBadge}</span>
          </div>
          <h2 className="text-xl font-medium text-forest-canopy">{tm.pinTitle}</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void runCheck('411018')}
            className="px-3 py-2 min-h-[40px] rounded-[4px] border border-forest-canopy/15 bg-canvas-ivory text-forest-canopy text-xs font-medium hover:border-forest-canopy/40 cursor-pointer"
          >
            {language === 'mr'
              ? 'पिंपरी तपासा: 411018'
              : language === 'hi'
                ? 'पिंपरी जांचें: 411018'
                : 'Try Pimpri: 411018'}
          </button>
          <button
            type="button"
            onClick={() => void runCheck('412108')}
            className="px-3 py-2 min-h-[40px] rounded-[4px] border border-forest-canopy/15 bg-canvas-ivory text-forest-canopy text-xs font-medium hover:border-forest-canopy/40 cursor-pointer"
          >
            {tm.pinTestRural}
          </button>
          <button
            type="button"
            onClick={() => void runCheck('411004')}
            className="px-3 py-2 min-h-[40px] rounded-[4px] border border-forest-canopy/15 bg-canvas-ivory text-forest-canopy text-xs font-medium hover:border-forest-canopy/40 cursor-pointer"
          >
            {tm.pinTestUrban}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runCheck(pincode);
        }}
        className="grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <div className="sm:col-span-4">
          <label htmlFor="pincode-input" className="block text-xs font-medium text-moss-ink mb-1">
            {tm.pinInputLabel}
          </label>
          <input
            id="pincode-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="412108"
            className="w-full px-3 py-3 min-h-[48px] bg-canvas-ivory border border-forest-canopy/15 rounded-[4px] text-forest-canopy tabular-nums focus:bg-paper-white focus:outline-none focus:border-forest-canopy"
          />
        </div>

        <div className="sm:col-span-5">
          <label htmlFor="pincode-medicine" className="block text-xs font-medium text-moss-ink mb-1">
            {tm.pinMedLabel}
          </label>
          <input
            id="pincode-medicine"
            type="text"
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            placeholder="Iron + Folic Acid, Calcium"
            className="w-full px-3 py-3 min-h-[48px] bg-canvas-ivory border border-forest-canopy/15 rounded-[4px] text-forest-canopy focus:bg-paper-white focus:outline-none focus:border-forest-canopy"
          />
        </div>

        <div className="sm:col-span-3 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? tm.pinCheckingBtn : tm.pinCheckBtn}</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <p className="text-sm text-emergency-red flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </p>
      )}

      {result && (
        <div
          className={`rounded-[8px] p-4 sm:p-5 border space-y-4 ${
            result.deliveryMode === 'urban_epharmacy'
              ? 'bg-canvas-ivory border-clinic-teal/30'
              : 'bg-amber-50/70 border-amber-300'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-forest-canopy">
                  {result.pincode} — {result.areaLabel}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-[4px] text-xs font-medium ${
                    result.deliveryMode === 'urban_epharmacy'
                      ? 'bg-forest-canopy text-paper-white'
                      : 'bg-amber-900 text-paper-white'
                  }`}
                >
                  {result.deliveryMode === 'urban_epharmacy'
                    ? tm.pinUrbanAvailable
                    : tm.pinRuralFallback}
                </span>
              </div>
              <p className="text-sm text-moss-ink leading-relaxed">{result.honestNotice}</p>
              <p className="text-xs font-medium text-forest-canopy">
                {tm.pinEtaLabel} {result.deliveryEstimate}
              </p>
            </div>

            {result.prescriptionRequired && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] bg-paper-white border border-forest-canopy/15 text-xs font-medium text-forest-canopy shrink-0">
                <ShieldCheck className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
                {tm.pinRxNotice}
              </div>
            )}
          </div>

          {result.onlineOptions.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-moss-ink">
                {tm.pinOnlineHeading}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {result.onlineOptions.map((opt) => (
                  <a
                    key={opt.name}
                    href={opt.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-paper-white rounded-[8px] p-3.5 border border-forest-canopy/12 hover:border-clinic-teal flex items-start justify-between gap-2 transition-calm"
                  >
                    <div>
                      <p className="text-sm font-medium text-forest-canopy flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
                        {opt.name}
                      </p>
                      <p className="text-xs text-moss-ink mt-1">{opt.note}</p>
                      <p className="text-xs text-clinic-teal font-medium mt-1">{opt.eta}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-quiet-gray shrink-0 mt-0.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="bg-paper-white rounded-[8px] p-4 border border-forest-canopy/12 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-clinic-teal">
                {tm.pinKendraHeading}
              </p>
              <p className="text-base font-medium text-forest-canopy">
                {result.nearestOfflineKendra.name}
              </p>
              <p className="text-sm text-moss-ink">{result.nearestOfflineKendra.address}</p>
              <p className="text-xs text-quiet-gray">
                {result.nearestOfflineKendra.distanceHint} · {t.verifiedSourceLabel}:{' '}
                {result.nearestOfflineKendra.verifiedSource} · {t.lastUpdatedLabel}:{' '}
                {result.nearestOfflineKendra.lastUpdatedISO}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={`tel:${result.nearestOfflineKendra.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90"
              >
                <PhoneCall className="w-4 h-4" aria-hidden="true" />
                {tm.pinCallStore}
              </a>
              <a
                href={buildWhatsAppUrl(result.nearestOfflineKendra.whatsapp, waStockMsg)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[48px] rounded-[4px] border border-forest-canopy/20 bg-canvas-ivory text-forest-canopy text-sm font-medium hover:border-forest-canopy"
              >
                <MessageCircle className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
                {tm.pinWaStock}
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
