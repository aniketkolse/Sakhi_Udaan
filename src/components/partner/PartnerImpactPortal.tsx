import type {
  EncryptedVaultEnvelope,
  ImpactAggregates,
  LanguageCode,
  VerifiedMapPin,
  ZeroPiiImpactEvent,
} from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { BrandLogo } from '../layout/BrandLogo';
import { OutcomeRingStats } from './OutcomeRingStats';
import { SubmitResourceForm } from './SubmitResourceForm';
import { SustainabilityTiers } from './SustainabilityTiers';
import { ZeroPiiInspector } from './ZeroPiiInspector';

interface PartnerImpactPortalProps {
  language: LanguageCode;
  aggregates: ImpactAggregates;
  recentEvents: ZeroPiiImpactEvent[];
  lastSentPayload: Record<string, unknown>;
  lastEncryptedEnvelope?: EncryptedVaultEnvelope | null;
  onResourcePublished: (newPin: VerifiedMapPin) => void;
}

export function PartnerImpactPortal({
  language,
  aggregates,
  recentEvents,
  lastSentPayload,
  lastEncryptedEnvelope,
  onResourcePublished,
}: PartnerImpactPortalProps) {
  const tp = TABS_STRINGS[language].partner;

  return (
    <div className="max-w-[1340px] mx-auto px-3 sm:px-6 py-6 pb-24 lg:pb-12 space-y-6">
      <div className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/10 p-5 sm:p-8 space-y-8">
        <div className="border-b border-forest-canopy/10 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
              {tp.eyebrow}
            </p>
            <h1 className="text-[28px] sm:text-[38px] font-light leading-[1.08]">
              {tp.titleStart}
              <span className="editorial-accent text-clinic-teal">{tp.titleAccent}</span>
            </h1>
            <p className="text-sm sm:text-base text-moss-ink max-w-2xl">
              {tp.subtitle}
            </p>
          </div>
          <BrandLogo variant="partner" language={language} />
        </div>

        {/* 1. 4 Animated SVG Outcome Rings */}
        <OutcomeRingStats language={language} aggregates={aggregates} />

        {/* 2. Collapsible Pine Panel Zero-PII Telemetry & Encrypted Vault Envelope Inspector */}
        <ZeroPiiInspector
          language={language}
          lastSentPayload={lastSentPayload}
          recentEvents={recentEvents}
          lastEncryptedEnvelope={lastEncryptedEnvelope}
        />

        {/* 3. Firebase Google Sign-In Gated Submit Verified Resource Form */}
        <SubmitResourceForm language={language} onResourcePublished={onResourcePublished} />

        {/* 4. Free-for-Women vs B2B/B2G Sustainability Tiers */}
        <SustainabilityTiers language={language} />
      </div>
    </div>
  );
}
