import { Briefcase, FolderLock, MapPin, Stethoscope } from 'lucide-react';
import type { ActiveTab, LanguageCode } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { SakhiAiAvatar } from '../chat/SakhiAiAvatar';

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

  const leftTabs: Array<{ id: ActiveTab; label: string; icon: typeof FolderLock }> = [
    { id: 'ask', label: t.dockAsk, icon: Stethoscope },
    { id: 'livelihood', label: t.dockWork, icon: Briefcase },
  ];

  const rightTabs: Array<{ id: ActiveTab; label: string; icon: typeof FolderLock }> = [
    { id: 'map', label: t.dockMap, icon: MapPin },
    { id: 'vault', label: t.dockCare, icon: FolderLock },
  ];

  const aiActive = activeTab === 'chat';

  return (
    <div className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40">
      <nav
        aria-label="Mobile bottom navigation"
        className="bg-paper-white border-t border-forest-canopy/12 grid grid-cols-5 h-16 items-stretch"
      >
        {leftTabs.map((tab) => {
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

        {/* Dark Green Sakhi AI Talking Chatbot right between Career and Map */}
        <button
          type="button"
          onClick={onQuickVoiceAsk}
          aria-label={t.dockMicAria}
          className={`flex flex-col items-center justify-center gap-1 min-h-[48px] transition-calm cursor-pointer bg-forest-canopy text-paper-white ${
            aiActive ? 'ring-2 ring-inset ring-paper-white/40 font-semibold' : ''
          }`}
        >
          <SakhiAiAvatar size="xs" />
          <span className="text-[11px] leading-none whitespace-nowrap font-medium">
            {t.dockAi}
          </span>
        </button>

        {rightTabs.map((tab) => {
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
