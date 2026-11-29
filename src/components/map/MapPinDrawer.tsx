import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { BarrierReducedType, LanguageCode, VerifiedMapPin } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { COST_TIER_LABELS } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { buildWhatsAppUrl } from '../../utils/whatsappShare';
import { NetTakeHomeCalc } from './NetTakeHomeCalc';

interface MapPinDrawerProps {
  pin: VerifiedMapPin;
  language: LanguageCode;
  onClose: () => void;
  onMarkReferralCompleted: (pin: VerifiedMapPin, barrier: BarrierReducedType) => void;
}

const BARRIER_KEYS: BarrierReducedType[] = [
  'verified_info',
  'cost_saved',
  'privacy_safe',
  'work_clarity',
];

export function MapPinDrawer({
  pin,
  language,
  onClose,
  onMarkReferralCompleted,
}: MapPinDrawerProps) {
  const t = UI_STRINGS[language];
  const tm = TABS_STRINGS[language].map;
  const costLabels = COST_TIER_LABELS[language];

  const [selectedBarrier, setSelectedBarrier] = useState<BarrierReducedType>('verified_info');
  const [referralLogged, setReferralLogged] = useState(false);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${pin.lat},${pin.lng}`
  )}`;

  const whatsappMessage =
    language === 'mr'
      ? pin.layer === 'pharmacy_generic'
        ? `नमस्कार, मला सखी उडानवरून ${pin.name} ची माहिती मिळाली. आज जन औषधी गोळ्यांचा स्टॉक आणि दुकानाची वेळ सांगाल का?`
        : pin.layer === 'local_work'
          ? `नमस्कार, "${pin.name}" (${pin.shiftTiming || pin.openHours}) या कामाबद्दल माहिती हवी आहे. भेटण्याची वेळ सांगाल का?`
          : `नमस्कार, मला सखी उडानवरून ${pin.name} ची माहिती मिळाली. आजची वेळ आणि सोबत कोणती कागदपत्रे आणायची ते सांगाल का?`
      : language === 'hi'
        ? pin.layer === 'pharmacy_generic'
          ? `नमस्ते, मुझे सखी उड़ान से ${pin.name} की जानकारी मिली। क्या आज जेनेरिक दवा का स्टॉक और दुकान का समय बता सकते हैं?`
          : pin.layer === 'local_work'
            ? `नमस्ते, मुझे "${pin.name}" (${pin.shiftTiming || pin.openHours}) काम के बारे में पूछना है। मिलने का सही समय क्या होगा?`
            : `नमस्ते, मुझे सखी उड़ान से ${pin.name} की जानकारी मिली। आज का समय और साथ लाने वाले कागज़ात बता सकते हैं?`
        : pin.layer === 'pharmacy_generic'
          ? `Namaste, I found ${pin.name} via Sakhi Udaan. Could you please confirm today's generic stock and opening hours?`
          : pin.layer === 'local_work'
            ? `Namaste, I am inquiring about the verified daytime role "${pin.name}" (${pin.shiftTiming || pin.openHours}). Could you share the next walk-in or interview day?`
            : `Namaste, I found ${pin.name} via Sakhi Udaan. Could you confirm today's timings and what documents to carry?`;

  const handleConfirmReferral = () => {
    onMarkReferralCompleted(pin, selectedBarrier);
    setReferralLogged(true);
  };

  return (
    <aside
      aria-label={pin.name}
      className="bg-canvas-ivory rounded-[10px] border border-forest-canopy/15 p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-clinic-teal">
              {tm.layers[pin.layer].label}
            </span>
            <span className="text-quiet-gray">·</span>
            <span className="font-medium text-forest-canopy">{costLabels[pin.costTier]}</span>
            {pin.daytimeOnly && (
              <>
                <span className="text-quiet-gray">·</span>
                <span className="font-medium text-clinic-teal">{tm.daytimeShiftBadge}</span>
              </>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-forest-canopy leading-snug">
            {pin.name}
          </h2>
          <p className="text-sm text-moss-ink">{pin.subCategory}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'mr' ? 'बंद करा' : language === 'hi' ? 'बंद करें' : 'Close'}
          className="p-2 rounded-[4px] border border-forest-canopy/15 bg-paper-white text-moss-ink hover:text-forest-canopy cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Address, Timings & Source Stamp */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div className="bg-paper-white rounded-[8px] border border-forest-canopy/10 p-3.5 space-y-1.5">
          <p className="flex items-start gap-2 text-forest-canopy">
            <MapPin className="w-4 h-4 text-clinic-teal shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {pin.address} · <strong>{pin.pincode}</strong> ({pin.district})
            </span>
          </p>
          <p className="flex items-center gap-2 text-moss-ink">
            <Clock className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
            <span>
              {tm.openHoursLabel} {pin.openHours}
            </span>
          </p>
        </div>

        <div className="bg-paper-white rounded-[8px] border border-forest-canopy/10 p-3.5 space-y-1.5">
          <p className="flex items-start gap-2 text-forest-canopy">
            <ShieldCheck className="w-4 h-4 text-clinic-teal shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>{t.verifiedSourceLabel}:</strong> {pin.verifiedSource}
            </span>
          </p>
          <p className="text-xs text-quiet-gray pl-6">
            {tm.lastUpdated} <strong>{pin.lastUpdatedISO}</strong>
            {pin.lastConfirmedStockISO && (
              <>
                {' '}
                · {tm.stockConfirmed} <strong>{pin.lastConfirmedStockISO}</strong>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Direct Action Bar (Call / WhatsApp / Google Maps Directions) */}
      <div className="flex flex-wrap gap-2.5">
        {pin.phone && (
          <a
            href={`tel:${pin.phone}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90"
          >
            <PhoneCall className="w-4 h-4" aria-hidden="true" />
            {tm.callBtn} {pin.phone}
          </a>
        )}
        {pin.whatsapp && (
          <a
            href={buildWhatsAppUrl(pin.whatsapp, whatsappMessage)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] border border-forest-canopy/20 bg-paper-white text-forest-canopy text-sm font-medium hover:border-forest-canopy"
          >
            <MessageCircle className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
            {pin.layer === 'pharmacy_generic' ? tm.waStockCheck : tm.waInquiry}
          </a>
        )}
        <a
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] border border-forest-canopy/20 bg-paper-white text-forest-canopy text-sm font-medium hover:border-forest-canopy"
        >
          <Navigation className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
          {tm.directionsBtn}
        </a>
      </div>

      {/* Inline Net Take-Home Calculator for Local Work Pins */}
      {pin.layer === 'local_work' && (
        <NetTakeHomeCalc
          key={pin.id}
          language={language}
          defaultMonthlyPayINR={pin.monthlyPayINR ?? 11500}
          defaultDailyCommuteINR={pin.defaultCommuteCostINR ?? 40}
          nearestPalnaName={pin.nearestPalnaName}
          nearestPalnaKm={pin.nearestPalnaKm}
        />
      )}

      {/* Clean Anonymous Visit Feedback Bar */}
      <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 p-4 sm:p-5 space-y-3">
        <div className="space-y-0.5">
          <p className="text-xs font-medium uppercase tracking-wider text-clinic-teal">
            {tm.trackerEyebrow}
          </p>
          <h3 className="text-sm sm:text-base font-medium text-forest-canopy">
            {tm.trackerQuestion}
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {BARRIER_KEYS.map((barrierKey) => (
            <button
              key={barrierKey}
              type="button"
              onClick={() => setSelectedBarrier(barrierKey)}
              aria-pressed={selectedBarrier === barrierKey}
              className={`px-3 py-2 min-h-[40px] rounded-[4px] text-xs font-medium border transition-calm cursor-pointer ${
                selectedBarrier === barrierKey
                  ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                  : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/15 hover:border-forest-canopy/40'
              }`}
            >
              {tm.barriers[barrierKey]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleConfirmReferral}
            disabled={referralLogged}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 disabled:opacity-75 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{referralLogged ? tm.referralDoneBtn : tm.referralBtn}</span>
          </button>

          <span className="text-xs text-quiet-gray">{tm.trackerFooter}</span>
        </div>
      </div>
    </aside>
  );
}
