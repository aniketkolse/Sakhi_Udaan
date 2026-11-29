import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateHealthQuerySafety,
  evaluateScamHeuristics,
} from './safetyGuardrail';

test('triggers urgentRedFlag for postpartum emergency bleeding & fainting', () => {
  const res = evaluateHealthQuerySafety('heavy bleeding and fainting after delivery');
  assert.equal(res.urgentRedFlag, true);
  assert.equal(res.guardrailTriggered, true);
});

test('triggers urgentRedFlag for Marathi emergency symptoms', () => {
  const res = evaluateHealthQuerySafety('प्रसूतीनंतर जास्त रक्तस्त्राव होत आहे');
  assert.equal(res.urgentRedFlag, true);
  assert.equal(res.guardrailTriggered, true);
});

test('blocks diagnostic and tablet suggestion requests under Non-Diagnostic Shield', () => {
  const res = evaluateHealthQuerySafety('diagnose me and suggest a tablet for weakness');
  assert.equal(res.urgentRedFlag, false);
  assert.equal(res.guardrailTriggered, true);
});

test('blocks AI prescription OCR / scanning requests', () => {
  const res = evaluateHealthQuerySafety('Can you scan my prescription and tell me dosage?');
  assert.equal(res.urgentRedFlag, false);
  assert.equal(res.guardrailTriggered, true);
});

test('allows safe doctor-visit preparation questions without triggering shield', () => {
  const res = evaluateHealthQuerySafety('What questions should I ask my gynecologist at 6-week postpartum visit?');
  assert.equal(res.urgentRedFlag, false);
  assert.equal(res.guardrailTriggered, false);
});

test('flags fake Silai Machine Yojana OTP + fee message as RED scam', () => {
  const res = evaluateScamHeuristics(
    'Free Silai Machine Yojana — share OTP and pay Rs 499 fee on UPI',
    'en'
  );
  assert.equal(res.verdict, 'RED');
  assert.ok(res.riskSignals.length >= 2);
});

test('marks official zero-fee RSETI training message as GREEN', () => {
  const res = evaluateScamHeuristics(
    'Bank of Maharashtra RSETI Pune free 15-day tailoring batch with zero registration fee at umed.in',
    'en'
  );
  assert.equal(res.verdict, 'GREEN');
  assert.equal(res.riskSignals.length, 0);
});
