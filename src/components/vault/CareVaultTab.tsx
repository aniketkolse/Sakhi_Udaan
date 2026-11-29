import { useState } from 'react';
import {
  CheckSquare,
  Eye,
  EyeOff,
  FolderLock,
  Lock,
  Mic,
  Pill,
  Plus,
  Printer,
  Share2,
  ShieldCheck,
  Square,
  Trash2,
  Unlock,
  Video,
} from 'lucide-react';
import type {
  LifeStageKey,
  PreventiveReminder,
  PrivateLocalVault,
} from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { VAULT_SEED_LOCALE, localizeSeedText } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { startVoiceCapture } from '../../utils/speech';
import { buildWhatsAppUrl, formatDiscreetVisitSummary } from '../../utils/whatsappShare';
import { BrandLogo } from '../layout/BrandLogo';
import type { NavDestination } from '../layout/FloatingNavCard';
import { PinLockModal } from './PinLockModal';

interface CareVaultTabProps {
  vault: PrivateLocalVault;
  isGuestMode: boolean;
  isPinLocked: boolean;
  onToggleDiscreetMode: () => void;
  onUpdateBandwidth: (patch: Partial<PrivateLocalVault['lifeStageBandwidth']>) => void;
  onAddCareNote: (title: string, notes: string) => void;
  onDeleteCareNote: (id: string) => void;
  onAddReminder: (title: string, dueDateISO: string, category: PreventiveReminder['category']) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onEnablePin: (pin: string) => Promise<void>;
  onLockNow: () => void;
  onUnlockWithPin: (pin: string) => Promise<boolean>;
  onDisablePin: () => Promise<void>;
  onWipeAll: () => void;
  onNavigate: (dest: NavDestination) => void;
}

