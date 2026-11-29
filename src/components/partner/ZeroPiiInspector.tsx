import { useState } from 'react';
import { ChevronDown, ChevronUp, Code2, ShieldCheck } from 'lucide-react';
import type { LanguageCode, ZeroPiiImpactEvent } from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';

interface ZeroPiiInspectorProps {
  language: LanguageCode;
  lastSentPayload: Record<string, unknown>;
  recentEvents: ZeroPiiImpactEvent[];
}

export function ZeroPiiInspector({
  language,
  lastSentPayload,
  recentEvents,
}: ZeroPiiInspectorProps) {
  const [expanded, setExpanded] = useState(true);
  const tp = TABS_STRINGS[language].partner;

  return (
    <section className="bg-canvas-ivory text-forest-canopy rounded-[10px] border border-forest-canopy/12 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-linen/60 transition-calm cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-clinic-teal shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-base font-medium text-forest-canopy">{tp.inspectorTitle}</h3>
            <p className="text-xs text-moss-ink">{tp.inspectorDesc}</p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-forest-canopy shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 text-forest-canopy shrink-0" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-forest-canopy/10 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-clinic-teal flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              {tp.inspectorJsonTitle}
            </p>
            <pre className="bg-forest-canopy text-paper-white text-xs p-4 rounded-[8px] overflow-x-auto leading-relaxed">
              {JSON.stringify(lastSentPayload, null, 2)}
            </pre>
            <p className="text-[11px] text-quiet-gray">{tp.inspectorRuleNote}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-moss-ink">
              {tp.inspectorEventsTitle} ({recentEvents.length})
            </p>
            <div className="bg-paper-white rounded-[8px] border border-forest-canopy/12 divide-y divide-forest-canopy/8 max-h-56 overflow-y-auto">
              {recentEvents.slice(0, 8).map((ev, idx) => (
                <div
                  key={`${ev.timestampISO}-${idx}`}
                  className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-[4px] bg-linen text-forest-canopy font-medium">
                      {ev.eventType}
                    </span>
                    <span className="text-moss-ink">{ev.category}</span>
                  </div>
                  <span className="text-quiet-gray tabular-nums">
                    {ev.districtBucket} · {ev.monthBucket}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
