import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSakhiChatFallback,
  buildWebsiteKnowledgePrompt,
  sanitizeChatActions,
} from './sakhiChatLogic';

test('knowledge prompt includes real Pimpri-Chinchwad and Pune verified locations', () => {
  const digest = buildWebsiteKnowledgePrompt();
  assert.match(digest, /Yashwantrao Chavan Memorial \(YCM\) Hospital/);
  assert.match(digest, /PMBJK01600/);
  assert.match(digest, /Sassoon General Hospital/);
  assert.match(digest, /PCMC Social Development Dept/);
  assert.match(digest, /Bank of Maharashtra MSETI \(RSETI\) — Hadapsar/);
});

test('fallback triggers urgent_red_flag immediately on emergency symptoms', () => {
  const res = buildSakhiChatFallback('Heavy bleeding and fainting after delivery', 'en');
  assert.equal(res.urgent_red_flag, true);
  assert.match(res.reply, /112/);
  assert.equal(res.suggested_actions[0]?.mapPinId, 'pcmc-ycm-hospital-pimpri');
});

test('fallback answers strictly in Marathi when website language is mr', () => {
  const res = buildSakhiChatFallback('पिंपरीमध्ये जन औषधी दुकान कुठे आहे?', 'mr');
  assert.equal(res.urgent_red_flag, false);
  assert.match(res.reply, /जन औषधी/);
  assert.equal(res.suggested_actions[1]?.tab, 'map');
  assert.equal(res.suggested_actions[1]?.mapCategory, 'pharmacy_generic');
  assert.ok(res.suggested_actions[1]?.mapPinId?.startsWith('pmbjp-'));
});

test('fallback routes WhatsApp job fee questions directly to Scam Shield in Hindi', () => {
  const res = buildSakhiChatFallback('WhatsApp par silai machine ke liye OTP aur fee maang rahe hain', 'hi');
  assert.equal(res.suggested_actions[0]?.tab, 'livelihood');
  assert.equal(res.suggested_actions[0]?.livelihoodSub, 'scam');
  assert.match(res.reply, /OTP/);
});

test('sanitizeChatActions strips hallucinated mapPinId while keeping valid Pune/Pimpri pins', () => {
  const cleaned = sanitizeChatActions([
    { label: 'Fake pin', tab: 'map', mapCategory: 'clinic_aam', mapPinId: 'non-existent-id' },
    { label: 'Real YCM', tab: 'map', mapCategory: 'clinic_aam', mapPinId: 'pcmc-ycm-hospital-pimpri' },
  ]);
  assert.equal(cleaned[0]?.mapPinId, undefined);
  assert.equal(cleaned[1]?.mapPinId, 'pcmc-ycm-hospital-pimpri');
});
