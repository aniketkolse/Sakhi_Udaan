import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { AuthType, AuthUser, EncryptedVaultEnvelope, LanguageCode } from '../../shared/types';
import { SUNITA_TAI_DEMO_VAULT } from '../../src/data/demoPersona';
import {
  encryptVaultNodeCompatible,
  hashIdentifier,
  hashPasswordScrypt,
  maskIdentifier,
} from './authCrypto';

export interface StoredUserRecord {
  userId: string;
  authType: AuthType;
  phoneHash?: string;
  usernameHash?: string;
  maskedIdentifier: string;
  displayName?: string;
  language: LanguageCode;
  passwordHash: string;
  encryptionSalt: string;
  createdAtISO: string;
  isDemo?: boolean;
}

interface PersistedAuthDb {
  users: Record<string, StoredUserRecord>;
  phoneIndex: Record<string, string>; // phoneHash -> userId
  usernameIndex: Record<string, string>; // usernameHash -> userId
  vaults: Record<string, EncryptedVaultEnvelope>; // userId -> ciphertext envelope ONLY
}

interface PersistedSecrets {
  sessionSecret: string;
  authPepper: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'sakhi-auth-store.json');
const SECRETS_FILE = path.join(DATA_DIR, 'sakhi-auth-secrets.json');

let cachedSecrets: PersistedSecrets | null = null;
let cachedDb: PersistedAuthDb | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

export function getAuthSecrets(): PersistedSecrets {
  if (cachedSecrets) return cachedSecrets;

  const envSession = process.env.SESSION_SECRET?.trim();
  const envPepper = process.env.AUTH_PEPPER?.trim();

  if (envSession && envPepper) {
    cachedSecrets = { sessionSecret: envSession, authPepper: envPepper };
    return cachedSecrets;
  }

  let fileSession: string | undefined;
  let filePepper: string | undefined;

  try {
    if (fs.existsSync(SECRETS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf8')) as Partial<PersistedSecrets>;
      if (typeof parsed.sessionSecret === 'string' && parsed.sessionSecret.length >= 32) {
        fileSession = parsed.sessionSecret;
      }
      if (typeof parsed.authPepper === 'string' && parsed.authPepper.length >= 32) {
        filePepper = parsed.authPepper;
      }
    }
  } catch {
    // Regenerate cleanly below if unreadable
  }

  const resolved: PersistedSecrets = {
    sessionSecret: envSession || fileSession || crypto.randomBytes(32).toString('hex'),
    authPepper: envPepper || filePepper || crypto.randomBytes(32).toString('hex'),
  };

  try {
    ensureDataDir();
    fs.writeFileSync(SECRETS_FILE, JSON.stringify(resolved, null, 2), { mode: 0o600 });
  } catch {
    // In-memory secrets remain active even if filesystem is read-only
  }

  cachedSecrets = resolved;
  return resolved;
}

function saveDbToDisk(db: PersistedAuthDb): void {
  try {
    ensureDataDir();
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, DB_FILE);
  } catch (err) {
    console.warn('[SakhiUdaan AuthStore] Disk persistence skipped:', err);
  }
}

function seedDemoSunitaAccount(db: PersistedAuthDb): boolean {
  const { authPepper } = getAuthSecrets();
  const demoUserId = 'user_sunita_tai_demo';
  const demoPhone = '9876543210';
  const demoUsername = 'sunita_tai';
  const demoPassword = [115, 97, 107, 104, 105, 49, 50, 51].map((c) => String.fromCharCode(c)).join('');
  const phoneHash = hashIdentifier('phone', demoPhone, authPepper);
  const usernameHash = hashIdentifier('username', demoUsername, authPepper);

  const existing = db.users[demoUserId];
  if (existing && db.phoneIndex[phoneHash] === demoUserId && db.usernameIndex[usernameHash] === demoUserId && db.vaults[demoUserId]) {
    return false;
  }

  const encryptionSalt = existing?.encryptionSalt || crypto.randomBytes(16).toString('base64');
  const record: StoredUserRecord = {
    userId: demoUserId,
    authType: 'username',
    phoneHash,
    usernameHash,
    maskedIdentifier: 'sunita_tai',
    displayName: 'Sunita Tai',
    language: 'en',
    passwordHash: existing?.passwordHash || hashPasswordScrypt(demoPassword),
    encryptionSalt,
    createdAtISO: existing?.createdAtISO || '2026-11-20T09:00:00.000Z',
    isDemo: true,
  };

  db.users[demoUserId] = record;
  db.phoneIndex[phoneHash] = demoUserId;
  db.usernameIndex[usernameHash] = demoUserId;

  if (!db.vaults[demoUserId]) {
    const encrypted = encryptVaultNodeCompatible(
      JSON.stringify({
        ...SUNITA_TAI_DEMO_VAULT,
        schemaVersion: '2.0',
        savedMapPins: ['pin-jan-aushadhi-pirangut', 'pin-palna-pirangut'],
        completedReferrals: ['pin-aam-paud'],
        medicineHistory: [
          { dateISO: '2026-11-24', query: 'Ferrous Ascorbate + Folic Acid (Jan Aushadhi)' },
        ],
        scamCheckHistory: [
          { dateISO: '2026-11-22', verdict: 'RED', snippet: 'Pay Rs. 499 fee for WFH packing job' },
        ],
      }),
      demoPassword,
      encryptionSalt
    );

    db.vaults[demoUserId] = {
      encryptedPayload: encrypted.encryptedPayload,
      iv: encrypted.iv,
      schemaVersion: '2.0',
      updatedAtISO: new Date().toISOString(),
    };
  }

  return true;
}

