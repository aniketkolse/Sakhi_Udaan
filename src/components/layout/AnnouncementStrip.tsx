import { useState } from 'react';
import { Lock, PhoneCall, ShieldAlert, Wifi, X } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { VERIFIED_HELPLINES } from '../../data/verifiedDirectory';

interface AnnouncementStripProps {
  language: LanguageCode;
  liteMode: boolean;
  onToggleLiteMode: () => void;
}

export function AnnouncementStrip({
  language,
  liteMode,
  onToggleLiteMode,
}: AnnouncementStripProps) {
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const t = UI_STRINGS[language];

  return (
    <>
      <div className="no-print bg-linen text-forest-canopy border-b border-forest-canopy/10 relative z-50">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 min-h-[42px] py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
          <div className="flex items-center gap-2 min-w-0 text-moss-ink">
            <Lock className="w-3.5 h-3.5 text-clinic-teal shrink-0" aria-hidden="true" />
            <span className="truncate">{t.privacyBanner}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-emergency-red text-paper-white text-xs font-medium whitespace-nowrap shrink-0 hover:opacity-90 transition-calm cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.emergencyBtn}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLiteMode}
              aria-pressed={liteMode}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-xs font-medium whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
                liteMode
                  ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                  : 'bg-paper-white text-forest-canopy border-forest-canopy/15 hover:border-forest-canopy/40'
              }`}
            >
              <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{liteMode ? t.liteModeOnLabel : t.liteModeLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {showEmergencyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="emergency-modal-title"
          className="fixed inset-0 z-50 bg-forest-canopy/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-paper-white text-forest-canopy rounded-[12px] max-w-xl w-full border border-forest-canopy/15 overflow-hidden shadow-dropdown">
            <div className="bg-emergency-red text-paper-white px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 id="emergency-modal-title" className="text-lg font-medium">
                  {t.emergencyModalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                aria-label={t.emergencyModalCloseAria}
                className="p-1.5 rounded-[4px] hover:bg-paper-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[75vh] overflow-y-auto">
              <p className="text-sm text-moss-ink">{t.emergencyModalWarning}</p>

              {VERIFIED_HELPLINES.map((item) => {
                const loc =
                  t.helplineNames[item.number as '112' | '181' | '104' | '14416'] ||
                  { name: item.name, description: item.description };
                return (
                  <div
                    key={item.number}
                    className="bg-canvas-ivory rounded-[8px] p-4 border border-forest-canopy/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold text-emergency-red tabular-nums">
                          {item.number}
                        </span>
                        <span className="font-medium text-forest-canopy">{loc.name}</span>
                      </div>
                      <p className="text-sm text-moss-ink mt-1">{loc.description}</p>
                    </div>
                    <a
                      href={`tel:${item.number}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-emergency-red text-paper-white font-medium text-sm whitespace-nowrap shrink-0 hover:opacity-90"
                    >
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      {t.emergencyCallLabel} {item.number}
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
