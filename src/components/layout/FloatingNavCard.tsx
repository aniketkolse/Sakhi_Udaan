import { useEffect, useRef, useState } from 'react';
import {
  Baby,
  Briefcase,
  Building2,
  ChevronDown,
  EyeOff,
  FileText,
  FolderLock,
  GraduationCap,
  Landmark,
  Lock,
  LogOut,
  MapPin,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  Video,
} from 'lucide-react';
import type {
  ActiveTab,
  AuthUser,
  LanguageCode,
  MapLayerCategory,
  VaultSyncStatus,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { SakhiAiAvatar } from '../chat/SakhiAiAvatar';
import { BrandLogo } from './BrandLogo';

export type AskSubTab = 'prep' | 'video' | 'medicine';
export type LivelihoodSubTab = 'kaam' | 'schemes' | 'scam' | 'mentors';
export type MapCategoryFilter = MapLayerCategory | 'all';

export interface NavDestination {
  tab: ActiveTab;
  askSub?: AskSubTab;
  livelihoodSub?: LivelihoodSubTab;
  mapCategory?: MapCategoryFilter;
  mapPinId?: string;
}

interface FloatingNavCardProps {
  activeTab: ActiveTab;
  onNavigate: (dest: NavDestination) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onQuickHide: () => void;
  authUser: AuthUser | null;
  isGuestMode: boolean;
  syncStatus: VaultSyncStatus;
  onSignOut: () => void;
}

type OpenMenuKey = 'doctors' | 'career' | 'map' | null;

export function FloatingNavCard({
  activeTab,
  onNavigate,
  language,
  onChangeLanguage,
  onQuickHide,
  authUser,
  isGuestMode,
  syncStatus,
  onSignOut,
}: FloatingNavCardProps) {
  const t = UI_STRINGS[language];
  const [openMenu, setOpenMenu] = useState<OpenMenuKey>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const jump = (dest: NavDestination) => {
    setOpenMenu(null);
    onNavigate(dest);
  };

  const doctorsItems = [
    {
      label: t.subDoctorsPrep,
      hint: t.subDoctorsPrepHint,
      icon: ShieldCheck,
      dest: { tab: 'ask' as ActiveTab, askSub: 'prep' as AskSubTab },
    },
    {
      label: t.subDoctorsVideo,
      hint: t.subDoctorsVideoHint,
      icon: Video,
      dest: { tab: 'ask' as ActiveTab, askSub: 'video' as AskSubTab },
    },
    {
      label: t.subDoctorsMedicine,
      hint: t.subDoctorsMedicineHint,
      icon: Pill,
      dest: { tab: 'ask' as ActiveTab, askSub: 'medicine' as AskSubTab },
    },
    {
      label: t.subDoctorsNotes,
      hint: t.subDoctorsNotesHint,
      icon: FolderLock,
      dest: { tab: 'vault' as ActiveTab },
    },
  ];

  const careerItems = [
    {
      label: t.subCareerKaam,
      hint: t.subCareerKaamHint,
      icon: FileText,
      dest: { tab: 'livelihood' as ActiveTab, livelihoodSub: 'kaam' as LivelihoodSubTab },
    },
    {
      label: t.subCareerSchemes,
      hint: t.subCareerSchemesHint,
      icon: Landmark,
      dest: { tab: 'livelihood' as ActiveTab, livelihoodSub: 'schemes' as LivelihoodSubTab },
    },
    {
      label: t.subCareerScam,
      hint: t.subCareerScamHint,
      icon: ShieldAlert,
      dest: { tab: 'livelihood' as ActiveTab, livelihoodSub: 'scam' as LivelihoodSubTab },
    },
    {
      label: t.subCareerMentors,
      hint: t.subCareerMentorsHint,
      icon: Users,
      dest: { tab: 'livelihood' as ActiveTab, livelihoodSub: 'mentors' as LivelihoodSubTab },
    },
  ];

  const mapItems: Array<{ label: string; icon: typeof MapPin; category: MapCategoryFilter }> = [
    { label: t.subMapAll, icon: MapPin, category: 'all' },
    { label: t.subMapClinics, icon: Building2, category: 'clinic_aam' },
    { label: t.subMapMedicines, icon: Pill, category: 'pharmacy_generic' },
    { label: t.subMapWork, icon: Briefcase, category: 'local_work' },
    { label: t.subMapChildcare, icon: Baby, category: 'childcare_palna' },
    { label: t.subMapTraining, icon: GraduationCap, category: 'skilling_hub' },
  ];

  const isDoctorsActive = activeTab === 'ask' || activeTab === 'vault';
  const isCareerActive = activeTab === 'livelihood';
  const isMapActive = activeTab === 'map';

  return (
    <header
      ref={navRef}
      className="no-print sticky top-0 z-40 w-full bg-paper-white/95 backdrop-blur-md border-b border-forest-canopy/10"
    >
      <div className="max-w-[1360px] mx-auto px-3 sm:px-5 min-h-[64px] py-2 flex items-center justify-between gap-2 lg:gap-3">
        {/* Zone 1: Brand Logo */}
        <button
          type="button"
          onClick={() => jump({ tab: 'home' })}
          aria-label={t.brandName}
          className="whitespace-nowrap shrink-0 cursor-pointer flex items-center"
        >
          <BrandLogo variant="nav" localizedName={t.brandName} language={language} />
        </button>

        {/* Zone 2: Structured Top-Level Categories with Subcategory Dropdowns */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 text-[13.5px] xl:text-[14px] font-medium text-moss-ink"
        >
          <button
            type="button"
            onClick={() => jump({ tab: 'home' })}
            className={`px-2.5 xl:px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
              activeTab === 'home'
                ? 'bg-linen text-forest-canopy font-semibold'
                : 'text-moss-ink hover:bg-canvas-ivory hover:text-forest-canopy'
            }`}
          >
            {t.navHome}
          </button>

          {/* Category 1: Doctors & Health */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('doctors')}
            onMouseLeave={() => setOpenMenu((m) => (m === 'doctors' ? null : m))}
          >
            <button
              type="button"
              aria-expanded={openMenu === 'doctors'}
              onClick={() => setOpenMenu((m) => (m === 'doctors' ? null : 'doctors'))}
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
                isDoctorsActive || openMenu === 'doctors'
                  ? 'bg-linen text-forest-canopy font-semibold'
                  : 'text-moss-ink hover:bg-canvas-ivory hover:text-forest-canopy'
              }`}
            >
              <Stethoscope className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{t.navDoctorsCategory}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  openMenu === 'doctors' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'doctors' && (
              <div className="absolute left-0 top-full pt-1.5 w-[340px] z-50">
                <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 shadow-dropdown p-2 space-y-1">
                  {doctorsItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => jump(item.dest)}
                        className="w-full text-left flex items-start gap-3 p-2.5 rounded-[6px] hover:bg-canvas-ivory transition-calm cursor-pointer group"
                      >
                        <span className="w-8 h-8 rounded-[4px] bg-linen text-clinic-teal flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-forest-canopy group-hover:text-paper-white transition-calm">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="space-y-0.5 min-w-0">
                          <span className="block text-sm font-medium text-forest-canopy leading-snug">
                            {item.label}
                          </span>
                          <span className="block text-xs text-quiet-gray leading-snug">
                            {item.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Category 2: Career & Work */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('career')}
            onMouseLeave={() => setOpenMenu((m) => (m === 'career' ? null : m))}
          >
            <button
              type="button"
              aria-expanded={openMenu === 'career'}
              onClick={() => setOpenMenu((m) => (m === 'career' ? null : 'career'))}
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
                isCareerActive || openMenu === 'career'
                  ? 'bg-linen text-forest-canopy font-semibold'
                  : 'text-moss-ink hover:bg-canvas-ivory hover:text-forest-canopy'
              }`}
            >
              <Briefcase className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{t.navCareerCategory}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  openMenu === 'career' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'career' && (
              <div className="absolute left-0 top-full pt-1.5 w-[340px] z-50">
                <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 shadow-dropdown p-2 space-y-1">
                  {careerItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => jump(item.dest)}
                        className="w-full text-left flex items-start gap-3 p-2.5 rounded-[6px] hover:bg-canvas-ivory transition-calm cursor-pointer group"
                      >
                        <span className="w-8 h-8 rounded-[4px] bg-linen text-clinic-teal flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-forest-canopy group-hover:text-paper-white transition-calm">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="space-y-0.5 min-w-0">
                          <span className="block text-sm font-medium text-forest-canopy leading-snug">
                            {item.label}
                          </span>
                          <span className="block text-xs text-quiet-gray leading-snug">
                            {item.hint}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Center Dark-Green AI Talking Chatbot (Right Between Career & Map) */}
          <button
            type="button"
            onClick={() => jump({ tab: 'chat' })}
            aria-current={activeTab === 'chat' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1.5 rounded-[4px] whitespace-nowrap shrink-0 transition-calm cursor-pointer bg-forest-canopy text-paper-white font-medium border ${
              activeTab === 'chat'
                ? 'border-forest-canopy ring-2 ring-forest-canopy/30'
                : 'border-forest-canopy hover:bg-forest-canopy/90'
            }`}
          >
            <SakhiAiAvatar size="xs" />
            <span>{t.navSakhiAi}</span>
          </button>

          {/* Category 3: Nearby Map */}
          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('map')}
            onMouseLeave={() => setOpenMenu((m) => (m === 'map' ? null : m))}
          >
            <button
              type="button"
              aria-expanded={openMenu === 'map'}
              onClick={() => setOpenMenu((m) => (m === 'map' ? null : 'map'))}
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
                isMapActive || openMenu === 'map'
                  ? 'bg-linen text-forest-canopy font-semibold'
                  : 'text-moss-ink hover:bg-canvas-ivory hover:text-forest-canopy'
              }`}
            >
              <MapPin className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{t.navMapCategory}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  openMenu === 'map' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'map' && (
              <div className="absolute left-0 top-full pt-1.5 w-[280px] z-50">
                <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 shadow-dropdown p-2 space-y-0.5">
                  {mapItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => jump({ tab: 'map', mapCategory: item.category })}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-[6px] hover:bg-canvas-ivory text-sm font-medium text-forest-canopy transition-calm cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Language Switcher, Account Sync Chip, Lock/Sign Out & Quick-Hide */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center border border-forest-canopy/15 rounded-[4px] overflow-hidden text-[11px] sm:text-xs font-medium bg-paper-white"
          >
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'mr', label: 'मराठी' },
                { code: 'hi', label: 'हिन्दी' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`px-2 sm:px-2.5 py-2 transition-calm whitespace-nowrap cursor-pointer ${
                  language === opt.code
                    ? 'bg-forest-canopy text-paper-white'
                    : 'bg-paper-white text-moss-ink hover:bg-canvas-ivory'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => jump({ tab: 'partner' })}
            className={`hidden xl:inline-flex items-center px-2.5 py-2 min-h-[38px] rounded-[4px] text-xs font-medium whitespace-nowrap shrink-0 transition-calm cursor-pointer ${
              activeTab === 'partner'
                ? 'bg-linen text-forest-canopy font-semibold'
                : 'text-moss-ink hover:text-forest-canopy hover:bg-canvas-ivory'
            }`}
          >
            {t.partnerPortalLabel}
          </button>

          {/* Discreet Account + Encrypted Sync Status Badge */}
          {authUser ? (
            <div
              title={
                syncStatus === 'synced'
                  ? 'Vault encrypted on this device and synced'
                  : syncStatus === 'syncing'
                  ? 'Encrypting and syncing...'
                  : 'Encrypted locally on this device'
              }
              className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] rounded-[4px] bg-[#035748] text-[#ede9e3] text-[11px] font-medium whitespace-nowrap shrink-0"
            >
              <Lock className="w-3 h-3 text-[#58eda2] shrink-0" aria-hidden="true" />
              <span className="max-w-[78px] truncate font-mono">
                {authUser.maskedIdentifier}
              </span>
              <span className="text-[#58eda2] border-l border-[#ede9e3]/25 pl-1.5 hidden xl:inline">
                {syncStatus === 'syncing'
                  ? language === 'mr'
                    ? 'सिंक...'
                    : language === 'hi'
                    ? 'सिंक...'
                    : 'Syncing'
                  : syncStatus === 'local_only'
                  ? language === 'mr'
                    ? 'लोकल'
                    : language === 'hi'
                    ? 'लोकल'
                    : 'Local'
                  : language === 'mr'
                  ? 'एनक्रिप्टेड'
                  : language === 'hi'
                  ? 'एन्क्रिप्टेड'
                  : 'Synced'}
              </span>
            </div>
          ) : isGuestMode ? (
            <div className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] rounded-[4px] bg-linen text-forest-canopy border border-forest-canopy/18 text-[11px] font-medium whitespace-nowrap shrink-0">
              <span>{language === 'mr' ? 'ASHA गेस्ट' : language === 'hi' ? 'ASHA गेस्ट' : 'ASHA Guest'}</span>
            </div>
          ) : null}

          {(authUser || isGuestMode) && (
            <button
              type="button"
              onClick={onSignOut}
              title={
                language === 'mr'
                  ? 'लॉक करा / साइन आउट'
                  : language === 'hi'
                  ? 'लॉक / साइन आउट'
                  : 'Lock & Sign Out'
              }
              className="inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] rounded-[4px] border border-forest-canopy/20 bg-paper-white text-forest-canopy text-xs font-medium whitespace-nowrap shrink-0 hover:bg-linen transition-calm cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {language === 'mr'
                  ? 'साइन आउट'
                  : language === 'hi'
                  ? 'साइन आउट'
                  : 'Sign Out'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onQuickHide}
            title={t.quickHideTitle}
            className="inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] rounded-[4px] border border-forest-canopy/20 bg-canvas-ivory text-forest-canopy text-xs font-medium whitespace-nowrap shrink-0 hover:bg-forest-canopy hover:text-paper-white transition-calm cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t.quickHideLabel}</span>
            <span className="2xl:hidden">{t.quickHideMobileLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
