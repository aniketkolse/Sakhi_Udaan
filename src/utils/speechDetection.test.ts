import assert from 'node:assert/strict';
import test from 'node:test';
import {
  detectSpokenLanguage,
  getLocalePriorityQueue,
  hasExplicitNavigationCommand,
  shouldRetryRecognitionError,
} from './speechDetection';

test('detectSpokenLanguage identifies Devanagari Marathi accurately even when fallback is English', () => {
  const res = detectSpokenLanguage('पिंपरी मध्ये सरकारी दवाखाना कुठे आहे?', 'en');
  assert.equal(res.language, 'mr');
  assert.equal(res.confidence, 'high');
  assert.equal(res.script, 'devanagari');
});

test('detectSpokenLanguage identifies Devanagari Hindi accurately even when fallback is Marathi', () => {
  const res = detectSpokenLanguage('पिंपरी में सरकारी अस्पताल कहां है कृपया बताओ', 'mr');
  assert.equal(res.language, 'hi');
  assert.equal(res.confidence, 'high');
  assert.equal(res.script, 'devanagari');
});

test('detectSpokenLanguage identifies English questions cleanly', () => {
  const res = detectSpokenLanguage('Where is the nearest Jan Aushadhi pharmacy and hospital?', 'mr');
  assert.equal(res.language, 'en');
  assert.equal(res.confidence, 'high');
  assert.equal(res.script, 'latin');
});

test('detectSpokenLanguage identifies Romanized Marathi queries', () => {
  const res = detectSpokenLanguage('Pimpri madhe sarkari dawakhana kuthe aahe?', 'en');
  assert.equal(res.language, 'mr');
  assert.equal(res.confidence, 'high');
});

test('shouldRetryRecognitionError retries transient network and audio-capture errors with backoff', () => {
  const first = shouldRetryRecognitionError('network', 0, 3);
  assert.equal(first.shouldRetry, true);
  assert.equal(first.delayMs, 350);
  assert.equal(first.fatal, false);

  const second = shouldRetryRecognitionError('audio-capture', 1, 3);
  assert.equal(second.shouldRetry, true);
  assert.equal(second.delayMs, 700);

  const exhausted = shouldRetryRecognitionError('network', 3, 3);
  assert.equal(exhausted.shouldRetry, false);
});

test('shouldRetryRecognitionError never retries fatal mic permission blocks', () => {
  const denied = shouldRetryRecognitionError('not-allowed', 0, 3);
  assert.equal(denied.shouldRetry, false);
  assert.equal(denied.fatal, true);
});

test('getLocalePriorityQueue prioritizes active language first', () => {
  assert.deepEqual(getLocalePriorityQueue('mr'), ['mr-IN', 'hi-IN', 'en-IN']);
  assert.deepEqual(getLocalePriorityQueue('hi'), ['hi-IN', 'mr-IN', 'en-IN']);
  assert.deepEqual(getLocalePriorityQueue('en'), ['en-IN', 'mr-IN', 'hi-IN']);
});

test('hasExplicitNavigationCommand matches English, Marathi, and Hindi jump commands', () => {
  assert.equal(hasExplicitNavigationCommand('Open nearby map for Pimpri'), true);
  assert.equal(hasExplicitNavigationCommand('जवळचा नकाशा उघडा'), true);
  assert.equal(hasExplicitNavigationCommand('सरकारी अस्पताल दिखाओ'), true);
  assert.equal(hasExplicitNavigationCommand('What is iron tablet savings?'), false);
});
