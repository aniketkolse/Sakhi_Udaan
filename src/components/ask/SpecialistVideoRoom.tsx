import { useState } from 'react';
import {
  ExternalLink,
  FileText,
  Mic,
  ShieldCheck,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { CareNote, LanguageCode, VerifiedDoctor } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { DOCTOR_LOCALE } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { VERIFIED_DOCTORS } from '../../data/verifiedDoctors';

interface SpecialistVideoRoomProps {
  language: LanguageCode;
  careNotes: CareNote[];
  discreetMode: boolean;
  onSaveConsultNote: (title: string, notes: string) => void;
  onLogTeleconsultJoined: (specialty: string) => void;
}

export function SpecialistVideoRoom({
  language,
  careNotes,
  discreetMode,
  onSaveConsultNote,
  onLogTeleconsultJoined,
}: SpecialistVideoRoomProps) {
  const t = UI_STRINGS[language];
  const ta = TABS_STRINGS[language].ask;
  const docLocMap = DOCTOR_LOCALE[language] || {};

  const [femaleOnly, setFemaleOnly] = useState(true);
  const [langFilter, setLangFilter] = useState<'all' | LanguageCode>('all');
  const [activeDoctor, setActiveDoctor] = useState<VerifiedDoctor | null>(null);
  const [audioOnly, setAudioOnly] = useState(false);
  const [consultNote, setConsultNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const filteredDoctors = VERIFIED_DOCTORS.filter((doc) => {
    if (femaleOnly && doc.gender !== 'Female') return false;
    if (langFilter !== 'all' && !doc.languages.includes(langFilter)) return false;
    return true;
  });

  const allSavedQuestions = careNotes.flatMap((n) => n.savedQuestions).slice(0, 8);

  const handleJoinRoom = (doctor: VerifiedDoctor) => {
    setActiveDoctor(doctor);
    setNoteSaved(false);
    onLogTeleconsultJoined(doctor.specialty);
  };

  const jitsiSrc = activeDoctor
    ? `https://meet.jit.si/SakhiUdaan-${activeDoctor.jitsiRoomSlug}#config.prejoinPageEnabled=false&config.startWithVideoMuted=${audioOnly ? 'true' : 'false'}`
    : '';

  return (
    <div className="space-y-6">
      {/* Top Official eSanjeevani & Filter Bar */}
      <div className="bg-canvas-ivory rounded-[10px] p-5 border border-forest-canopy/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-medium text-forest-canopy">
            {ta.doctorsHeading}
          </h2>
          <p className="text-sm text-moss-ink">
            {ta.doctorsDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFemaleOnly((v) => !v)}
            aria-pressed={femaleOnly}
            className={`px-3.5 py-2 min-h-[44px] rounded-[4px] border text-sm font-medium cursor-pointer transition-calm ${
              femaleOnly
                ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                : 'bg-paper-white text-forest-canopy border-forest-canopy/15'
            }`}
          >
            {femaleOnly ? ta.femaleOnlyOn : ta.allDoctorsLabel}
          </button>

          <select
            aria-label={ta.languagesLabel}
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as 'all' | LanguageCode)}
            className="px-3 py-2 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/15 text-sm text-forest-canopy"
          >
            <option value="all">{ta.allLangsOption}</option>
            <option value="mr">मराठी (Marathi)</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="en">English</option>
          </select>

          <a
            href="https://esanjeevani.mohfw.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-[4px] bg-paper-white border border-forest-canopy/20 text-forest-canopy text-sm font-medium hover:border-forest-canopy"
          >
            <span>{ta.esanjeevaniFreeBtn}</span>
            <ExternalLink className="w-4 h-4 text-clinic-teal" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Active Split-Screen Jitsi Consultation Room */}
      {activeDoctor && (
        <div className="bg-forest-canopy text-paper-white rounded-[12px] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-paper-white/15 pb-3">
            <div>
              <p className="text-xs text-paper-white/75">
                {ta.encryptedRoomPrefix} · {activeDoctor.nmcRegId} · {activeDoctor.verifiedSource}
              </p>
              <h3 className="text-lg font-medium text-paper-white">
                {activeDoctor.name} — {docLocMap[activeDoctor.id]?.specialty ?? activeDoctor.specialty}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAudioOnly((v) => !v)}
                aria-pressed={audioOnly}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-[4px] border text-xs sm:text-sm font-medium cursor-pointer ${
                  audioOnly
                    ? 'bg-paper-white text-forest-canopy border-paper-white'
                    : 'bg-transparent text-paper-white border-paper-white/40 hover:border-paper-white'
                }`}
              >
                {audioOnly ? (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VideoOff className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{audioOnly ? ta.audioOnlyOn : ta.switchAudioOnly}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveDoctor(null)}
                aria-label={ta.endCallBtn}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-[4px] bg-emergency-red text-paper-white text-sm font-medium cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>{ta.endCallBtn}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left 7 cols: Jitsi Meet Iframe */}
            <div className="lg:col-span-7 bg-black/30 rounded-[8px] overflow-hidden border border-paper-white/15 min-h-[380px] flex flex-col">
              <iframe
                key={`${activeDoctor.id}-${audioOnly ? 'audio' : 'video'}`}
                title={`${activeDoctor.name}`}
                src={jitsiSrc}
                allow="camera; microphone; fullscreen; display-capture"
                className="w-full h-[400px] border-0"
              />
            </div>

            {/* Right 5 cols: Split-Screen Saved Doctor Questions & Local Note-Taker */}
            <div className="lg:col-span-5 bg-linen text-forest-canopy rounded-[8px] p-4 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-clinic-teal font-semibold text-sm">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>{ta.savedQuestionsBoxTitle}</span>
                </div>
                {allSavedQuestions.length === 0 ? (
                  <p className="text-xs text-moss-ink">{ta.noSavedQuestions}</p>
                ) : discreetMode ? (
                  <p className="text-xs text-moss-ink">{ta.discreetActiveConsultNotice}</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-forest-canopy max-h-40 overflow-y-auto">
                    {allSavedQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-forest-canopy/15">
                <label htmlFor="consult-local-notes" className="block text-xs font-semibold text-forest-canopy">
                  {ta.localCallNotesLabel}
                </label>
                <textarea
                  id="consult-local-notes"
                  rows={4}
                  value={consultNote}
                  onChange={(e) => {
                    setConsultNote(e.target.value);
                    setNoteSaved(false);
                  }}
                  placeholder={ta.localCallNotesPlaceholder}
                  className="w-full px-3 py-2 bg-paper-white border border-forest-canopy/20 rounded-[4px] text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!consultNote.trim()) return;
                    onSaveConsultNote(
                      `${activeDoctor.name}`,
                      consultNote
                    );
                    setConsultNote('');
                    setNoteSaved(true);
                  }}
                  className="w-full py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium cursor-pointer"
                >
                  {noteSaved ? ta.callNoteSavedBtn : ta.saveCallNotesBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDoctors.map((doc) => {
          const docLoc = docLocMap[doc.id];
          return (
            <article
              key={doc.id}
              className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/12 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-forest-canopy">
                      {docLoc?.name ?? doc.name}
                    </h3>
                    <p className="text-sm text-clinic-teal font-medium">
                      {docLoc?.specialty ?? doc.specialty} · {doc.experienceYears} {ta.yrsExperience} · {docLoc?.gender ?? doc.gender}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-[4px] bg-linen text-forest-canopy border border-forest-canopy/12 text-xs font-medium whitespace-nowrap">
                    {docLoc?.feeTier ?? doc.feeTier}
                  </span>
                </div>

                <p className="text-sm text-moss-ink leading-relaxed">{docLoc?.bio ?? doc.bio}</p>

                <div className="text-xs text-quiet-gray space-y-1 pt-2 border-t border-forest-canopy/10">
                  <p className="flex items-center gap-1.5 text-forest-canopy font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-clinic-teal shrink-0" aria-hidden="true" />
                    <span>{ta.nmcRegLabel} {doc.nmcRegId}</span>
                  </p>
                  <p>
                    {ta.languagesLabel} {doc.languages.map((l) => l.toUpperCase()).join(' · ')} · {ta.nextSlotLabel}{' '}
                    {docLoc?.nextSlot ?? doc.nextAvailableSlot}
                  </p>
                  <p>
                    {t.verifiedSourceLabel}: {doc.verifiedSource} · {t.lastUpdatedLabel}: {doc.lastUpdatedISO}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleJoinRoom(doc)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
                >
                  <Video className="w-4 h-4" aria-hidden="true" />
                  <span>{ta.joinRoomBtn}</span>
                </button>
                {doc.esanjeevaniUrl && (
                  <a
                    href={doc.esanjeevaniUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[48px] rounded-[4px] border border-forest-canopy/20 text-forest-canopy text-sm font-medium hover:border-clinic-teal"
                  >
                    <span>eSanjeevani</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
