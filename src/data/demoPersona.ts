import type { PrivateLocalVault } from '../../shared/types';

export const DEFAULT_LOCAL_VAULT: PrivateLocalVault = {
  schemaVersion: '1.0',
  pinEnabled: false,
  discreetMode: false,
  liteMode: false,
  language: 'en',
  lifeStageBandwidth: {
    stage: 'general',
    dailyFreeHours: 2,
    deviceAccess: 'shared_phone',
    maxCommuteKm: 5,
  },
  careNotes: [],
  preventiveReminders: [
    {
      id: 'rem-default-1',
      title: 'Annual Hemoglobin & General Health Check at PHC',
      discreetAlias: 'Routine Task #1',
      dueDateISO: '2026-12-10',
      completed: false,
      category: 'anemia',
    },
    {
      id: 'rem-default-2',
      title: 'Preventive Cervical & Breast Health Awareness Check',
      discreetAlias: 'Routine Task #2',
      dueDateISO: '2026-12-22',
      completed: false,
      category: 'screening',
    },
  ],
  startedPathwayIds: [],
};

export const SUNITA_TAI_DEMO_VAULT: PrivateLocalVault = {
  schemaVersion: '1.0',
  pinEnabled: false,
  discreetMode: false,
  liteMode: false,
  language: 'en',
  personaName: 'Sunita Tai (Mulshi Village, 412108)',
  villagePincode: '412108',
  lifeStageBandwidth: {
    stage: 'postpartum',
    dailyFreeHours: 2,
    deviceAccess: 'shared_phone',
    maxCommuteKm: 5,
  },
  careNotes: [
    {
      id: 'sunita-note-1',
      dateISO: '2026-11-24',
      title: '3-Week Postpartum Energy & Iron Follow-up',
      discreetAlias: 'Household Note #1',
      notes:
        'Feeling tired in late afternoons while breastfeeding. PHC doctor advised continuing Iron + Folic Acid and Calcium tablets. Need to ask about Jan Aushadhi refill at Pirangut Kendra.',
      savedQuestions: [
        'Should I space my Iron and Calcium tablets apart by 2 hours?',
        'Can I take the PMBJP Jan Aushadhi generic Ferrous Ascorbate + Folic Acid strip?',
        'When should I repeat my Hemoglobin (Hb) test at PHC Paud?',
        'What low-cost local foods (nachni, leafy greens, jaggery) help recovery best?',
      ],
    },
    {
      id: 'sunita-note-2',
      dateISO: '2026-11-18',
      title: 'Baby Weight & 6-Week Immunization Prep',
      discreetAlias: 'Household Note #2',
      notes:
        'Bring MCP (Mother & Child Protection) Card to Paud Anganwadi Kendra #2 on Thursday morning. Confirm breastfeeding latch and check Palna crèche enrollment age (6 months).',
      savedQuestions: [
        'Which 6-week vaccines are scheduled at Ayushman Arogya Mandir Paud?',
        'How early can I register my child for the Pirangut Palna Anganwadi-cum-Crèche?',
      ],
    },
  ],
  preventiveReminders: [
    {
      id: 'sunita-rem-1',
      title: 'Postpartum Iron & Hemoglobin Check (PHC Paud)',
      discreetAlias: 'Routine Task #1',
      dueDateISO: '2026-12-02',
      completed: false,
      category: 'anemia',
    },
    {
      id: 'sunita-rem-2',
      title: '6-Week Mother & Baby Follow-up (Bring MCP Card)',
      discreetAlias: 'Routine Task #2',
      dueDateISO: '2026-12-14',
      completed: false,
      category: 'maternal',
    },
    {
      id: 'sunita-rem-3',
      title: 'Tetanus / Postnatal Nutrition & Calcium Review',
      discreetAlias: 'Routine Task #3',
      dueDateISO: '2026-12-20',
      completed: true,
      category: 'vaccine',
    },
  ],
  kaamParichayDraft: {
    spokenSummary:
      'I live near Paud (Mulshi). I have 4 years of blouse stitching and home spice/millet snack making experience. I manage household accounts well and have 2 hours free in the afternoon on our shared phone.',
    skills: ['Tailoring & Blouse Stitching', 'Millet & Spice Processing', 'Daily Bookkeeping', 'Marathi & Hindi Speaking'],
    preferredWorkType: 'Home-based / Local Daytime Cooperative (2–3 hrs/day)',
    headlineEncouragement: 'Your stitching, food-processing, and household accounting skills are ready for steady local income.',
    generatedCardText:
      'Sunita Tai — Mulshi Block (412108)\nSkills: Tailoring & Alteration, Hygienic Millet/Spice Packing, Household Accounts\nAvailability: 2–3 hrs/day (Daytime / Home-based)\nLanguages: Marathi, Hindi\nGoal: Join Umed Bachat Gat & local daytime cooperative',
    transferableStrengths: [
      '4+ years precise garment stitching and customer measurements',
      'Clean food preparation, weighing, and batch packing experience',
      'Reliable daily cash-register and household ledger tracking',
    ],
    formalResumeBullets: [
      'Managed custom tailoring and garment alterations for 25+ local families with on-time delivery.',
      'Prepared and packaged seasonal homemade snacks and spice blends with consistent quality control.',
      'Maintained accurate monthly household and micro-savings records in Marathi and Hindi.',
    ],
    recommendedRoles: [
      {
        role_title: 'SHG Millet & Spice Processing Cooperative Member',
        why_it_fits: 'Directly matches food-processing skills with flexible 5-hr daytime shifts near Paud.',
        flexibility_type: 'Flexible Local Daytime (0.4 km from Anganwadi)',
      },
      {
        role_title: 'School Uniform & Cotton Bag Stitching Unit',
        why_it_fits: 'Uses existing stitching expertise with steady piece-rate + fixed stipend.',
        flexibility_type: 'Daytime 9:30 AM – 3:30 PM',
      },
    ],
    matchedSchemeTags: ['MSRLM Umed Bachat Gat', 'RSETI Free Training', 'Ahilya Women Startup Scheme'],
    thirtyDayPlan: [
      {
        week: 'Week 1',
        focus: 'Documents & Local SHG Connect',
        action: 'Keep Aadhaar & bank passbook ready; attend Thursday Umed Bachat Gat meeting in Paud.',
        done: true,
      },
      {
        week: 'Week 2',
        focus: 'Share 1-Page Kaam Parichay',
        action: 'Share printed or WhatsApp Kaam Parichay with Sahyadri Millet Coop & RSETI coordinator.',
        done: false,
      },
      {
        week: 'Week 3',
        focus: 'Childcare & Commute Plan',
        action: 'Visit Pirangut Palna Crèche / Anganwadi #2 to verify future hours and zero-cost care.',
        done: false,
      },
      {
        week: 'Week 4',
        focus: 'First Paid Batch or Mentor Review',
        action: 'Book 15-min audio office hours with Kavita Shinde to finalize first earning batch.',
        done: false,
      },
    ],
  },
  startedPathwayIds: ['scheme-umed-bachat-gat'],
  savedMapPins: ['pin-jan-aushadhi-pirangut', 'pin-palna-pirangut'],
  completedReferrals: ['pin-aam-paud'],
  medicineHistory: [
    { dateISO: '2026-11-24', query: 'Ferrous Ascorbate + Folic Acid (Jan Aushadhi)' },
  ],
  scamCheckHistory: [
    { dateISO: '2026-11-22', verdict: 'RED', snippet: 'Pay Rs. 499 fee for WFH packing job' },
  ],
  askHistory: [
    'Postpartum iron & calcium spacing',
    '6-week immunization prep at Paud PHC',
  ],
};
