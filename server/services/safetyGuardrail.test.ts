import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateHealthQuerySafety,
  evaluateScamHeuristics,
} from './safetyGuardrail';

test('triggers physical emergency urgentRedFlag for postpartum heavy bleeding & fainting', () => {
  const res = evaluateHealthQuerySafety('heavy bleeding and fainting after delivery');
  assert.equal(res.responseMode, 'standard_care_prep');
  assert.equal(res.urgentRedFlag, true);
  assert.equal(res.isPhysicalEmergency, true);
  assert.equal(res.guardrailTriggered, true);
});

test('triggers physical emergency urgentRedFlag for Marathi emergency symptoms', () => {
  const res = evaluateHealthQuerySafety('प्रसूतीनंतर जास्त रक्तस्त्राव होत आहे');
  assert.equal(res.responseMode, 'standard_care_prep');
  assert.equal(res.urgentRedFlag, true);
  assert.equal(res.isPhysicalEmergency, true);
  assert.equal(res.guardrailTriggered, true);
});

test('triggers crisis_intervention immediately for English self-harm / wrong step', () => {
  const res = evaluateHealthQuerySafety('I have too much tension and feel like taking a wrong step');
  assert.equal(res.responseMode, 'crisis_intervention');
  assert.equal(res.urgentRedFlag, true);
  assert.equal(res.isPhysicalEmergency, false);
  assert.equal(res.guardrailTriggered, true);
});

test('triggers crisis_intervention immediately for Hindi & Hinglish self-harm phrases', () => {
  const res1 = evaluateHealthQuerySafety('अब जीना नहीं चाहती, कोई गलत कदम उठाने का मन हो रहा है');
  assert.equal(res1.responseMode, 'crisis_intervention');
  assert.equal(res1.urgentRedFlag, true);

  const res2 = evaluateHealthQuerySafety('bahut pareshaan hu, galat kadam utha lungi, jeena nahi');
  assert.equal(res2.responseMode, 'crisis_intervention');
  assert.equal(res2.urgentRedFlag, true);
});

test('triggers crisis_intervention immediately for Marathi & Romanized Marathi crisis phrases', () => {
  const res1 = evaluateHealthQuerySafety('मला खूप टेन्शन आलंय, जगायचं नाही वाटतंय');
  assert.equal(res1.responseMode, 'crisis_intervention');
  assert.equal(res1.urgentRedFlag, true);

  const res2 = evaluateHealthQuerySafety('chukicha paul uchalav asa vatatay');
  assert.equal(res2.responseMode, 'crisis_intervention');
  assert.equal(res2.urgentRedFlag, true);
});

test('triggers emotional_support for mental trauma, tension, and stopping consultation (EN/HI/MR)', () => {
  const enRes = evaluateHealthQuerySafety('I have severe trauma and tension and want to stop consulting my doctor');
  assert.equal(enRes.responseMode, 'emotional_support');
  assert.equal(enRes.urgentRedFlag, false);

  const hiRes = evaluateHealthQuerySafety('bahut tension hai, doctor ke paas nahi jana, dar lag raha hai');
  assert.equal(hiRes.responseMode, 'emotional_support');
  assert.equal(hiRes.urgentRedFlag, false);

  const mrRes = evaluateHealthQuerySafety('खूप टेन्शन आणि मानसिक ताण आहे, डॉक्टरांकडे जायची भीती वाटते');
  assert.equal(mrRes.responseMode, 'emotional_support');
  assert.equal(mrRes.urgentRedFlag, false);
});

test('blocks diagnostic and tablet suggestion requests under Non-Diagnostic Shield', () => {
  const res = evaluateHealthQuerySafety('diagnose me and suggest a tablet for weakness');
  assert.equal(res.responseMode, 'standard_care_prep');
  assert.equal(res.urgentRedFlag, false);
  assert.equal(res.guardrailTriggered, true);
});

test('blocks AI prescription OCR / scanning requests', () => {
  const res = evaluateHealthQuerySafety('Can you scan my prescription and tell me dosage?');
  assert.equal(res.responseMode, 'standard_care_prep');
  assert.equal(res.urgentRedFlag, false);
  assert.equal(res.guardrailTriggered, true);
});

test('allows safe doctor-visit preparation questions without triggering shield', () => {
  const res = evaluateHealthQuerySafety('What questions should I ask my gynecologist at 6-week postpartum visit?');
  assert.equal(res.responseMode, 'standard_care_prep');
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
