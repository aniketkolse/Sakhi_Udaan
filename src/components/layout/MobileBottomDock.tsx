import { Briefcase, FolderLock, MapPin, Mic, Stethoscope } from 'lucide-react';
import type { ActiveTab, LanguageCode } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';

interface MobileBottomDockProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onQuickVoiceAsk: () => void;
  language: LanguageCode;
}

export function MobileBottomDock({
  activeTab,
  onSelectTab,
  onQuickVoiceAsk,
  language,
}: MobileBottomDockProps) {
  const t = UI_STRINGS[language];

  const tabs: Array<{ id: ActiveTab; label: string; icon: typeof FolderLock }> = [
    { id: 'ask', label: t.dockAsk, icon: Stethoscope },
    { id: 'livelihood', label: t.dockWork, icon: Briefcase },
    { id: 'map', label: t.dockMap, icon: MapPin },
    { id: 'vault', label: t.dockCare, icon: FolderLock },
  ];

  return (
    <div className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Floating Circular Voice Mic Shortcut */}
      <button
        type="button"
        onClick={onQuickVoiceAsk}
        aria-label={t.dockMicAria}
        className="absolute -top-16 right-4 w-13 h-13 rounded-full bg-jade-fill text-paper-white border-2 border-paper-white flex items-center justify-center shadow-dropdown cursor-pointer"
      >
        <Mic className="w-6 h-6" aria-hidden="true" />
      </button>

      <nav
        aria-label="Mobile bottom navigation"
        className="bg-paper-white border-t border-forest-canopy/12 grid grid-cols-4 h-16"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] transition-calm cursor-pointer ${
                active
                  ? 'text-forest-canopy font-semibold bg-canvas-ivory border-t-2 border-forest-canopy'
                  : 'text-quiet-gray'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
