import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateNetTakeHome } from './netTakeHome';

test('computes strong net take-home with zero-cost Govt Palna crèche', () => {
  const res = calculateNetTakeHome({
    monthlyPayINR: 12000,
    dailyCommuteINR: 40,
    workingDaysPerMonth: 26,
    usePalnaCreche: true,
    privateChildcareMonthlyINR: 2500,
    shiftHoursPerDay: 6,
  });

  assert.equal(res.monthlyCommuteINR, 1040);
  assert.equal(res.monthlyChildcareINR, 0);
  assert.equal(res.netMonthlySavingsINR, 10960);
  assert.equal(res.childcareSavedByPalnaINR, 2500);
  assert.equal(res.dailyFamilyHoursRemaining, 9);
  assert.equal(res.feasibilityLabel, 'Strong Net Savings');
});

test('deducts private childcare and flags Low Net Margin when costs eat >45% of pay', () => {
  const res = calculateNetTakeHome({
    monthlyPayINR: 8000,
    dailyCommuteINR: 100,
    workingDaysPerMonth: 26,
    usePalnaCreche: false,
    privateChildcareMonthlyINR: 3000,
    shiftHoursPerDay: 8,
  });

  assert.equal(res.monthlyCommuteINR, 2600);
  assert.equal(res.monthlyChildcareINR, 3000);
  assert.equal(res.netMonthlySavingsINR, 2400);
  assert.equal(res.feasibilityLabel, 'Low Net Margin');
});
