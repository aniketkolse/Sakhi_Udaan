import type { LanguageCode } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';

export const SAKHI_UDAAN_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-11-29_at_11.12.25_AM_004c3180.jpeg';

interface BrandLogoProps {
  variant?: 'nav' | 'footer' | 'print' | 'partner';
  localizedName?: string;
  language?: LanguageCode;
}

/**
 * Renders the official Sakhi Udaan emblem with luxury seamless finishing:
 * - Light surfaces ('nav', 'partner', 'print'): white JPEG backdrop melts cleanly via mix-blend-multiply.
 * - Dark surface ('footer'): tailored warm-ivory crest beside crisp white localized wordmark.
 */
export function BrandLogo({
  variant = 'nav',
  localizedName,
  language = 'en',
}: BrandLogoProps) {
  const t = UI_STRINGS[language];
  const displayName = localizedName || t.brandName;

  if (variant === 'footer') {
    return (
      <div className="inline-flex items-center gap-3.5">
        <span className="w-[56px] h-[36px] rounded-[6px] bg-paper-white flex items-center justify-center shrink-0 border border-paper-white/20">
          <span className="relative block w-[48px] h-[27px] overflow-hidden shrink-0">
            <img
              src={SAKHI_UDAAN_LOGO_SRC}
              alt=""
              aria-hidden="true"
              className="brand-logo-img absolute left-1/2 -translate-x-1/2 top-0 w-[142%] max-w-none h-auto -translate-y-[18.5%]"
            />
          </span>
        </span>
        <div className="leading-tight">
          <p className="text-[19px] font-semibold tracking-tight text-paper-white">
            {displayName}
          </p>
          <p className="text-xs text-paper-white/70 mt-0.5">
            {t.brandFooterLine1} · {t.brandFooterLine2}
          </p>
        </div>
      </div>
    );
  }

  if (variant === 'partner') {
    return (
      <div className="inline-flex items-center gap-3 bg-paper-white rounded-[8px] px-3.5 py-2 border border-forest-canopy/12 shrink-0">
        <span className="relative block w-[46px] h-[26px] overflow-hidden shrink-0">
          <img
            src={SAKHI_UDAAN_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="brand-logo-img absolute left-1/2 -translate-x-1/2 top-0 w-[142%] max-w-none h-auto -translate-y-[18.5%] mix-blend-multiply"
          />
        </span>
        <div className="border-l border-forest-canopy/12 pl-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-clinic-teal">
            {t.brandPartnerLine1}
          </p>
          <p className="text-xs font-medium text-moss-ink">{t.brandPartnerLine2}</p>
        </div>
      </div>
    );
  }

  if (variant === 'print') {
    return (
      <div className="inline-flex items-center gap-2.5">
        <span className="relative block w-[44px] h-[25px] overflow-hidden shrink-0">
          <img
            src={SAKHI_UDAAN_LOGO_SRC}
            alt=""
            aria-hidden="true"
            className="brand-logo-img absolute left-1/2 -translate-x-1/2 top-0 w-[142%] max-w-none h-auto -translate-y-[18.5%] mix-blend-multiply"
          />
        </span>
        <div className="text-left border-l border-forest-canopy/15 pl-2.5">
          <p className="text-xs font-semibold text-forest-canopy leading-tight">
            {displayName}
          </p>
          <p className="text-[10px] text-quiet-gray mt-0.5">{t.brandPrintSubtitle}</p>
        </div>
      </div>
    );
  }

  // Default 'nav' variant: seamless emblem + crisp localized wordmark
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative block w-[44px] h-[25px] sm:w-[50px] sm:h-[28px] overflow-hidden shrink-0">
        <img
          src={SAKHI_UDAAN_LOGO_SRC}
          alt=""
          aria-hidden="true"
          className="brand-logo-img absolute left-1/2 -translate-x-1/2 top-0 w-[142%] max-w-none h-auto -translate-y-[18.5%] mix-blend-multiply"
        />
      </span>
      <span className="text-[16px] sm:text-[20px] font-semibold tracking-tight text-forest-canopy whitespace-nowrap">
        {displayName === 'Sakhi Udaan' ? (
          <>
            Sakhi <span className="text-clinic-teal font-medium">Udaan</span>
          </>
        ) : (
          displayName
        )}
      </span>
    </span>
  );
}
