import { useState } from 'react';
import { X } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import type { NavDestination } from '../layout/FloatingNavCard';
import { SakhiAiAvatar } from './SakhiAiAvatar';
import { SakhiAiPanel } from './SakhiAiPanel';

interface FloatingSakhiAiWidgetProps {
  language: LanguageCode;
  hidden?: boolean;
  onNavigate: (dest: NavDestination) => void;
  onLogChatInteraction?: (topic: string) => void;
}

const ARIA_LABELS: Record<LanguageCode, { open: string; close: string }> = {
  en: { open: 'Open Sakhi AI Assistant', close: 'Close Sakhi AI Assistant' },
  mr: { open: 'सखी AI सुरू करा', close: 'सखी AI बंद करा' },
  hi: { open: 'सखी AI खोलें', close: 'सखी AI बंद करें' },
};

export function FloatingSakhiAiWidget({
  language,
  hidden = false,
  onNavigate,
  onLogChatInteraction,
}: FloatingSakhiAiWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (hidden) {
    return null;
  }

  const labels = ARIA_LABELS[language];

  return (
    <div className="no-print fixed right-3 sm:right-6 bottom-[76px] lg:bottom-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {isOpen && (
        <div className="pointer-events-auto">
          <SakhiAiPanel
            language={language}
            variant="floating"
            onNavigate={onNavigate}
            onLogChatInteraction={onLogChatInteraction}
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? labels.close : labels.open}
        aria-expanded={isOpen}
        title={isOpen ? labels.close : labels.open}
        className="pointer-events-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#86efac] hover:bg-[#58eda2] text-[#013126] border-2 border-[#013126]/20 shadow-[0_8px_24px_rgba(1,49,38,0.24)] flex items-center justify-center transition-calm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-canopy"
      >
        {isOpen ? (
          <X className="w-6 h-6" aria-hidden="true" />
        ) : (
          <SakhiAiAvatar
            size="lg"
            className="!border-0 !bg-transparent w-full h-full"
          />
        )}
      </button>
    </div>
  );
}
