import * as React from 'react';
import { Component, type ErrorInfo, type ReactNode, Suspense, useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, ExternalLink } from 'lucide-react';
import type {
  ActiveTab,
  BarrierReducedType,
  ImpactEventType,
  VerifiedMapPin,
} from '../shared/types';
import { AuthScreen } from './components/auth/AuthScreen';
import { FloatingSakhiAiWidget } from './components/chat/FloatingSakhiAiWidget';
import { SakhiAiChatTab } from './components/chat/SakhiAiChatTab';
import { HeroEntry } from './components/home/HeroEntry';
import { AnnouncementStrip } from './components/layout/AnnouncementStrip';
import { BrandLogo } from './components/layout/BrandLogo';
import { DecoyScreen } from './components/layout/DecoyScreen';
import {
  FloatingNavCard,
  type AskSubTab,
  type LivelihoodSubTab,
  type MapCategoryFilter,
  type NavDestination,
} from './components/layout/FloatingNavCard';
import { GuestModeBanner } from './components/layout/GuestModeBanner';
import { MobileBottomDock } from './components/layout/MobileBottomDock';

const AskConsultTab = React.lazy(() =>
  import('./components/ask/AskConsultTab').then((mod) => ({ default: mod.AskConsultTab }))
);
const CareVaultTab = React.lazy(() =>
  import('./components/vault/CareVaultTab').then((mod) => ({ default: mod.CareVaultTab }))
);
const UnifiedLifeWorkMap = React.lazy(() =>
  import('./components/map/UnifiedLifeWorkMap').then((mod) => ({ default: mod.UnifiedLifeWorkMap }))
);
const LivelihoodHubTab = React.lazy(() =>
  import('./components/livelihood/LivelihoodHubTab').then((mod) => ({ default: mod.LivelihoodHubTab }))
);
const PartnerImpactPortal = React.lazy(() =>
  import('./components/partner/PartnerImpactPortal').then((mod) => ({ default: mod.PartnerImpactPortal }))
);
import { UI_STRINGS } from './data/i18n';
import { VERIFIED_MAP_PINS } from './data/verifiedDirectory';
import { useAuthVault } from './hooks/useAuthVault';
import { useImpactTelemetry } from './hooks/useImpactTelemetry';
import {
  fetchVerifiedResourcesFromFirestore,
  testFirestoreConnection,
} from './lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Sakhi Udaan ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas-ivory text-forest-canopy flex items-center justify-center p-6">
          <div className="bg-paper-white text-forest-canopy rounded-[12px] p-6 max-w-md w-full space-y-4 border border-forest-canopy/15">
            <h1 className="text-xl font-medium">Sakhi Udaan paused safely</h1>
            <p className="text-sm text-moss-ink">
              Your local health notes remain safely on this device. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium cursor-pointer"
            >
              Reload Sakhi Udaan
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SakhiUdaanShell() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [askSubTab, setAskSubTab] = useState<AskSubTab>('prep');
  const [livelihoodSubTab, setLivelihoodSubTab] = useState<LivelihoodSubTab>('kaam');
  const [mapCategory, setMapCategory] = useState<MapCategoryFilter>('all');
  const [mapFocusPinId, setMapFocusPinId] = useState<string | undefined>(undefined);

  const [isDecoyMode, setIsDecoyMode] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || ''
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [partnerPins, setPartnerPins] = useState<VerifiedMapPin[]>([]);
  const [digestInput, setDigestInput] = useState('');
  const [digestJoined, setDigestJoined] = useState(false);

  const {
    authMode,
    authUser,
    vault,
    syncStatus,
    lastEncryptedEnvelope,
    isGuestMode,
    isPinLocked,
    statusToast,
    registerAccount,
    loginAccount,
    loginDemoSunita,
    signOutAndWipeMemory,
    startGuestMode,
    finishAndWipeGuestMode,
    setLanguage,
    toggleLiteMode,
    toggleDiscreetMode,
    updateBandwidth,
    addCareNote,
    deleteCareNote,
    saveDoctorQuestionsToVault,
    addReminder,
    toggleReminder,
    deleteReminder,
    saveKaamParichay,
    toggleThirtyDayStep,
    toggleStartedPathway,
    recordReferralCompleted,
    recordScamCheckHistory,
    loadSunitaDemo,
    enablePinLock,
    lockVaultNow,
    unlockWithPin,
    disablePinLock,
    wipeAllLocalData,
  } = useAuthVault();

  const { aggregates, recentEvents, lastSentPayload, logZeroPiiEvent } = useImpactTelemetry();

  useEffect(() => {
    void testFirestoreConnection();

    fetch('/api/public-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.googleMapsApiKey && !mapsApiKey) {
          setMapsApiKey(String(data.googleMapsApiKey));
        }
      })
      .catch(() => {
        // Fallback village vector map stays active
      });

    fetchVerifiedResourcesFromFirestore()
      .then((remotePins) => {
        if (remotePins.length > 0) {
          setPartnerPins(remotePins);
        }
      })
      .catch(() => {
        // Seed directory remains available offline
      });
  }, [mapsApiKey]);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const triggerQuickHide = () => {
    setIsDecoyMode(true);
    setActiveTab('home');
    // Immediately flush any pending encrypted save, then wipe in-memory session & sessionStorage
    if (authMode === 'authenticated' || authMode === 'guest') {
      void signOutAndWipeMemory({ silent: true });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerQuickHide();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const t = UI_STRINGS[vault.language];

  useEffect(() => {
    document.documentElement.lang = isDecoyMode ? 'en' : vault.language;
    document.title = isDecoyMode
      ? 'Methi Bhaji, Chapati, Dal & Rice — Gharghuti Ruchkar'
      : t.pageTitle;
  }, [isDecoyMode, vault.language, t.pageTitle]);

  const allMapPins = [...partnerPins, ...VERIFIED_MAP_PINS];

  const handleNavigate = (dest: NavDestination) => {
    setActiveTab(dest.tab);
    if (dest.askSub) setAskSubTab(dest.askSub);
    if (dest.livelihoodSub) setLivelihoodSubTab(dest.livelihoodSub);
    if (dest.mapCategory) {
      setMapCategory(dest.mapCategory);
    } else if (dest.mapPinId) {
      setMapCategory('all');
    }
    setMapFocusPinId(dest.mapPinId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: ActiveTab) => {
    handleNavigate({ tab });
  };

  const handleReferralCompleted = (pin: VerifiedMapPin, barrier: BarrierReducedType) => {
    recordReferralCompleted(pin.id);
    void logZeroPiiEvent({
      eventType: 'referral_completed',
      category: pin.layer,
      barrierReduced: barrier,
      districtBucket: pin.district.replace(/\s+/g, '_'),
    });
  };

  const handleSignOut = () => {
    setActiveTab('home');
    void signOutAndWipeMemory();
  };

  if (isDecoyMode) {
    return (
      <DecoyScreen
        language={vault.language}
        pinRequired={false}
        onVerifyPinAndRestore={async () => {
          setIsDecoyMode(false);
          return true;
        }}
        onRestoreDirect={() => setIsDecoyMode(false)}
      />
    );
  }

  const isAuthOverlayVisible = authMode === 'signed_out' || authMode === 'checking';

  return (
    <div className="relative min-h-screen">
      <div
        aria-hidden={isAuthOverlayVisible}
        className={`min-h-screen bg-canvas-ivory text-forest-canopy flex flex-col transition-calm ${
          vault.liteMode ? 'lite-mode' : ''
        } ${
          isAuthOverlayVisible
            ? 'blur-[5px] brightness-[0.92] scale-[1.004] pointer-events-none select-none h-screen overflow-hidden'
            : ''
        }`}
      >
        {/* Quiet Warm-Linen Top Strip */}
        <AnnouncementStrip
          language={vault.language}
          liteMode={vault.liteMode}
          onToggleLiteMode={toggleLiteMode}
        />

      {/* Non-Intrusive Google Maps Quota Notice */}
      {mapsQuotaExceeded && (
        <div
          role="status"
          className="no-print bg-amber-50 text-amber-950 border-b border-amber-200 px-4 py-2 text-xs sm:text-sm"
        >
          <div className="max-w-[1340px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
              <span>{t.mapsQuotaNotice}</span>
            </p>
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline font-medium whitespace-nowrap"
            >
              <span>{t.mapsQuotaLink}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Sticky Top Category Navigation Bar */}
      <FloatingNavCard
        activeTab={activeTab}
        onNavigate={handleNavigate}
        language={vault.language}
        onChangeLanguage={setLanguage}
        onQuickHide={triggerQuickHide}
        authUser={authUser}
        isGuestMode={isGuestMode}
        syncStatus={syncStatus}
        onSignOut={handleSignOut}
      />

      {/* ASHA / NGO Helper Mode Banner */}
      {isGuestMode && (
        <GuestModeBanner
          language={vault.language}
          onFinishAndWipe={finishAndWipeGuestMode}
        />
      )}

      {/* Calm Status Toast */}
      {statusToast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 lg:bottom-6 right-20 sm:right-24 z-50 bg-forest-canopy text-paper-white border border-forest-canopy/20 px-4 py-3 rounded-[8px] text-sm font-medium max-w-sm shadow-dropdown"
        >
          {statusToast}
        </div>
      )}

      <main className="flex-1">
        {activeTab === 'home' && (
          <HeroEntry
            language={vault.language}
            personaName={vault.personaName}
            aggregates={aggregates}
            onNavigate={handleNavigate}
            onStartGuestMode={startGuestMode}
            onLoadSunitaDemo={() => loadSunitaDemo(true)}
          />
        )}

        {activeTab === 'vault' && (
          <Suspense fallback={
            <div className="min-h-[300px] bg-linen rounded-[8px] animate-pulse" />
          }>
            <CareVaultTab
              vault={vault}
              isGuestMode={isGuestMode}
              isPinLocked={isPinLocked}
              onToggleDiscreetMode={toggleDiscreetMode}
              onUpdateBandwidth={updateBandwidth}
              onAddCareNote={addCareNote}
              onDeleteCareNote={deleteCareNote}
              onAddReminder={addReminder}
              onToggleReminder={toggleReminder}
              onDeleteReminder={deleteReminder}
              onEnablePin={enablePinLock}
              onLockNow={lockVaultNow}
              onUnlockWithPin={unlockWithPin}
              onDisablePin={disablePinLock}
              onWipeAll={wipeAllLocalData}
              onNavigate={handleNavigate}
            />
          </Suspense>
        )}

        {activeTab === 'ask' && (
          <Suspense fallback={
            <div className="min-h-[300px] bg-linen rounded-[8px] animate-pulse" />
          }>
            <AskConsultTab
              language={vault.language}
              activeSubTab={askSubTab}
              onChangeSubTab={setAskSubTab}
              lifeStage={vault.lifeStageBandwidth.stage}
              careNotes={vault.careNotes}
              discreetMode={vault.discreetMode}
              onSaveQuestionsToVault={saveDoctorQuestionsToVault}
              onSaveConsultNote={addCareNote}
              onNavigate={handleNavigate}
              onLogZeroPii={
                (eventType: ImpactEventType, category: string, barrier?: BarrierReducedType) => {
                void logZeroPiiEvent({
                  eventType,
                  category,
                  barrierReduced: barrier,
                  districtBucket: 'Pune_Rural',
                });
              }}
            />
          </Suspense>
        )}

        {activeTab === 'chat' && (
          <SakhiAiChatTab
            language={vault.language}
            onNavigate={handleNavigate}
            onLogChatInteraction={(category) => {
              void logZeroPiiEvent({
                eventType: 'service_accessed',
                category,
                barrierReduced: 'verified_info',
                districtBucket: 'Pune_PCMC',
              });
            }}
          />
        )}

        {activeTab === 'map' && (
          <Suspense fallback={
            <div className="min-h-[400px] bg-linen rounded-[8px] animate-pulse" />
          }>
            <UnifiedLifeWorkMap
              pins={allMapPins}
              language={vault.language}
              liteMode={vault.liteMode}
              mapsApiKey={mapsApiKey}
              mapsQuotaExceeded={mapsQuotaExceeded}
              selectedCategory={mapCategory}
              onChangeCategory={setMapCategory}
              selectedPinIdFromNav={mapFocusPinId}
              defaultPincode={vault.villagePincode || '411018'}
              onLogReferralCompleted={handleReferralCompleted}
              onLogServiceAccessed={(category: string) => {
                void logZeroPiiEvent({
                  eventType: 'service_accessed',
                  category,
                  districtBucket: 'Pune_PCMC',
                });
              }}
            />
          </Suspense>
        )}

        {activeTab === 'livelihood' && (
          <Suspense fallback={
            <div className="min-h-[300px] bg-linen rounded-[8px] animate-pulse" />
          }>
            <LivelihoodHubTab
              language={vault.language}
              vault={vault}
              activeSubTab={livelihoodSubTab}
              onChangeSubTab={setLivelihoodSubTab}
              onSaveKaamParichay={saveKaamParichay}
              onToggleThirtyDayStep={toggleThirtyDayStep}
              onToggleStartedPathway={toggleStartedPathway}
              onLogPathwayStarted={(category: string) => {
                void logZeroPiiEvent({
                  eventType: 'pathway_started',
                  category,
                  barrierReduced: 'work_clarity',
                  districtBucket: 'Pune_Rural',
                });
              }}
              onLogScamChecked={(verdict: 'GREEN' | 'AMBER' | 'RED') => {
                recordScamCheckHistory(verdict, `Scam Shield check (${verdict})`);
                void logZeroPiiEvent({
                  eventType: 'scam_checked',
                  category: `verdict_${verdict.toLowerCase()}`,
                  barrierReduced: verdict === 'RED' ? 'privacy_safe' : 'verified_info',
                  districtBucket: 'Pune_Rural',
                });
              }}
              onLogMentorSession={(category: string) => {
                void logZeroPiiEvent({
                  eventType: 'teleconsult_joined',
                  category,
                  barrierReduced: 'work_clarity',
                  districtBucket: 'Pune_Rural',
                });
              }}
            />
          </Suspense>
        )}

        {activeTab === 'partner' && (
          <Suspense fallback={
            <div className="min-h-[300px] bg-linen rounded-[8px] animate-pulse" />
          }>
            <PartnerImpactPortal
              language={vault.language}
              aggregates={aggregates}
              recentEvents={recentEvents}
              lastSentPayload={lastSentPayload}
              lastEncryptedEnvelope={lastEncryptedEnvelope}
              onResourcePublished={(newPin: VerifiedMapPin) => {
                setPartnerPins((prev) => [newPin, ...prev]);
              }}
            />
          </Suspense>
        )}
      </main>

      {/* Refined Quiet Editorial Footer */}
      <footer className="no-print bg-forest-canopy text-paper-white pb-24 lg:pb-14 pt-14 mt-8">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-6">
            <BrandLogo variant="footer" language={vault.language} />

            <div className="bg-paper-white/6 rounded-[8px] border border-paper-white/12 p-5 space-y-3 max-w-md">
              <p className="text-xs font-medium uppercase tracking-wider text-paper-white/70">
                {t.footerDigestTitle}
              </p>
              <p className="text-sm font-light text-paper-white/90 leading-relaxed">
                {t.footerDigestDesc}
              </p>

              {digestJoined ? (
                <p className="text-sm text-paper-white font-medium">{t.footerDigestJoined}</p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (digestInput.trim()) {
                      setDigestJoined(true);
                      setDigestInput('');
                    }
                  }}
                  className="flex items-end gap-3"
                >
                  <input
                    type="email"
                    required
                    value={digestInput}
                    onChange={(e) => setDigestInput(e.target.value)}
                    placeholder={t.footerDigestPlaceholder}
                    aria-label={t.footerDigestPlaceholder}
                    className="flex-1 bg-transparent border-0 border-b border-paper-white/40 rounded-none py-2 text-sm text-paper-white placeholder:text-paper-white/50 focus:outline-none focus:border-paper-white"
                  />
                  <button
                    type="submit"
                    aria-label={t.footerDigestBtn}
                    className="px-4 py-2 min-h-[40px] rounded-[4px] bg-paper-white text-forest-canopy text-sm font-medium hover:bg-linen transition-calm cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>{t.footerDigestBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wider text-paper-white/65">
              {t.footerColCare}
            </h2>
            <ul className="space-y-2.5 text-sm text-paper-white/90">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'ask', askSub: 'prep' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkShield}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'ask', askSub: 'video' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkDoctors}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'ask', askSub: 'medicine' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkMedicines}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'vault' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkVault}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wider text-paper-white/65">
              {t.footerColWork}
            </h2>
            <ul className="space-y-2.5 text-sm text-paper-white/90">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'livelihood', livelihoodSub: 'kaam' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkKaam}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'livelihood', livelihoodSub: 'scam' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkScam}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'map', mapCategory: 'all' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkMap}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate({ tab: 'partner' })}
                  className="hover:text-paper-white hover:underline cursor-pointer text-left"
                >
                  {t.footerLinkPartner}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-wider text-paper-white/65">
              {t.footerColHelplines}
            </h2>
            <ul className="space-y-2.5 text-sm text-paper-white/90">
              <li>
                <a href="tel:112" className="hover:underline">
                  {t.footerHelplines.h112}
                </a>
              </li>
              <li>
                <a href="tel:181" className="hover:underline">
                  {t.footerHelplines.h181}
                </a>
              </li>
              <li>
                <a href="tel:104" className="hover:underline">
                  {t.footerHelplines.h104}
                </a>
              </li>
              <li>
                <a href="tel:14416" className="hover:underline">
                  {t.footerHelplines.h14416}
                </a>
              </li>
              <li>
                <a href="tel:1930" className="hover:underline">
                  {t.footerHelplines.h1930}
                </a>
              </li>
            </ul>
            <p className="text-xs text-paper-white/65 pt-2">
              {t.footerEscPrefix}{' '}
              <kbd className="px-1.5 py-0.5 rounded-[4px] bg-paper-white/12 border border-paper-white/25 text-paper-white">
                Esc
              </kbd>{' '}
              {t.footerEscSuffix}
            </p>
          </div>
        </div>
      </footer>

      {/* Global Right-Edge Circular Light-Green Floating Sakhi AI Assistant */}
      {!isAuthOverlayVisible && (
        <FloatingSakhiAiWidget
          language={vault.language}
          hidden={activeTab === 'chat'}
          onNavigate={handleNavigate}
          onLogChatInteraction={(category) => {
            void logZeroPiiEvent({
              eventType: 'service_accessed',
              category,
              barrierReduced: 'verified_info',
              districtBucket: 'Pune_PCMC',
            });
          }}
        />
      )}

      {/* Mobile Bottom Dock + Dark-Green Sakhi AI Center Button */}
      {!isAuthOverlayVisible && (
        <MobileBottomDock
          activeTab={activeTab}
          onSelectTab={handleTabChange}
          onQuickVoiceAsk={() => handleNavigate({ tab: 'chat' })}
          language={vault.language}
        />
      )}
      </div>

      {/* Centered Glassmorphic Sign-In / Sign-Up Popup Over Blurred Website */}
      {authMode === 'checking' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-[#013126]/45 backdrop-blur-md flex items-center justify-center p-6"
        >
          <div className="bg-[#ede9e3] text-[#013126] rounded-[12px] px-6 py-5 border border-[#013126]/15 text-sm font-medium">
            Checking secure session...
          </div>
        </div>
      )}

      {authMode === 'signed_out' && (
        <AuthScreen
          language={vault.language}
          onChangeLanguage={setLanguage}
          onLogin={loginAccount}
          onRegister={registerAccount}
          onLoginDemoSunita={loginDemoSunita}
          onStartGuestMode={() => {
            setActiveTab('home');
            startGuestMode();
          }}
          onQuickHide={triggerQuickHide}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SakhiUdaanShell />
    </AppErrorBoundary>
  );
}
