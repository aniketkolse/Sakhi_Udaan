import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import {
  decryptVaultNodeCompatible,
  detectIdentifierType,
  encryptVaultNodeCompatible,
  hashIdentifier,
  hashPasswordScrypt,
  maskIdentifier,
  normalizeIndianPhone,
  normalizeUsername,
  signSessionToken,
  verifyPasswordScrypt,
  verifySessionToken,
} from './authCrypto';
import { deriveAccountAesKey, decryptVaultWithKey, encryptVaultWithKey } from '../../src/utils/cryptoVault';

test('normalizeIndianPhone handles +91, 0 prefix, spaces, dashes and rejects invalid', () => {
  assert.equal(normalizeIndianPhone('+91 98765-43210'), '9876543210');
  assert.equal(normalizeIndianPhone('09876543210'), '9876543210');
  assert.equal(normalizeIndianPhone('919876543210'), '9876543210');
  assert.equal(normalizeIndianPhone('1234567890'), null); // Does not start with 6-9
  assert.equal(normalizeIndianPhone('98765'), null);
});

test('normalizeUsername enforces lowercase alphanumeric + underscore (3-24 chars)', () => {
  assert.equal(normalizeUsername('  Sunita_Satara  '), 'sunita_satara');
  assert.equal(normalizeUsername('ab'), null);
  assert.equal(normalizeUsername('has space'), null);
  assert.equal(normalizeUsername('bad@char'), null);
});

test('detectIdentifierType and maskIdentifier distinguish phone vs username cleanly', () => {
  assert.equal(detectIdentifierType('+91 9876543210'), 'phone');
  assert.equal(detectIdentifierType('sunita_tai'), 'username');
  assert.equal(maskIdentifier('phone', '9876543210'), '••••3210');
  assert.equal(maskIdentifier('username', 'sunita_tai'), 'sunita_tai');
});

test('scrypt password hashing verifies correct password and rejects wrong password', () => {
  const hash = hashPasswordScrypt('sakhi123');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('sakhi123', hash), true);
  assert.equal(verifyPasswordScrypt('wrongpass', hash), false);
});

test('identifier hashing is deterministic for same pepper and isolates phone vs username', () => {
  const pepper = crypto.randomBytes(16).toString('hex');
  const h1 = hashIdentifier('phone', '9876543210', pepper);
  const h2 = hashIdentifier('phone', '9876543210', pepper);
  const h3 = hashIdentifier('username', '9876543210', pepper);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('HMAC-SHA256 stateless session token signs, verifies, and rejects tampered or expired tokens', () => {
  const secret = crypto.randomBytes(32).toString('hex');
  const token = signSessionToken(
    { sub: 'usr_123', authType: 'phone', maskedIdentifier: '••••3210' },
    secret,
    3600
  );
  const verified = verifySessionToken(token, secret);
  assert.equal(verified?.sub, 'usr_123');
  assert.equal(verified?.maskedIdentifier, '••••3210');

  assert.equal(verifySessionToken(`${token}tamper`, secret), null);
  assert.equal(verifySessionToken(token, crypto.randomBytes(32).toString('hex')), null);

  const expired = signSessionToken(
    { sub: 'usr_123', authType: 'username', maskedIdentifier: 'sunita_tai' },
    secret,
    -5
  );
  assert.equal(verifySessionToken(expired, secret), null);
});

test('Node AES-256-GCM seed vault is 100% decryptable by Web Crypto API and vice versa', async () => {
  const saltB64 = crypto.randomBytes(16).toString('base64');
  const payload = JSON.stringify({
    personaName: 'Sunita Tai',
    careNotes: [{ id: 'n1', title: 'Iron Check', notes: 'Take after lunch' }],
  });

  // 1. Encrypt in Node (server pre-seed), decrypt with browser Web Crypto helper
  const nodeEnv = encryptVaultNodeCompatible(payload, 'sakhi123', saltB64);
  const webKey = await deriveAccountAesKey('sakhi123', saltB64);
  const webDecrypted = await decryptVaultWithKey(nodeEnv.encryptedPayload, nodeEnv.iv, webKey);
  assert.equal(webDecrypted, payload);

  // 2. Encrypt with browser Web Crypto helper, decrypt in Node
  const webEnv = await encryptVaultWithKey(payload, webKey);
  const nodeDecrypted = decryptVaultNodeCompatible(webEnv.encryptedPayload, webEnv.iv, 'sakhi123', saltB64);
  assert.equal(nodeDecrypted, payload);
});
