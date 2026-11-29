import { useState } from 'react';
import {
  ArrowRight,
  Baby,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderLock,
  GraduationCap,
  Landmark,
  MapPin,
  Mic,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import type {
  ImpactAggregates,
  LanguageCode,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { localizePersonaName } from '../../data/i18nCatalog';
import { HOME_STRINGS } from '../../data/i18nHome';
import type { NavDestination } from '../layout/FloatingNavCard';

interface HeroEntryProps {
  language: LanguageCode;
  personaName?: string;
  aggregates: ImpactAggregates;
  onNavigate: (dest: NavDestination) => void;
  onStartGuestMode: () => void;
  onLoadSunitaDemo: () => void;
}

const PHOTOS = {
  heroWoman: '/src/assets/images/hero_indian_woman_1795903158663.jpg',
  doctorConsult: '/src/assets/images/card_doctor_consult_1795903159426.jpg',
  livelihoodWork: '/src/assets/images/card_childcare_work_1795903160360.jpg',
  palnaChildcare: '/src/assets/images/card_palna_childcare_1795903184159.jpg',
  mentorStory: '/src/assets/images/card_mentor_story_1795903161005.jpg',
} as const;

export function HeroEntry({
  language,
  personaName,
  aggregates,
  onNavigate,
  onStartGuestMode,
  onLoadSunitaDemo,
}: HeroEntryProps) {
  const t = UI_STRINGS[language];
  const h = HOME_STRINGS[language];
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);

  const doctorLinks: Array<{
    label: string;
    hint: string;
    icon: typeof ShieldCheck;
    dest: NavDestination;
  }> = [
    {
      label: t.subDoctorsPrep,
      hint: t.subDoctorsPrepHint,
      icon: ShieldCheck,
      dest: { tab: 'ask', askSub: 'prep' },
    },
    {
      label: t.subDoctorsVideo,
      hint: t.subDoctorsVideoHint,
      icon: Video,
      dest: { tab: 'ask', askSub: 'video' },
    },
    {
      label: t.subDoctorsMedicine,
      hint: t.subDoctorsMedicineHint,
      icon: Pill,
      dest: { tab: 'ask', askSub: 'medicine' },
    },
    {
      label: t.subDoctorsNotes,
      hint: t.subDoctorsNotesHint,
      icon: FolderLock,
      dest: { tab: 'vault' },
    },
  ];

  const careerLinks: Array<{
    label: string;
    hint: string;
    icon: typeof FileText;
    dest: NavDestination;
  }> = [
    {
      label: t.subCareerKaam,
      hint: t.subCareerKaamHint,
      icon: FileText,
      dest: { tab: 'livelihood', livelihoodSub: 'kaam' },
    },
    {
      label: t.subCareerSchemes,
      hint: t.subCareerSchemesHint,
      icon: Landmark,
      dest: { tab: 'livelihood', livelihoodSub: 'schemes' },
    },
    {
      label: t.subCareerScam,
      hint: t.subCareerScamHint,
      icon: ShieldAlert,
      dest: { tab: 'livelihood', livelihoodSub: 'scam' },
    },
    {
      label: t.subCareerMentors,
      hint: t.subCareerMentorsHint,
      icon: Users,
      dest: { tab: 'livelihood', livelihoodSub: 'mentors' },
    },
  ];

  const mapQuickLinks: Array<{
    label: string;
    icon: typeof Building2;
    dest: NavDestination;
  }> = [
    {
      label: t.subMapClinics,
      icon: Building2,
      dest: { tab: 'map', mapCategory: 'clinic_aam' },
    },
    {
      label: t.subMapMedicines,
      icon: Pill,
      dest: { tab: 'map', mapCategory: 'pharmacy_generic' },
    },
    {
      label: t.subMapWork,
      icon: Briefcase,
      dest: { tab: 'map', mapCategory: 'local_work' },
    },
    {
      label: t.subMapChildcare,
      icon: Baby,
      dest: { tab: 'map', mapCategory: 'childcare_palna' },
    },
    {
      label: t.subMapTraining,
      icon: GraduationCap,
      dest: { tab: 'map', mapCategory: 'skilling_hub' },
    },
  ];

  const storyPhotos = [
    { photo: PHOTOS.mentorStory, photoAlt: 'Sunita Tai smiling in a sunlit courtyard' },
    { photo: PHOTOS.livelihoodWork, photoAlt: 'Rekha More at her local textile cooperative' },
    { photo: PHOTOS.palnaChildcare, photoAlt: 'Mother walking outdoors with her young daughter' },
  ];

  const memberStories = h.memberStories.map((story, idx) => ({
    ...story,
    ...storyPhotos[idx % storyPhotos.length],
  }));

  const activeStory = memberStories[activeStoryIdx] ?? memberStories[0];

  const stats = [
    {
      id: 'savings',
      value: '~80%',
      label: h.outcomeSavingsEmphasis,
    },
    {
      id: 'referrals',
      value: `${aggregates.completedReferrals}+`,
      label: h.outcomeReferralsEmphasis,
    },
    {
      id: 'pathways',
      value: `${aggregates.pathwaysStarted}+`,
      label: h.outcomePathwaysEmphasis,
    },
    {
      id: 'privacy',
      value: '100%',
      label: h.outcomePrivacyEmphasis,
    },
  ];

  return (
    <div className="bg-canvas-ivory text-forest-canopy">
      {/* =====================================================================
          SECTION 1: SERENE FRAMED EDITORIAL PHOTO HERO
         ===================================================================== */}
      <section className="max-w-[1340px] mx-auto px-3 sm:px-6 pt-4 sm:pt-6">
        <div className="relative rounded-[16px] overflow-hidden min-h-[480px] sm:min-h-[540px] lg:min-h-[580px] flex items-end bg-forest-canopy">
          <img
            src={PHOTOS.heroWoman}
            alt="Warm candid portrait of an Indian mother smiling with her child in golden sunlight"
            className="absolute inset-0 w-full h-full object-cover object-[72%_20%]"
          />
          <div aria-hidden="true" className="absolute inset-0 maven-hero-fade" />

          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-10 sm:py-14">
            <div className="max-w-[600px] space-y-5">
              <h1 className="text-[38px] sm:text-[52px] lg:text-[62px] font-light leading-[1.04] tracking-tight text-paper-white">
                {t.heroTitleStart}
                <span className="editorial-accent-hero text-paper-white">
                  {t.heroTitleAccent}
                </span>
              </h1>

              <p className="text-[16px] sm:text-[19px] font-normal leading-[1.5] text-paper-white/90 max-w-[520px]">
                {t.heroSubtitle}
              </p>

              {/* Two Clear, Primary Category Entry Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate({ tab: 'ask', askSub: 'prep' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[50px] rounded-[4px] bg-paper-white text-forest-canopy text-base font-medium hover:bg-linen transition-calm cursor-pointer"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ tab: 'livelihood', livelihoodSub: 'kaam' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[50px] rounded-[4px] bg-forest-canopy/75 backdrop-blur-xs border border-paper-white/45 text-paper-white text-base font-medium hover:bg-forest-canopy transition-calm cursor-pointer"
                >
                  <span>{t.heroSecondaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Quiet Secondary Utilities: Demo Persona & ASHA Helper Mode */}
              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-paper-white/85">
                <button
                  type="button"
                  onClick={() => {
                    onLoadSunitaDemo();
                    onNavigate({ tab: 'vault' });
                  }}
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-paper-white transition-calm cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.demoPersonaBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onStartGuestMode();
                    onNavigate({ tab: 'ask', askSub: 'prep' });
                  }}
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-paper-white transition-calm cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.heroHelperCta}</span>
                </button>

                {personaName && (
                  <span className="text-xs text-paper-white/75">
                    · {h.activeProfilePrefix} {localizePersonaName(personaName, language)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: TWO CLEAR TOP-LEVEL CATEGORIES + SUBCATEGORIES
         ===================================================================== */}
      <section className="max-w-[1340px] mx-auto px-3 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="max-w-[640px] space-y-2">
          <h2 className="text-[32px] sm:text-[42px] font-light leading-[1.08] text-forest-canopy">
            {t.homeChooseTitle}
            <span className="editorial-accent text-clinic-teal">{t.homeChooseAccent}</span>
          </h2>
          <p className="text-[15px] sm:text-base text-moss-ink leading-relaxed">
            {t.homeChooseSub}
          </p>
        </div>

        {/* Two Equal Luxury Cards: Doctors & Health | Career & Work */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Doctors & Health */}
          <div className="bg-paper-white rounded-[12px] border border-forest-canopy/10 overflow-hidden flex flex-col">
            <div className="relative h-52 sm:h-56 overflow-hidden bg-linen">
              <img
                src={PHOTOS.doctorConsult}
                alt="Compassionate Indian female doctor in a sunlit clinic"
                className="w-full h-full object-cover object-top"
              />
              <div aria-hidden="true" className="absolute inset-0 maven-photo-fade" />
              <div className="absolute bottom-5 left-6 right-6 text-paper-white">
                <h3 className="text-[26px] sm:text-[30px] font-light leading-tight">
                  {t.navDoctorsCategory}
                </h3>
                <p className="text-sm text-paper-white/85 mt-1 max-w-md">
                  {t.homeDoctorCardDesc}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 divide-y divide-forest-canopy/8">
              {doctorLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigate(item.dest)}
                    className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-[6px] bg-canvas-ivory border border-forest-canopy/10 text-clinic-teal flex items-center justify-center shrink-0 group-hover:bg-forest-canopy group-hover:text-paper-white transition-calm">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] sm:text-base font-medium text-forest-canopy group-hover:text-clinic-teal transition-calm">
                          {item.label}
                        </p>
                        <p className="text-xs sm:text-[13px] text-quiet-gray mt-0.5">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-quiet-gray shrink-0 group-hover:text-forest-canopy group-hover:translate-x-1 transition-calm"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Career & Work */}
          <div className="bg-paper-white rounded-[12px] border border-forest-canopy/10 overflow-hidden flex flex-col">
            <div className="relative h-52 sm:h-56 overflow-hidden bg-linen">
              <img
                src={PHOTOS.livelihoodWork}
                alt="Confident rural Indian woman smiling at her local workplace"
                className="w-full h-full object-cover object-top"
              />
              <div aria-hidden="true" className="absolute inset-0 maven-photo-fade" />
              <div className="absolute bottom-5 left-6 right-6 text-paper-white">
                <h3 className="text-[26px] sm:text-[30px] font-light leading-tight">
                  {t.navCareerCategory}
                </h3>
                <p className="text-sm text-paper-white/85 mt-1 max-w-md">
                  {t.homeCareerCardDesc}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 divide-y divide-forest-canopy/8">
              {careerLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigate(item.dest)}
                    className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-[6px] bg-canvas-ivory border border-forest-canopy/10 text-clinic-teal flex items-center justify-center shrink-0 group-hover:bg-forest-canopy group-hover:text-paper-white transition-calm">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] sm:text-base font-medium text-forest-canopy group-hover:text-clinic-teal transition-calm">
                          {item.label}
                        </p>
                        <p className="text-xs sm:text-[13px] text-quiet-gray mt-0.5">
                          {item.hint}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-quiet-gray shrink-0 group-hover:text-forest-canopy group-hover:translate-x-1 transition-calm"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Calm Dark-Green Talking Sakhi AI Guide Card (First-Time Friendly) */}
        <div className="bg-forest-canopy text-paper-white rounded-[12px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="w-12 h-12 rounded-[8px] bg-paper-white/12 border border-paper-white/20 flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5 text-paper-white" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-paper-white/75">
                {t.navSakhiAi}
              </p>
              <h3 className="text-xl sm:text-2xl font-light text-paper-white leading-snug">
                {language === 'mr'
                  ? 'कुठे क्लिक करायचे समजत नाही का? सखी AI ला थेट बोला.'
                  : language === 'hi'
                    ? 'कहाँ क्लिक करना है समझ नहीं आ रहा? सखी AI से सीधे बोलें।'
                    : 'Not sure where to tap? Just speak or ask Sakhi AI.'}
              </h3>
              <p className="text-sm text-paper-white/85 leading-relaxed">
                {language === 'mr'
                  ? 'तुमच्या भाषेत प्रश्न विचारा — पिंपरी, पुणे व मुळशीतील सरकारी दवाखाने, स्वस्त जन औषधी, काम, बचत गट किंवा योजनांची माहिती घेऊन थेट त्या पानावर जा.'
                  : language === 'hi'
                    ? 'अपनी भाषा में पूछें — पिंपरी, पुणे व मुलशी के सरकारी अस्पताल, सस्ती जन औषधि, काम, बचत गट या योजनाओं की जानकारी लेकर सीधे उसी पेज पर जाएँ।'
                    : 'Ask in English, Marathi, or Hindi — get verified Pune & Pimpri-Chinchwad hospital, Jan Aushadhi, work, or scheme answers and jump straight to that screen.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ tab: 'chat' })}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[50px] rounded-[4px] bg-paper-white text-forest-canopy text-sm sm:text-base font-medium hover:bg-linen transition-calm shrink-0 cursor-pointer"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>
              {language === 'mr'
                ? 'सखी AI शी बोला'
                : language === 'hi'
                  ? 'सखी AI से बात करें'
                  : 'Talk to Sakhi AI'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Clean Horizontal Nearby Map Strip */}
        <div className="bg-paper-white rounded-[12px] border border-forest-canopy/10 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-clinic-teal">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.navMapCategory}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-light text-forest-canopy">
                {t.homeMapStripTitle}
              </h3>
              <p className="text-sm text-moss-ink max-w-2xl">{t.homeMapStripSub}</p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ tab: 'map', mapCategory: 'all' })}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 transition-calm shrink-0 cursor-pointer"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>{t.homeMapStripCta}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {mapQuickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.dest)}
                  className="flex items-center gap-2.5 px-3.5 py-3 min-h-[48px] rounded-[6px] bg-canvas-ivory border border-forest-canopy/10 text-left text-xs sm:text-sm font-medium text-forest-canopy hover:border-forest-canopy/35 hover:bg-linen transition-calm cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
                  <span className="leading-snug">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: QUIET IMPACT & REAL WOMEN STORIES (Warm Linen Surface)
         ===================================================================== */}
      <section className="bg-linen border-t border-forest-canopy/8 py-14 sm:py-18">
        <div className="max-w-[1340px] mx-auto px-3 sm:px-6 space-y-12">
          {/* Clean 4-Metric Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-forest-canopy/10 pb-10">
            {stats.map((stat) => (
              <div key={stat.id} className="space-y-1">
                <p className="text-3xl sm:text-4xl font-light text-forest-canopy tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-moss-ink">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Single Editorial Portrait Story Card */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[28px] sm:text-[38px] font-light leading-[1.08] text-forest-canopy">
                {t.homeStoriesTitle}
                <span className="editorial-accent text-clinic-teal">{t.homeStoriesAccent}</span>
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={h.prevStoryAria}
                  onClick={() =>
                    setActiveStoryIdx(
                      (prev) => (prev - 1 + memberStories.length) % memberStories.length
                    )
                  }
                  className="w-10 h-10 rounded-[4px] border border-forest-canopy/18 bg-paper-white text-forest-canopy flex items-center justify-center hover:border-forest-canopy cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={h.nextStoryAria}
                  onClick={() =>
                    setActiveStoryIdx((prev) => (prev + 1) % memberStories.length)
                  }
                  className="w-10 h-10 rounded-[4px] border border-forest-canopy/18 bg-paper-white text-forest-canopy flex items-center justify-center hover:border-forest-canopy cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-paper-white rounded-[12px] border border-forest-canopy/10 overflow-hidden grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-4 relative min-h-[260px] md:min-h-[320px] bg-oat-paper">
                <img
                  src={activeStory.photo}
                  alt={activeStory.photoAlt}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              </div>
              <div className="md:col-span-8 p-6 sm:p-10 flex flex-col justify-between gap-6">
                <blockquote className="text-lg sm:text-[22px] font-normal leading-[1.4] text-quote-charcoal">
                  {activeStory.quote}
                </blockquote>
                <div className="border-t border-forest-canopy/10 pt-4">
                  <p className="text-base font-medium text-forest-canopy">{activeStory.name}</p>
                  <p className="text-sm text-quiet-gray">{activeStory.byline}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
