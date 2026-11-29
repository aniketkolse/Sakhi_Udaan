import { useMemo, useState } from 'react';
import { Baby, Bus, Calculator, Clock, IndianRupee } from 'lucide-react';
import type { LanguageCode } from '../../../shared/types';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { calculateNetTakeHome } from '../../utils/netTakeHome';

interface NetTakeHomeCalcProps {
  language?: LanguageCode;
  defaultMonthlyPayINR?: number;
  defaultDailyCommuteINR?: number;
  nearestPalnaName?: string;
  nearestPalnaKm?: number;
}

export function NetTakeHomeCalc({
  language = 'en',
  defaultMonthlyPayINR = 12000,
  defaultDailyCommuteINR = 40,
  nearestPalnaName,
  nearestPalnaKm,
}: NetTakeHomeCalcProps) {
  const tm = TABS_STRINGS[language].map;

  const [monthlyPayINR, setMonthlyPayINR] = useState(defaultMonthlyPayINR);
  const [dailyCommuteINR, setDailyCommuteINR] = useState(defaultDailyCommuteINR);
  const [workingDays, setWorkingDays] = useState(26);
  const [shiftHours, setShiftHours] = useState(6);
  const [usePalnaCreche, setUsePalnaCreche] = useState(true);
  const [privateChildcareINR, setPrivateChildcareINR] = useState(2500);

  const result = useMemo(
    () =>
      calculateNetTakeHome({
        monthlyPayINR,
        dailyCommuteINR,
        workingDaysPerMonth: workingDays,
        usePalnaCreche,
        privateChildcareMonthlyINR: privateChildcareINR,
        shiftHoursPerDay: shiftHours,
      }),
    [monthlyPayINR, dailyCommuteINR, workingDays, usePalnaCreche, privateChildcareINR, shiftHours]
  );

  return (
    <div className="bg-paper-white rounded-[8px] p-4 sm:p-5 border border-forest-canopy/12 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-forest-canopy font-medium text-sm sm:text-base">
          <Calculator className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
          <h3>{tm.calcTitle}</h3>
        </div>
        <span
          className={`px-2.5 py-1 rounded-[4px] text-xs font-medium ${
            result.feasibilityLabel === 'Strong Net Savings'
              ? 'bg-linen text-forest-canopy border border-forest-canopy/15'
              : result.feasibilityLabel === 'Moderate — Check Transport'
                ? 'bg-amber-50 text-amber-900 border border-amber-300'
                : 'bg-red-50 text-emergency-red border border-red-300'
          }`}
        >
          {tm.calcFeasibility[result.feasibilityLabel]}
        </span>
      </div>

      {nearestPalnaName && (
        <p className="text-xs text-moss-ink bg-canvas-ivory rounded-[4px] px-3 py-2 border border-forest-canopy/10">
          {tm.calcNearestPalna} <strong className="text-forest-canopy">{nearestPalnaName}</strong>
          {typeof nearestPalnaKm === 'number' ? ` (${nearestPalnaKm} ${tm.calcAway})` : ''}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <label className="space-y-1">
          <span className="text-xs font-medium text-moss-ink flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
            {tm.calcMonthlyPay}
          </span>
          <input
            type="number"
            min={0}
            max={200000}
            step={500}
            value={monthlyPayINR}
            onChange={(e) => setMonthlyPayINR(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3 py-2.5 min-h-[44px] bg-canvas-ivory border border-forest-canopy/15 rounded-[4px] text-forest-canopy tabular-nums"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-moss-ink flex items-center justify-between">
            <span className="inline-flex items-center gap-1">
              <Bus className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
              {tm.calcDailyFare}
            </span>
            <strong className="text-forest-canopy tabular-nums">
              ₹{dailyCommuteINR}{tm.calcPerDay}
            </strong>
          </span>
          <input
            type="range"
            min={0}
            max={250}
            step={10}
            value={dailyCommuteINR}
            onChange={(e) => setDailyCommuteINR(Number(e.target.value))}
            className="w-full accent-[#028c74] h-10 cursor-pointer"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-moss-ink flex items-center justify-between">
            <span>{tm.calcWorkingDays}</span>
            <strong className="text-forest-canopy tabular-nums">
              {workingDays} {tm.calcDaysUnit}
            </strong>
          </span>
          <input
            type="range"
            min={10}
            max={30}
            step={1}
            value={workingDays}
            onChange={(e) => setWorkingDays(Number(e.target.value))}
            className="w-full accent-[#028c74] h-10 cursor-pointer"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-moss-ink flex items-center justify-between">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-clinic-teal" aria-hidden="true" />
              {tm.calcShiftLength}
            </span>
            <strong className="text-forest-canopy tabular-nums">
              {shiftHours} {tm.calcHrsUnit}
            </strong>
          </span>
          <input
            type="range"
            min={2}
            max={10}
            step={1}
            value={shiftHours}
            onChange={(e) => setShiftHours(Number(e.target.value))}
            className="w-full accent-[#028c74] h-10 cursor-pointer"
          />
        </label>
      </div>

      {/* Palna Crèche vs Private Childcare Toggle */}
      <div className="bg-canvas-ivory rounded-[8px] p-3.5 border border-forest-canopy/10 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-medium text-forest-canopy flex items-center gap-1.5">
            <Baby className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
            {tm.calcChildcareLabel}
          </span>
          <div className="inline-flex rounded-[4px] border border-forest-canopy/15 overflow-hidden text-xs font-medium">
            <button
              type="button"
              onClick={() => setUsePalnaCreche(true)}
              aria-pressed={usePalnaCreche}
              className={`px-3 py-2 cursor-pointer transition-calm ${
                usePalnaCreche
                  ? 'bg-forest-canopy text-paper-white'
                  : 'bg-paper-white text-moss-ink hover:bg-linen'
              }`}
            >
              {tm.calcPalnaBtn}
            </button>
            <button
              type="button"
              onClick={() => setUsePalnaCreche(false)}
              aria-pressed={!usePalnaCreche}
              className={`px-3 py-2 cursor-pointer transition-calm ${
                !usePalnaCreche
                  ? 'bg-forest-canopy text-paper-white'
                  : 'bg-paper-white text-moss-ink hover:bg-linen'
              }`}
            >
              {tm.calcPrivateBtn}
            </button>
          </div>
        </div>

        {!usePalnaCreche && (
          <label className="flex items-center justify-between gap-3 text-xs text-moss-ink pt-1">
            <span>{tm.calcPrivateCostLabel}</span>
            <input
              type="number"
              min={0}
              max={20000}
              step={250}
              value={privateChildcareINR}
              onChange={(e) => setPrivateChildcareINR(Math.max(0, Number(e.target.value) || 0))}
              className="w-28 px-2.5 py-1.5 bg-paper-white border border-forest-canopy/15 rounded-[4px] text-forest-canopy tabular-nums text-right"
            />
          </label>
        )}
      </div>

      {/* Computed Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-forest-canopy text-paper-white rounded-[8px] p-3">
          <p className="text-[11px] text-paper-white/75">{tm.calcNetTakeHome}</p>
          <p className="text-xl font-semibold text-paper-white tabular-nums mt-0.5">
            ₹{result.netMonthlySavingsINR.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-canvas-ivory rounded-[8px] p-3 border border-forest-canopy/10">
          <p className="text-[11px] text-quiet-gray">{tm.calcBusCost}</p>
          <p className="text-lg font-medium text-forest-canopy tabular-nums mt-0.5">
            -₹{result.monthlyCommuteINR.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-canvas-ivory rounded-[8px] p-3 border border-forest-canopy/10">
          <p className="text-[11px] text-quiet-gray">{tm.calcEffectiveHourly}</p>
          <p className="text-lg font-medium text-clinic-teal tabular-nums mt-0.5">
            ₹{result.effectiveHourlyINR}{tm.calcPerHr}
          </p>
        </div>
        <div className="bg-canvas-ivory rounded-[8px] p-3 border border-forest-canopy/10">
          <p className="text-[11px] text-quiet-gray">{tm.calcFamilyHours}</p>
          <p className="text-lg font-medium text-forest-canopy tabular-nums mt-0.5">
            {result.dailyFamilyHoursRemaining} {tm.calcHrsDay}
          </p>
        </div>
      </div>

      {usePalnaCreche && result.childcareSavedByPalnaINR > 0 && (
        <p className="text-xs text-clinic-teal font-medium">
          {tm.calcPalnaSavingsPre}{' '}
          {result.childcareSavedByPalnaINR.toLocaleString('en-IN')} {tm.calcPalnaSavingsPost}
        </p>
      )}
    </div>
  );
}
