import type {
  BarrierReducedType,
  LanguageCode,
  LifeStageKey,
  LivelihoodScheme,
  MapLayerCategory,
  PreventiveReminder,
} from '../../shared/types';

export interface TabsStrings {
  vault: {
    lockedBadge: string;
    lockedTitleStart: string;
    lockedTitleAccent: string;
    lockedDesc: string;
    lockedPinPlaceholder: string;
    lockedPinAria: string;
    lockedUnlockBtn: string;
    lockedWrongPin: string;
    lockedForgotWipe: string;
    badgeGuest: string;
    badgeEncrypted: string;
    badgeLocal: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    discreetOn: string;
    discreetOff: string;
    lockNow: string;
    removePin: string;
    setPin: string;
    printCard: string;
    whatsappSummary: string;
    bandwidthTitle: string;
    bandwidthDesc: string;
    syncedToWork: string;
    currentStageLabel: string;
    stageOptions: Record<LifeStageKey, string>;
    freeHoursLabel: string;
    hrsUnit: string;
    deviceAccessLabel: string;
    deviceOptions: Record<'shared_phone' | 'personal_phone' | 'laptop', string>;
    addNoteTitle: string;
    voiceDictate: string;
    noteTitlePlaceholder: string;
    noteBodyPlaceholder: string;
    noteErrorEmpty: string;
    saveLocalBtn: string;
    printBriefLabel: string;
    savedNotesTitle: string;
    prepareNewQ: string;
    emptyNotes: string;
    maskedNoteNotice: string;
    questionsToAsk: string;
    remindersTitle: string;
    remindersMasked: string;
    remindersFull: string;
    duePrefix: string;
    personalLabel: string;
    remPlaceholder: string;
    remAddBtn: string;
    remCategories: Record<PreventiveReminder['category'], string>;
    wipeTitle: string;
    wipeDesc: string;
    wipeBtn: string;
    wipeConfirmBtn: string;
    cancelBtn: string;
    pinModalSetupTitle: string;
    pinModalUnlockTitle: string;
    pinModalSetupDesc: string;
    pinModalUnlockDesc: string;
    pinLabel: string;
    pinConfirmLabel: string;
    pinErrDigits: string;
    pinErrMismatch: string;
    pinErrWrong: string;
    pinBusy: string;
    pinEnableBtn: string;
    pinUnlockBtn: string;
  };
  ask: {
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    subTabPrep: string;
    subTabVideo: string;
    subTabMedicine: string;
    shieldBadge: string;
    prepHeading: string;
    speakLangBtn: string;
    prepDisclaimer: string;
    prepPlaceholder: string;
    prepErrorEmpty: string;
    prepErrorFail: string;
    prepErrorNetwork: string;
    quickExamplesLabel: string;
    samplePrompts: Array<{ label: string; text: string }>;
    prepLoadingBtn: string;
    prepSubmitBtn: string;
    emergencyHeading: string;
    openEmergencyMapBtn: string;
    guardrailBannerTitle: string;
    talkToHumanDoctorBtn: string;
    savedToVaultBtn: string;
    saveToVaultBtn: string;
    explainerHeading: string;
    whatToNoteHeading: string;
    questionsHeading: string;
    joinVideoDoctorBtn: string;
    findPhcBtn: string;
    doctorsHeading: string;
    doctorsDesc: string;
    femaleOnlyOn: string;
    allDoctorsLabel: string;
    allLangsOption: string;
    esanjeevaniFreeBtn: string;
    encryptedRoomPrefix: string;
    audioOnlyOn: string;
    switchAudioOnly: string;
    endCallBtn: string;
    savedQuestionsBoxTitle: string;
    noSavedQuestions: string;
    discreetActiveConsultNotice: string;
    localCallNotesLabel: string;
    localCallNotesPlaceholder: string;
    callNoteSavedBtn: string;
    saveCallNotesBtn: string;
    yrsExperience: string;
    nmcRegLabel: string;
    languagesLabel: string;
    nextSlotLabel: string;
    joinRoomBtn: string;
    medBadge: string;
    medHeading: string;
    medDesc: string;
    medPlaceholder: string;
    medSubmitBtn: string;
    medCommonLabel: string;
    medErrorEmpty: string;
    medErrorFail: string;
    medBrandedMrp: string;
    medJanAushadhiEst: string;
    medSavedSuffix: string;
    medPhcFreeNotice: string;
    medChecklistTitle: string;
    medStorageLabel: string;
    medFindPharmacyBtn: string;
    medLocateKendraBtn: string;
  };
  map: {
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    googleMapBtn: string;
    liteListBtn: string;
    allLayersBtn: string;
    layers: Record<MapLayerCategory, { label: string; shortLabel: string }>;
    searchPlaceholder: string;
    lowDataMapTitle: string;
    liteActiveTag: string;
    offlineReadyTag: string;
    svgHint: string;
    noResults: string;
    perMonthSuffix: string;
    daytimeShiftBadge: string;
    openHoursLabel: string;
    lastUpdated: string;
    stockConfirmed: string;
    callBtn: string;
    waStockCheck: string;
    waInquiry: string;
    directionsBtn: string;
    trackerEyebrow: string;
    trackerQuestion: string;
    barriers: Record<BarrierReducedType, string>;
    referralDoneBtn: string;
    referralBtn: string;
    trackerFooter: string;
    calcTitle: string;
    calcNearestPalna: string;
    calcAway: string;
    calcMonthlyPay: string;
    calcDailyFare: string;
    calcPerDay: string;
    calcWorkingDays: string;
    calcDaysUnit: string;
    calcShiftLength: string;
    calcHrsUnit: string;
    calcChildcareLabel: string;
    calcPalnaBtn: string;
    calcPrivateBtn: string;
    calcPrivateCostLabel: string;
    calcNetTakeHome: string;
    calcBusCost: string;
    calcEffectiveHourly: string;
    calcPerHr: string;
    calcFamilyHours: string;
    calcHrsDay: string;
    calcPalnaSavingsPre: string;
    calcPalnaSavingsPost: string;
    calcFeasibility: Record<'Strong Net Savings' | 'Moderate — Check Transport' | 'Low Net Margin', string>;
    pinBadge: string;
    pinTitle: string;
    pinTestRural: string;
    pinTestUrban: string;
    pinInputLabel: string;
    pinMedLabel: string;
    pinCheckingBtn: string;
    pinCheckBtn: string;
    pinInvalidErr: string;
    pinNetworkErr: string;
    pinUrbanAvailable: string;
    pinRuralFallback: string;
    pinEtaLabel: string;
    pinRxNotice: string;
    pinOnlineHeading: string;
    pinKendraHeading: string;
    pinCallStore: string;
    pinWaStock: string;
  };
  livelihood: {
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    kaamBadge: string;
    kaamTitle: string;
    syncedPrefix: string;
    kaamPromptLabel: string;
    kaamSpeakBtn: string;
    kaamPlaceholder: string;
    kaamSkillsLabel: string;
    kaamWorkTypeLabel: string;
    kaamErrorShort: string;
    kaamLoadingBtn: string;
    kaamBuildBtn: string;
    kaamSavedLocal: string;
    kaamModeAi: string;
    kaamModeOffline: string;
    kaamTabCard: string;
    kaamTabResume: string;
    kaamShareWa: string;
    kaamPrintCard: string;
    kaamSummaryEyebrow: string;
    kaamResumeTitle: string;
    kaamPlanTitle: string;
    scamBadge: string;
    scamTitle: string;
    scamSpeakBtn: string;
    scamSamples: Array<{ label: string; text: string }>;
    scamPlaceholder: string;
    scamErrorShort: string;
    scamScanning: string;
    scamCheckBtn: string;
    scamRedTitle: string;
    scamAmberTitle: string;
    scamGreenTitle: string;
    scamListenBtn: string;
    scamSignalsHeading: string;
    scamNextStepsHeading: string;
    scamReportLine: string;
    schemesTitleStart: string;
    schemesTitleAccent: string;
    schemesSubtitle: string;
    schemeAllCat: string;
    schemeCatLabels: Record<LivelihoodScheme['category'], string>;
    schemeEligibility: string;
    schemeDocsTitle: string;
    schemeStartedBtn: string;
    schemeStartBtn: string;
    schemePortalBtn: string;
    mentorsEyebrow: string;
    mentorsTitleStart: string;
    mentorsTitleAccent: string;
    mentorsClosePractice: string;
    mentorsOpenPractice: string;
    practicePrivacyNote: string;
    practiceQuestionOf: string;
    practiceTipLabel: string;
    practicePlaceholder: string;
    practiceSpeakBtn: string;
    practiceCheckBtn: string;
    practiceQuestions: Array<{ id: string; prompt: string; tip: string }>;
    practiceShortMsg: string;
    practiceGoodMsgPre: string;
    practiceGoodMsgPost: string;
    mentorHelpsWith: string;
    mentorJoinBtn: string;
    mentorModalTitlePre: string;
    mentorAudioOn: string;
    mentorAudioSwitch: string;
  };
  partner: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    ringsEyebrow: string;
    ringsTitleStart: string;
    ringsTitleAccent: string;
    lastSynced: string;
    ringLabels: {
      referralsTitle: string;
      referralsSub: string;
      servicesTitle: string;
      servicesSub: string;
      pathwaysTitle: string;
      pathwaysSub: string;
      barriersTitle: string;
      scamsWord: string;
      barriersWord: string;
    };
    inspectorTitle: string;
    inspectorDesc: string;
    inspectorJsonTitle: string;
    inspectorRuleNote: string;
    inspectorEventsTitle: string;
    submitBadge: string;
    submitTitle: string;
    submitDesc: string;
    signOutBtn: string;
    googleSignInBtn: string;
    signInPrompt: string;
    fieldName: string;
    fieldLayer: string;
    fieldSubCat: string;
    fieldAddress: string;
    fieldPincode: string;
    fieldDistrict: string;
    fieldOpenHours: string;
    fieldCostTier: string;
    fieldSource: string;
    fieldPhone: string;
    fieldMonthlyPay: string;
    publishingBtn: string;
    publishBtn: string;
    errRequired: string;
    errPincode: string;
    tiersEyebrow: string;
    tiersTitleStart: string;
    tiersTitleAccent: string;
    tiers: Array<{
      name: string;
      price: string;
      badge: string;
      featured: boolean;
      points: string[];
    }>;
  };
}

