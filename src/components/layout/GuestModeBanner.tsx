import { Trash2, UserCheck } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';

interface GuestModeBannerProps {
  language: LanguageCode;
  onFinishAndWipe: () => void;
}

export function GuestModeBanner({ language, onFinishAndWipe }: GuestModeBannerProps) {
  const t = UI_STRINGS[language];

  return (
    <div className="no-print max-w-[1340px] mx-auto px-3 sm:px-6 pt-3">
      <div className="bg-forest-canopy text-paper-white rounded-[8px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm">
          <UserCheck className="w-5 h-5 text-paper-white shrink-0" aria-hidden="true" />
          <span>{t.guestBannerText}</span>
        </div>
        <button
          type="button"
          onClick={onFinishAndWipe}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[42px] rounded-[4px] bg-paper-white text-forest-canopy font-medium text-sm whitespace-nowrap shrink-0 hover:bg-linen transition-calm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.guestWipeBtn}</span>
        </button>
      </div>
    </div>
  );
}
