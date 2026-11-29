import type {
  CareNote,
  KaamParichayDraft,
  LanguageCode,
  PreventiveReminder,
} from '../../shared/types';
import { VAULT_SEED_LOCALE, localizeSeedText } from '../data/i18nCatalog';

export function buildWhatsAppUrl(phoneDigits: string | undefined, message: string): string {
  const cleanDigits = (phoneDigits || '').replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(message);
  if (cleanDigits.length >= 10) {
    return `https://wa.me/${cleanDigits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function formatDiscreetVisitSummary(
  notes: CareNote[],
  reminders: PreventiveReminder[],
  discreetMode: boolean,
  language: LanguageCode = 'en'
): string {
  const header =
    language === 'mr'
      ? discreetMode
        ? 'खाजगी यादी सारांश'
        : 'सखी उडान — डॉक्टर भेटीची तयारी'
      : language === 'hi'
        ? discreetMode
          ? 'निजी सूची सारांश'
          : 'सखी उड़ान — डॉक्टर भेंट की तैयारी'
        : discreetMode
          ? 'Checklist Summary (Personal)'
          : 'Sakhi Udaan — Doctor Visit Prep Summary';

  const dateLabel = language === 'mr' ? 'तारीख' : language === 'hi' ? 'तारीख' : 'Date';
  const notesLabel =
    language === 'mr'
      ? discreetMode
        ? 'मुख्य नोंदी:'
        : 'डॉक्टरांना विचारायचे प्रश्न:'
      : language === 'hi'
        ? discreetMode
          ? 'मुख्य नोट्स:'
          : 'डॉक्टर से पूछने वाले सवाल:'
        : discreetMode
          ? 'Key Notes:'
          : 'Questions for Doctor Visit:';

  const tasksLabel =
    language === 'mr'
      ? discreetMode
        ? 'पुढील कामे:'
        : 'येणाऱ्या तपासणी:'
      : language === 'hi'
        ? discreetMode
          ? 'आने वाले काम:'
          : 'आने वाली जांच:'
        : discreetMode
          ? 'Upcoming Tasks:'
          : 'Upcoming Check-ins:';

  const lines: string[] = [
    header,
    `${dateLabel}: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];

  if (notes.length > 0) {
    lines.push(notesLabel);
    notes.slice(0, 3).forEach((note, idx) => {
      const seedNote = VAULT_SEED_LOCALE[language]?.notes[note.id];
      const title = discreetMode
        ? seedNote?.discreetAlias ?? note.discreetAlias
        : seedNote?.title ?? note.title;
      const questions = seedNote?.savedQuestions ?? note.savedQuestions;
      lines.push(`${idx + 1}. ${title}`);
      if (!discreetMode && questions.length > 0) {
        questions.slice(0, 4).forEach((q) => lines.push(`   - ${q}`));
      }
    });
    lines.push('');
  }

  const upcoming = reminders.filter((r) => !r.completed).slice(0, 4);
  if (upcoming.length > 0) {
    lines.push(tasksLabel);
    upcoming.forEach((r) => {
      const title = discreetMode
        ? localizeSeedText(r.id, 'discreetAlias', r.discreetAlias, language, 'reminders')
        : localizeSeedText(r.id, 'title', r.title, language, 'reminders');
      lines.push(`- ${title} (${r.dueDateISO})`);
    });
  }

  return lines.join('\n');
}

export function formatKaamParichayWhatsApp(
  draft: KaamParichayDraft,
  language: LanguageCode = 'en'
): string {
  const title =
    language === 'mr'
      ? 'काम परिचय (काम व कौशल्य कार्ड)'
      : language === 'hi'
        ? 'काम परिचय (काम व हुनर कार्ड)'
        : 'Kaam Parichay (Work & Skill Card)';
  const skillsLabel =
    language === 'mr' ? 'कौशल्ये: ' : language === 'hi' ? 'हुनर: ' : 'Key Skills: ';
  const workLabel =
    language === 'mr'
      ? 'योग्य काम: '
      : language === 'hi'
        ? 'पसंद का काम: '
        : 'Preferred Work: ';
  const footer =
    language === 'mr'
      ? 'सखी उडान वरून तयार केले (महिलांसाठी मोफत कार्ड)'
      : language === 'hi'
        ? 'सखी उड़ान से बनाया गया (महिलाओं के लिए मुफ़्त कार्ड)'
        : 'Prepared via Sakhi Udaan (Free Women Livelihood Card)';

  const lines = [
    title,
    '--------------------------------',
    draft.generatedCardText,
    '',
    skillsLabel + draft.skills.join(', '),
    workLabel + draft.preferredWorkType,
    '',
    footer,
  ];
  return lines.join('\n');
}
