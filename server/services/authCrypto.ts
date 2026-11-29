import crypto from 'crypto';
import type { AuthType } from '../../shared/types';

export interface SessionTokenPayload {
  sub: string;
  authType: AuthType;
  maskedIdentifier: string;
  displayName?: string;
  isDemo?: boolean;
  iat: number;
  exp: number;
}

const DEFAULT_TOKEN_TTL_SECONDS = 12 * 60 * 60; // 12 hours
const PBKDF2_ITERATIONS = 100_000;

export function normalizeIndianPhone(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim().replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function normalizeUsername(raw: string): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function detectIdentifierType(raw: string): AuthType {
  if (normalizeIndianPhone(raw) !== null) {
    return 'phone';
  }
  return 'username';
}

export function maskIdentifier(authType: AuthType, normalized: string): string {
  if (authType === 'phone') {
    const last4 = normalized.slice(-4);
    return `••••${last4}`;
  }
  return normalized;
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (password.length > 128) {
    return 'Password must be under 128 characters.';
  }
  return null;
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const actualBuf = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function hashIdentifier(authType: AuthType, normalized: string, pepper: string): string {
  return crypto
    .createHash('sha256')
    .update(`${pepper}:${authType}:${normalized}`)
    .digest('hex');
}

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url: string): Buffer {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64url.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

export function signSessionToken(
  claims: Omit<SessionTokenPayload, 'iat' | 'exp'>,
  secret: string,
  ttlSeconds = DEFAULT_TOKEN_TTL_SECONDS
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionTokenPayload = {
    ...claims,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
  return `${encodedPayload}.${toBase64Url(sig)}`;
}

export function verifySessionToken(token: string, secret: string): SessionTokenPayload | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
    const providedSig = fromBase64Url(encodedSig);
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(fromBase64Url(encodedPayload).toString('utf8')) as SessionTokenPayload;
    if (!payload?.sub || typeof payload.exp !== 'number') return null;
    if (Math.floor(Date.now() / 1000) >= payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Encrypts a JSON payload using PBKDF2-SHA256 (100k iterations) + AES-256-GCM
 * in the exact ciphertext||authTag format expected by browser Web Crypto API.
 * Used exclusively to pre-seed the demo account's encrypted vault on startup.
 */
export function encryptVaultNodeCompatible(
  plainJson: string,
  password: string,
  saltB64: string
): { encryptedPayload: string; iv: string } {
  const saltBytes = Buffer.from(saltB64, 'base64');
  const key = crypto.pbkdf2Sync(password, saltBytes, PBKDF2_ITERATIONS, 32, 'sha256');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainJson, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    encryptedPayload: combined.toString('base64'),
    iv: iv.toString('base64'),
  };
}

export function decryptVaultNodeCompatible(
  encryptedPayload: string,
  ivB64: string,
  password: string,
  saltB64: string
): string {
  const saltBytes = Buffer.from(saltB64, 'base64');
  const key = crypto.pbkdf2Sync(password, saltBytes, PBKDF2_ITERATIONS, 32, 'sha256');
  const iv = Buffer.from(ivB64, 'base64');
  const combined = Buffer.from(encryptedPayload, 'base64');
  const authTag = combined.subarray(combined.length - 16);
  const ciphertext = combined.subarray(0, combined.length - 16);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}

export function isValidBase64String(value: unknown, minLen = 8, maxLen = 700_000): boolean {
  if (typeof value !== 'string') return false;
  if (value.length < minLen || value.length > maxLen) return false;
  return /^[A-Za-z0-9+/=]+$/.test(value);
}
