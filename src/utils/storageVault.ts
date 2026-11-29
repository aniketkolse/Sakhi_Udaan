import type { PrivateLocalVault } from '../../shared/types';
import { DEFAULT_LOCAL_VAULT } from '../data/demoPersona';
import {
  decryptVaultJson,
  encryptVaultJson,
  isWebCryptoAvailable,
  type EncryptedEnvelope,
} from './cryptoVault';

const STORAGE_KEY_PLAIN = 'sakhi_udaan_local_vault_v1';
const STORAGE_KEY_ENCRYPTED = 'sakhi_udaan_encrypted_vault_v1';
const STORAGE_KEY_CONSENT = 'sakhi_udaan_consent_seen_v1';

export function hasEncryptedVaultOnDevice(): boolean {
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY_ENCRYPTED));
  } catch {
    return false;
  }
}

export function readPlainLocalVault(): PrivateLocalVault {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PLAIN);
    if (!raw) return DEFAULT_LOCAL_VAULT;
    const parsed = JSON.parse(raw) as Partial<PrivateLocalVault>;
    return {
      ...DEFAULT_LOCAL_VAULT,
      ...parsed,
      lifeStageBandwidth: {
        ...DEFAULT_LOCAL_VAULT.lifeStageBandwidth,
        ...(parsed.lifeStageBandwidth || {}),
      },
      careNotes: Array.isArray(parsed.careNotes) ? parsed.careNotes : DEFAULT_LOCAL_VAULT.careNotes,
      preventiveReminders: Array.isArray(parsed.preventiveReminders)
        ? parsed.preventiveReminders
        : DEFAULT_LOCAL_VAULT.preventiveReminders,
      startedPathwayIds: Array.isArray(parsed.startedPathwayIds) ? parsed.startedPathwayIds : [],
    };
  } catch {
    return DEFAULT_LOCAL_VAULT;
  }
}

export async function saveLocalVault(
  vault: PrivateLocalVault,
  activePin: string | null,
  isGuestMode: boolean
): Promise<void> {
  // ASHA / NGO Guest Mode NEVER persists personal data to localStorage
  if (isGuestMode) return;

  try {
    const serialized = JSON.stringify(vault);
    if (vault.pinEnabled && activePin && isWebCryptoAvailable()) {
      const envelope = await encryptVaultJson(serialized, activePin);
      localStorage.setItem(STORAGE_KEY_ENCRYPTED, JSON.stringify(envelope));
      localStorage.removeItem(STORAGE_KEY_PLAIN);
    } else {
      localStorage.setItem(STORAGE_KEY_PLAIN, serialized);
      localStorage.removeItem(STORAGE_KEY_ENCRYPTED);
    }
  } catch (err) {
    console.warn('Unable to save local vault to browser storage:', err);
  }
}

export async function unlockEncryptedVault(pin: string): Promise<PrivateLocalVault | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ENCRYPTED);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as EncryptedEnvelope;
    const plain = await decryptVaultJson(envelope, pin);
    const parsed = JSON.parse(plain) as PrivateLocalVault;
    return {
      ...DEFAULT_LOCAL_VAULT,
      ...parsed,
      pinEnabled: true,
    };
  } catch {
    return null;
  }
}

export function wipeDeviceVault(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_PLAIN);
    localStorage.removeItem(STORAGE_KEY_ENCRYPTED);
  } catch {
    // Ignore storage access errors in restricted private tabs
  }
}

export function hasSeenConsent(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_CONSENT) === '1';
  } catch {
    return true;
  }
}

export function markConsentSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY_CONSENT, '1');
  } catch {
    // Ignore
  }
}
