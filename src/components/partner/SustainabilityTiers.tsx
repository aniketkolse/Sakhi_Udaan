import { Building2, Check, HeartHandshake, Landmark } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';

const TIER_ICONS = [HeartHandshake, Landmark, Building2];

export function SustainabilityTiers({ language }: { language: LanguageCode }) {
  const tp = TABS_STRINGS[language].partner;

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
          {tp.tiersEyebrow}
        </p>
        <h2 className="text-[24px] sm:text-[32px] font-light text-forest-canopy leading-tight">
          {tp.tiersTitleStart}
          <span className="editorial-accent text-clinic-teal">{tp.tiersTitleAccent}</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {tp.tiers.map((tier, idx) => {
          const Icon = TIER_ICONS[idx] || Building2;
          return (
            <article
              key={tier.name}
              className={`rounded-[10px] p-5 sm:p-6 border flex flex-col justify-between gap-4 ${
                tier.featured
                  ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                  : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/12'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-[4px] flex items-center justify-center ${
                      tier.featured
                        ? 'bg-paper-white/15 text-paper-white'
                        : 'bg-paper-white text-clinic-teal border border-forest-canopy/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-[4px] text-[11px] font-medium ${
                      tier.featured
                        ? 'bg-paper-white/15 text-paper-white'
                        : 'bg-paper-white text-forest-canopy border border-forest-canopy/10'
                    }`}
                  >
                    {tier.badge}
                  </span>
                </div>

                <h3 className="text-lg font-medium leading-snug">{tier.name}</h3>
                <p
                  className={`text-xl font-semibold ${
                    tier.featured ? 'text-paper-white' : 'text-clinic-teal'
                  }`}
                >
                  {tier.price}
                </p>

                <ul className="space-y-2 pt-2">
                  {tier.points.map((pt) => (
                    <li
                      key={pt}
                      className={`text-xs sm:text-sm flex items-start gap-2 leading-relaxed ${
                        tier.featured ? 'text-paper-white/85' : 'text-moss-ink'
                      }`}
                    >
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.featured ? 'text-paper-white' : 'text-clinic-teal'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
