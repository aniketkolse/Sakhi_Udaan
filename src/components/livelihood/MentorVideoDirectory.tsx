import { useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Mic,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import type { LanguageCode, WomenMentor } from '../../../shared/types';
import { UI_STRINGS } from '../../data/i18n';
import { MENTOR_LOCALE } from '../../data/i18nCatalog';
import { TABS_STRINGS } from '../../data/i18nTabs';
import { VERIFIED_MENTORS } from '../../data/verifiedOpportunities';
import { startVoiceCapture } from '../../utils/speech';

interface MentorVideoDirectoryProps {
  language: LanguageCode;
  onLogMentorSession: (category: string) => void;
}

export function MentorVideoDirectory({
  language,
  onLogMentorSession,
}: MentorVideoDirectoryProps) {
  const t = UI_STRINGS[language];
  const tl = TABS_STRINGS[language].livelihood;
  const mentorLocMap = MENTOR_LOCALE[language] || {};

  const [activeMentor, setActiveMentor] = useState<WomenMentor | null>(null);
  const [audioOnly, setAudioOnly] = useState(false);
  const [showPractice, setShowPractice] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const practiceQuestions = tl.practiceQuestions;
  const currentQ = practiceQuestions[practiceIdx] || practiceQuestions[0];

  const openMentorRoom = (mentor: WomenMentor) => {
    setActiveMentor(mentor);
    setAudioOnly(false);
    onLogMentorSession('mentor_office_hours');
  };

  const handlePracticeSpeak = () => {
    setIsListening(true);
    startVoiceCapture({
      language,
      onResult: (transcript) =>
        setPracticeAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript)),
      onEnd: () => setIsListening(false),
      onError: (msg) => setFeedbackMsg(msg),
    });
  };

  const evaluatePracticeLocal = () => {
    const words = practiceAnswer.trim().split(/\s+/).filter(Boolean).length;
    if (words < 8) {
      setFeedbackMsg(tl.practiceShortMsg);
      return;
    }
    setFeedbackMsg(`${tl.practiceGoodMsgPre}${words}${tl.practiceGoodMsgPost}`);
  };

  const jitsiSrc = activeMentor
    ? `https://meet.jit.si/${encodeURIComponent(activeMentor.jitsiRoomSlug)}#config.startWithVideoMuted=${
        audioOnly ? 'true' : 'false'
      }&config.prejoinPageEnabled=false&userInfo.displayName=Sakhi%20Learner`
    : '';

  return (
    <section className="bg-canvas-ivory rounded-[10px] p-5 sm:p-6 border border-forest-canopy/10 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-clinic-teal">
            {tl.mentorsEyebrow}
          </p>
          <h2 className="text-[24px] sm:text-[32px] font-light leading-[1.08] text-forest-canopy">
            {tl.mentorsTitleStart}
            <span className="editorial-accent text-clinic-teal">{tl.mentorsTitleAccent}</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowPractice((prev) => !prev);
            setFeedbackMsg('');
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer shrink-0"
        >
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span>{showPractice ? tl.mentorsClosePractice : tl.mentorsOpenPractice}</span>
        </button>
      </div>

      {/* Private On-Device Voice Interview Practice Drawer */}
      {showPractice && (
        <div className="bg-paper-white rounded-[8px] p-5 border border-forest-canopy/20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-clinic-teal">
                {tl.practicePrivacyNote}
              </p>
              <h3 className="text-base font-medium text-forest-canopy">
                {tl.practiceQuestionOf} {practiceIdx + 1} / {practiceQuestions.length}
              </h3>
            </div>
            <div className="flex gap-1.5">
              {practiceQuestions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setPracticeIdx(idx);
                    setPracticeAnswer('');
                    setFeedbackMsg('');
                  }}
                  className={`px-3 py-1.5 rounded-[4px] text-xs font-medium border cursor-pointer ${
                    practiceIdx === idx
                      ? 'bg-forest-canopy text-paper-white border-forest-canopy'
                      : 'bg-canvas-ivory text-forest-canopy border-forest-canopy/15'
                  }`}
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="text-base font-medium text-forest-canopy">
            “{currentQ.prompt}”
          </p>
          <p className="text-xs text-moss-ink bg-canvas-ivory rounded-[4px] p-3">
            <strong>{tl.practiceTipLabel}</strong> {currentQ.tip}
          </p>

          <textarea
            rows={3}
            value={practiceAnswer}
            onChange={(e) => setPracticeAnswer(e.target.value)}
            placeholder={tl.practicePlaceholder}
            aria-label={tl.practicePlaceholder}
            className="w-full px-3.5 py-2.5 bg-canvas-ivory border border-forest-canopy/15 rounded-[4px] text-sm text-forest-canopy"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePracticeSpeak}
              disabled={isListening}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] text-xs font-medium cursor-pointer ${
                isListening
                  ? 'bg-emergency-red text-paper-white'
                  : 'bg-forest-canopy text-paper-white'
              }`}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>{isListening ? t.voiceListening : tl.practiceSpeakBtn}</span>
            </button>
            <button
              type="button"
              onClick={evaluatePracticeLocal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-[4px] bg-jade-fill text-paper-white text-xs font-medium cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{tl.practiceCheckBtn}</span>
            </button>
          </div>

          {feedbackMsg && (
            <p className="text-sm text-clinic-teal font-medium bg-linen p-3 rounded-[4px] border border-clinic-teal/25">
              {feedbackMsg}
            </p>
          )}
        </div>
      )}

      {/* Mist White (#f5fff9) Mentor Story Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VERIFIED_MENTORS.map((mentor, idx) => {
          const mentorPhotos = [
            '/src/assets/images/card_mentor_story_1795903161005.jpg',
            '/src/assets/images/audience_asha_helper_1795903184923.jpg',
            '/src/assets/images/card_childcare_work_1795903160360.jpg',
            '/src/assets/images/card_doctor_consult_1795903159426.jpg',
          ];
          const photoSrc = mentorPhotos[idx % mentorPhotos.length];
          const loc = mentorLocMap[mentor.id];
          return (
            <article
              key={mentor.id}
              className="bg-paper-white text-forest-canopy rounded-[8px] p-5 sm:p-6 border border-forest-canopy/12 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={photoSrc}
                      alt={loc?.name ?? mentor.name}
                      className="w-16 h-16 rounded-[8px] object-cover object-top shrink-0 border border-forest-canopy/10"
                    />
                    <div>
                      <h3 className="text-lg font-semibold text-forest-canopy">
                        {loc?.name ?? mentor.name}
                      </h3>
                      <p className="text-xs font-medium text-clinic-teal">
                        {loc?.role ?? mentor.role}
                      </p>
                      <p className="text-xs text-moss-ink">
                        {loc?.organization ?? mentor.organization} · {mentor.district}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-[4px] bg-linen text-forest-canopy border border-forest-canopy/12 text-[11px] font-medium shrink-0">
                    {mentor.languages.map((l) => l.toUpperCase()).join(' / ')}
                  </span>
                </div>

                <blockquote className="text-sm text-quote-charcoal leading-relaxed italic">
                  “{loc?.quote ?? mentor.quote}”
                </blockquote>

                <p className="text-xs text-moss-ink">
                  <strong>{tl.mentorHelpsWith}</strong> {loc?.specialty ?? mentor.specialty}
                </p>
                <p className="text-xs text-forest-canopy font-medium">
                  {loc?.officeHours ?? mentor.officeHours}
                </p>
                <p className="text-[11px] text-quiet-gray flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-clinic-teal shrink-0" aria-hidden="true" />
                  <span>
                    {loc?.verifiedSource ?? mentor.verifiedSource} · {t.lastUpdatedLabel} {mentor.lastUpdatedISO}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => openMentorRoom(mentor)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-[4px] bg-jade-fill text-paper-white text-sm font-medium hover:opacity-90 cursor-pointer"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span>{tl.mentorJoinBtn}</span>
              </button>
            </article>
          );
        })}
      </div>

      {/* Embedded Jitsi Mentor Office Hours Modal */}
      {activeMentor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mentor-room-title"
          className="fixed inset-0 z-50 bg-forest-canopy/85 flex items-center justify-center p-3 sm:p-6"
        >
          <div className="bg-linen text-forest-canopy rounded-[12px] max-w-4xl w-full border border-forest-canopy/20 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-forest-canopy text-paper-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 id="mentor-room-title" className="text-base sm:text-lg font-medium">
                  {tl.mentorModalTitlePre} {activeMentor.name}
                </h3>
                <p className="text-xs text-paper-white/75">
                  {mentorLocMap[activeMentor.id]?.specialty ?? activeMentor.specialty}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAudioOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] text-xs font-medium border cursor-pointer ${
                    audioOnly
                      ? 'bg-paper-white text-forest-canopy border-paper-white'
                      : 'bg-transparent text-paper-white border-paper-white/40'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{audioOnly ? tl.mentorAudioOn : tl.mentorAudioSwitch}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMentor(null)}
                  aria-label="Close"
                  className="p-2 rounded-[4px] hover:bg-paper-white/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 min-h-[380px] bg-forest-canopy">
              <iframe
                key={`${activeMentor.id}-${audioOnly ? 'audio' : 'video'}`}
                src={jitsiSrc}
                title={activeMentor.name}
                allow="camera; microphone; fullscreen; display-capture"
                className="w-full h-[380px] sm:h-[440px] rounded-[8px] border border-paper-white/15 bg-black/30"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
