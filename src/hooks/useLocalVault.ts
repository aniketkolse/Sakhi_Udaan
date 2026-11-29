import { useCallback, useEffect, useState } from 'react';
import type {
  CareNote,
  KaamParichayDraft,
  LanguageCode,
  LifeStageKey,
  PreventiveReminder,
  PrivateLocalVault,
} from '../../shared/types';
import { DEFAULT_LOCAL_VAULT, SUNITA_TAI_DEMO_VAULT } from '../data/demoPersona';
import { UI_STRINGS } from '../data/i18n';
import {
  hasEncryptedVaultOnDevice,
  readPlainLocalVault,
  saveLocalVault,
  unlockEncryptedVault,
  wipeDeviceVault,
} from '../utils/storageVault';

export function useLocalVault() {
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isPinLocked, setIsPinLocked] = useState<boolean>(() => hasEncryptedVaultOnDevice());
  const [activePin, setActivePin] = useState<string | null>(null);
  const [vault, setVault] = useState<PrivateLocalVault>(() =>
    hasEncryptedVaultOnDevice() ? DEFAULT_LOCAL_VAULT : readPlainLocalVault()
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setStatusToast(msg);
    setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Persist Bucket A strictly to device storage (0 cloud requests ever)
  useEffect(() => {
    if (isPinLocked || isGuestMode) return;
    void saveLocalVault(vault, activePin, isGuestMode);
  }, [vault, activePin, isPinLocked, isGuestMode]);

  const setLanguage = useCallback((language: LanguageCode) => {
    setVault((prev) => ({ ...prev, language }));
  }, []);

  const toggleLiteMode = useCallback(() => {
    setVault((prev) => ({ ...prev, liteMode: !prev.liteMode }));
  }, []);

  const toggleDiscreetMode = useCallback(() => {
    setVault((prev) => ({ ...prev, discreetMode: !prev.discreetMode }));
  }, []);

  const updateBandwidth = useCallback(
    (patch: Partial<PrivateLocalVault['lifeStageBandwidth']>) => {
      setVault((prev) => ({
        ...prev,
        lifeStageBandwidth: {
          ...prev.lifeStageBandwidth,
          ...patch,
        },
      }));
    },
    []
  );

  const addCareNote = useCallback(
    (title: string, notes: string, savedQuestions: string[] = []) => {
      const idx = vault.careNotes.length + 1;
      const newNote: CareNote = {
        id: `note_${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        title: title.trim(),
        discreetAlias: `Routine Note #${idx}`,
        notes: notes.trim(),
        savedQuestions,
      };
      setVault((prev) => ({
        ...prev,
        careNotes: [newNote, ...prev.careNotes],
      }));
      notify(UI_STRINGS[vault.language].toastSavedLocally);
    },
    [vault.careNotes.length, vault.language, notify]
  );

  const deleteCareNote = useCallback((id: string) => {
    setVault((prev) => ({
      ...prev,
      careNotes: prev.careNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const saveDoctorQuestionsToVault = useCallback(
    (topicTitle: string, questions: string[], notesSummary: string) => {
      const idx = vault.careNotes.length + 1;
      const newNote: CareNote = {
        id: `visit_${Date.now()}`,
        dateISO: new Date().toISOString().slice(0, 10),
        title: topicTitle,
        discreetAlias: `Routine Prep #${idx}`,
        notes: notesSummary,
        savedQuestions: questions,
      };
      setVault((prev) => ({
        ...prev,
        careNotes: [newNote, ...prev.careNotes],
      }));
      notify(UI_STRINGS[vault.language].toastDoctorQuestionsSaved);
    },
    [vault.careNotes.length, vault.language, notify]
  );

  const addReminder = useCallback(
    (title: string, dueDateISO: string, category: PreventiveReminder['category']) => {
      const idx = vault.preventiveReminders.length + 1;
      const newRem: PreventiveReminder = {
        id: `rem_${Date.now()}`,
        title: title.trim(),
        discreetAlias: `Routine Task #${idx}`,
        dueDateISO,
        completed: false,
        category,
      };
      setVault((prev) => ({
        ...prev,
        preventiveReminders: [newRem, ...prev.preventiveReminders],
      }));
      notify(UI_STRINGS[vault.language].toastReminderAdded);
    },
    [vault.preventiveReminders.length, vault.language, notify]
  );

  const toggleReminder = useCallback((id: string) => {
    setVault((prev) => ({
      ...prev,
      preventiveReminders: prev.preventiveReminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setVault((prev) => ({
      ...prev,
      preventiveReminders: prev.preventiveReminders.filter((r) => r.id !== id),
    }));
  }, []);

  const saveKaamParichay = useCallback(
    (draft: KaamParichayDraft) => {
      setVault((prev) => ({
        ...prev,
        kaamParichayDraft: draft,
      }));
      notify(UI_STRINGS[vault.language].toastKaamSaved);
    },
    [vault.language, notify]
  );

  const toggleThirtyDayStep = useCallback((index: number) => {
    setVault((prev) => {
      if (!prev.kaamParichayDraft) return prev;
      const updated = prev.kaamParichayDraft.thirtyDayPlan.map((step, i) =>
        i === index ? { ...step, done: !step.done } : step
      );
      return {
        ...prev,
        kaamParichayDraft: {
          ...prev.kaamParichayDraft,
          thirtyDayPlan: updated,
        },
      };
    });
  }, []);

  const toggleStartedPathway = useCallback((schemeId: string) => {
    setVault((prev) => {
      const exists = prev.startedPathwayIds.includes(schemeId);
      return {
        ...prev,
        startedPathwayIds: exists
          ? prev.startedPathwayIds.filter((id) => id !== schemeId)
          : [...prev.startedPathwayIds, schemeId],
      };
    });
  }, []);

  const loadSunitaDemo = useCallback(
    (keepLanguage = true) => {
      setIsGuestMode(false);
      setIsPinLocked(false);
      setVault((prev) => ({
        ...SUNITA_TAI_DEMO_VAULT,
        language: keepLanguage ? prev.language : 'en',
        liteMode: prev.liteMode,
      }));
      notify(UI_STRINGS[vault.language].toastDemoLoaded);
    },
    [vault.language, notify]
  );

  const startGuestMode = useCallback(() => {
    setIsGuestMode(true);
    setIsPinLocked(false);
    setActivePin(null);
    setVault((prev) => ({
      ...DEFAULT_LOCAL_VAULT,
      language: prev.language,
      liteMode: prev.liteMode,
      personaName: 'ASHA / NGO Assisted Guest',
    }));
    notify(UI_STRINGS[vault.language].toastGuestActive);
  }, [vault.language, notify]);

  const finishAndWipeGuestMode = useCallback(() => {
    setIsGuestMode(false);
    setActivePin(null);
    if (hasEncryptedVaultOnDevice()) {
      setIsPinLocked(true);
      setVault((prev) => ({ ...DEFAULT_LOCAL_VAULT, language: prev.language }));
    } else {
      setVault(readPlainLocalVault());
    }
    notify(UI_STRINGS[vault.language].toastGuestWiped);
  }, [vault.language, notify]);

  const enablePinLock = useCallback(
    async (pin: string) => {
      const updated: PrivateLocalVault = { ...vault, pinEnabled: true };
      setActivePin(pin);
      setVault(updated);
      setIsPinLocked(false);
      await saveLocalVault(updated, pin, isGuestMode);
      notify(UI_STRINGS[vault.language].toastPinEnabled);
    },
    [vault, isGuestMode, notify]
  );

  const lockVaultNow = useCallback(() => {
    if (vault.pinEnabled) {
      setIsPinLocked(true);
    }
  }, [vault.pinEnabled]);

  const unlockWithPin = useCallback(async (pin: string): Promise<boolean> => {
    const unlocked = await unlockEncryptedVault(pin);
    if (!unlocked) return false;
    setActivePin(pin);
    setVault(unlocked);
    setIsPinLocked(false);
    return true;
  }, []);

  const disablePinLock = useCallback(async () => {
    const updated: PrivateLocalVault = { ...vault, pinEnabled: false };
    setActivePin(null);
    setVault(updated);
    setIsPinLocked(false);
    await saveLocalVault(updated, null, isGuestMode);
    notify(UI_STRINGS[vault.language].toastPinRemoved);
  }, [vault, isGuestMode, notify]);

  const wipeAllLocalData = useCallback(() => {
    wipeDeviceVault();
    setActivePin(null);
    setIsPinLocked(false);
    setIsGuestMode(false);
    setVault((prev) => ({ ...DEFAULT_LOCAL_VAULT, language: prev.language }));
    notify(UI_STRINGS[vault.language].toastAllWiped);
  }, [vault.language, notify]);

  const setLifeStageQuick = useCallback((stage: LifeStageKey) => {
    setVault((prev) => ({
      ...prev,
      lifeStageBandwidth: {
        ...prev.lifeStageBandwidth,
        stage,
      },
    }));
  }, []);

  return {
    vault,
    isGuestMode,
    isPinLocked,
    statusToast,
    setLanguage,
    toggleLiteMode,
    toggleDiscreetMode,
    updateBandwidth,
    setLifeStageQuick,
    addCareNote,
    deleteCareNote,
    saveDoctorQuestionsToVault,
    addReminder,
    toggleReminder,
    deleteReminder,
    saveKaamParichay,
    toggleThirtyDayStep,
    toggleStartedPathway,
    loadSunitaDemo,
    startGuestMode,
    finishAndWipeGuestMode,
    enablePinLock,
    lockVaultNow,
    unlockWithPin,
    disablePinLock,
    wipeAllLocalData,
  };
}
