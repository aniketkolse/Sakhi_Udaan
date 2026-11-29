import type { ImpactAggregates, LanguageCode } from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';

interface OutcomeRingStatsProps {
  language: LanguageCode;
  aggregates: ImpactAggregates;
}

export function OutcomeRingStats({ language, aggregates }: OutcomeRingStatsProps) {
  const tp = TABS_STRINGS[language].partner;
  const rl = tp.ringLabels;

  const rings = [
    {
      id: 'referrals',
      value: aggregates.completedReferrals,
      target: 200,
      label: rl.referralsTitle,
      sublabel: rl.referralsSub,
    },
    {
      id: 'services',
      value: aggregates.servicesAccessed,
      target: 500,
      label: rl.servicesTitle,
      sublabel: rl.servicesSub,
    },
    {
      id: 'pathways',
      value: aggregates.pathwaysStarted,
      target: 180,
      label: rl.pathwaysTitle,
      sublabel: rl.pathwaysSub,
    },
    {
      id: 'barriers',
      value: aggregates.barriersReduced + aggregates.scamsBlocked,
      target: 450,
      label: rl.barriersTitle,
      sublabel: `${aggregates.scamsBlocked} ${rl.scamsWord} · ${aggregates.barriersReduced} ${rl.barriersWord}`,
    },
  ];

  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-clinic-teal">
            {tp.ringsEyebrow}
          </p>
          <h2 className="text-[26px] sm:text-[34px] font-light text-forest-canopy leading-tight">
            {tp.ringsTitleStart}
            <span className="editorial-accent text-clinic-teal">{tp.ringsTitleAccent}</span>
          </h2>
        </div>
        <span className="text-xs text-quiet-gray tabular-nums">
          {tp.lastSynced} {aggregates.updatedAtISO.slice(0, 16).replace('T', ' ')} UTC
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {rings.map((ring) => {
          const pct = Math.min(0.95, Math.max(0.18, ring.value / ring.target));
          const dashOffset = circumference * (1 - pct);
          return (
            <div
              key={ring.id}
              className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 flex flex-col items-center text-center space-y-3"
            >
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`grad-${ring.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#028c74" />
                      <stop offset="100%" stopColor="#58eda2" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke="#e5ded4"
                    strokeWidth="9"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={`url(#grad-${ring.id})`}
                    strokeWidth="9"
                    strokeLinecap="butt"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                  />
                </svg>
                <span className="absolute text-3xl font-light text-forest-canopy tabular-nums">
                  {ring.value}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-forest-canopy leading-snug">
                  {ring.label}
                </h3>
                <p className="text-xs text-quiet-gray">{ring.sublabel}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
