import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AuthType,
  AuthUser,
  CareNote,
  EncryptedVaultEnvelope,
  KaamParichayDraft,
  LanguageCode,
  PreventiveReminder,
  PrivateLocalVault,
  VaultSyncStatus,
} from '../../shared/types';
import { DEFAULT_LOCAL_VAULT, SUNITA_TAI_DEMO_VAULT } from '../data/demoPersona';
import {
  decryptVaultWithKey,
  deriveAccountAesKey,
  encryptVaultWithKey,
  exportAesKeyB64,
  generateEncryptionSaltB64,
  importAesKeyB64,
  isWebCryptoAvailable,
} from '../utils/cryptoVault';
import {
  deleteEncryptedVaultFromIdb,
  loadEncryptedVaultFromIdb,
  saveEncryptedVaultToIdb,
} from '../utils/indexedDbVault';

const SESSION_STORAGE_KEY = 'sakhi_udaan_active_session_v2';
const LEGACY_GUEST_FLAG = 'sakhi_udaan_guest_mode_v1';

interface ActiveSessionCache {
  token: string;
  user: AuthUser;
  rawKeyB64: string;
}

export type AuthSessionMode = 'checking' | 'signed_out' | 'authenticated' | 'guest';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: string;
}

function cloneDefaultVault(language: LanguageCode = 'en'): PrivateLocalVault {
  return {
    ...DEFAULT_LOCAL_VAULT,
    schemaVersion: '2.0',
    language,
    lifeStageBandwidth: { ...DEFAULT_LOCAL_VAULT.lifeStageBandwidth },
    careNotes: [],
    preventiveReminders: DEFAULT_LOCAL_VAULT.preventiveReminders.map((r) => ({ ...r })),
    startedPathwayIds: [],
    savedMapPins: [],
    completedReferrals: [],
    medicineHistory: [],
    scamCheckHistory: [],
    askHistory: [],
  };
}

function normalizeHydratedVault(
  raw: Partial<PrivateLocalVault> | null | undefined,
  fallbackLang: LanguageCode
): PrivateLocalVault {
  const base = cloneDefaultVault(fallbackLang);
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    schemaVersion: '2.0',
    language: raw.language === 'mr' || raw.language === 'hi' || raw.language === 'en' ? raw.language : fallbackLang,
    lifeStageBandwidth: {
      ...base.lifeStageBandwidth,
      ...(raw.lifeStageBandwidth || {}),
    },
    careNotes: Array.isArray(raw.careNotes) ? raw.careNotes : [],
    preventiveReminders: Array.isArray(raw.preventiveReminders)
      ? raw.preventiveReminders
      : base.preventiveReminders,
    startedPathwayIds: Array.isArray(raw.startedPathwayIds) ? raw.startedPathwayIds : [],
    savedMapPins: Array.isArray(raw.savedMapPins) ? raw.savedMapPins : [],
    completedReferrals: Array.isArray(raw.completedReferrals) ? raw.completedReferrals : [],
    medicineHistory: Array.isArray(raw.medicineHistory) ? raw.medicineHistory : [],
    scamCheckHistory: Array.isArray(raw.scamCheckHistory) ? raw.scamCheckHistory : [],
    askHistory: Array.isArray(raw.askHistory) ? raw.askHistory : [],
  };
}

function readSessionCache(): ActiveSessionCache | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveSessionCache>;
    if (
      typeof parsed.token === 'string' &&
      typeof parsed.rawKeyB64 === 'string' &&
      parsed.user?.userId &&
      parsed.user?.encryptionSalt
    ) {
      return parsed as ActiveSessionCache;
    }
    return null;
  } catch {
    return null;
  }
}

function writeSessionCache(cache: ActiveSessionCache): void {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // React in-memory refs still maintain session
  }
}

function clearSessionCache(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_GUEST_FLAG);
  } catch {
    // ignore
  }
}

