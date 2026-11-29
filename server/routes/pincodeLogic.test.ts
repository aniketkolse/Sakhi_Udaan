import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluatePincodeDelivery } from './pincodeLogic';

test('returns honest rural_pickup_fallback for Mulshi village pincode 412108', () => {
  const res = evaluatePincodeDelivery('412108', 'Iron + Folic Acid', 'en');
  assert.equal(res.valid, true);
  assert.equal(res.deliveryMode, 'rural_pickup_fallback');
  assert.equal(res.prescriptionRequired, true);
  assert.ok(res.nearestOfflineKendra.name.includes('Jan Aushadhi'));
});

test('returns urban_epharmacy for Pune city pincode 411004', () => {
  const res = evaluatePincodeDelivery('411004', 'Calcium', 'en');
  assert.equal(res.valid, true);
  assert.equal(res.deliveryMode, 'urban_epharmacy');
  assert.ok(res.onlineOptions.length >= 2);
});

test('flags invalid 4-digit pincode cleanly', () => {
  const res = evaluatePincodeDelivery('4121', 'IFA', 'en');
  assert.equal(res.valid, false);
});

test('routes Pimpri-Chinchwad pincode 411018 to real Pimpri Jan Aushadhi Kendra PMBJK01600', () => {
  const res = evaluatePincodeDelivery('411018', 'Calcium', 'en');
  assert.equal(res.valid, true);
  assert.equal(res.deliveryMode, 'urban_epharmacy');
  assert.ok(res.areaLabel.includes('Pimpri'));
  assert.ok(res.nearestOfflineKendra.name.includes('PMBJK01600'));
});

