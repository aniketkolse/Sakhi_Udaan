export interface NetTakeHomeInput {
  monthlyPayINR: number;
  dailyCommuteINR: number;
  workingDaysPerMonth?: number;
  usePalnaCreche: boolean;
  privateChildcareMonthlyINR: number;
  shiftHoursPerDay?: number;
}

export interface NetTakeHomeResult {
  grossMonthlyINR: number;
  monthlyCommuteINR: number;
  monthlyChildcareINR: number;
  netMonthlySavingsINR: number;
  childcareSavedByPalnaINR: number;
  effectiveHourlyINR: number;
  dailyFamilyHoursRemaining: number;
  feasibilityLabel: 'Strong Net Savings' | 'Moderate — Check Transport' | 'Low Net Margin';
}

export function calculateNetTakeHome(input: NetTakeHomeInput): NetTakeHomeResult {
  const workingDays = Math.max(1, Math.min(31, input.workingDaysPerMonth ?? 26));
  const shiftHours = Math.max(1, Math.min(12, input.shiftHoursPerDay ?? 6));
  const grossMonthlyINR = Math.max(0, Math.round(input.monthlyPayINR));
  const monthlyCommuteINR = Math.max(0, Math.round(input.dailyCommuteINR * workingDays));
  const privateCare = Math.max(0, Math.round(input.privateChildcareMonthlyINR));
  const monthlyChildcareINR = input.usePalnaCreche ? 0 : privateCare;
  const childcareSavedByPalnaINR = input.usePalnaCreche ? privateCare : 0;

  const netMonthlySavingsINR = grossMonthlyINR - monthlyCommuteINR - monthlyChildcareINR;
  const totalMonthlyHours = workingDays * shiftHours;
  const effectiveHourlyINR =
    totalMonthlyHours > 0 ? Math.max(0, Math.round(netMonthlySavingsINR / totalMonthlyHours)) : 0;

  const commuteHoursApprox = input.dailyCommuteINR > 0 ? 1 : 0;
  const dailyFamilyHoursRemaining = Math.max(0, 16 - shiftHours - commuteHoursApprox);

  let feasibilityLabel: NetTakeHomeResult['feasibilityLabel'] = 'Strong Net Savings';
  if (grossMonthlyINR > 0 && netMonthlySavingsINR / grossMonthlyINR < 0.55) {
    feasibilityLabel = 'Low Net Margin';
  } else if (grossMonthlyINR > 0 && netMonthlySavingsINR / grossMonthlyINR < 0.75) {
    feasibilityLabel = 'Moderate — Check Transport';
  }

  return {
    grossMonthlyINR,
    monthlyCommuteINR,
    monthlyChildcareINR,
    netMonthlySavingsINR,
    childcareSavedByPalnaINR,
    effectiveHourlyINR,
    dailyFamilyHoursRemaining,
    feasibilityLabel,
  };
}