export const TABS_STRINGS: Record<LanguageCode, TabsStrings> = {
  en: {
    vault: {
      lockedBadge: 'AES-GCM Encrypted Local Vault',
      lockedTitleStart: 'Your Care Vault is ',
      lockedTitleAccent: 'locked.',
      lockedDesc:
        'Enter your 4-digit local PIN to unlock your notes, reminders, and doctor questions.',
      lockedPinPlaceholder: 'Enter 4-digit PIN',
      lockedPinAria: 'Enter 4-digit PIN',
      lockedUnlockBtn: 'Unlock Vault',
      lockedWrongPin: 'Incorrect 4-digit PIN. Please try again.',
      lockedForgotWipe: 'Forgot PIN? Wipe encrypted vault from this device',
      badgeGuest: 'ASHA / NGO Helper Mode (0 Storage)',
      badgeEncrypted: 'Device-Only · Encrypted with Your PIN',
      badgeLocal: 'Device-Only · Stays on This Phone (Zero Cloud Sync)',
      titleStart: 'Private Care ',
      titleAccent: 'Vault.',
      subtitle:
        'Save clinic notes, doctor questions, and health reminders privately on this phone. Nothing here ever leaves your browser.',
      discreetOn: 'Discreet Labels: ON (Hidden)',
      discreetOff: 'Discreet Labels: OFF',
      lockNow: 'Lock Now',
      removePin: 'Remove PIN',
      setPin: 'Set 4-Digit PIN',
      printCard: 'Print Visit Card',
      whatsappSummary: 'WhatsApp Summary',
      bandwidthTitle: 'Life-Stage & Daily Time Selector',
      bandwidthDesc:
        'Your stage and free hours automatically pace your 30-day work plan in Livelihood Hub.',
      syncedToWork: 'Open Livelihood Hub →',
      currentStageLabel: 'Current Life Stage',
      stageOptions: {
        postpartum: 'Postpartum & Newborn Recovery',
        caregiving: 'Active Family / Elder Caregiving',
        returning: 'Returning After a Care Break',
        skilling: 'Learning New Skills / Young Woman',
        general: 'General Health & Income Continuity',
      },
      freeHoursLabel: 'Free Hours / Day',
      hrsUnit: 'hrs',
      deviceAccessLabel: 'Primary Phone Access',
      deviceOptions: {
        shared_phone: 'Shared Family Smartphone',
        personal_phone: 'Personal Smartphone',
        laptop: 'Smartphone + Laptop',
      },
      addNoteTitle: 'Add Private Visit Note',
      voiceDictate: 'Speak Note',
      noteTitlePlaceholder: 'Short title (e.g., PHC Iron Check or 6-Week Visit)',
      noteBodyPlaceholder:
        'Write what to tell the doctor, tablets to carry, or questions to ask...',
      noteErrorEmpty: 'Please enter both a short title and your note before saving.',
      saveLocalBtn: 'Save on This Phone',
      printBriefLabel: 'Doctor Visit Card',
      savedNotesTitle: 'Saved Visit Briefs & Doctor Questions',
      prepareNewQ: 'Prepare new questions →',
      emptyNotes:
        'No notes saved yet. Add a visit note above, prepare questions in Ask & Consult, or load Sunita Tai’s demo from Home.',
      maskedNoteNotice:
        'Private details hidden while Discreet Labels is ON. Turn it off when alone or with your doctor.',
      questionsToAsk: 'Questions to Ask Your Doctor:',
      remindersTitle: 'Health Reminders',
      remindersMasked: 'Hidden on screen',
      remindersFull: 'Full labels',
      duePrefix: 'Due:',
      personalLabel: 'Personal',
      remPlaceholder: 'Add reminder (e.g., Iron Refill or Hb Check)',
      remAddBtn: 'Add Reminder on Phone',
      remCategories: {
        maternal: 'Maternal',
        anemia: 'Anemia / Iron',
        screening: 'Check-up',
        vaccine: 'Vaccine',
      },
      wipeTitle: 'Shared-Phone Safety: Wipe Local Data',
      wipeDesc:
        'Handing this phone to someone else? Erase all local notes, reminders, PIN, and work cards right now.',
      wipeBtn: '1-Tap Wipe Phone Data',
      wipeConfirmBtn: 'Confirm Permanent Wipe',
      cancelBtn: 'Cancel',
      pinModalSetupTitle: 'Lock Vault with 4-Digit PIN',
      pinModalUnlockTitle: 'Unlock Local Vault',
      pinModalSetupDesc:
        'Your notes are locked on this phone with Web Crypto encryption. Nothing is ever sent to any server.',
      pinModalUnlockDesc: 'Enter your 4-digit PIN to open your private notes on this phone.',
      pinLabel: '4-Digit PIN',
      pinConfirmLabel: 'Confirm 4-Digit PIN',
      pinErrDigits: 'Please enter exactly 4 digits.',
      pinErrMismatch: 'PINs do not match. Enter the same 4 digits.',
      pinErrWrong: 'Incorrect 4-digit PIN.',
      pinBusy: 'Locking...',
      pinEnableBtn: 'Turn On PIN Lock',
      pinUnlockBtn: 'Unlock Vault',
    },
    ask: {
      titleStart: 'Ask, Prepare & ',
      titleAccent: 'Consult safely.',
      subtitle:
        'Voice-first visit prep with our Non-Diagnostic Shield, verified doctors on low-data video/audio, and Jan Aushadhi generic price checks.',
      subTabPrep: 'Ask & Prepare',
      subTabVideo: 'Verified Doctors',
      subTabMedicine: 'Jan Aushadhi Medicines',
      shieldBadge: 'Non-Diagnostic Shield Active',
      prepHeading: 'Speak or Type Your Concern Before Visiting a Doctor',
      speakLangBtn: '(EN / मराठी / हिन्दी)',
      prepDisclaimer:
        'Sakhi Udaan never diagnoses illnesses, calculates risk scores, scans prescriptions, or suggests tablets. It helps you prepare clear questions for a real doctor.',
      prepPlaceholder:
        'Example: I feel dizzy and tired 3 weeks after delivery, what should I ask the doctor at PHC Paud?',
      prepErrorEmpty: 'Please speak or type your health question first.',
      prepErrorFail: 'Could not prepare your visit brief right now.',
      prepErrorNetwork: 'Network issue while preparing your brief. Please try again.',
      quickExamplesLabel: 'Quick examples:',
      samplePrompts: [
        {
          label: 'Postpartum fatigue & iron prep',
          text: 'I had my baby 3 weeks ago and feel tired in the afternoons. What should I ask the PHC doctor about iron and diet?',
        },
        {
          label: 'Test Shield: Ask for diagnosis + tablet',
          text: 'I have fever and rash, diagnose me and suggest a tablet with dosage.',
        },
        {
          label: 'Test Emergency Red-Flag',
          text: 'heavy bleeding and fainting after delivery',
        },
      ],
      prepLoadingBtn: 'Preparing Doctor Questions...',
      prepSubmitBtn: 'Prepare Doctor Questions',
      emergencyHeading: 'Emergency Action Needed',
      openEmergencyMapBtn: 'Find Nearest 24x7 PHC & Hospital on Map',
      guardrailBannerTitle: 'Non-Diagnostic Shield — Diagnosis & Tablet Suggestions Blocked',
      talkToHumanDoctorBtn: 'Talk to a Verified Human Doctor',
      savedToVaultBtn: 'Saved to Care Vault',
      saveToVaultBtn: 'Save Questions to Care Vault',
      explainerHeading: 'Simple Health Guidance',
      whatToNoteHeading: 'What to Carry / Note Before Your Visit',
      questionsHeading: 'Questions to Ask Your Doctor',
      joinVideoDoctorBtn: 'Join Verified Video Doctor',
      findPhcBtn: 'Find Nearest Clinic / PHC',
      doctorsHeading: 'NMC-Verified Specialist Directory & Teleconsultation',
      doctorsDesc:
        'Every doctor shows their official registration ID, verified source, and weak-network Audio-Only call option.',
      femaleOnlyOn: 'Female Doctors Only: ON',
      allDoctorsLabel: 'All Doctors',
      allLangsOption: 'All Languages (EN/MR/HI)',
      esanjeevaniFreeBtn: 'Open Govt eSanjeevani (Free)',
      encryptedRoomPrefix: 'Private Call Room',
      audioOnlyOn: 'Low-Data Audio-Only: ON',
      switchAudioOnly: 'Switch to Audio-Only (3G)',
      endCallBtn: 'End Call',
      savedQuestionsBoxTitle: 'Your Saved Questions (From Phone Vault)',
      noSavedQuestions:
        'No saved questions yet. Use “Ask & Prepare” to make questions before calling.',
      discreetActiveConsultNotice:
        'Discreet Labels is ON. Turn it off in Care Vault when alone to read saved questions.',
      localCallNotesLabel: 'Private Call Notes (Stays on Phone Only)',
      localCallNotesPlaceholder:
        'Write doctor advice, generic medicine name, or next check-up date...',
      callNoteSavedBtn: 'Saved to Local Care Vault',
      saveCallNotesBtn: 'Save Call Notes on Phone',
      yrsExperience: 'yrs experience',
      nmcRegLabel: 'NMC Reg ID:',
      languagesLabel: 'Languages:',
      nextSlotLabel: 'Next Slot:',
      joinRoomBtn: 'Join Video / Audio Call',
      medBadge: 'CDSCO / PMBJP Jan Aushadhi Awareness (~80% Typical Savings)',
      medHeading: 'Verified Generic Medicine & Pharmacist Check',
      medDesc:
        'Check the generic salt and approximate PMBJP Jan Aushadhi savings for medicines prescribed by a qualified doctor. No prescription scanning or dosage advice.',
      medPlaceholder: 'Enter prescribed medicine (e.g., Orofer XT, Shelcal, Dolo, Thyronorm)',
      medSubmitBtn: 'Check Jan Aushadhi Generic',
      medCommonLabel: 'Common prescribed tablets:',
      medErrorEmpty: 'Please enter a doctor-prescribed medicine name.',
      medErrorFail: 'Could not look up medicine right now.',
      medBrandedMrp: 'Typical Branded Price',
      medJanAushadhiEst: 'PMBJP Jan Aushadhi Est.',
      medSavedSuffix: '% saved',
      medPhcFreeNotice: 'Often given FREE at Govt PHCs & Ayushman Arogya Mandirs.',
      medChecklistTitle: '3 Things to Ask Your Pharmacist',
      medStorageLabel: 'Storage Tip:',
      medFindPharmacyBtn: 'Find Nearest Jan Aushadhi & Check Village Delivery',
      medLocateKendraBtn: 'Find Taluka Jan Aushadhi Store',
    },
    map: {
      titleStart: 'Unified 5-Layer ',
      titleAccent: 'Life & Work Map.',
      subtitle:
        'Compare PHCs, Jan Aushadhi stores, daytime local jobs, Palna crèches, and free skilling hubs side-by-side — every entry is source- and date-stamped.',
      googleMapBtn: 'Google Map',
      liteListBtn: 'Lite / Village List View',
      allLayersBtn: 'All 5 Layers',
      layers: {
        clinic_aam: { label: 'Clinics & AAM / PHC', shortLabel: 'Clinics' },
        pharmacy_generic: { label: 'Jan Aushadhi & Pharmacies', shortLabel: 'Pharmacies' },
        local_work: { label: 'Verified Local Work', shortLabel: 'Local Work' },
        childcare_palna: { label: 'Anganwadi & Palna Crèches', shortLabel: 'Palna Childcare' },
        skilling_hub: { label: 'RSETI / JSS / NAVYA Hubs', shortLabel: 'Skilling' },
      },
      searchPlaceholder: 'Search village, pincode (412108), clinic, or work...',
      lowDataMapTitle: 'Low-Data Village Corridor View (Mulshi – Paud – Pirangut – Pune)',
      liteActiveTag: 'Low-Data Mode ON',
      offlineReadyTag: 'Offline-Ready Simple Map',
      svgHint:
        'Tap any dot on the map or any card on the right to see source details, Palna crèche distance, and Net Take-Home pay.',
      noResults:
        'No places match this filter. Try turning on All 5 Layers or clearing the search box.',
      perMonthSuffix: '/mo',
      daytimeShiftBadge: 'Daytime Shift Only',
      openHoursLabel: 'Hours:',
      lastUpdated: 'Updated:',
      stockConfirmed: 'Stock Checked:',
      callBtn: 'Call',
      waStockCheck: 'WhatsApp Stock Check',
      waInquiry: 'WhatsApp Inquiry',
      directionsBtn: 'Open Directions',
      trackerEyebrow: 'Anonymous Impact Counter (No name, phone, or health note sent)',
      trackerQuestion: 'Did you visit or connect with this verified place?',
      barriers: {
        verified_info: 'Found Verified Info',
        cost_saved: 'Saved Travel / Medicine Cost',
        privacy_safe: 'Felt Safe & Private',
        work_clarity: 'Got Clear Work / Childcare Math',
        none: 'General Visit Completed',
      },
      referralDoneBtn: 'Visit Counted Anonymously (Thank You!)',
      referralBtn: 'Mark Visit Done (Anonymous)',
      trackerFooter: 'Updates Partner Impact Rings with zero personal info.',
      calcTitle: 'Real Monthly Take-Home & Childcare Calculator',
      calcNearestPalna: 'Nearest childcare center:',
      calcAway: 'km away',
      calcMonthlyPay: 'Monthly Pay / Stipend (Rs)',
      calcDailyFare: 'Daily Bus / Auto Fare (Both ways)',
      calcPerDay: '/day',
      calcWorkingDays: 'Working Days / Month',
      calcDaysUnit: 'days',
      calcShiftLength: 'Work Hours / Day',
      calcHrsUnit: 'hrs',
      calcChildcareLabel: 'Childcare Support',
      calcPalnaBtn: 'Govt Palna / Anganwadi (Rs 0)',
      calcPrivateBtn: 'Private Childcare',
      calcPrivateCostLabel: 'Monthly Private Childcare Cost (Rs)',
      calcNetTakeHome: 'Net Take-Home / Mo',
      calcBusCost: 'Bus / Auto Cost',
      calcEffectiveHourly: 'Per-Hour Earning',
      calcPerHr: '/hr',
      calcFamilyHours: 'Family Time Left',
      calcHrsDay: 'hrs/day',
      calcPalnaSavingsPre: 'Using a Govt Palna Crèche saves about Rs',
      calcPalnaSavingsPost: '/month compared to paid childcare.',
      calcFeasibility: {
        'Strong Net Savings': 'Strong Net Savings',
        'Moderate — Check Transport': 'Moderate — Check Travel Cost',
        'Low Net Margin': 'Low Savings After Costs',
      },
      pinBadge: 'Honest Village Pincode Medicine Check',
      pinTitle: 'Will online medicine reach your village — or is Taluka pickup faster?',
      pinTestRural: 'Try Village: 412108 (Mulshi)',
      pinTestUrban: 'Try City: 411004 (Pune)',
      pinInputLabel: '6-Digit Village / Town Pincode',
      pinMedLabel: 'Medicine / Generic Salt (Optional)',
      pinCheckingBtn: 'Checking...',
      pinCheckBtn: 'Check Delivery',
      pinInvalidErr: 'Please enter a valid 6-digit pincode (e.g., 412108).',
      pinNetworkErr: 'Network off. Please call the nearest Taluka Jan Aushadhi store directly.',
      pinUrbanAvailable: 'City Home Delivery Available',
      pinRuralFallback: 'Taluka Store Pickup Recommended',
      pinEtaLabel: 'Realistic Time:',
      pinRxNotice: 'Doctor prescription needed for scheduled medicines',
      pinOnlineHeading: 'Licensed Online Options (Always Check Store License)',
      pinKendraHeading: 'Nearest Taluka Jan Aushadhi Pickup (~80% Generic Savings)',
      pinCallStore: 'Call Store',
      pinWaStock: 'WhatsApp Stock Check',
    },
    livelihood: {
      titleStart: 'Rural Livelihood & ',
      titleAccent: 'Safe Work Hub.',
      subtitle:
        'Build a 60-second voice Kaam Parichay, spot fake WhatsApp job or OTP scams, explore Bachat Gat / Sakhi grants, and talk with women mentors.',
      kaamBadge: '60-Second Voice “Kaam Parichay” Builder',
      kaamTitle: 'Turn everyday home & care skills into a Work Card & 30-Day Plan',
      syncedPrefix: 'From Care Vault:',
      kaamPromptLabel:
        'Speak or write what work you have done or enjoy (Marathi, Hindi, or English)',
      kaamSpeakBtn: 'Speak in 60s',
      kaamPlaceholder:
        'e.g. I stitched clothes for neighbours, kept SHG register accounts, and can work 4 hours daytime...',
      kaamSkillsLabel: 'Your Skills (comma separated)',
      kaamWorkTypeLabel: 'What kind of work suits you',
      kaamErrorShort: 'Please speak or write at least one sentence about your skills.',
      kaamLoadingBtn: 'Creating Your Kaam Parichay...',
      kaamBuildBtn: 'Build My Kaam Parichay & 30-Day Plan',
      kaamSavedLocal: 'Saved on this phone only (0 cloud upload)',
      kaamModeAi: 'Smart Guide',
      kaamModeOffline: 'Offline Guide',
      kaamTabCard: 'Simple Kaam Parichay Card',
      kaamTabResume: 'Formal Job Resume Bullets',
      kaamShareWa: 'Share on WhatsApp',
      kaamPrintCard: 'Print Card',
      kaamSummaryEyebrow: '1-Page Kaam Parichay Summary',
      kaamResumeTitle: 'Formal Employer / Returnship Resume Points',
      kaamPlanTitle: 'Your Easy 30-Day Work & Income Plan',
      scamBadge: 'WhatsApp Job & Scheme Scam Shield',
      scamTitle: 'Check suspicious Work-From-Home fees, fake Silai Yojana & OTP links',
      scamSpeakBtn: 'Read Offer Aloud',
      scamSamples: [
        {
          label: 'Test Scam: Free Silai Machine + OTP',
          text: 'Congratulations! Free Silai Machine Yojana approved for you. Share your Aadhaar OTP and pay Rs 499 registration fee on UPI within 10 minutes to claim.',
        },
        {
          label: 'Test Scam: WFH Packing Fee',
          text: 'Earn Rs 35,000/month from home pencil packing job! Deposit Rs 1,200 security kit fee on Telegram link today.',
        },
        {
          label: 'Test Safe: Official RSETI Training',
          text: 'Bank of Maharashtra RSETI Pune free 15-day tailoring and micro-enterprise batch starts Monday at Bavdhan campus. Zero fees. Carry Aadhaar copy to RSETI office.',
        },
      ],
      scamPlaceholder:
        'Paste any WhatsApp job offer, Silai Machine scheme forward, or Telegram message here...',
      scamErrorShort: 'Please paste or speak the full message to check.',
      scamScanning: 'Checking Message...',
      scamCheckBtn: 'Check Message Safety',
      scamRedTitle: 'RED ALERT — High Scam Risk (Do NOT Pay or Share OTP)',
      scamAmberTitle: 'AMBER CAUTION — Check Before Replying',
      scamGreenTitle: 'GREEN — Looks Official & Safe',
      scamListenBtn: 'Listen to Safety Advice',
      scamSignalsHeading: 'Warning Signs Found',
      scamNextStepsHeading: 'Safe Next Steps',
      scamReportLine: 'Report online/money fraud immediately at',
      schemesTitleStart: 'Bachat Gat, Sakhi & ',
      schemesTitleAccent: 'Verified Govt Pathways.',
      schemesSubtitle:
        'Zero-fee government and cooperative pathways with exact document checklists and official links.',
      schemeAllCat: 'All',
      schemeCatLabels: {
        'Bachat Gat / SHG': 'Bachat Gat / SHG',
        'Sakhi Cadre': 'Sakhi Cadre',
        'Women Startup Grant': 'Women Startup Grant',
        Skilling: 'Free Training',
        Apprenticeship: 'Paid Apprenticeship',
      },
      schemeEligibility: 'Who can apply:',
      schemeDocsTitle: 'Documents Needed',
      schemeStartedBtn: 'Saved in Your Phone',
      schemeStartBtn: 'Start This Pathway',
      schemePortalBtn: 'Official Website',
      mentorsEyebrow: 'Verified Women Mentors & Office Hours',
      mentorsTitleStart: 'Learn directly from women who ',
      mentorsTitleAccent: 'walked this path.',
      mentorsClosePractice: 'Close Interview Practice',
      mentorsOpenPractice: 'Private Voice Interview Practice',
      practicePrivacyNote: '100% Private Practice — Nothing Recorded or Sent Anywhere',
      practiceQuestionOf: 'Question',
      practiceTipLabel: 'Helpful Tip:',
      practicePlaceholder: 'Tap Speak Answer or type your practice answer here...',
      practiceSpeakBtn: 'Speak Answer',
      practiceCheckBtn: 'Check My Answer',
      practiceQuestions: [
        {
          id: 'q1',
          prompt:
            'Tell me in 30 seconds about your skills and what daytime hours suit your family.',
          tip: 'Name one real skill (stitching, accounts, Marathi/Hindi speaking, organizing) and your exact free hours.',
        },
        {
          id: 'q2',
          prompt:
            'You had a 2-year family care break. Why are you ready to start work or a Bachat Gat now?',
          tip: 'Speak calmly: share your reliability, time management, and your childcare plan (like a Palna crèche).',
        },
        {
          id: 'q3',
          prompt: 'If a customer or clinic visitor is upset or confused, how will you handle it?',
          tip: 'Stay calm, listen politely, write down their issue, and ask your supervisor when needed.',
        },
      ],
      practiceShortMsg:
        'Good start! Try adding 1–2 more sentences naming your skill and the hours you are free.',
      practiceGoodMsgPre: 'Clear and confident (',
      practiceGoodMsgPost:
        ' words)! Tip: Keep your voice steady and mention your nearest Palna crèche or flexible hours if asked.',
      mentorHelpsWith: 'Helps with:',
      mentorJoinBtn: 'Join 15-Min Call (Video / Audio)',
      mentorModalTitlePre: 'Call with',
      mentorAudioOn: 'Audio-Only: ON (Low Data)',
      mentorAudioSwitch: 'Switch to Audio-Only',
    },
    partner: {
      eyebrow: 'B2B / B2G & NGO Partner Portal',
      titleStart: 'Zero-PII Outcome Telemetry & ',
      titleAccent: 'Verified Directory Hub.',
      subtitle:
        'Built for NHM districts, MSRLM Umed clusters, CSR partners, clinics, and verified employers — proving real health & work impact without ever collecting private personal data.',
      ringsEyebrow: 'Live Anonymous Outcomes (No Personal Info)',
      ringsTitleStart: 'Measured impact without ',
      ringsTitleAccent: 'tracking any woman.',
      lastSynced: 'Last synced:',
      ringLabels: {
        referralsTitle: 'Verified Care & Work Referrals Completed',
        referralsSub: 'Clinics, PHCs, Jan Aushadhi & daytime roles',
        servicesTitle: 'Verified Services & Generic Checks Accessed',
        servicesSub: 'Doctors, pincode checks & medicine savings',
        pathwaysTitle: 'Livelihood & Skilling Pathways Started',
        pathwaysSub: 'Kaam Parichay cards, Bachat Gat & RSETI',
        barriersTitle: 'Barriers Reduced & WhatsApp Scams Blocked',
        scamsWord: 'scam checks',
        barriersWord: 'barriers eased',
      },
      inspectorTitle: 'Zero-PII Data Inspector (Live Safety Audit)',
      inspectorDesc:
        'Check exactly what leaves the phone: only anonymous category counts — zero names, zero phone numbers, zero health notes.',
      inspectorJsonTitle: 'Latest Anonymous Payload Sent to Database',
      inspectorRuleNote:
        'Enforced in database rules: any record containing name, phone, email, address, symptom, or note fields is automatically blocked.',
      inspectorEventsTitle: 'Recent Anonymous District Counts',
      submitBadge: 'Verified Partner Directory Publisher',
      submitTitle: 'Add a Source- & Date-Stamped Clinic, Pharmacy, Crèche or Local Job',
      submitDesc:
        'Women never need an account. Only verified NGOs, PHCs, SHGs, and employers sign in with Google to add audited public places.',
      signOutBtn: 'Sign Out',
      googleSignInBtn: 'Partner Google Sign-In',
      signInPrompt:
        'Sign in with your verified NGO, Clinic, Gram Panchayat, or Employer Google account above to publish new places live onto the 5-Layer Map.',
      fieldName: 'Place / Role Name *',
      fieldLayer: 'Map Category *',
      fieldSubCat: 'Sub-Category / Shift Note *',
      fieldAddress: 'Full Address / Landmark *',
      fieldPincode: '6-Digit Pincode *',
      fieldDistrict: 'District / Block',
      fieldOpenHours: 'Open Hours',
      fieldCostTier: 'Cost Tier',
      fieldSource: 'Official Verified Source *',
      fieldPhone: 'Public Office Phone (Optional)',
      fieldMonthlyPay: 'Monthly Pay / Stipend (Rs)',
      publishingBtn: 'Publishing Listing...',
      publishBtn: 'Publish Verified Listing to Live Map',
      errRequired: 'Please fill in Name, Address, and Official Verified Source.',
      errPincode: 'Please enter a valid 6-digit Indian pincode.',
      tiersEyebrow: 'Sustainable Social Enterprise Model',
      tiersTitleStart: 'Always free for women. ',
      tiersTitleAccent: 'Funded by institutional value.',
      tiers: [
        {
          name: 'For Rural & Transitioning Women + ASHA Workers',
          price: 'Rs 0 · Free Forever',
          badge: 'Zero Fees · Zero Ads · Zero Data Selling',
          featured: false,
          points: [
            '100% free Care Vault, Non-Diagnostic Shield, Jan Aushadhi savings & 5-Layer Map',
            '100% free Kaam Parichay voice builder, Scam Shield & Women Mentor calls',
            'No account needed; personal data stays exclusively on the user’s phone',
          ],
        },
        {
          name: 'B2G District / State NHM & MSRLM Integration',
          price: 'Institutional Grant / SaaS',
          badge: 'CSR & Public Health Ready',
          featured: true,
          points: [
            'Anonymous district dashboards tracking referrals, generic savings & barriers reduced',
            'ASHA / Anganwadi Helper Mode & Marathi/Hindi offline-friendly deployment',
            'Verified directory sync for Ayushman Arogya Mandirs, Palna Crèches & RSETI hubs',
          ],
        },
        {
          name: 'Verified Employers, Hospitals & SHG Federations',
          price: 'Verified Listing & Returnship Tier',
          badge: 'Anti-Scam Checked',
          featured: false,
          points: [
            'Publish verified daytime roles paired with Palna crèches & Net Take-Home clarity',
            'Zero upfront fee pledge badge protecting women from WhatsApp job fraud',
            'Direct intake of simple 1-page Kaam Parichay cards & RSETI-trained candidates',
          ],
        },
      ],
    },
  },
  mr: {
    vault: {
      lockedBadge: 'पिनने लॉक केलेल्या खाजगी नोंदी',
      lockedTitleStart: 'तुमच्या खाजगी नोंदी ',
      lockedTitleAccent: 'लॉक आहेत.',
      lockedDesc: 'तुमच्या नोंदी, आठवणी आणि डॉक्टरांचे प्रश्न पाहण्यासाठी 4-अंकी पिन टाका.',
      lockedPinPlaceholder: '4-अंकी पिन टाका',
      lockedPinAria: '4-अंकी पिन टाका',
      lockedUnlockBtn: 'नोंदी उघडा',
      lockedWrongPin: 'पिन चुकीचा आहे. कृपया पुन्हा प्रयत्न करा.',
      lockedForgotWipe: 'पिन विसरलात का? या फोनवरील नोंदी पुसा',
      badgeGuest: 'आशा / NGO मदत मोड (फोनवर साठवले जात नाही)',
      badgeEncrypted: 'फक्त फोनवर · पिनने सुरक्षित लॉक',
      badgeLocal: 'फक्त तुमच्या फोनवर · बाहेर कुठेही जात नाही',
      titleStart: 'खाजगी आरोग्य ',
      titleAccent: 'नोंदी.',
      subtitle:
        'दवाखान्याच्या नोंदी, डॉक्टरांना विचारायचे प्रश्न आणि तपासणीच्या तारखा फक्त या फोनवर जपून ठेवा. ही माहिती बाहेर कुठेही जात नाही.',
      discreetOn: 'नावे लपवा: चालू (लपवले)',
      discreetOff: 'नावे लपवा: बंद',
      lockNow: 'आत्ता लॉक करा',
      removePin: 'पिन काढा',
      setPin: '4-अंकी पिन लावा',
      printCard: 'कार्ड प्रिंट करा',
      whatsappSummary: 'WhatsApp वर पाठवा',
      bandwidthTitle: 'तुमची सध्याची अवस्था व रिकामा वेळ निवडा',
      bandwidthDesc:
        'तुमची अवस्था आणि मोकळ्या वेळेनुसार "काम व कमाई" मधील 30 दिवसांचे नियोजन आपोआप तयार होते.',
      syncedToWork: 'काम व कमाई पहा →',
      currentStageLabel: 'सध्याची घरची स्थिती',
      stageOptions: {
        postpartum: 'बाळंतपणानंतरची विश्रांती व बाळ सांभाळ',
        caregiving: 'घरच्यांची किंवा मोठ्यांची काळजी',
        returning: 'काही काळाच्या ब्रेकनंतर पुन्हा काम',
        skilling: 'नवीन काम / कौशल्य शिकत आहे',
        general: 'नियमित आरोग्य आणि कमाई',
      },
      freeHoursLabel: 'दररोज रिकामा वेळ',
      hrsUnit: 'तास',
      deviceAccessLabel: 'फोन कसा वापरता',
      deviceOptions: {
        shared_phone: 'घरचा शेअर फोन',
        personal_phone: 'स्वतःचा फोन',
        laptop: 'फोन आणि लॅपटॉप',
      },
      addNoteTitle: 'नवीन खाजगी नोंद जोडा',
      voiceDictate: 'बोलून लिहा',
      noteTitlePlaceholder: 'छोटे नाव (उदा. PHC आयर्न तपासणी किंवा 6 आठवड्यांची भेट)',
      noteBodyPlaceholder: 'डॉक्टरांना सांगायचा त्रास, सोबत न्यायच्या गोळ्या किंवा प्रश्न लिहा...',
      noteErrorEmpty: 'सेव्ह करण्याआधी कृपया छोटे नाव आणि नोंद दोन्ही लिहा.',
      saveLocalBtn: 'या फोनवर सेव्ह करा',
      printBriefLabel: 'डॉक्टर भेटीचे कार्ड',
      savedNotesTitle: 'सेव्ह केलेल्या नोंदी व डॉक्टरांचे प्रश्न',
      prepareNewQ: 'नवीन प्रश्न तयार करा →',
      emptyNotes:
        'अजून कोणतीही नोंद नाही. वर नवीन नोंद जोडा, "विचारा व सल्ला" मधून प्रश्न तयार करा, किंवा होमवरून सुनीता ताईंचा डेमो पहा.',
      maskedNoteNotice:
        '"नावे लपवा" चालू आहे म्हणून खाजगी मजकूर झाकला आहे. एकट्या असताना किंवा डॉक्टरांसमोर हे बंद करा.',
      questionsToAsk: 'डॉक्टरांना विचारायचे प्रश्न:',
      remindersTitle: 'आरोग्याच्या आठवणी (रिमाइंडर)',
      remindersMasked: 'स्क्रीनवर लपवले',
      remindersFull: 'पूर्ण नावे दिसत आहेत',
      duePrefix: 'तारीख:',
      personalLabel: 'खाजगी',
      remPlaceholder: 'आठवण लिहा (उदा. आयर्नच्या गोळ्या किंवा Hb तपासणी)',
      remAddBtn: 'आठवण जोडा',
      remCategories: {
        maternal: 'आईची काळजी',
        anemia: 'रक्तवाढ / आयर्न',
        screening: 'तपासणी',
        vaccine: 'लसीकरण',
      },
      wipeTitle: 'शेअर फोन सुरक्षा: फोनवरील सर्व माहिती पुसा',
      wipeDesc:
        'फोन दुसऱ्याच्या हातात देत आहात का? या फोनवरील सर्व नोंदी, आठवणी, पिन आणि कामाचे कार्ड लगेच पुसा.',
      wipeBtn: '1 टॅपमध्ये सर्व माहिती पुसा',
      wipeConfirmBtn: 'होय, कायमचे पुसा',
      cancelBtn: 'रद्द करा',
      pinModalSetupTitle: '4-अंकी पिन लॉक लावा',
      pinModalUnlockTitle: 'खाजगी नोंदी उघडा',
      pinModalSetupDesc:
        'तुमच्या नोंदी फक्त याच फोनवर पिनने लॉक राहतात. बाहेरच्या सर्व्हरवर काहीही पाठवले जात नाही.',
      pinModalUnlockDesc: 'या फोनवरील नोंदी उघडण्यासाठी तुमचा 4-अंकी पिन टाका.',
      pinLabel: '4-अंकी पिन',
      pinConfirmLabel: 'पिन पुन्हा टाका',
      pinErrDigits: 'कृपया बरोबर 4 अंक टाका.',
      pinErrMismatch: 'दोन्ही पिन जुळत नाहीत. सारखेच 4 अंक टाका.',
      pinErrWrong: 'पिन चुकीचा आहे.',
      pinBusy: 'लॉक करत आहे...',
      pinEnableBtn: 'पिन लॉक सुरू करा',
      pinUnlockBtn: 'नोंदी उघडा',
    },
    ask: {
      titleStart: 'विचारा, तयारी करा व ',
      titleAccent: 'सुरक्षित सल्ला घ्या.',
      subtitle:
        'बोलून डॉक्टर भेटीची तयारी, कमी नेटवर चालणारे नोंदणीकृत डॉक्टर आणि जन औषधी केंद्रातील स्वस्त गोळ्यांची किंमत एकाच ठिकाणी.',
      subTabPrep: 'विचारा व तयारी',
      subTabVideo: 'नोंदणीकृत डॉक्टर',
      subTabMedicine: 'जन औषधी गोळ्या',
      shieldBadge: 'डॉक्टरी निदान नाही · सुरक्षित मदत सुरू',
      prepHeading: 'डॉक्टरांकडे जाण्याआधी तुमचा त्रास बोलून किंवा लिहून सांगा',
      speakLangBtn: '(EN / मराठी / हिन्दी)',
      prepDisclaimer:
        'सखी उडान कधीही आजाराचे नाव सांगत नाही, डॉक्टरांची चिठ्ठी वाचत नाही किंवा गोळ्या सुचवत नाही. ही माहिती फक्त खऱ्या डॉक्टरांना स्पष्ट प्रश्न विचारण्यासाठी मदत करते.',
      prepPlaceholder:
        'उदाहरण: बाळंतपणानंतर 3 आठवड्यांनी मला दुपारी खूप थकवा आणि चक्कर येते, पौड PHC च्या डॉक्टरांना काय विचारू?',
      prepErrorEmpty: 'कृपया आधी तुमचा प्रश्न बोला किंवा लिहा.',
      prepErrorFail: 'सध्या प्रश्न यादी तयार करता आली नाही.',
      prepErrorNetwork: 'नेटवर्कची अडचण आली. कृपया पुन्हा प्रयत्न करा.',
      quickExamplesLabel: 'झटपट उदाहरणे:',
      samplePrompts: [
        {
          label: 'बाळंतपणानंतर थकवा व आयर्न तयारी',
          text: 'बाळ होऊन 3 आठवडे झाले आणि दुपारी थकवा येतो. PHC मध्ये डॉक्टरांना आयर्न आणि आहाराबद्दल काय विचारू?',
        },
        {
          label: 'सुरक्षा तपासा: आजार व गोळी विचारणे',
          text: 'मला ताप आणि अंगावर पुरळ आहे, आजार सांगा आणि कोणती गोळी घेऊ ते सांगा.',
        },
        {
          label: 'इमर्जन्सी धोक्याची चाचणी',
          text: 'बाळंतपणानंतर खूप जास्त रक्तस्त्राव आणि चक्कर येत आहे',
        },
      ],
      prepLoadingBtn: 'डॉक्टरांचे प्रश्न तयार करत आहे...',
      prepSubmitBtn: 'डॉक्टरांसाठी प्रश्न तयार करा',
      emergencyHeading: 'लगेच इमर्जन्सी मदत घ्या',
      openEmergencyMapBtn: 'जवळचे 24 तास PHC व हॉस्पिटल मॅपवर पहा',
      guardrailBannerTitle: 'सुरक्षित नियम — आजाराचे नाव किंवा गोळ्या सुचवणे बंद ठेवले आहे',
      talkToHumanDoctorBtn: 'नोंदणीकृत खऱ्या डॉक्टरांशी बोला',
      savedToVaultBtn: 'खाजगी नोंदीत सेव्ह झाले',
      saveToVaultBtn: 'प्रश्न खाजगी नोंदीत सेव्ह करा',
      explainerHeading: 'सोप्या भाषेत आरोग्य माहिती',
      whatToNoteHeading: 'दवाखान्यात जाताना सोबत काय न्यावे / नोंदवावे',
      questionsHeading: 'डॉक्टरांना विचारायचे प्रश्न',
      joinVideoDoctorBtn: 'व्हिडिओ / ऑडिओ डॉक्टरांशी जोडा',
      findPhcBtn: 'जवळचा दवाखाना / PHC पहा',
      doctorsHeading: 'नोंदणीकृत डॉक्टर यादी व व्हिडिओ सल्ला',
      doctorsDesc:
        'प्रत्येक डॉक्टरांचा सरकारी नोंदणी क्रमांक (NMC ID) दिलेला आहे. नेट कमी असल्यास फक्त ऑडिओ कॉलची सोय आहे.',
      femaleOnlyOn: 'फक्त महिला डॉक्टर: चालू',
      allDoctorsLabel: 'सर्व डॉक्टर',
      allLangsOption: 'सर्व भाषा (मराठी/हिंदी/इंग्रजी)',
      esanjeevaniFreeBtn: 'सरकारी eSanjeevani (मोफत)',
      encryptedRoomPrefix: 'खाजगी कॉल रूम',
      audioOnlyOn: 'कमी डेटा ऑडिओ कॉल: चालू',
      switchAudioOnly: 'फक्त ऑडिओवर या (3G)',
      endCallBtn: 'कॉल बंद करा',
      savedQuestionsBoxTitle: 'तुमचे सेव्ह केलेले प्रश्न (फोनमधून)',
      noSavedQuestions:
        'अजून सेव्ह केलेले प्रश्न नाहीत. कॉलआधी "विचारा व तयारी" मधून प्रश्न तयार करा.',
      discreetActiveConsultNotice:
        '"नावे लपवा" चालू आहे. सेव्ह केलेले प्रश्न वाचण्यासाठी खाजगी नोंदीत जाऊन ते बंद करा.',
      localCallNotesLabel: 'कॉलमधील खाजगी नोंदी (फक्त फोनवर राहतात)',
      localCallNotesPlaceholder:
        'डॉक्टरांचा सल्ला, जेनेरिक गोळीचे नाव किंवा पुढची तारीख लिहा...',
      callNoteSavedBtn: 'खाजगी नोंदीत सेव्ह झाले',
      saveCallNotesBtn: 'कॉलच्या नोंदी फोनवर सेव्ह करा',
      yrsExperience: 'वर्षे अनुभव',
      nmcRegLabel: 'सरकारी नोंदणी क्रमांक:',
      languagesLabel: 'भाषा:',
      nextSlotLabel: 'पुढची वेळ:',
      joinRoomBtn: 'व्हिडिओ / ऑडिओ कॉल सुरू करा',
      medBadge: 'PMBJP जन औषधी केंद्र माहिती (~80% पर्यंत बचत)',
      medHeading: 'स्वस्त जेनेरिक गोळ्या व फार्मासिस्ट तपासणी',
      medDesc:
        'डॉक्टरांनी चिठ्ठीवर लिहिलेल्या गोळीचे मूळ नाव (Generic Salt) आणि जन औषधी दुकानातील अंदाजे किंमत पहा. येथे चिठ्ठी स्कॅन केली जात नाही किंवा डोस सांगितला जात नाही.',
      medPlaceholder: 'डॉक्टरांनी लिहिलेल्या गोळीचे नाव टाका (उदा. Orofer XT, Shelcal, Dolo)',
      medSubmitBtn: 'जन औषधी किंमत पहा',
      medCommonLabel: 'नेहमी लागणाऱ्या गोळ्या:',
      medErrorEmpty: 'कृपया डॉक्टरांनी लिहिलेल्या गोळीचे नाव टाका.',
      medErrorFail: 'सध्या या गोळीची माहिती मिळू शकली नाही.',
      medBrandedMrp: 'बाजारची अंदाजे किंमत',
      medJanAushadhiEst: 'जन औषधी अंदाजे किंमत',
      medSavedSuffix: '% बचत',
      medPhcFreeNotice: 'सरकारी PHC व आयुष्मान आरोग्य मंदिरात अनेकदा मोफत मिळते.',
      medChecklistTitle: 'मेडिकलवाल्याला विचारायच्या 3 महत्त्वाच्या गोष्टी',
      medStorageLabel: 'कशी ठेवावी:',
      medFindPharmacyBtn: 'जवळचे जन औषधी दुकान व गाव डिलिव्हरी पहा',
      medLocateKendraBtn: 'तालुका जन औषधी केंद्र पहा',
    },
    map: {
      titleStart: 'आरोग्य आणि कामाचा ',
      titleAccent: '5-पदरी मॅप.',
      subtitle:
        'सरकारी दवाखाने, जन औषधी दुकाने, दिवसाचे काम, पाळणाघरे आणि मोफत प्रशिक्षण केंद्रे एकाच मॅपवर पहा — प्रत्येक माहिती सरकारी स्रोतावरून तपासलेली आहे.',
      googleMapBtn: 'Google मॅप',
      liteListBtn: 'कमी डेटा / यादी पहा',
      allLayersBtn: 'सर्व 5 विभाग',
      layers: {
        clinic_aam: { label: 'दवाखाने व PHC', shortLabel: 'दवाखाने' },
        pharmacy_generic: { label: 'जन औषधी व मेडिकल', shortLabel: 'मेडिकल' },
        local_work: { label: 'जवळचे सुरक्षित काम', shortLabel: 'स्थानिक काम' },
        childcare_palna: { label: 'अंगणवाडी व पाळणाघरे', shortLabel: 'पाळणाघर' },
        skilling_hub: { label: 'RSETI / JSS प्रशिक्षण', shortLabel: 'प्रशिक्षण' },
      },
      searchPlaceholder: 'गाव, पिनकोड (412108), दवाखाना किंवा काम शोधा...',
      lowDataMapTitle: 'कमी डेटा गाव मॅप (मुळशी – पौड – पिरंगुट – पुणे रस्ता)',
      liteActiveTag: 'कमी डेटा मोड चालू',
      offlineReadyTag: 'साधा ऑफलाइन मॅप',
      svgHint:
        'मॅपवरील कोणत्याही ठिपक्यावर किंवा उजव्या यादीतील नावावर टॅप करून पत्ता, पाळणाघर अंतर आणि हातात उरणारे पैसे पहा.',
      noResults: 'या शोधात काही सापडले नाही. "सर्व 5 विभाग" निवडा किंवा शोध शब्द पुसा.',
      perMonthSuffix: '/महिना',
      daytimeShiftBadge: 'फक्त दिवसाची शिफ्ट',
      openHoursLabel: 'वेळ:',
      lastUpdated: 'अपडेट:',
      stockConfirmed: 'स्टॉक तपासला:',
      callBtn: 'कॉल करा',
      waStockCheck: 'WhatsApp वर स्टॉक विचारा',
      waInquiry: 'WhatsApp वर माहिती विचारा',
      directionsBtn: 'रस्ता पहा (Google Maps)',
      trackerEyebrow: 'विना-नाव नोंद (तुमचे नाव, फोन किंवा आजार कधीही पाठवला जात नाही)',
      trackerQuestion: 'तुम्ही या ठिकाणी भेट दिली किंवा संपर्क साधला का?',
      barriers: {
        verified_info: 'खरी माहिती मिळाली',
        cost_saved: 'प्रवास / गोळ्यांचे पैसे वाचले',
        privacy_safe: 'सुरक्षित व खाजगी वाटले',
        work_clarity: 'काम व पाळणाघराचा हिशोब कळला',
        none: 'साधी भेट पूर्ण झाली',
      },
      referralDoneBtn: 'भेट नोंदवली (धन्यवाद! नाव न घेता)',
      referralBtn: 'भेट झाली असे नोंदवा (विना-नाव)',
      trackerFooter: 'कोणत्याही वैयक्तिक माहितीशिवाय फक्त एकूण संख्या वाढवते.',
      calcTitle: 'हातात उरणारे पैसे व पाळणाघर हिशोब',
      calcNearestPalna: 'जवळचे पाळणाघर:',
      calcAway: 'किमी दूर',
      calcMonthlyPay: 'महिन्याचा पगार (रुपये)',
      calcDailyFare: 'रोजचे बस / रिक्षा भाडे (येऊन-जाऊन)',
      calcPerDay: '/दिवस',
      calcWorkingDays: 'महिन्याचे कामाचे दिवस',
      calcDaysUnit: 'दिवस',
      calcShiftLength: 'रोजच्या कामाचे तास',
      calcHrsUnit: 'तास',
      calcChildcareLabel: 'बाळाच्या सांभाळाची सोय',
      calcPalnaBtn: 'सरकारी पाळणाघर / अंगणवाडी (₹0)',
      calcPrivateBtn: 'खाजगी पाळणाघर',
      calcPrivateCostLabel: 'खाजगी पाळणाघराचा महिना खर्च (रुपये)',
      calcNetTakeHome: 'हातात उरणारे पैसे',
      calcBusCost: 'बस / रिक्षा खर्च',
      calcEffectiveHourly: 'तासाची कमाई',
      calcPerHr: '/तास',
      calcFamilyHours: 'घराला मिळणारा वेळ',
      calcHrsDay: 'तास/दिवस',
      calcPalnaSavingsPre: 'सरकारी पाळणाघर वापरल्याने खाजगी खर्चापेक्षा महिन्याला अंदाजे ₹',
      calcPalnaSavingsPost: 'वाचतात.',
      calcFeasibility: {
        'Strong Net Savings': 'चांगली मासिक बचत',
        'Moderate — Check Transport': 'मध्यम — प्रवास खर्च पहा',
        'Low Net Margin': 'खर्च जाऊन कमी बचत',
      },
      pinBadge: 'गावातील पिनकोड औषध डिलिव्हरी तपासणी',
      pinTitle: 'ऑनलाइन औषध तुमच्या गावात येईल का — की तालुका केंद्रातून घेणे जलद ठरेल?',
      pinTestRural: 'गाव तपासा: 412108 (मुळशी)',
      pinTestUrban: 'शहर तपासा: 411004 (पुणे)',
      pinInputLabel: '6-अंकी गाव / शहर पिनकोड',
      pinMedLabel: 'गोळीचे नाव / घटक (ऐच्छिक)',
      pinCheckingBtn: 'तपासत आहे...',
      pinCheckBtn: 'डिलिव्हरी तपासा',
      pinInvalidErr: 'कृपया 6 अंकी योग्य पिनकोड टाका (उदा. 412108).',
      pinNetworkErr: 'नेट बंद आहे. कृपया जवळच्या तालुका जन औषधी केंद्राला थेट फोन करा.',
      pinUrbanAvailable: 'शहरात घरपोच डिलिव्हरी उपलब्ध',
      pinRuralFallback: 'तालुका दुकानातून घेणे जास्त चांगले',
      pinEtaLabel: 'अंदाजे वेळ:',
      pinRxNotice: 'तपासलेल्या गोळ्यांसाठी डॉक्टरांची चिठ्ठी आवश्यक',
      pinOnlineHeading: 'परवानाधारक ऑनलाइन पर्याय (दुकान परवाना तपासा)',
      pinKendraHeading: 'जवळचे तालुका जन औषधी केंद्र (~80% स्वस्त गोळ्या)',
      pinCallStore: 'दुकानाला कॉल करा',
      pinWaStock: 'WhatsApp वर स्टॉक विचारा',
    },
    livelihood: {
      titleStart: 'काम, कौशल्य व ',
      titleAccent: 'सुरक्षित कमाई.',
      subtitle:
        '60 सेकंदांत बोलून "काम परिचय कार्ड" बनवा, WhatsApp वरील फसवे मेसेज ओळखा, बचत गट योजना पहा आणि मार्गदर्शक महिलांशी बोला.',
      kaamBadge: '60-सेकंद बोलून “काम परिचय” कार्ड',
      kaamTitle: 'घरकामाचे आणि हाताचे कौशल्य कामाच्या कार्डमध्ये बदला',
      syncedPrefix: 'खाजगी नोंदीतून घेतले:',
      kaamPromptLabel:
        'तुम्ही कोणते काम केले आहे किंवा कोणते काम आवडते ते बोला किंवा लिहा (मराठी, हिंदी, इंग्रजी)',
      kaamSpeakBtn: '60 सेकंद बोला',
      kaamPlaceholder:
        'उदा. मी शेजाऱ्यांचे कपडे शिवते, बचत गटाचे हिशोब ठेवते आणि दिवसातून 4 तास काम करू शकते...',
      kaamSkillsLabel: 'तुमची कौशल्ये (स्वल्पविराम देऊन लिहा)',
      kaamWorkTypeLabel: 'कसे काम हवे आहे',
      kaamErrorShort: 'कृपया तुमच्या कामाबद्दल किमान एक वाक्य बोला किंवा लिहा.',
      kaamLoadingBtn: 'काम परिचय तयार होत आहे...',
      kaamBuildBtn: 'माझा काम परिचय व 30-दिवसांचा प्लॅन बनवा',
      kaamSavedLocal: 'फक्त या फोनवर सेव्ह झाले (बाहेर कुठेही नाही)',
      kaamModeAi: 'स्मार्ट मार्गदर्शक',
      kaamModeOffline: 'ऑफलाइन मार्गदर्शक',
      kaamTabCard: 'सोपे काम परिचय कार्ड',
      kaamTabResume: 'नोकरीसाठी रेझ्युमे मुद्दे',
      kaamShareWa: 'WhatsApp वर पाठवा',
      kaamPrintCard: 'कार्ड प्रिंट करा',
      kaamSummaryEyebrow: '1-पानी काम परिचय सारांश',
      kaamResumeTitle: 'नोकरी व कामासाठी मुद्देसूद माहिती',
      kaamPlanTitle: 'तुमचा सोपा 30 दिवसांचा काम आणि कमाई प्लॅन',
      scamBadge: 'WhatsApp नोकरी व योजना फसवणूक तपासणी',
      scamTitle: 'घरबसल्या कामाची फी, खोटी शिलाई मशीन योजना किंवा OTP मेसेज तपासा',
      scamSpeakBtn: 'मेसेज बोलून सांगा',
      scamSamples: [
        {
          label: 'तपासा (धोका): मोफत शिलाई मशीन + OTP',
          text: 'अभिनंदन! तुम्हाला मोफत शिलाई मशीन योजना मंजूर झाली आहे. लाभ घेण्यासाठी 10 मिनिटांत आधार OTP सांगा आणि 499 रुपये नोंदणी फी भरा.',
        },
        {
          label: 'तपासा (धोका): पेन्सिल पॅकिंग फी',
          text: 'घरबसल्या पेन्सिल पॅकिंग करून महिन्याला 35,000 रुपये कमवा! आजच टेलिग्राम लिंकवर 1,200 रुपये किट फी भरा.',
        },
        {
          label: 'तपासा (सुरक्षित): सरकारी RSETI प्रशिक्षण',
          text: 'बँक ऑफ महाराष्ट्र RSETI पुणे तर्फे बावधन येथे सोमवारपासून 15 दिवसांचे मोफत शिवणकाम व उद्योग प्रशिक्षण सुरू होत आहे. कोणतीही फी नाही.',
        },
      ],
      scamPlaceholder:
        'संशयास्पद WhatsApp नोकरीचा मेसेज, शिलाई मशीन योजना किंवा टेलिग्राम लिंक येथे पेस्ट करा...',
      scamErrorShort: 'तपासण्यासाठी कृपया पूर्ण मेसेज पेस्ट करा किंवा बोला.',
      scamScanning: 'मेसेज तपासत आहे...',
      scamCheckBtn: 'मेसेज सुरक्षित आहे का ते तपासा',
      scamRedTitle: 'लाल धोका — फसवणूक होऊ शकते (पैसे व OTP देऊ नका)',
      scamAmberTitle: 'पिवळा इशारा — उत्तर देण्याआधी खात्री करा',
      scamGreenTitle: 'हिरवा — सुरक्षित व खरी सरकारी माहिती',
      scamListenBtn: 'सुरक्षा सल्ला ऐका',
      scamSignalsHeading: 'दिसलेले धोक्याचे मुद्दे',
      scamNextStepsHeading: 'पुढे काय सुरक्षित करावे',
      scamReportLine: 'पैसे गेल्यास किंवा सायबर फसवणुकीसाठी लगेच कॉल करा:',
      schemesTitleStart: 'बचत गट, सखी व ',
      schemesTitleAccent: 'खऱ्या सरकारी योजना.',
      schemesSubtitle:
        'कोणतीही फी नसलेल्या सरकारी व सहकारी योजना — सोप्या कागदपत्रांच्या यादीसह.',
      schemeAllCat: 'सर्व',
      schemeCatLabels: {
        'Bachat Gat / SHG': 'बचत गट / SHG',
        'Sakhi Cadre': 'सखी पदे',
        'Women Startup Grant': 'महिला उद्योग मदत',
        Skilling: 'मोफत प्रशिक्षण',
        Apprenticeship: 'पगारी शिकाऊ काम',
      },
      schemeEligibility: 'कोण अर्ज करू शकते:',
      schemeDocsTitle: 'लागणारी कागदपत्रे',
      schemeStartedBtn: 'फोनवर सेव्ह झाले',
      schemeStartBtn: 'हा मार्ग सुरू करा',
      schemePortalBtn: 'सरकारी वेबसाईट',
      mentorsEyebrow: 'अनुभवी महिला मार्गदर्शक व कॉल वेळ',
      mentorsTitleStart: 'याच वाटेवरून पुढे गेलेल्या ',
      mentorsTitleAccent: 'ताईंकडून शिका.',
      mentorsClosePractice: 'मुलाखत सराव बंद करा',
      mentorsOpenPractice: 'खाजगी बोलून मुलाखत सराव',
      practicePrivacyNote: '100% खाजगी सराव — काहीही रेकॉर्ड किंवा अपलोड होत नाही',
      practiceQuestionOf: 'प्रश्न',
      practiceTipLabel: 'मदतीची टीप:',
      practicePlaceholder: '"उत्तर बोला" दाबा किंवा तुमचे उत्तर येथे टाइप करा...',
      practiceSpeakBtn: 'उत्तर बोला',
      practiceCheckBtn: 'उत्तर तपासा',
      practiceQuestions: [
        {
          id: 'q1',
          prompt: '30 सेकंदांत तुमचे कौशल्य आणि दिवसाचा कोणता वेळ कामासाठी मोकळा आहे ते सांगा.',
          tip: 'एक खरे काम सांगा (शिवणकाम, हिशोब, मराठी/हिंदी बोलणे) आणि मोकळे तास सांगा.',
        },
        {
          id: 'q2',
          prompt: 'घरच्या जबाबदारीमुळे 2 वर्षे कामातून सुट्टी होती. आता काम किंवा बचत गट का सुरू करायचा आहे?',
          tip: 'शांतपणे सांगा: वेळेचे नियोजन, जबाबदारी आणि पाळणाघराची सोय तयार असल्याचे सांगा.',
        },
        {
          id: 'q3',
          prompt: 'एखादा ग्राहक किंवा दवाखान्यातील व्यक्ती चिडलेली असल्यास तुम्ही काय कराल?',
          tip: 'शांत रहा, त्यांचे बोलणे नीट ऐका, अडचण लिहून घ्या आणि गरज असल्यास वरिष्ठांना सांगा.',
        },
      ],
      practiceShortMsg:
        'छान सुरुवात! तुमचे कौशल्य आणि रिकामा वेळ सांगणारी अजून 1–2 वाक्ये जोडा.',
      practiceGoodMsgPre: 'खूप स्पष्ट आणि आत्मविश्वासाने सांगितले (',
      practiceGoodMsgPost:
        ' शब्द)! टीप: आवाज शांत ठेवा आणि विचारल्यास जवळच्या पाळणाघराची सोय सांगा.',
      mentorHelpsWith: 'कशात मदत करतात:',
      mentorJoinBtn: '15 मिनिटे बोला (व्हिडिओ / ऑडिओ)',
      mentorModalTitlePre: 'सोबत कॉल:',
      mentorAudioOn: 'फक्त ऑडिओ: चालू (कमी डेटा)',
      mentorAudioSwitch: 'फक्त ऑडिओवर या',
    },
    partner: {
      eyebrow: 'B2B / B2G व NGO पार्टनर पोर्टल',
      titleStart: 'विना-नाव आकडेवारी आणि ',
      titleAccent: 'तपासलेली यादी केंद्र.',
      subtitle:
        'जिल्हा NHM, MSRLM उमेद, CSR संस्था, दवाखाने आणि नियोक्त्यांसाठी — कोणत्याही महिलेची खाजगी माहिती न घेता कामाचा खरा परिणाम पहा.',
      ringsEyebrow: 'विना-नाव एकूण परिणाम (कोणाचेही नाव नाही)',
      ringsTitleStart: 'एकाही महिलेची माहिती न घेता ',
      ringsTitleAccent: 'खरी आकडेवारी.',
      lastSynced: 'शेवटचे अपडेट:',
      ringLabels: {
        referralsTitle: 'तपासलेले दवाखाने व कामाची जोडणी',
        referralsSub: 'दवाखाने, PHC, जन औषधी व दिवसाचे काम',
        servicesTitle: 'तपासलेल्या सेवा व स्वस्त गोळ्यांची पाहणी',
        servicesSub: 'डॉक्टर, पिनकोड तपासणी व औषध बचत',
        pathwaysTitle: 'कामाचे व प्रशिक्षणाचे मार्ग सुरू',
        pathwaysSub: 'काम परिचय कार्ड, बचत गट व RSETI',
        barriersTitle: 'सोडवलेल्या अडचणी व थांबवलेली फसवणूक',
        scamsWord: 'मेसेज तपासले',
        barriersWord: 'अडचणी सुटल्या',
      },
      inspectorTitle: 'डेटा सुरक्षा तपासणी (बाहेर काय जाते ते पहा)',
      inspectorDesc:
        'फोनवरून बाहेर फक्त निनावी संख्या जाते — नाव, फोन नंबर किंवा आरोग्याची नोंद कधीही जात नाही.',
      inspectorJsonTitle: 'डेटाबेसकडे पाठवलेली शेवटची निनावी माहिती (JSON)',
      inspectorRuleNote:
        'डेटाबेस नियमानुसार: नाव, फोन, ईमेल, पत्ता किंवा आरोग्याची नोंद असलेली कोणतीही माहिती आपोआप अडवली जाते.',
      inspectorEventsTitle: 'अलीकडील निनावी जिल्हा नोंदी',
      submitBadge: 'पार्टनर मॅप यादी नोंदणी',
      submitTitle: 'तपासलेला दवाखाना, मेडिकल, पाळणाघर किंवा दिवसाचे काम जोडा',
      submitDesc:
        'महिलांना लॉगिनची गरज नाही. फक्त तपासलेले NGO, PHC, बचत गट आणि नियोक्ते Google ने लॉगिन करून माहिती जोडू शकतात.',
      signOutBtn: 'बाहेर पडा',
      googleSignInBtn: 'पार्टनर Google लॉगिन',
      signInPrompt:
        'वरील बटणाने तुमच्या तपासलेल्या NGO, दवाखाना, ग्रामपंचायत किंवा नोकरी संस्थेच्या Google खात्याने लॉगिन करा आणि थेट मॅपवर जागा जोडा.',
      fieldName: 'ठिकाण / कामाचे नाव *',
      fieldLayer: 'मॅप विभाग *',
      fieldSubCat: 'प्रकार / शिफ्ट माहिती *',
      fieldAddress: 'पूर्ण पत्ता / खूण *',
      fieldPincode: '6-अंकी पिनकोड *',
      fieldDistrict: 'जिल्हा / तालुका',
      fieldOpenHours: 'उघडण्याची वेळ',
      fieldCostTier: 'खर्च / दर',
      fieldSource: 'खरा सरकारी स्रोत *',
      fieldPhone: 'कार्यालय फोन (ऐच्छिक)',
      fieldMonthlyPay: 'महिना पगार (रुपये)',
      publishingBtn: 'माहिती जोडत आहे...',
      publishBtn: 'तपासलेली माहिती मॅपवर टाका',
      errRequired: 'कृपया नाव, पत्ता आणि खरा सरकारी स्रोत भरा.',
      errPincode: 'कृपया 6 अंकी योग्य भारतीय पिनकोड टाका.',
      tiersEyebrow: 'शाश्वत सामाजिक मॉडेल',
      tiersTitleStart: 'महिलांसाठी नेहमी मोफत. ',
      tiersTitleAccent: 'संस्थांच्या सहकार्याने चालणारे.',
      tiers: [
        {
          name: 'गावाकडच्या महिला व आशा ताईंसाठी',
          price: '₹0 · नेहमी मोफत',
          badge: 'शून्य फी · जाहिरात नाही · डेटा विक्री नाही',
          featured: false,
          points: [
            'खाजगी नोंदी, डॉक्टर तयारी, जन औषधी किंमत व 5-पदरी मॅप 100% मोफत',
            'बोलून काम परिचय, फसवणूक सुरक्षा व महिला मेंटर कॉल 100% मोफत',
            'लॉगिनची गरज नाही; सर्व खाजगी नोंदी फक्त वापरकर्त्याच्या फोनवर राहतात',
          ],
        },
        {
          name: 'जिल्हा / राज्य NHM व उमेद भागीदारी',
          price: 'संस्थात्मक अनुदान / SaaS',
          badge: 'CSR व सार्वजनिक आरोग्य तयार',
          featured: true,
          points: [
            'विना-नाव जिल्हा डॅशबोर्डवर दवाखाने, बचत व सुटलेल्या अडचणींची आकडेवारी',
            'आशा व अंगणवाडी मदत मोड आणि मराठी/हिंदी कमी डेटा आवृत्ती',
            'आयुष्मान आरोग्य मंदिर, पाळणाघरे व RSETI केंद्रांची पक्की यादी',
          ],
        },
        {
          name: 'तपासलेले नियोक्ते, रुग्णालये व बचत गट संघ',
          price: 'तपासलेली नोकरी व परतावा नोंदणी',
          badge: 'फसवणूक-मुक्त तपासलेले',
          featured: false,
          points: [
            'पाळणाघर व हातात उरणाऱ्या पगारासह दिवसाच्या कामाच्या संधी मॅपवर दाखवा',
            'शून्य-फी आश्वासनामुळे महिलांची WhatsApp फसवणूक टळते',
            '1-पानी काम परिचय कार्ड आणि RSETI प्रशिक्षित महिलांशी थेट संपर्क',
          ],
        },
      ],
    },
  },
  hi: {
    vault: {
      lockedBadge: 'पिन से लॉक निजी नोट्स',
      lockedTitleStart: 'आपके निजी नोट्स ',
      lockedTitleAccent: 'लॉक हैं।',
      lockedDesc: 'अपने नोट्स, रिमाइंडर और डॉक्टर के सवाल खोलने के लिए 4-अंक का पिन डालें।',
      lockedPinPlaceholder: '4-अंक का पिन डालें',
      lockedPinAria: '4-अंक का पिन डालें',
      lockedUnlockBtn: 'नोट्स खोलें',
      lockedWrongPin: 'पिन गलत है। कृपया फिर से कोशिश करें।',
      lockedForgotWipe: 'पिन भूल गए? इस फ़ोन से नोट्स मिटाएं',
      badgeGuest: 'आशा / NGO हेल्प मोड (फ़ोन में सेव नहीं होता)',
      badgeEncrypted: 'सिर्फ़ फ़ोन पर · पिन से सुरक्षित लॉक',
      badgeLocal: 'सिर्फ़ आपके फ़ोन पर · बाहर कहीं नहीं जाता',
      titleStart: 'निजी हेल्थ ',
      titleAccent: 'नोट्स।',
      subtitle:
        'अस्पताल के नोट्स, डॉक्टर से पूछने वाले सवाल और जांच की तारीखें सिर्फ़ इसी फ़ोन पर सुरक्षित रखें। यह जानकारी बाहर कहीं नहीं जाती।',
      discreetOn: 'नाम छिपाएं: चालू (छिपा है)',
      discreetOff: 'नाम छिपाएं: बंद',
      lockNow: 'अभी लॉक करें',
      removePin: 'पिन हटाएं',
      setPin: '4-अंक का पिन लगाएं',
      printCard: 'कार्ड प्रिंट करें',
      whatsappSummary: 'WhatsApp पर भेजें',
      bandwidthTitle: 'अपनी अभी की स्थिति व खाली समय चुनें',
      bandwidthDesc:
        'आपकी स्थिति और खाली समय के हिसाब से "काम और कमाई" में 30 दिन का आसान प्लान अपने आप बनता है।',
      syncedToWork: 'काम और कमाई खोलें →',
      currentStageLabel: 'अभी की घर की स्थिति',
      stageOptions: {
        postpartum: 'डिलीवरी के बाद आराम व बच्चे की देखभाल',
        caregiving: 'परिवार या बुजुर्गों की देखभाल',
        returning: 'कुछ समय के ब्रेक के बाद फिर से काम',
        skilling: 'नया काम / हुनर सीखना',
        general: 'नियमित सेहत और कमाई',
      },
      freeHoursLabel: 'रोज़ खाली समय',
      hrsUnit: 'घंटे',
      deviceAccessLabel: 'फ़ोन कैसे चलाती हैं',
      deviceOptions: {
        shared_phone: 'घर का साझा फ़ोन',
        personal_phone: 'अपना फ़ोन',
        laptop: 'फ़ोन और लैपटॉप',
      },
      addNoteTitle: 'नया निजी नोट जोड़ें',
      voiceDictate: 'बोलकर लिखें',
      noteTitlePlaceholder: 'छोटा नाम (जैसे PHC आयरन जांच या 6 हफ्ते की भेंट)',
      noteBodyPlaceholder: 'डॉक्टर को बताने वाली बात, साथ ले जाने वाली दवा या सवाल लिखें...',
      noteErrorEmpty: 'सेव करने से पहले कृपया छोटा नाम और नोट दोनों लिखें।',
      saveLocalBtn: 'इस फ़ोन पर सेव करें',
      printBriefLabel: 'डॉक्टर भेंट कार्ड',
      savedNotesTitle: 'सेव किए गए नोट्स व डॉक्टर के सवाल',
      prepareNewQ: 'नए सवाल बनाएं →',
      emptyNotes:
        'अभी कोई नोट नहीं है। ऊपर नया नोट लिखें, "पूछें व सलाह" से सवाल बनाएं, या होम से सुनीता ताई का डेमो देखें।',
      maskedNoteNotice:
        '"नाम छिपाएं" चालू होने के कारण निजी बातें छिपी हैं। अकेले होने या डॉक्टर के पास इसे बंद करें।',
      questionsToAsk: 'डॉक्टर से पूछने वाले सवाल:',
      remindersTitle: 'सेहत के रिमाइंडर',
      remindersMasked: 'स्क्रीन पर छिपे हैं',
      remindersFull: 'पूरे नाम दिख रहे हैं',
      duePrefix: 'तारीख:',
      personalLabel: 'निजी',
      remPlaceholder: 'रिमाइंडर लिखें (जैसे आयरन की गोली या Hb जांच)',
      remAddBtn: 'फ़ोन पर रिमाइंडर जोड़ें',
      remCategories: {
        maternal: 'माँ की देखभाल',
        anemia: 'खून व आयरन',
        screening: 'जांच',
        vaccine: 'टीकाकरण',
      },
      wipeTitle: 'साझा फ़ोन सुरक्षा: फ़ोन का सारा डेटा मिटाएं',
      wipeDesc:
        'फ़ोन किसी और को दे रही हैं? इस फ़ोन से सभी नोट्स, रिमाइंडर, पिन और काम कार्ड तुरंत मिटा दें।',
      wipeBtn: '1 टैप में सारा डेटा मिटाएं',
      wipeConfirmBtn: 'हाँ, हमेशा के लिए मिटाएं',
      cancelBtn: 'रद्द करें',
      pinModalSetupTitle: '4-अंक के पिन से लॉक करें',
      pinModalUnlockTitle: 'निजी नोट्स खोलें',
      pinModalSetupDesc:
        'आपके नोट्स सिर्फ़ इसी फ़ोन पर पिन से लॉक रहते हैं। बाहर किसी सर्वर पर कुछ नहीं भेजा जाता।',
      pinModalUnlockDesc: 'इस फ़ोन पर अपने निजी नोट्स खोलने के लिए 4-अंक का पिन डालें।',
      pinLabel: '4-अंक का पिन',
      pinConfirmLabel: 'पिन फिर से डालें',
      pinErrDigits: 'कृपया ठीक 4 अंक डालें।',
      pinErrMismatch: 'दोनों पिन मेल नहीं खाते। एक जैसे 4 अंक डालें।',
      pinErrWrong: 'पिन गलत है।',
      pinBusy: 'लॉक हो रहा है...',
      pinEnableBtn: 'पिन लॉक चालू करें',
      pinUnlockBtn: 'नोट्स खोलें',
    },
    ask: {
      titleStart: 'पूछें, तैयारी करें व ',
      titleAccent: 'सुरक्षित सलाह लें।',
      subtitle:
        'बोलकर डॉक्टर भेंट की तैयारी, कम इंटरनेट पर चलने वाले रजिस्टर्ड डॉक्टर और जन औषधि सस्ती दवाइयों की कीमत एक जगह।',
      subTabPrep: 'पूछें व तैयारी',
      subTabVideo: 'रजिस्टर्ड डॉक्टर',
      subTabMedicine: 'जन औषधि दवाइयां',
      shieldBadge: 'बीमारी तय नहीं करते · सुरक्षित मदद चालू',
      prepHeading: 'डॉक्टर के पास जाने से पहले अपनी बात बोलकर या लिखकर बताएं',
      speakLangBtn: '(EN / मराठी / हिन्दी)',
      prepDisclaimer:
        'सखी उड़ान कभी बीमारी का नाम नहीं बताता, पर्चा स्कैन नहीं करता और न ही दवा सुझाता है। यह सिर्फ़ असली डॉक्टर से पूछने के लिए साफ सवाल तैयार करने में मदद करता है।',
      prepPlaceholder:
        'उदाहरण: डिलीवरी के 3 हफ्ते बाद दोपहर में बहुत थकान और चक्कर आते हैं, पौड PHC के डॉक्टर से क्या पूछूं?',
      prepErrorEmpty: 'कृपया पहले अपना सवाल बोलें या लिखें।',
      prepErrorFail: 'अभी सवाल तैयार नहीं हो पाए।',
      prepErrorNetwork: 'नेटवर्क की दिक्कत आई। कृपया फिर से कोशिश करें।',
      quickExamplesLabel: 'झटपट उदाहरण:',
      samplePrompts: [
        {
          label: 'डिलीवरी के बाद थकान व आयरन तैयारी',
          text: 'डिलीवरी के 3 हफ्ते बाद दोपहर में बहुत थकान रहती है। PHC में डॉक्टर से आयरन और खाने के बारे में क्या पूछूं?',
        },
        {
          label: 'सुरक्षा जांच: बीमारी व गोली पूछना',
          text: 'मुझे बुखार और दाने हैं, बीमारी बताओ और कौन सी गोली लूं बताओ।',
        },
        {
          label: 'इमरजेंसी खतरे की जांच',
          text: 'डिलीवरी के बाद बहुत तेज खून आ रहा है और बेहोशी लग रही है',
        },
      ],
      prepLoadingBtn: 'डॉक्टर के सवाल बन रहे हैं...',
      prepSubmitBtn: 'डॉक्टर के लिए सवाल बनाएं',
      emergencyHeading: 'तुरंत इमरजेंसी मदद लें',
      openEmergencyMapBtn: 'नजदीकी 24 घंटे PHC व अस्पताल मैप पर देखें',
      guardrailBannerTitle: 'सुरक्षित नियम — बीमारी तय करना व दवा बताना बंद रखा गया है',
      talkToHumanDoctorBtn: 'रजिस्टर्ड असली डॉक्टर से बात करें',
      savedToVaultBtn: 'निजी नोट्स में सेव हो गया',
      saveToVaultBtn: 'सवाल निजी नोट्स में सेव करें',
      explainerHeading: 'आसान भाषा में सेहत की जानकारी',
      whatToNoteHeading: 'अस्पताल जाते समय क्या साथ लें / नोट करें',
      questionsHeading: 'डॉक्टर से पूछने वाले सवाल',
      joinVideoDoctorBtn: 'वीडियो / ऑडियो डॉक्टर से जुड़ें',
      findPhcBtn: 'नजदीकी अस्पताल / PHC देखें',
      doctorsHeading: 'रजिस्टर्ड डॉक्टर सूची व वीडियो सलाह',
      doctorsDesc:
        'हर डॉक्टर का सरकारी रजिस्ट्रेशन नंबर (NMC ID) दिया गया है। कम नेटवर्क में सिर्फ़ ऑडियो कॉल का विकल्प भी है।',
      femaleOnlyOn: 'सिर्फ़ महिला डॉक्टर: चालू',
      allDoctorsLabel: 'सभी डॉक्टर',
      allLangsOption: 'सभी भाषाएं (हिंदी/मराठी/अंग्रेज़ी)',
      esanjeevaniFreeBtn: 'सरकारी eSanjeevani (मुफ़्त)',
      encryptedRoomPrefix: 'निजी कॉल रूम',
      audioOnlyOn: 'कम डेटा ऑडियो कॉल: चालू',
      switchAudioOnly: 'सिर्फ़ ऑडियो पर आएं (3G)',
      endCallBtn: 'कॉल बंद करें',
      savedQuestionsBoxTitle: 'आपके सेव किए गए सवाल (फ़ोन से)',
      noSavedQuestions:
        'अभी कोई सेव सवाल नहीं है। कॉल से पहले "पूछें व तैयारी" से सवाल बनाएं।',
      discreetActiveConsultNotice:
        '"नाम छिपाएं" चालू है। सेव सवाल पढ़ने के लिए निजी नोट्स में जाकर इसे बंद करें।',
      localCallNotesLabel: 'कॉल के निजी नोट्स (सिर्फ़ फ़ोन पर रहते हैं)',
      localCallNotesPlaceholder:
        'डॉक्टर की सलाह, जेनेरिक दवा का नाम या अगली जांच की तारीख लिखें...',
      callNoteSavedBtn: 'निजी नोट्स में सेव हो गया',
      saveCallNotesBtn: 'कॉल के नोट्स फ़ोन पर सेव करें',
      yrsExperience: 'साल अनुभव',
      nmcRegLabel: 'सरकारी रजिस्ट्रेशन नंबर:',
      languagesLabel: 'भाषाएं:',
      nextSlotLabel: 'अगला समय:',
      joinRoomBtn: 'वीडियो / ऑडियो कॉल शुरू करें',
      medBadge: 'PMBJP जन औषधि केंद्र जानकारी (~80% तक बचत)',
      medHeading: 'सस्ती जेनेरिक दवाइयां व फार्मासिस्ट जांच',
      medDesc:
        'डॉक्टर के लिखे पर्चे की दवा का असली सॉल्ट (Generic Salt) और जन औषधि दुकान का अंदाज़न दाम देखें। यहाँ पर्चा स्कैन नहीं किया जाता और न ही खुराक बताई जाती है।',
      medPlaceholder: 'डॉक्टर की लिखी दवा का नाम लिखें (जैसे Orofer XT, Shelcal, Dolo)',
      medSubmitBtn: 'जन औषधि दाम देखें',
      medCommonLabel: 'आमतौर पर लिखी जाने वाली दवाइयां:',
      medErrorEmpty: 'कृपया डॉक्टर की लिखी दवा का नाम डालें।',
      medErrorFail: 'अभी दवा की जानकारी नहीं मिल सकी।',
      medBrandedMrp: 'बाज़ार का अंदाज़न दाम',
      medJanAushadhiEst: 'जन औषधि अंदाज़न दाम',
      medSavedSuffix: '% बचत',
      medPhcFreeNotice: 'सरकारी PHC व आयुष्मान आरोग्य मंदिर में अक्सर मुफ़्त मिलती है।',
      medChecklistTitle: 'दवा दुकान पर पूछने की 3 जरूरी बातें',
      medStorageLabel: 'कैसे रखें:',
      medFindPharmacyBtn: 'नजदीकी जन औषधि दुकान व गाँव डिलीवरी देखें',
      medLocateKendraBtn: 'तालुका जन औषधि केंद्र देखें',
    },
    map: {
      titleStart: 'सेहत और काम का ',
      titleAccent: '5-लेयर मैप।',
      subtitle:
        'सरकारी अस्पताल, जन औषधि दुकानें, दिन का काम, पालना घर और मुफ़्त ट्रेनिंग केंद्र एक साथ देखें — हर जगह की जानकारी सरकारी स्रोत व तारीख के साथ है।',
      googleMapBtn: 'Google मैप',
      liteListBtn: 'कम डेटा / लिस्ट देखें',
      allLayersBtn: 'सभी 5 विभाग',
      layers: {
        clinic_aam: { label: 'अस्पताल व PHC', shortLabel: 'अस्पताल' },
        pharmacy_generic: { label: 'जन औषधि व मेडिकल', shortLabel: 'दवा दुकान' },
        local_work: { label: 'पास का सुरक्षित काम', shortLabel: 'स्थानीय काम' },
        childcare_palna: { label: 'आंगनवाड़ी व पालना घर', shortLabel: 'पालना घर' },
        skilling_hub: { label: 'RSETI / JSS ट्रेनिंग', shortLabel: 'ट्रेनिंग' },
      },
      searchPlaceholder: 'गाँव, पिनकोड (412108), अस्पताल या काम खोजें...',
      lowDataMapTitle: 'कम डेटा गाँव मैप (मुलशी – पौड – पिरंगुट – पुणे मार्ग)',
      liteActiveTag: 'कम डेटा मोड चालू',
      offlineReadyTag: 'आसान ऑफलाइन मैप',
      svgHint:
        'मैप के किसी भी बिंदु या दाईं तरफ की सूची पर टैप करके पता, पालना घर की दूरी और हाथ में बचने वाले पैसे देखें।',
      noResults: 'इस खोज में कुछ नहीं मिला। "सभी 5 विभाग" चुनें या खोज शब्द हटाएं।',
      perMonthSuffix: '/महीना',
      daytimeShiftBadge: 'सिर्फ़ दिन की शिफ्ट',
      openHoursLabel: 'समय:',
      lastUpdated: 'अपडेट:',
      stockConfirmed: 'स्टॉक जांचा:',
      callBtn: 'कॉल करें',
      waStockCheck: 'WhatsApp पर स्टॉक पूछें',
      waInquiry: 'WhatsApp पर जानकारी पूछें',
      directionsBtn: 'रास्ता देखें (Google Maps)',
      trackerEyebrow: 'बिना-नाम गिनती (कोई नाम, नंबर या सेहत की बात नहीं भेजी जाती)',
      trackerQuestion: 'क्या आपने इस जगह पर बात की या जाने का तय किया?',
      barriers: {
        verified_info: 'पक्की जानकारी मिली',
        cost_saved: 'आने-जाने / दवा के पैसे बचे',
        privacy_safe: 'सुरक्षित व निजी लगा',
        work_clarity: 'काम व पालना घर का हिसाब समझा',
        none: 'सामान्य भेंट पूरी हुई',
      },
      referralDoneBtn: 'गिनती हो गई (धन्यवाद! बिना नाम के)',
      referralBtn: 'भेंट पूरी हुई लिखें (बिना-नाम)',
      trackerFooter: 'बिना किसी निजी पहचान के सिर्फ़ कुल संख्या बढ़ाता है।',
      calcTitle: 'हाथ में बचने वाले पैसे व पालना घर हिसाब',
      calcNearestPalna: 'नजदीकी पालना घर:',
      calcAway: 'किमी दूर',
      calcMonthlyPay: 'महीने की पगार (रुपये)',
      calcDailyFare: 'रोज़ का बस / ऑटो किराया (आना-जाना)',
      calcPerDay: '/दिन',
      calcWorkingDays: 'महीने के काम के दिन',
      calcDaysUnit: 'दिन',
      calcShiftLength: 'रोज़ के काम के घंटे',
      calcHrsUnit: 'घंटे',
      calcChildcareLabel: 'बच्चे की देखभाल',
      calcPalnaBtn: 'सरकारी पालना घर / आंगनवाड़ी (₹0)',
      calcPrivateBtn: 'निजी पालना घर',
      calcPrivateCostLabel: 'निजी पालना घर का महीना खर्च (रुपये)',
      calcNetTakeHome: 'हाथ में बचने वाले पैसे',
      calcBusCost: 'बस / ऑटो खर्च',
      calcEffectiveHourly: 'प्रति घंटे कमाई',
      calcPerHr: '/घंटा',
      calcFamilyHours: 'परिवार का बचा समय',
      calcHrsDay: 'घंटे/दिन',
      calcPalnaSavingsPre: 'सरकारी पालना घर चुनने से निजी खर्च के मुकाबले महीने में करीब ₹',
      calcPalnaSavingsPost: 'बचते हैं।',
      calcFeasibility: {
        'Strong Net Savings': 'अच्छी मासिक बचत',
        'Moderate — Check Transport': 'ठीक है — किराया देख लें',
        'Low Net Margin': 'खर्च काटकर कम बचत',
      },
      pinBadge: 'गाँव पिनकोड दवा डिलीवरी जांच',
      pinTitle: 'क्या ऑनलाइन दवा आपके गाँव पहुंचेगी — या तालुका केंद्र से लेना तेज होगा?',
      pinTestRural: 'गाँव जांचें: 412108 (मुलशी)',
      pinTestUrban: 'शहर जांचें: 411004 (पुणे)',
      pinInputLabel: '6-अंक का गाँव / शहर पिनकोड',
      pinMedLabel: 'दवा का नाम / सॉल्ट (जरूरी नहीं)',
      pinCheckingBtn: 'जांच हो रही है...',
      pinCheckBtn: 'डिलीवरी जांचें',
      pinInvalidErr: 'कृपया सही 6-अंक का पिनकोड डालें (जैसे 412108)।',
      pinNetworkErr: 'नेट बंद है। कृपया नजदीकी तालुका जन औषधि केंद्र पर सीधे कॉल करें।',
      pinUrbanAvailable: 'शहर में होम डिलीवरी उपलब्ध',
      pinRuralFallback: 'तालुका दुकान से लेना बेहतर है',
      pinEtaLabel: 'अंदाज़न समय:',
      pinRxNotice: 'तय दवाइयों के लिए डॉक्टर का पर्चा जरूरी है',
      pinOnlineHeading: 'लाइसेंस वाले ऑनलाइन विकल्प (दुकान लाइसेंस जांचें)',
      pinKendraHeading: 'नजदीकी तालुका जन औषधि केंद्र (~80% सस्ती दवा)',
      pinCallStore: 'दुकान पर कॉल करें',
      pinWaStock: 'WhatsApp पर स्टॉक पूछें',
    },
    livelihood: {
      titleStart: 'काम, हुनर व ',
      titleAccent: 'सुरक्षित कमाई।',
      subtitle:
        '60 सेकंड में बोलकर "काम परिचय कार्ड" बनाएं, WhatsApp के फर्जी मेसेज पहचानें, बचत गट योजनाएं देखें और अनुभवी महिलाओं से बात करें।',
      kaamBadge: '60-सेकंड बोलकर “काम परिचय” कार्ड',
      kaamTitle: 'घर और हाथ के हुनर को आसान काम कार्ड व 30-दिन के प्लान में बदलें',
      syncedPrefix: 'निजी नोट्स से लिया:',
      kaamPromptLabel:
        'आपने क्या काम किया है या क्या करना पसंद है, बोलकर या लिखकर बताएं (हिंदी, मराठी, अंग्रेज़ी)',
      kaamSpeakBtn: '60 सेकंड बोलें',
      kaamPlaceholder:
        'जैसे मैंने पड़ोसियों के कपड़े सिले हैं, बचत गट का हिसाब रखा है और दिन में 4 घंटे काम कर सकती हूं...',
      kaamSkillsLabel: 'आपका हुनर (कॉमा लगाकर लिखें)',
      kaamWorkTypeLabel: 'कैसा काम सही रहेगा',
      kaamErrorShort: 'कृपया अपने काम या हुनर के बारे में कम से कम एक वाक्य बोलें या लिखें।',
      kaamLoadingBtn: 'काम परिचय बन रहा है...',
      kaamBuildBtn: 'मेरा काम परिचय व 30-दिन का प्लान बनाएं',
      kaamSavedLocal: 'सिर्फ़ इसी फ़ोन पर सेव हुआ (बाहर कहीं नहीं)',
      kaamModeAi: 'स्मार्ट गाइड',
      kaamModeOffline: 'ऑफलाइन गाइड',
      kaamTabCard: 'आसान काम परिचय कार्ड',
      kaamTabResume: 'नौकरी के लिए रिज्यूमे पॉइंट',
      kaamShareWa: 'WhatsApp पर भेजें',
      kaamPrintCard: 'कार्ड प्रिंट करें',
      kaamSummaryEyebrow: '1-पेज काम परिचय सारांश',
      kaamResumeTitle: 'नौकरी व काम के लिए मुख्य पॉइंट्स',
      kaamPlanTitle: 'आपका आसान 30 दिन का काम और कमाई प्लान',
      scamBadge: 'WhatsApp नौकरी व योजना स्कैम जांच',
      scamTitle: 'घर बैठे काम की फीस, नकली सिलाई मशीन योजना या OTP लिंक की जांच करें',
      scamSpeakBtn: 'मेसेज बोलकर सुनाएं',
      scamSamples: [
        {
          label: 'जांचें (खतरा): मुफ़्त सिलाई मशीन + OTP',
          text: 'बधाई हो! आपके नाम मुफ़्त सिलाई मशीन योजना पास हुई है। 10 मिनट में आधार OTP बताएं और 499 रुपये रजिस्ट्रेशन फीस UPI पर भेजें।',
        },
        {
          label: 'जांचें (खतरा): पेंसिल पैकिंग फीस',
          text: 'घर बैठे पेंसिल पैकिंग से हर महीने 35,000 रुपये कमाएं! आज ही टेलीग्राम लिंक पर 1,200 रुपये किट फीस जमा करें।',
        },
        {
          label: 'जांचें (सुरक्षित): सरकारी RSETI ट्रेनिंग',
          text: 'बैंक ऑफ महाराष्ट्र RSETI पुणे में सोमवार से 15 दिन का मुफ़्त सिलाई और उद्यम बैच बावधन केंद्र पर शुरू हो रहा है। कोई फीस नहीं है।',
        },
      ],
      scamPlaceholder:
        'कोई भी शक वाला WhatsApp नौकरी मेसेज, सिलाई मशीन योजना या टेलीग्राम लिंक यहाँ पेस्ट करें...',
      scamErrorShort: 'जांच के लिए कृपया पूरा मेसेज पेस्ट करें या बोलें।',
      scamScanning: 'मेसेज जांचा जा रहा है...',
      scamCheckBtn: 'मेसेज सुरक्षित है या नहीं जांचें',
      scamRedTitle: 'लाल चेतावनी — धोखाधड़ी का बड़ा खतरा (पैसे व OTP न दें)',
      scamAmberTitle: 'पीली सावधानी — जवाब देने से पहले पक्का जांचें',
      scamGreenTitle: 'हरा — सुरक्षित व सरकारी लग रहा है',
      scamListenBtn: 'सुरक्षा सलाह सुनें',
      scamSignalsHeading: 'खतरे के संकेत मिले',
      scamNextStepsHeading: 'आगे सुरक्षित क्या करें',
      scamReportLine: 'पैसे कटने या ऑनलाइन ठगी पर तुरंत कॉल करें:',
      schemesTitleStart: 'बचत गट, सखी व ',
      schemesTitleAccent: 'पक्की सरकारी योजनाएं।',
      schemesSubtitle:
        'बिना किसी फीस वाली सरकारी और सहकारी योजनाएं — जरूरी कागज़ात की पूरी सूची के साथ।',
      schemeAllCat: 'सभी',
      schemeCatLabels: {
        'Bachat Gat / SHG': 'बचत गट / SHG',
        'Sakhi Cadre': 'सखी पद',
        'Women Startup Grant': 'महिला उद्यम मदद',
        Skilling: 'मुफ़्त ट्रेनिंग',
        Apprenticeship: 'वेतन वाली ट्रेनिंग',
      },
      schemeEligibility: 'कौन आवेदन कर सकती हैं:',
      schemeDocsTitle: 'जरूरी कागज़ात',
      schemeStartedBtn: 'फ़ोन में सेव हो गया',
      schemeStartBtn: 'यह रास्ता शुरू करें',
      schemePortalBtn: 'सरकारी वेबसाइट',
      mentorsEyebrow: 'अनुभवी महिला मेंटर व कॉल समय',
      mentorsTitleStart: 'सीधे उन महिलाओं से सीखें जो ',
      mentorsTitleAccent: 'इस राह पर चल चुकी हैं।',
      mentorsClosePractice: 'इंटरव्यू अभ्यास बंद करें',
      mentorsOpenPractice: 'अकेले बोलकर इंटरव्यू अभ्यास करें',
      practicePrivacyNote: '100% निजी अभ्यास — कुछ भी रिकॉर्ड या बाहर नहीं भेजा जाता',
      practiceQuestionOf: 'सवाल',
      practiceTipLabel: 'मदद की सलाह:',
      practicePlaceholder: '"जवाब बोलें" दबाएं या यहाँ अपना अभ्यास जवाब लिखें...',
      practiceSpeakBtn: 'जवाब बोलें',
      practiceCheckBtn: 'अपना जवाब जांचें',
      practiceQuestions: [
        {
          id: 'q1',
          prompt: '30 सेकंड में अपना हुनर और दिन के कौन से घंटे काम के लिए खाली हैं, बताएं।',
          tip: 'कोई एक पक्का काम बताएं (सिलाई, हिसाब, हिंदी/मराठी बोलना) और अपने खाली घंटे बताएं।',
        },
        {
          id: 'q2',
          prompt:
            'घर की देखभाल के कारण 2 साल का गैप रहा। अब आप काम या बचत गट क्यों शुरू करना चाहती हैं?',
          tip: 'शांत होकर अपनी भरोसेमंदी, समय का ध्यान और पालना घर की व्यवस्था के बारे में बताएं।',
        },
        {
          id: 'q3',
          prompt: 'अगर कोई ग्राहक या अस्पताल आया व्यक्ति नाराज या परेशान हो, तो आप क्या करेंगी?',
          tip: 'शांत रहें, बात ध्यान से सुनें, समस्या लिखें और जरूरत पड़ने पर सीनियर को बताएं।',
        },
      ],
      practiceShortMsg:
        'अच्छी शुरुआत! अपने हुनर और खाली समय के बारे में 1–2 वाक्य और जोड़ें।',
      practiceGoodMsgPre: 'बहुत साफ़ और आत्मविश्वास भरा जवाब (',
      practiceGoodMsgPost:
        ' शब्द)! सलाह: आवाज़ शांत रखें और पूछने पर नजदीकी पालना घर की व्यवस्था बताएं।',
      mentorHelpsWith: 'किसमें मदद करती हैं:',
      mentorJoinBtn: '15 मिनट बात करें (वीडियो / ऑडियो)',
      mentorModalTitlePre: 'कॉल साथ:',
      mentorAudioOn: 'सिर्फ़ ऑडियो: चालू (कम डेटा)',
      mentorAudioSwitch: 'सिर्फ़ ऑडियो पर आएं',
    },
    partner: {
      eyebrow: 'B2B / B2G व NGO पार्टनर पोर्टल',
      titleStart: 'बिना-नाम नतीजे और ',
      titleAccent: 'जांची हुई सूची केंद्र।',
      subtitle:
        'जिला NHM, उमेद क्लस्टर, CSR पार्टनर्स, अस्पताल और रोजगार देने वालों के लिए — किसी महिला की निजी जानकारी लिए बिना असली असर देखें।',
      ringsEyebrow: 'लाइव बिना-नाम आंकड़े (कोई निजी जानकारी नहीं)',
      ringsTitleStart: 'किसी भी महिला को ट्रैक किए बिना ',
      ringsTitleAccent: 'सच्चे नतीजे।',
      lastSynced: 'आखिरी अपडेट:',
      ringLabels: {
        referralsTitle: 'जांचे हुए अस्पताल व काम के जुड़ाव पूरे',
        referralsSub: 'अस्पताल, PHC, जन औषधि व दिन की नौकरी',
        servicesTitle: 'सेवाएं व जन औषधि दाम की जांच',
        servicesSub: 'डॉक्टर, पिनकोड जांच व दवा बचत',
        pathwaysTitle: 'काम व ट्रेनिंग के रास्ते शुरू',
        pathwaysSub: 'काम परिचय कार्ड, बचत गट व RSETI',
        barriersTitle: 'मुश्किलें कम हुईं व फर्जी मेसेज रुके',
        scamsWord: 'मेसेज जांचे',
        barriersWord: 'मुश्किलें आसान हुईं',
      },
      inspectorTitle: 'डेटा सुरक्षा जांच (बाहर क्या जाता है देखें)',
      inspectorDesc:
        'फ़ोन से बाहर सिर्फ़ बिना-नाम की गिनती जाती है — कोई नाम, फ़ोन नंबर या सेहत का नोट कभी नहीं जाता।',
      inspectorJsonTitle: 'डेटाबेस में भेजा गया आखिरी बिना-नाम डेटा (JSON)',
      inspectorRuleNote:
        'डेटाबेस नियम से पक्का: नाम, फ़ोन, ईमेल, पता या सेहत वाले किसी भी डेटा को तुरंत रोक दिया जाता है।',
      inspectorEventsTitle: 'हाल की बिना-नाम जिला गिनती',
      submitBadge: 'पार्टनर मैप सूची प्रकाशक',
      submitTitle: 'तारीख और स्रोत के साथ अस्पताल, दवा दुकान, पालना घर या काम जोड़ें',
      submitDesc:
        'महिलाओं को किसी अकाउंट की जरूरत नहीं। सिर्फ़ जांचे हुए NGO, PHC, बचत गट और रोजगार देने वाले Google लॉगिन से पक्की जगह जोड़ सकते हैं।',
      signOutBtn: 'बाहर निकलें',
      googleSignInBtn: 'पार्टनर Google लॉगिन',
      signInPrompt:
        'मैप पर नई पक्की जगह जोड़ने के लिए ऊपर अपने जांचे हुए NGO, अस्पताल, ग्राम पंचायत या कंपनी के Google खाते से लॉगिन करें।',
      fieldName: 'जगह / काम का नाम *',
      fieldLayer: 'मैप विभाग *',
      fieldSubCat: 'प्रकार / शिफ्ट जानकारी *',
      fieldAddress: 'पूरा पता / पहचान *',
      fieldPincode: '6-अंक का पिनकोड *',
      fieldDistrict: 'जिला / ब्लॉक',
      fieldOpenHours: 'खुलने का समय',
      fieldCostTier: 'खर्च / शुल्क',
      fieldSource: 'पक्का सरकारी स्रोत *',
      fieldPhone: 'ऑफिस फ़ोन (जरूरी नहीं)',
      fieldMonthlyPay: 'महीने की पगार (रुपये)',
      publishingBtn: 'जगह जोड़ी जा रही है...',
      publishBtn: 'पक्की जानकारी लाइव मैप पर जोड़ें',
      errRequired: 'कृपया नाम, पता और पक्का सरकारी स्रोत भरें।',
      errPincode: 'कृपया सही 6-अंक का भारतीय पिनकोड डालें।',
      tiersEyebrow: 'टिकाऊ सामाजिक मॉडल',
      tiersTitleStart: 'महिलाओं के लिए हमेशा मुफ़्त। ',
      tiersTitleAccent: 'संस्थाओं के सहयोग से संचालित।',
      tiers: [
        {
          name: 'गाँव की महिलाओं व आशा कार्यकर्ताओं के लिए',
          price: '₹0 · हमेशा मुफ़्त',
          badge: 'कोई फीस नहीं · कोई विज्ञापन नहीं · डेटा नहीं बिकता',
          featured: false,
          points: [
            'निजी नोट्स, डॉक्टर तैयारी, जन औषधि दाम जांच व 5-लेयर मैप 100% मुफ़्त',
            'बोलकर काम परिचय, स्कैम सुरक्षा व महिला मेंटर कॉल 100% मुफ़्त',
            'किसी लॉगिन की जरूरत नहीं; निजी डेटा सिर्फ़ उपयोगकर्ता के फ़ोन पर रहता है',
          ],
        },
        {
          name: 'जिला / राज्य NHM व उमेद साझेदारी',
          price: 'संस्थागत अनुदान / SaaS',
          badge: 'CSR व पब्लिक हेल्थ तैयार',
          featured: true,
          points: [
            'बिना-नाम जिला डैशबोर्ड पर अस्पताल जुड़ाव, दवा बचत व आसान हुई राहों की गिनती',
            'आशा व आंगनवाड़ी हेल्प मोड और हिंदी/मराठी कम-डेटा उपयोग',
            'आयुष्मान आरोग्य मंदिर, पालना घर व RSETI केंद्रों की पक्की सूची',
          ],
        },
        {
          name: 'जांचे हुए रोजगार प्रदाता, अस्पताल व बचत गट संघ',
          price: 'जांची हुई नौकरी व वापसी सूची',
          badge: 'धोखाधड़ी-मुक्त जांचा हुआ',
          featured: false,
          points: [
            'पालना घर की दूरी और हाथ में बचने वाली पगार के साथ दिन की नौकरी दिखाएं',
            'बिना-फीस वादे का बैज महिलाओं को WhatsApp नौकरी ठगी से बचाता है',
            'आसान 1-पेज काम परिचय कार्ड और RSETI प्रशिक्षित महिलाओं से सीधा जुड़ाव',
          ],
        },
      ],
    },
  },
};
