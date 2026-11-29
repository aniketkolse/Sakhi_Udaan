import { FileText, Landmark, ShieldAlert, Users } from 'lucide-react';
import type { KaamParichayDraft, LanguageCode, PrivateLocalVault } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import type { LivelihoodSubTab } from '../layout/FloatingNavCard';
import { KaamParichayBuilder } from './KaamParichayBuilder';
import { MentorVideoDirectory } from './MentorVideoDirectory';
import { ScamShieldCard } from './ScamShieldCard';
import { SchemesAndWorkList } from './SchemesAndWorkList';

interface LivelihoodHubTabProps {
  language: LanguageCode;
  vault: PrivateLocalVault;
  activeSubTab: LivelihoodSubTab;
  onChangeSubTab: (sub: LivelihoodSubTab) => void;
  onSaveKaamParichay: (draft: KaamParichayDraft) => void;
  onToggleThirtyDayStep: (index: number) => void;
  onToggleStartedPathway: (schemeId: string) => void;
  onLogPathwayStarted: (category: string) => void;
  onLogScamChecked: (verdict: 'GREEN' | 'AMBER' | 'RED') => void;
  onLogMentorSession: (category: string) => void;
}

export function LivelihoodHubTab({
  language,
  vault,
  activeSubTab,
  onChangeSubTab,
  onSaveKaamParichay,
  onToggleThirtyDayStep,
  onToggleStartedPathway,
  onLogPathwayStarted,
  onLogScamChecked,
  onLogMentorSession,
}: LivelihoodHubTabProps) {
  const t = UI_STRINGS[language];
  const tl = TABS_STRINGS[language].livelihood;

  const subTabs: Array<{ id: LivelihoodSubTab; label: string; icon: typeof FileText }> = [
    { id: 'kaam', label: t.subCareerKaam, icon: FileText },
    { id: 'schemes', label: t.subCareerSchemes, icon: Landmark },
    { id: 'scam', label: t.subCareerScam, icon: ShieldAlert },
    { id: 'mentors', label: t.subCareerMentors, icon: Users },
  ];

  return (
    <div className="max-w-[1340px] mx-auto px-3 sm:px-6 py-6 pb-24 lg:pb-12">
      <section className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/10 p-5 sm:p-8 space-y-6">
        <div className="space-y-4 border-b border-forest-canopy/10 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
              {t.navCareerCategory}
            </p>
            <h1 className="text-[28px] sm:text-[38px] font-light leading-[1.08] text-forest-canopy">
              {tl.titleStart}
              <span className="editorial-accent text-clinic-teal">{tl.titleAccent}</span>
            </h1>
            <p className="text-sm sm:text-base text-moss-ink max-w-2xl">{tl.subtitle}</p>
          </div>

          {/* Focused 4-Subcategory Bar for Career & Work */}
          <div
            role="tablist"
            aria-label={t.navCareerCategory}
            className="flex flex-wrap items-center gap-2"
          >
            {subTabs.map((item) => {
              const Icon = item.icon;
              const active = activeSubTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeSubTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border transition-calm cursor-pointer ${
                    active
                      ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                      : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-paper-white' : 'text-clinic-teal'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeSubTab === 'kaam' && (
          <KaamParichayBuilder
            language={language}
            bandwidth={vault.lifeStageBandwidth}
            savedDraft={vault.kaamParichayDraft}
            onSaveDraft={onSaveKaamParichay}
            onTogglePlanStep={onToggleThirtyDayStep}
            onLogPathwayStarted={onLogPathwayStarted}
          />
        )}

        {activeSubTab === 'schemes' && (
          <SchemesAndWorkList
            language={language}
            startedPathwayIds={vault.startedPathwayIds}
            onToggleStartPathway={onToggleStartedPathway}
            onLogPathwayStarted={onLogPathwayStarted}
          />
        )}

        {activeSubTab === 'scam' && (
          <ScamShieldCard language={language} onLogScamChecked={onLogScamChecked} />
        )}

        {activeSubTab === 'mentors' && (
          <MentorVideoDirectory
            language={language}
            onLogMentorSession={onLogMentorSession}
          />
        )}
      </section>
    </div>
  );
}
