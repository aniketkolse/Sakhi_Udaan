import type { LanguageCode } from '../../../shared/types';
import type { NavDestination } from '../layout/FloatingNavCard';
import { SakhiAiPanel } from './SakhiAiPanel';

interface SakhiAiChatTabProps {
  language: LanguageCode;
  onNavigate: (dest: NavDestination) => void;
  onLogChatInteraction?: (topic: string) => void;
}

export function SakhiAiChatTab({
  language,
  onNavigate,
  onLogChatInteraction,
}: SakhiAiChatTabProps) {
  return (
    <div className="max-w-[820px] mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-10">
      <SakhiAiPanel
        language={language}
        variant="page"
        onNavigate={onNavigate}
        onLogChatInteraction={onLogChatInteraction}
      />
    </div>
  );
}