export function CareVaultTab({
  vault,
  isGuestMode,
  isPinLocked,
  onToggleDiscreetMode,
  onUpdateBandwidth,
  onAddCareNote,
  onDeleteCareNote,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onEnablePin,
  onLockNow,
  onUnlockWithPin,
  onDisablePin,
  onWipeAll,
  onNavigate,
}: CareVaultTabProps) {
  const tv = TABS_STRINGS[vault.language].vault;
  const ui = UI_STRINGS[vault.language];
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteError, setNoteError] = useState('');
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('2026-12-15');
  const [remCategory, setRemCategory] = useState<PreventiveReminder['category']>('maternal');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [showWipeConfirm, setShowWipeConfirm] = useState(false);
  const [unlockPinInput, setUnlockPinInput] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [listeningNote, setListeningNote] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');

  if (isPinLocked) {
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-6 py-8">
        <div className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/12 p-6 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tv.lockedBadge}</span>
          </div>
          <h1 className="text-3xl font-light">
            {tv.lockedTitleStart}
            <span className="editorial-accent text-clinic-teal">{tv.lockedTitleAccent}</span>
          </h1>
          <p className="text-sm text-moss-ink">{tv.lockedDesc}</p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setUnlockError('');
              const ok = await onUnlockWithPin(unlockPinInput);
              if (!ok) {
                setUnlockError(tv.lockedWrongPin);
                setUnlockPinInput('');
              }
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-md"
          >
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={unlockPinInput}
              onChange={(e) => setUnlockPinInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder={tv.lockedPinPlaceholder}
              aria-label={tv.lockedPinAria}
              className="flex-1 px-4 py-3 bg-paper-white border border-forest-canopy/25 rounded-[4px] text-center tracking-[0.35em] text-lg"
            />
            <button
              type="submit"
              className="px-6 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white font-medium text-sm cursor-pointer"
            >
              {tv.lockedUnlockBtn}
            </button>
          </form>
          {unlockError && <p className="text-sm text-emergency-red">{unlockError}</p>}

          <div className="pt-4 border-t border-forest-canopy/12">
            <button
              type="button"
              onClick={onWipeAll}
              className="text-xs text-emergency-red underline cursor-pointer"
            >
              {tv.lockedForgotWipe}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) {
      setNoteError(tv.noteErrorEmpty);
      return;
    }
    setNoteError('');
    onAddCareNote(noteTitle, noteBody);
    setNoteTitle('');
    setNoteBody('');
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    onAddReminder(remTitle, remDate, remCategory);
    setRemTitle('');
  };

  const handleVoiceForNote = () => {
    setVoiceFeedback('');
    setListeningNote(true);
    startVoiceCapture({
      language: vault.language,
      onResult: (transcript) => {
        setNoteBody((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      onEnd: () => setListeningNote(false),
      onError: (msg) => setVoiceFeedback(msg),
    });
  };

  const whatsappSummaryUrl = buildWhatsAppUrl(
    undefined,
    formatDiscreetVisitSummary(
      vault.careNotes,
      vault.preventiveReminders,
      vault.discreetMode,
      vault.language
    )
  );

  return (
    <div className="max-w-[1340px] mx-auto px-3 sm:px-6 py-6 space-y-6 pb-24 lg:pb-12">
      {/* Main Serene White Workspace */}
      <section className="bg-paper-white text-forest-canopy rounded-[12px] border border-forest-canopy/10 p-5 sm:p-8 space-y-6">
        <div className="space-y-4 border-b border-forest-canopy/10 pb-5">
          {/* Unified 4-Subcategory Bar for Doctors & Health */}
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'ask', askSub: 'prep' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35 transition-calm cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{ui.subDoctorsPrep}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'ask', askSub: 'video' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35 transition-calm cursor-pointer"
            >
              <Video className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{ui.subDoctorsVideo}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'ask', askSub: 'medicine' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border bg-canvas-ivory text-forest-canopy border-forest-canopy/12 hover:border-forest-canopy/35 transition-calm cursor-pointer"
            >
              <Pill className="w-4 h-4 text-clinic-teal shrink-0" aria-hidden="true" />
              <span>{ui.subDoctorsMedicine}</span>
            </button>
            <span className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] text-sm font-medium border bg-forest-canopy text-paper-white border-forest-canopy">
              <FolderLock className="w-4 h-4 text-paper-white shrink-0" aria-hidden="true" />
              <span>{ui.subDoctorsNotes}</span>
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-clinic-teal">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isGuestMode
                    ? tv.badgeGuest
                    : vault.pinEnabled
                      ? tv.badgeEncrypted
                      : tv.badgeLocal}
                </span>
              </div>
              <h1 className="text-[28px] sm:text-[38px] font-light leading-[1.08]">
                {tv.titleStart}
                <span className="editorial-accent text-clinic-teal">{tv.titleAccent}</span>
              </h1>
              <p className="text-sm sm:text-base text-moss-ink max-w-2xl">{tv.subtitle}</p>
            </div>

            {/* Privacy & Export Action Row */}
            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleDiscreetMode}
                aria-pressed={vault.discreetMode}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] border text-sm font-medium transition-calm cursor-pointer ${
                  vault.discreetMode
                    ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                    : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/18 hover:border-forest-canopy'
                }`}
              >
                {vault.discreetMode ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{vault.discreetMode ? tv.discreetOn : tv.discreetOff}</span>
              </button>

            {!isGuestMode &&
              (vault.pinEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/25 text-sm font-medium text-forest-canopy hover:border-forest-canopy cursor-pointer"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>{tv.lockNow}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDisablePin()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/20 text-sm text-moss-ink hover:border-forest-canopy cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" aria-hidden="true" />
                    <span>{tv.removePin}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPinSetup(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/25 text-sm font-medium text-forest-canopy hover:border-forest-canopy cursor-pointer"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{tv.setPin}</span>
                </button>
              ))}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{tv.printCard}</span>
            </button>

            <a
              href={whatsappSummaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/25 text-forest-canopy text-sm font-medium hover:border-forest-canopy"
            >
              <Share2 className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
              <span>{tv.whatsappSummary}</span>
            </a>
            </div>
          </div>
        </div>

        {/* Life-Stage Bandwidth Selector (Synced directly to Career & Work) */}
        <div className="no-print bg-canvas-ivory rounded-[8px] p-5 border border-forest-canopy/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium text-forest-canopy">{tv.bandwidthTitle}</h2>
              <p className="text-sm text-moss-ink">{tv.bandwidthDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'livelihood', livelihoodSub: 'kaam' })}
              className="text-sm font-medium text-clinic-teal underline self-start sm:self-auto cursor-pointer"
            >
              {tv.syncedToWork}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="bandwidth-stage" className="block text-sm font-medium text-forest-canopy">
                {tv.currentStageLabel}
              </label>
              <select
                id="bandwidth-stage"
                value={vault.lifeStageBandwidth.stage}
                onChange={(e) =>
                  onUpdateBandwidth({ stage: e.target.value as LifeStageKey })
                }
                className="w-full px-3 py-2.5 min-h-[44px] bg-paper-white border border-forest-canopy/25 rounded-[4px] text-sm"
              >
                {(Object.keys(tv.stageOptions) as LifeStageKey[]).map((key) => (
                  <option key={key} value={key}>
                    {tv.stageOptions[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bandwidth-hours" className="block text-sm font-medium text-forest-canopy">
                {tv.freeHoursLabel} ({vault.lifeStageBandwidth.dailyFreeHours} {tv.hrsUnit})
              </label>
              <input
                id="bandwidth-hours"
                type="range"
                min={1}
                max={8}
                value={vault.lifeStageBandwidth.dailyFreeHours}
                onChange={(e) =>
                  onUpdateBandwidth({ dailyFreeHours: Number(e.target.value) })
                }
                className="w-full accent-clinic-teal h-10 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bandwidth-device" className="block text-sm font-medium text-forest-canopy">
                {tv.deviceAccessLabel}
              </label>
              <select
                id="bandwidth-device"
                value={vault.lifeStageBandwidth.deviceAccess}
                onChange={(e) =>
                  onUpdateBandwidth({
                    deviceAccess: e.target.value as PrivateLocalVault['lifeStageBandwidth']['deviceAccess'],
                  })
                }
                className="w-full px-3 py-2.5 min-h-[44px] bg-paper-white border border-forest-canopy/25 rounded-[4px] text-sm"
              >
                <option value="shared_phone">{tv.deviceOptions.shared_phone}</option>
                <option value="personal_phone">{tv.deviceOptions.personal_phone}</option>
                <option value="laptop">{tv.deviceOptions.laptop}</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2-Column Workspace: Care Notes & Preventive Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Appointment Notes & Saved Doctor Questions */}
          <div className="lg:col-span-7 space-y-5">
            <form
              onSubmit={handleAddNote}
              className="no-print bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-medium text-forest-canopy">{tv.addNoteTitle}</h2>
                <button
                  type="button"
                  onClick={handleVoiceForNote}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border text-xs font-medium cursor-pointer ${
                    listeningNote
                      ? 'bg-emergency-red text-paper-white border-emergency-red'
                      : 'bg-linen text-forest-canopy border-forest-canopy/20 hover:border-forest-canopy'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{listeningNote ? ui.voiceListening : tv.voiceDictate}</span>
                </button>
              </div>

              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder={tv.noteTitlePlaceholder}
                aria-label={tv.noteTitlePlaceholder}
                className="w-full px-3 py-2.5 min-h-[44px] bg-linen/40 border border-forest-canopy/20 rounded-[4px] text-sm"
              />
              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder={tv.noteBodyPlaceholder}
                aria-label={tv.noteBodyPlaceholder}
                className="w-full px-3 py-2.5 bg-linen/40 border border-forest-canopy/20 rounded-[4px] text-sm"
              />
              {noteError && <p className="text-xs text-emergency-red">{noteError}</p>}
              {voiceFeedback && <p className="text-xs text-moss-ink">{voiceFeedback}</p>}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{tv.saveLocalBtn}</span>
              </button>
            </form>

            {/* Printable Visit Sheet */}
            <div className="print-sheet space-y-3">
              <div className="hidden print:flex items-center justify-between pb-3 border-b border-forest-canopy/15">
                <BrandLogo variant="print" language={vault.language} />
                <span className="text-xs text-quiet-gray">{tv.printBriefLabel}</span>
              </div>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-forest-canopy">
                  {tv.savedNotesTitle} ({vault.careNotes.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate({ tab: 'ask', askSub: 'prep' })}
                  className="no-print text-sm font-medium text-clinic-teal underline cursor-pointer"
                >
                  {tv.prepareNewQ}
                </button>
              </div>

              {vault.careNotes.length === 0 ? (
                <div className="bg-paper-white rounded-[8px] p-6 border border-forest-canopy/12 text-sm text-moss-ink">
                  {tv.emptyNotes}
                </div>
              ) : (
                vault.careNotes.map((note) => {
                  const seedNote = VAULT_SEED_LOCALE[vault.language]?.notes[note.id];
                  const displayTitle = vault.discreetMode
                    ? seedNote?.discreetAlias ?? note.discreetAlias
                    : seedNote?.title ?? note.title;
                  const displayBody = vault.discreetMode
                    ? tv.maskedNoteNotice
                    : seedNote?.notes ?? note.notes;
                  const displayQuestions =
                    !vault.discreetMode && seedNote?.savedQuestions
                      ? seedNote.savedQuestions
                      : note.savedQuestions;

                  return (
                    <article
                      key={note.id}
                      className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-quiet-gray">{note.dateISO}</p>
                          <h3 className="text-base font-semibold text-forest-canopy mt-0.5">
                            {displayTitle}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCareNote(note.id)}
                          aria-label={`Delete note ${displayTitle}`}
                          className="no-print p-2 rounded-[4px] text-quiet-gray hover:text-emergency-red hover:bg-linen cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-sm text-moss-ink leading-relaxed">{displayBody}</p>

                      {!vault.discreetMode && displayQuestions.length > 0 && (
                        <div className="pt-2 border-t border-forest-canopy/10 space-y-1.5">
                          <p className="text-xs font-semibold text-clinic-teal">
                            {tv.questionsToAsk}
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-sm text-forest-canopy">
                            {displayQuestions.map((q, i) => (
                              <li key={i}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>

          {/* Right 5 cols: Preventive Checklist + Panic Wipe */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-medium text-forest-canopy">{tv.remindersTitle}</h2>
                <span className="text-xs text-quiet-gray">
                  {vault.discreetMode ? tv.remindersMasked : tv.remindersFull}
                </span>
              </div>

              <div className="space-y-2.5">
                {vault.preventiveReminders.map((rem) => {
                  const displayRemTitle = vault.discreetMode
                    ? localizeSeedText(rem.id, 'discreetAlias', rem.discreetAlias, vault.language, 'reminders')
                    : localizeSeedText(rem.id, 'title', rem.title, vault.language, 'reminders');
                  return (
                    <div
                      key={rem.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-[6px] bg-linen/55 border border-forest-canopy/10"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleReminder(rem.id)}
                        className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                      >
                        {rem.completed ? (
                          <CheckSquare className="w-5 h-5 text-clinic-teal shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <Square className="w-5 h-5 text-forest-canopy/50 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              rem.completed ? 'line-through text-quiet-gray' : 'text-forest-canopy'
                            }`}
                          >
                            {displayRemTitle}
                          </p>
                          <p className="text-xs text-quiet-gray mt-0.5">
                            {tv.duePrefix} {rem.dueDateISO} ·{' '}
                            {vault.discreetMode
                              ? tv.personalLabel
                              : tv.remCategories[rem.category]}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(rem.id)}
                        aria-label={`Delete reminder ${displayRemTitle}`}
                        className="no-print p-1.5 text-quiet-gray hover:text-emergency-red cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddReminder} className="no-print pt-3 border-t border-forest-canopy/10 space-y-2.5">
                <input
                  type="text"
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder={tv.remPlaceholder}
                  aria-label={tv.remPlaceholder}
                  className="w-full px-3 py-2.5 min-h-[44px] bg-linen/40 border border-forest-canopy/20 rounded-[4px] text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={remDate}
                    onChange={(e) => setRemDate(e.target.value)}
                    aria-label={tv.duePrefix}
                    className="px-3 py-2 min-h-[44px] bg-linen/40 border border-forest-canopy/20 rounded-[4px] text-sm"
                  />
                  <select
                    value={remCategory}
                    onChange={(e) =>
                      setRemCategory(e.target.value as PreventiveReminder['category'])
                    }
                    aria-label={tv.remindersTitle}
                    className="px-3 py-2 min-h-[44px] bg-linen/40 border border-forest-canopy/20 rounded-[4px] text-sm"
                  >
                    {(Object.keys(tv.remCategories) as PreventiveReminder['category'][]).map((cat) => (
                      <option key={cat} value={cat}>
                        {tv.remCategories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
                >
                  {tv.remAddBtn}
                </button>
              </form>
            </div>

            {/* 1-Tap Device Wipe Card */}
            <div className="no-print bg-oat-paper rounded-[8px] p-5 border border-forest-canopy/15 space-y-3">
              <h3 className="text-base font-medium text-forest-canopy">{tv.wipeTitle}</h3>
              <p className="text-sm text-moss-ink">{tv.wipeDesc}</p>
              {!showWipeConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowWipeConfirm(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-emergency-red text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{tv.wipeBtn}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onWipeAll();
                      setShowWipeConfirm(false);
                    }}
                    className="px-4 py-2.5 min-h-[44px] rounded-[4px] bg-emergency-red text-paper-white text-sm font-medium cursor-pointer"
                  >
                    {tv.wipeConfirmBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWipeConfirm(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/20 text-sm text-forest-canopy cursor-pointer"
                  >
                    {tv.cancelBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {showPinSetup && (
        <PinLockModal
          mode="setup"
          language={vault.language}
          onSubmitPin={async (pin) => {
            await onEnablePin(pin);
            return true;
          }}
          onClose={() => setShowPinSetup(false)}
        />
      )}
    </div>
  );
}