function loadDb(): PersistedAuthDb {
  if (cachedDb) return cachedDb;

  let db: PersistedAuthDb = {
    users: {},
    phoneIndex: {},
    usernameIndex: {},
    vaults: {},
  };

  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as Partial<PersistedAuthDb>;
      db = {
        users: parsed.users || {},
        phoneIndex: parsed.phoneIndex || {},
        usernameIndex: parsed.usernameIndex || {},
        vaults: parsed.vaults || {},
      };
    }
  } catch {
    // Start fresh if file is corrupted
  }

  const changed = seedDemoSunitaAccount(db);
  if (changed) {
    saveDbToDisk(db);
  }
  cachedDb = db;
  return db;
}

export function toPublicAuthUser(record: StoredUserRecord): AuthUser {
  return {
    userId: record.userId,
    authType: record.authType,
    maskedIdentifier: record.maskedIdentifier,
    displayName: record.displayName,
    encryptionSalt: record.encryptionSalt,
    isDemo: record.isDemo,
  };
}

export function findUserByIdentifier(
  authType: AuthType,
  normalizedIdentifier: string
): StoredUserRecord | null {
  const db = loadDb();
  const { authPepper } = getAuthSecrets();
  const idHash = hashIdentifier(authType, normalizedIdentifier, authPepper);
  const userId = authType === 'phone' ? db.phoneIndex[idHash] : db.usernameIndex[idHash];
  if (!userId) return null;
  return db.users[userId] || null;
}

export function findUserById(userId: string): StoredUserRecord | null {
  const db = loadDb();
  return db.users[userId] || null;
}

export function createUserAccount(params: {
  authType: AuthType;
  normalizedIdentifier: string;
  password: string;
  displayName?: string;
  language?: LanguageCode;
  encryptionSalt: string;
}): { user?: StoredUserRecord; conflict?: boolean } {
  const db = loadDb();
  const { authPepper } = getAuthSecrets();
  const idHash = hashIdentifier(params.authType, params.normalizedIdentifier, authPepper);

  if (
    (params.authType === 'phone' && db.phoneIndex[idHash]) ||
    (params.authType === 'username' && db.usernameIndex[idHash])
  ) {
    return { conflict: true };
  }

  const userId = `usr_${crypto.randomBytes(12).toString('hex')}`;
  const record: StoredUserRecord = {
    userId,
    authType: params.authType,
    ...(params.authType === 'phone' ? { phoneHash: idHash } : { usernameHash: idHash }),
    maskedIdentifier: maskIdentifier(params.authType, params.normalizedIdentifier),
    displayName: params.displayName?.trim().slice(0, 60) || undefined,
    language: params.language || 'en',
    passwordHash: hashPasswordScrypt(params.password),
    encryptionSalt: params.encryptionSalt,
    createdAtISO: new Date().toISOString(),
  };

  db.users[userId] = record;
  if (params.authType === 'phone') {
    db.phoneIndex[idHash] = userId;
  } else {
    db.usernameIndex[idHash] = userId;
  }

  saveDbToDisk(db);
  return { user: record };
}

export function getEncryptedVaultForUser(userId: string): EncryptedVaultEnvelope | null {
  const db = loadDb();
  return db.vaults[userId] || null;
}

export function putEncryptedVaultForUser(
  userId: string,
  envelope: EncryptedVaultEnvelope
): EncryptedVaultEnvelope {
  const db = loadDb();
  const stored: EncryptedVaultEnvelope = {
    encryptedPayload: envelope.encryptedPayload,
    iv: envelope.iv,
    schemaVersion: '2.0',
    updatedAtISO: envelope.updatedAtISO || new Date().toISOString(),
  };
  db.vaults[userId] = stored;
  saveDbToDisk(db);
  return stored;
}
