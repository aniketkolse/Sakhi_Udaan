import { useCallback, useEffect, useState } from 'react';
import type {
  BarrierReducedType,
  ImpactAggregates,
  ImpactEventType,
  ZeroPiiImpactEvent,
} from '../../shared/types';
import { writeZeroPiiImpactEventToFirestore } from '../lib/firebase';

const INITIAL_AGGREGATES: ImpactAggregates = {
  completedReferrals: 142,
  servicesAccessed: 389,
  pathwaysStarted: 118,
  scamsBlocked: 94,
  barriersReduced: 267,
  updatedAtISO: '2026-11-28T10:00:00.000Z',
};

export function useImpactTelemetry() {
  const [aggregates, setAggregates] = useState<ImpactAggregates>(INITIAL_AGGREGATES);
  const [recentEvents, setRecentEvents] = useState<ZeroPiiImpactEvent[]>([
    {
      eventType: 'referral_completed',
      category: 'clinic_aam',
      barrierReduced: 'verified_info',
      districtBucket: 'Pune_Rural',
      monthBucket: '2026-11',
      timestampISO: '2026-11-26T09:40:00.000Z',
    },
    {
      eventType: 'medicine_checked',
      category: 'jan_aushadhi_generic',
      barrierReduced: 'cost_saved',
      districtBucket: 'Pune_Rural',
      monthBucket: '2026-11',
      timestampISO: '2026-11-26T10:15:00.000Z',
    },
  ]);
  const [lastSentPayload, setLastSentPayload] = useState<Record<string, unknown>>({
    eventType: 'referral_completed',
    category: 'clinic_aam',
    barrierReduced: 'verified_info',
    districtBucket: 'Pune_Rural',
    monthBucket: '2026-11',
  });

  useEffect(() => {
    let active = true;
    fetch('/api/impact')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.aggregates) setAggregates(data.aggregates);
        if (Array.isArray(data.recentEvents)) setRecentEvents(data.recentEvents);
      })
      .catch(() => {
        // Keep baseline counters if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const logZeroPiiEvent = useCallback(
    async (params: {
      eventType: ImpactEventType;
      category: string;
      barrierReduced?: BarrierReducedType;
      districtBucket?: string;
    }) => {
      const now = new Date();
      const monthBucket = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const strictPayload = {
        eventType: params.eventType,
        category: params.category.slice(0, 48),
        ...(params.barrierReduced ? { barrierReduced: params.barrierReduced } : {}),
        districtBucket: (params.districtBucket || 'Pune_Rural').slice(0, 48),
        monthBucket,
      };

      setLastSentPayload(strictPayload);

      // Optimistic local aggregate update
      setAggregates((prev) => ({
        completedReferrals:
          prev.completedReferrals + (params.eventType === 'referral_completed' ? 1 : 0),
        servicesAccessed:
          prev.servicesAccessed +
          (params.eventType === 'service_accessed' ||
          params.eventType === 'teleconsult_joined' ||
          params.eventType === 'medicine_checked'
            ? 1
            : 0),
        pathwaysStarted:
          prev.pathwaysStarted + (params.eventType === 'pathway_started' ? 1 : 0),
        scamsBlocked:
          prev.scamsBlocked + (params.eventType === 'scam_checked' ? 1 : 0),
        barriersReduced:
          prev.barriersReduced +
          (params.barrierReduced && params.barrierReduced !== 'none' ? 1 : 0),
        updatedAtISO: now.toISOString(),
      }));

      setRecentEvents((prev) => [
        { ...strictPayload, timestampISO: now.toISOString() },
        ...prev.slice(0, 14),
      ]);

      // Send strictly anonymous payload to Express backend + Firestore Bucket B
      try {
        const res = await fetch('/api/impact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(strictPayload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.aggregates) setAggregates(data.aggregates);
        }
      } catch {
        // Offline-safe
      }

      void writeZeroPiiImpactEventToFirestore(strictPayload);
    },
    []
  );

  return {
    aggregates,
    recentEvents,
    lastSentPayload,
    logZeroPiiEvent,
  };
}
