import { useState } from 'react';
import { CheckCircle2, ExternalLink, FileCheck2, ShieldCheck } from 'lucide-react';
import type { LanguageCode, LivelihoodScheme } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { SCHEME_LOCALE } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { VERIFIED_SCHEMES } from '../../data/verifiedOpportunities';

interface SchemesAndWorkListProps {
  language: LanguageCode;
  startedPathwayIds: string[];
  onToggleStartPathway: (schemeId: string) => void;
  onLogPathwayStarted: (category: string) => void;
}

const CATEGORIES: Array<'All' | LivelihoodScheme['category']> = [
  'All',
  'Bachat Gat / SHG',
  'Sakhi Cadre',
  'Women Startup Grant',
  'Skilling',
  'Apprenticeship',
];

export function SchemesAndWorkList({
  language,
  startedPathwayIds,
  onToggleStartPathway,
  onLogPathwayStarted,
}: SchemesAndWorkListProps) {
  const t = UI_STRINGS[language];
  const tl = TABS_STRINGS[language].livelihood;
  const schemeLocMap = SCHEME_LOCALE[language] || {};

  const [selectedCategory, setSelectedCategory] =
    useState<'All' | LivelihoodScheme['category']>('All');

  const visibleSchemes =
    selectedCategory === 'All'
      ? VERIFIED_SCHEMES
      : VERIFIED_SCHEMES.filter((s) => s.category === selectedCategory);

  const handleToggle = (scheme: LivelihoodScheme) => {
    const alreadyStarted = startedPathwayIds.includes(scheme.id);
    onToggleStartPathway(scheme.id);
    if (!alreadyStarted) {
      onLogPathwayStarted(scheme.category.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
    }
  };

  return (
    <section className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] sm:text-[30px] font-light leading-tight text-forest-canopy">
            {tl.schemesTitleStart}
            <span className="editorial-accent text-clinic-teal">{tl.schemesTitleAccent}</span>
          </h2>
          <p className="text-sm text-moss-ink max-w-2xl">
            {tl.schemesSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 min-h-[40px] rounded-[4px] text-xs font-medium border transition-calm cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                  : 'bg-paper-white text-forest-canopy border-forest-canopy/15 hover:border-forest-canopy/40'
              }`}
            >
              {cat === 'All' ? tl.schemeAllCat : tl.schemeCatLabels[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleSchemes.map((scheme) => {
          const isStarted = startedPathwayIds.includes(scheme.id);
          const loc = schemeLocMap[scheme.id];
          const docs = loc?.docs ?? scheme.documentsRequired;
          return (
            <article
              key={scheme.id}
              className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
                    {tl.schemeCatLabels[scheme.category]}
                  </span>
                  <span className="text-xs text-quiet-gray">
                    {loc?.organization ?? scheme.organization}
                  </span>
                </div>

                <h3 className="text-lg font-medium text-forest-canopy leading-snug">
                  {loc?.title ?? scheme.title}
                </h3>

                <p className="text-sm font-medium text-clinic-teal">
                  {loc?.benefit ?? scheme.benefitHighlight}
                </p>
                <p className="text-xs text-moss-ink">
                  <strong>{tl.schemeEligibility}</strong> {loc?.eligibility ?? scheme.eligibility}
                </p>

                <div className="bg-linen rounded-[8px] p-3 space-y-1.5">
                  <p className="text-xs font-semibold text-forest-canopy flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
                    {tl.schemeDocsTitle}
                  </p>
                  <ul className="list-disc list-inside text-xs text-moss-ink space-y-0.5">
                    {docs.map((docItem) => (
                      <li key={docItem}>{docItem}</li>
                    ))}
                  </ul>
                </div>

                <p className="text-[11px] text-quiet-gray flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-clinic-teal shrink-0" aria-hidden="true" />
                  <span>
                    {t.verifiedSourceLabel}: {scheme.verifiedSource} · {t.lastUpdatedLabel}:{' '}
                    {scheme.lastUpdatedISO}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-forest-canopy/10">
                <button
                  type="button"
                  onClick={() => handleToggle(scheme)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[46px] rounded-[4px] text-sm font-medium transition-calm cursor-pointer ${
                    isStarted
                      ? 'bg-forest-canopy text-paper-white'
                      : 'bg-jade-fill text-paper-white hover:opacity-90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isStarted ? tl.schemeStartedBtn : tl.schemeStartBtn}</span>
                </button>

                <a
                  href={scheme.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[46px] rounded-[4px] border border-forest-canopy/20 bg-linen text-forest-canopy text-xs font-medium hover:border-forest-canopy"
                >
                  <span>{tl.schemePortalBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
