import { FolderLock, Pill, ShieldCheck, Video } from 'lucide-react';
import type { CareNote, LanguageCode, LifeStageKey } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { TABS_STRINGS } from '../../data/i18nTabs';
import type { AskSubTab, NavDestination } from '../layout/FloatingNavCard';
import { NonDiagnosticShield } from './NonDiagnosticShield';
import { SpecialistVideoRoom } from './SpecialistVideoRoom';
import { VerifiedMedicinePanel } from './VerifiedMedicinePanel';

interface AskConsultTabProps {
  language: LanguageCode;
  activeSubTab: AskSubTab;
  onChangeSubTab: (sub: AskSubTab) => void;
  lifeStage: LifeStageKey;
  careNotes: CareNote[];
  discreetMode: boolean;
  onSaveQuestionsToVault: (title: string, questions: string[], notesSummary: string) => void;
  onSaveConsultNote: (title: string, notes: string) => void;
  onNavigate: (dest: NavDestination) => void;
  onLogZeroPii: (
    eventType: 'service_accessed' | 'teleconsult_joined' | 'medicine_checked',
    category: string,
    barrier?: 'verified_info' | 'cost_saved'
  ) => void;
}

export function AskConsultTab({
  language,
  activeSubTab,
  onChangeSubTab,
  lifeStage,
  careNotes,
  discreetMode,
  onSaveQuestionsToVault,
  onSaveConsultNote,
  onNavigate,
  onLogZeroPii,
}: AskConsultTabProps) {
  const t = UI_STRINGS[language];
  const ta = TABS_STRINGS[language].ask;

  return (
    <div className="max-w-[1340px] mx-auto px-3 sm:px-6 py-6 pb-24 lg:pb-12">
      <section className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/10 p-5 sm:p-8 space-y-6">
        <div className="space-y-4 border-b border-forest-canopy/10 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
              {t.navDoctorsCategory}
            </p>
            <h1 className="text-[28px] sm:text-[38px] font-light leading-[1.08] text-forest-canopy">
              {ta.titleStart}
              <span className="editorial-accent text-clinic-teal">{ta.titleAccent}</span>
            </h1>
            <p className="text-sm sm:text-base text-moss-ink max-w-2xl">{ta.subtitle}</p>
          </div>

          {/* Unified 4-Subcategory Bar for Doctors & Health */}
          <div
            role="tablist"
            aria-label={t.navDoctorsCategory}
            className="flex flex-wrap items-center gap-2"
          >
            {(
              [
                { id: 'prep', label: t.subDoctorsPrep, icon: ShieldCheck },
                { id: 'video', label: t.subDoctorsVideo, icon: Video },
                { id: 'medicine', label: t.subDoctorsMedicine, icon: Pill },
              ] as const
            ).map((item) => {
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

            <button
              type="button"
              onClick={() => onNavigate({ tab: 'vault' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35 transition-calm cursor-pointer"
            >
              <FolderLock className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{t.subDoctorsNotes}</span>
            </button>
          </div>
        </div>

        {activeSubTab === 'prep' && (
          <NonDiagnosticShield
            language={language}
            lifeStage={lifeStage}
            onSaveQuestionsToVault={onSaveQuestionsToVault}
            onJumpToVideoDoctors={() => onChangeSubTab('video')}
            onJumpToMap={() => onNavigate({ tab: 'map', mapCategory: 'clinic_aam' })}
            onLogZeroPii={(category) =>
              onLogZeroPii('service_accessed', category, 'verified_info')
            }
          />
        )}

        {activeSubTab === 'video' && (
          <SpecialistVideoRoom
            language={language}
            careNotes={careNotes}
            discreetMode={discreetMode}
            onSaveConsultNote={onSaveConsultNote}
            onLogTeleconsultJoined={(specialty) =>
              onLogZeroPii(
                'teleconsult_joined',
                specialty.toLowerCase().replace(/\s+/g, '_'),
                'verified_info'
              )
            }
          />
        )}

        {activeSubTab === 'medicine' && (
          <VerifiedMedicinePanel
            language={language}
            onJumpToMapPharmacies={() =>
              onNavigate({ tab: 'map', mapCategory: 'pharmacy_generic' })
            }
            onLogMedicineChecked={() =>
              onLogZeroPii('medicine_checked', 'jan_aushadhi_generic', 'cost_saved')
            }
          />
        )}
      </section>
    </div>
  );
}