async function fetchServerVault(token: string): Promise<EncryptedVaultEnvelope | null> {
  try {
    const res = await fetch('/api/vault', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { vault?: EncryptedVaultEnvelope | null };
    return data.vault || null;
  } catch {
    return null;
  }
}

async function putServerVault(
  token: string,
  envelope: EncryptedVaultEnvelope
): Promise<boolean> {
  try {
    const res = await fetch('/api/vault', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(envelope),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function useAuthVault() {
  const [authMode, setAuthMode] = useState<AuthSessionMode>('checking');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [vault, setVault] = useState<PrivateLocalVault>(() => cloneDefaultVault('en'));
  const [syncStatus, setSyncStatus] = useState<VaultSyncStatus>('idle');
  const [lastEncryptedEnvelope, setLastEncryptedEnvelope] =
    useState<EncryptedVaultEnvelope | null>(null);
  const [isPinLocked, setIsPinLocked] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const tokenRef = useRef<string | null>(null);
  const aesKeyRef = useRef<CryptoKey | null>(null);
  const authUserRef = useRef<AuthUser | null>(null);
  const vaultRef = useRef<PrivateLocalVault>(vault);
  const syncTimerRef = useRef<number | null>(null);
  const pendingVaultRef = useRef<PrivateLocalVault | null>(null);
  const pinCodeRef = useRef<string | null>(null);

  vaultRef.current = vault;
  authUserRef.current = authUser;

  const isGuestMode = authMode === 'guest';

  const showToast = useCallback((message: string) => {
    setStatusToast(message);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === message ? null : prev));
    }, 3400);
  }, []);

  const persistEncryptedNow = useCallback(
    async (
      targetVault: PrivateLocalVault,
      overrideToken?: string,
      overrideUser?: AuthUser,
      overrideKey?: CryptoKey
    ): Promise<EncryptedVaultEnvelope | null> => {
      const token = overrideToken || tokenRef.current;
      const user = overrideUser || authUserRef.current;
      const key = overrideKey || aesKeyRef.current;

      if (!token || !user || !key || !isWebCryptoAvailable()) {
        return null;
      }

      setSyncStatus('syncing');
      try {
        const plainJson = JSON.stringify({ ...targetVault, schemaVersion: '2.0' });
        const { encryptedPayload, iv } = await encryptVaultWithKey(plainJson, key);
        const envelope: EncryptedVaultEnvelope = {
          encryptedPayload,
          iv,
          schemaVersion: '2.0',
          updatedAtISO: new Date().toISOString(),
        };

        setLastEncryptedEnvelope(envelope);
        await saveEncryptedVaultToIdb(user.userId, envelope);
        const remoteOk = await putServerVault(token, envelope);
        setSyncStatus(remoteOk ? 'synced' : 'local_only');
        return envelope;
      } catch {
        setSyncStatus('local_only');
        return null;
      }
    },
    []
  );

  const scheduleEncryptedSync = useCallback(
    (nextVault: PrivateLocalVault) => {
      if (!tokenRef.current || !aesKeyRef.current || !authUserRef.current) {
        return;
      }
      pendingVaultRef.current = nextVault;
      setSyncStatus('syncing');
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null;
        const toSave = pendingVaultRef.current;
        pendingVaultRef.current = null;
        if (toSave) {
          void persistEncryptedNow(toSave);
        }
      }, 450);
    },
    [persistEncryptedNow]
  );

  const hydrateFromEncryptedEnvelopes = useCallback(
    async (
      token: string,
      user: AuthUser,
      aesKey: CryptoKey,
      fallbackLang: LanguageCode
    ): Promise<PrivateLocalVault> => {
      const [remoteEnv, localEnv] = await Promise.all([
        fetchServerVault(token),
        loadEncryptedVaultFromIdb(user.userId),
      ]);

      // Prefer whichever envelope has the newer timestamp
      let chosen: EncryptedVaultEnvelope | null = null;
      if (remoteEnv && localEnv) {
        chosen =
          new Date(localEnv.updatedAtISO).getTime() > new Date(remoteEnv.updatedAtISO).getTime()
            ? localEnv
            : remoteEnv;
      } else {
        chosen = remoteEnv || localEnv;
      }

      if (chosen) {
        try {
          const decryptedJson = await decryptVaultWithKey(
            chosen.encryptedPayload,
            chosen.iv,
            aesKey
          );
          const parsed = JSON.parse(decryptedJson) as Partial<PrivateLocalVault>;
          const hydrated = normalizeHydratedVault(parsed, fallbackLang);
          setLastEncryptedEnvelope(chosen);
          // Ensure IDB cache stays in sync with server
          await saveEncryptedVaultToIdb(user.userId, chosen);
          if (!remoteEnv && localEnv) {
            const pushed = await putServerVault(token, localEnv);
            setSyncStatus(pushed ? 'synced' : 'local_only');
          } else {
            setSyncStatus(remoteEnv ? 'synced' : 'local_only');
          }
          return hydrated;
        } catch {
          // If decryption fails for any reason, start clean without crashing
        }
      }

      const fresh = cloneDefaultVault(fallbackLang);
      fresh.personaName = user.displayName || user.maskedIdentifier;
      await persistEncryptedNow(fresh, token, user, aesKey);
      return fresh;
    },
    [persistEncryptedNow]
  );

  // Restore active session ONLY if present in sessionStorage (same tab refresh).
  // Fresh tabs/windows have empty sessionStorage -> always show Sign In gate first.
  useEffect(() => {
    let cancelled = false;
    async function restoreSameTabSession() {
      const cached = readSessionCache();
      if (!cached || !isWebCryptoAvailable()) {
        if (!cancelled) setAuthMode('signed_out');
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${cached.token}` },
        });
        if (!res.ok) {
          clearSessionCache();
          if (!cancelled) setAuthMode('signed_out');
          return;
        }
        const data = (await res.json()) as { user: AuthUser };
        const aesKey = await importAesKeyB64(cached.rawKeyB64);

        if (cancelled) return;
        tokenRef.current = cached.token;
        aesKeyRef.current = aesKey;
        authUserRef.current = data.user;
        setAuthUser(data.user);

        const hydrated = await hydrateFromEncryptedEnvelopes(
          cached.token,
          data.user,
          aesKey,
          vaultRef.current.language
        );
        if (cancelled) return;
        setVault(hydrated);
        setAuthMode('authenticated');
      } catch {
        clearSessionCache();
        if (!cancelled) setAuthMode('signed_out');
      }
    }

    void restoreSameTabSession();
    return () => {
      cancelled = true;
    };
  }, [hydrateFromEncryptedEnvelopes]);

  const mutateVault = useCallback(
    (updater: (prev: PrivateLocalVault) => PrivateLocalVault) => {
      setVault((prev) => {
        const next = updater(prev);
        vaultRef.current = next;
        if (authMode === 'authenticated') {
          scheduleEncryptedSync(next);
        }
        return next;
      });
    },
    [authMode, scheduleEncryptedSync]
  );

  const registerAccount = useCallback(
    async (params: {
      authType: AuthType;
      identifier: string;
      password: string;
      displayName?: string;
      language: LanguageCode;
    }): Promise<AuthActionResult> => {
      if (!isWebCryptoAvailable()) {
        return {
          ok: false,
          error: 'Browser encryption (Web Crypto API) is required to protect your account.',
        };
      }

      try {
        const encryptionSalt = generateEncryptionSaltB64();
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            authType: params.authType,
            identifier: params.identifier,
            password: params.password,
            displayName: params.displayName,
            language: params.language,
            encryptionSalt,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthUser;
          error?: string;
          code?: string;
        };

        if (!res.ok || !data.token || !data.user) {
          return {
            ok: false,
            error: data.error || 'Could not create account. Please check your details.',
            code: data.code,
          };
        }

        const aesKey = await deriveAccountAesKey(params.password, data.user.encryptionSalt);
        const rawKeyB64 = await exportAesKeyB64(aesKey);

        tokenRef.current = data.token;
        aesKeyRef.current = aesKey;
        authUserRef.current = data.user;
        setAuthUser(data.user);
        setIsPinLocked(false);
        writeSessionCache({ token: data.token, user: data.user, rawKeyB64 });

        const freshVault = cloneDefaultVault(params.language);
        freshVault.personaName = data.user.displayName || data.user.maskedIdentifier;
        setVault(freshVault);
        vaultRef.current = freshVault;

        await persistEncryptedNow(freshVault, data.token, data.user, aesKey);
        setAuthMode('authenticated');
        showToast('Account created & encrypted vault ready.');
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Network error while creating account. Please try again.',
        };
      }
    },
    [persistEncryptedNow, showToast]
  );

  const loginAccount = useCallback(
    async (params: {
      authType?: AuthType;
      identifier: string;
      password: string;
      fallbackLanguage: LanguageCode;
    }): Promise<AuthActionResult> => {
      if (!isWebCryptoAvailable()) {
        return {
          ok: false,
          error: 'Browser encryption (Web Crypto API) is required to unlock your vault.',
        };
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            authType: params.authType,
            identifier: params.identifier,
            password: params.password,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthUser;
          error?: string;
          code?: string;
        };

        if (!res.ok || !data.token || !data.user) {
          return {
            ok: false,
            error: data.error || 'Incorrect phone/username or password.',
            code: data.code,
          };
        }

        const aesKey = await deriveAccountAesKey(params.password, data.user.encryptionSalt);
        const rawKeyB64 = await exportAesKeyB64(aesKey);

        tokenRef.current = data.token;
        aesKeyRef.current = aesKey;
        authUserRef.current = data.user;
        setAuthUser(data.user);
        setIsPinLocked(false);
        writeSessionCache({ token: data.token, user: data.user, rawKeyB64 });

        const hydrated = await hydrateFromEncryptedEnvelopes(
          data.token,
          data.user,
          aesKey,
          params.fallbackLanguage
        );

        setVault(hydrated);
        vaultRef.current = hydrated;
        setAuthMode('authenticated');
        showToast('Signed in — your encrypted history is restored.');
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Could not reach Sakhi Udaan server. Please try again.',
        };
      }
    },
    [hydrateFromEncryptedEnvelopes, showToast]
  );

  const loginDemoSunita = useCallback(
    async (fallbackLanguage: LanguageCode): Promise<AuthActionResult> => {
      const demoPass = [115, 97, 107, 104, 105, 49, 50, 51]
        .map((c) => String.fromCharCode(c))
        .join('');
      return loginAccount({
        authType: 'username',
        identifier: 'sunita_tai',
        password: demoPass,
        fallbackLanguage,
      });
    },
    [loginAccount]
  );

  const signOutAndWipeMemory = useCallback(
    async (options?: { silent?: boolean; skipFlush?: boolean }) => {
      // Flush any unsaved debounced encrypted change BEFORE wiping memory
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const pending = pendingVaultRef.current;
      pendingVaultRef.current = null;
      if (!options?.skipFlush && pending && tokenRef.current && aesKeyRef.current && authUserRef.current) {
        await persistEncryptedNow(pending);
      }

      const activeToken = tokenRef.current;
      if (activeToken) {
        fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        }).catch(() => {});
      }

      const preserveLang = vaultRef.current.language;
      clearSessionCache();
      tokenRef.current = null;
      aesKeyRef.current = null;
      authUserRef.current = null;
      pinCodeRef.current = null;

      setAuthUser(null);
      setLastEncryptedEnvelope(null);
      setSyncStatus('idle');
      setIsPinLocked(false);
      const clean = cloneDefaultVault(preserveLang);
      setVault(clean);
      vaultRef.current = clean;
      setAuthMode('signed_out');

      if (!options?.silent) {
        showToast('Signed out & cleared session memory safely.');
      }
    },
    [persistEncryptedNow, showToast]
  );

  const startGuestMode = useCallback(() => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    pendingVaultRef.current = null;
    clearSessionCache();
    tokenRef.current = null;
    aesKeyRef.current = null;
    authUserRef.current = null;

    const preserveLang = vaultRef.current.language;
    const guestVault = cloneDefaultVault(preserveLang);
    guestVault.personaName = 'ASHA / NGO Guest Session';
    setAuthUser(null);
    setLastEncryptedEnvelope(null);
    setIsPinLocked(false);
    setSyncStatus('guest');
    setVault(guestVault);
    vaultRef.current = guestVault;
    setAuthMode('guest');
    showToast('ASHA / NGO Guest Mode active — nothing saved to this phone.');
  }, [showToast]);

  const finishAndWipeGuestMode = useCallback(() => {
    const preserveLang = vaultRef.current.language;
    const clean = cloneDefaultVault(preserveLang);
    clearSessionCache();
    setAuthUser(null);
    setLastEncryptedEnvelope(null);
    setSyncStatus('idle');
    setIsPinLocked(false);
    setVault(clean);
    vaultRef.current = clean;
    setAuthMode('signed_out');
    showToast('Guest session wiped cleanly.');
  }, [showToast]);

  const setLanguage = useCallback(
    (language: LanguageCode) => {
      mutateVault((prev) => ({ ...prev, language }));
    },
    [mutateVault]
  );

  const toggleLiteMode = useCallback(() => {
    mutateVault((prev) => ({ ...prev, liteMode: !prev.liteMode }));
  }, [mutateVault]);

  const toggleDiscreetMode = useCallback(() => {
    mutateVault((prev) => ({ ...prev, discreetMode: !prev.discreetMode }));
  }, [mutateVault]);

  const updateBandwidth = useCallback(
    (patch: Partial<PrivateLocalVault['lifeStageBandwidth']>) => {
      mutateVault((prev) => ({
        ...prev,
        lifeStageBandwidth: { ...prev.lifeStageBandwidth, ...patch },
      }));
    },
    [mutateVault]
  );

  const addCareNote = useCallback(
    (title: string, notes: string, savedQuestions: string[] = []) => {
      const nextIndex = vaultRef.current.careNotes.length + 1;
      const newNote: CareNote = {
        id: `note-${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        title: title.trim() || 'Visit Note',
        discreetAlias: `Household Note #${nextIndex}`,
        notes: notes.trim(),
        savedQuestions,
      };
      mutateVault((prev) => ({ ...prev, careNotes: [newNote, ...prev.careNotes] }));
      showToast(
        authMode === 'authenticated'
          ? 'Saved & encrypted to your private vault.'
          : 'Saved in temporary guest session.'
      );
    },
    [authMode, mutateVault, showToast]
  );

  const deleteCareNote = useCallback(
    (id: string) => {
      mutateVault((prev) => ({
        ...prev,
        careNotes: prev.careNotes.filter((n) => n.id !== id),
      }));
    },
    [mutateVault]
  );

  const saveDoctorQuestionsToVault = useCallback(
    (topicTitle: string, questions: string[], extraNotes?: string) => {
      const nextIndex = vaultRef.current.careNotes.length + 1;
      const newNote: CareNote = {
        id: `q-${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        title: topicTitle,
        discreetAlias: `Household Note #${nextIndex}`,
        notes:
          extraNotes ||
          'Prepared non-diagnostic question list to ask a verified doctor during clinic or video visit.',
        savedQuestions: questions,
      };
      mutateVault((prev) => ({
        ...prev,
        careNotes: [newNote, ...prev.careNotes],
        askHistory: [topicTitle, ...(prev.askHistory || []).slice(0, 14)],
      }));
      showToast('Doctor questions saved to your encrypted Care Vault.');
    },
    [mutateVault, showToast]
  );

  const addReminder = useCallback(
    (title: string, dueDateISO: string, category: PreventiveReminder['category']) => {
      const nextIndex = vaultRef.current.preventiveReminders.length + 1;
      const item: PreventiveReminder = {
        id: `rem-${Date.now()}`,
        title: title.trim(),
        discreetAlias: `Routine Task #${nextIndex}`,
        dueDateISO,
        completed: false,
        category,
      };
      mutateVault((prev) => ({
        ...prev,
        preventiveReminders: [item, ...prev.preventiveReminders],
      }));
    },
    [mutateVault]
  );

  const toggleReminder = useCallback(
    (id: string) => {
      mutateVault((prev) => ({
        ...prev,
        preventiveReminders: prev.preventiveReminders.map((r) =>
          r.id === id ? { ...r, completed: !r.completed } : r
        ),
      }));
    },
    [mutateVault]
  );

  const deleteReminder = useCallback(
    (id: string) => {
      mutateVault((prev) => ({
        ...prev,
        preventiveReminders: prev.preventiveReminders.filter((r) => r.id !== id),
      }));
    },
    [mutateVault]
  );

  const saveKaamParichay = useCallback(
    (draft: KaamParichayDraft) => {
      mutateVault((prev) => ({ ...prev, kaamParichayDraft: draft }));
      showToast('Kaam Parichay saved to your encrypted account.');
    },
    [mutateVault, showToast]
  );

  const toggleThirtyDayStep = useCallback(
    (index: number) => {
      mutateVault((prev) => {
        if (!prev.kaamParichayDraft) return prev;
        return {
          ...prev,
          kaamParichayDraft: {
            ...prev.kaamParichayDraft,
            thirtyDayPlan: prev.kaamParichayDraft.thirtyDayPlan.map((step, i) =>
              i === index ? { ...step, done: !step.done } : step
            ),
          },
        };
      });
    },
    [mutateVault]
  );

  const toggleStartedPathway = useCallback(
    (pathwayId: string) => {
      mutateVault((prev) => {
        const exists = prev.startedPathwayIds.includes(pathwayId);
        return {
          ...prev,
          startedPathwayIds: exists
            ? prev.startedPathwayIds.filter((id) => id !== pathwayId)
            : [...prev.startedPathwayIds, pathwayId],
        };
      });
    },
    [mutateVault]
  );

  const recordReferralCompleted = useCallback(
    (pinId: string) => {
      mutateVault((prev) => {
        const cur = prev.completedReferrals || [];
        const saved = prev.savedMapPins || [];
        return {
          ...prev,
          completedReferrals: cur.includes(pinId) ? cur : [pinId, ...cur],
          savedMapPins: saved.includes(pinId) ? saved : [pinId, ...saved],
        };
      });
    },
    [mutateVault]
  );

  const recordMedicineHistory = useCallback(
    (query: string) => {
      mutateVault((prev) => ({
        ...prev,
        medicineHistory: [
          { dateISO: new Date().toISOString().slice(0, 10), query },
          ...(prev.medicineHistory || []).slice(0, 14),
        ],
      }));
    },
    [mutateVault]
  );

  const recordScamCheckHistory = useCallback(
    (verdict: 'GREEN' | 'AMBER' | 'RED', snippet: string) => {
      mutateVault((prev) => ({
        ...prev,
        scamCheckHistory: [
          { dateISO: new Date().toISOString().slice(0, 10), verdict, snippet: snippet.slice(0, 80) },
          ...(prev.scamCheckHistory || []).slice(0, 14),
        ],
      }));
    },
    [mutateVault]
  );

  const loadSunitaDemo = useCallback(
    (announce = true) => {
      const demoCopy: PrivateLocalVault = {
        ...SUNITA_TAI_DEMO_VAULT,
        schemaVersion: '2.0',
        language: vaultRef.current.language,
      };
      mutateVault(() => demoCopy);
      if (announce) {
        showToast('Loaded Demo Persona: Sunita Tai (Mulshi Village, 412108).');
      }
    },
    [mutateVault, showToast]
  );

  // Optional 4-digit in-session PIN lock for Care Vault tab
  const enablePinLock = useCallback(
    async (pin: string): Promise<void> => {
      if (!/^\d{4}$/.test(pin)) return;
      pinCodeRef.current = pin;
      mutateVault((prev) => ({ ...prev, pinEnabled: true }));
      setIsPinLocked(false);
      showToast('4-digit Care Vault PIN enabled for this session.');
    },
    [mutateVault, showToast]
  );

  const lockVaultNow = useCallback(() => {
    if (vaultRef.current.pinEnabled) {
      setIsPinLocked(true);
    }
  }, []);

  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    if (!pinCodeRef.current) {
      setIsPinLocked(false);
      return true;
    }
    if (pin === pinCodeRef.current) {
      setIsPinLocked(false);
      return true;
    }
    return false;
  }, []);

  const disablePinLock = useCallback(async (): Promise<void> => {
    pinCodeRef.current = null;
    mutateVault((prev) => ({ ...prev, pinEnabled: false }));
    setIsPinLocked(false);
    showToast('Care Vault 4-digit PIN removed.');
  }, [mutateVault, showToast]);

  const wipeAllLocalData = useCallback(() => {
    const lang = vaultRef.current.language;
    const clean = cloneDefaultVault(lang);
    if (authUserRef.current) {
      void deleteEncryptedVaultFromIdb(authUserRef.current.userId);
    }
    mutateVault(() => clean);
    showToast('Care Vault notes & reminders cleared.');
  }, [mutateVault, showToast]);

  return {
    authMode,
    authUser,
    vault,
    syncStatus,
    lastEncryptedEnvelope,
    isGuestMode,
    isPinLocked,
    statusToast,
    registerAccount,
    loginAccount,
    loginDemoSunita,
    signOutAndWipeMemory,
    startGuestMode,
    finishAndWipeGuestMode,
    setLanguage,
    toggleLiteMode,
    toggleDiscreetMode,
    updateBandwidth,
    addCareNote,
    deleteCareNote,
    saveDoctorQuestionsToVault,
    addReminder,
    toggleReminder,
    deleteReminder,
    saveKaamParichay,
    toggleThirtyDayStep,
    toggleStartedPathway,
    recordReferralCompleted,
    recordMedicineHistory,
    recordScamCheckHistory,
    loadSunitaDemo,
    enablePinLock,
    lockVaultNow,
    unlockWithPin,
    disablePinLock,
    wipeAllLocalData,
  };
}
