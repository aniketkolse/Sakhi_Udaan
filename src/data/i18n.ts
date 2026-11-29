import type { LanguageCode } from '../../shared/types';

export interface UiStrings {
  brandName: string;
  pageTitle: string;
  brandFooterLine1: string;
  brandFooterLine2: string;
  brandPartnerLine1: string;
  brandPartnerLine2: string;
  brandPrintSubtitle: string;
  privacyBanner: string;
  emergencyBtn: string;
  emergencyModalTitle: string;
  emergencyModalCloseAria: string;
  emergencyModalWarning: string;
  emergencyCallLabel: string;
  liteModeLabel: string;
  liteModeOnLabel: string;
  quickHideLabel: string;
  quickHideMobileLabel: string;
  quickHideTitle: string;
  partnerPortalLabel: string;
  navHome: string;
  navDoctorsCategory: string;
  navCareerCategory: string;
  navSakhiAi: string;
  navMapCategory: string;
  navVault: string;
  navAsk: string;
  navMap: string;
  navWork: string;
  subDoctorsPrep: string;
  subDoctorsPrepHint: string;
  subDoctorsVideo: string;
  subDoctorsVideoHint: string;
  subDoctorsMedicine: string;
  subDoctorsMedicineHint: string;
  subDoctorsNotes: string;
  subDoctorsNotesHint: string;
  subCareerKaam: string;
  subCareerKaamHint: string;
  subCareerSchemes: string;
  subCareerSchemesHint: string;
  subCareerScam: string;
  subCareerScamHint: string;
  subCareerMentors: string;
  subCareerMentorsHint: string;
  subMapAll: string;
  subMapClinics: string;
  subMapMedicines: string;
  subMapWork: string;
  subMapChildcare: string;
  subMapTraining: string;
  mapLegendNearby: string;
  mapLegendSelected: string;
  mapAreaAll: string;
  mapAreaPcmc: string;
  mapAreaPune: string;
  mapAreaRural: string;
  dockCare: string;
  dockAsk: string;
  dockAi: string;
  dockMap: string;
  dockWork: string;
  dockMicAria: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroHelperCta: string;
  demoPersonaBtn: string;
  demoLoadedNotice: string;
  guestBannerText: string;
  guestWipeBtn: string;
  homeChooseTitle: string;
  homeChooseAccent: string;
  homeChooseSub: string;
  homeDoctorCardDesc: string;
  homeCareerCardDesc: string;
  homeMapStripTitle: string;
  homeMapStripSub: string;
  homeMapStripCta: string;
  homeStoriesTitle: string;
  homeStoriesAccent: string;
  voiceSpeak: string;
  voiceListening: string;
  audioListen: string;
  audioStop: string;
  verifiedSourceLabel: string;
  lastUpdatedLabel: string;
  mapsQuotaNotice: string;
  mapsQuotaLink: string;
  errorTitle: string;
  errorBody: string;
  errorReloadBtn: string;
  footerDigestTitle: string;
  footerDigestDesc: string;
  footerDigestJoined: string;
  footerDigestPlaceholder: string;
  footerDigestBtn: string;
  footerColCare: string;
  footerColWork: string;
  footerColHelplines: string;
  footerLinkVault: string;
  footerLinkShield: string;
  footerLinkDoctors: string;
  footerLinkMedicines: string;
  footerLinkMap: string;
  footerLinkKaam: string;
  footerLinkScam: string;
  footerLinkPartner: string;
  footerHelplines: {
    h112: string;
    h181: string;
    h104: string;
    h14416: string;
    h1930: string;
  };
  footerEscPrefix: string;
  footerEscSuffix: string;
  toastSavedLocally: string;
  toastDoctorQuestionsSaved: string;
  toastReminderAdded: string;
  toastKaamSaved: string;
  toastDemoLoaded: string;
  toastGuestActive: string;
  toastGuestWiped: string;
  toastPinEnabled: string;
  toastPinRemoved: string;
  toastAllWiped: string;
  speechUnsupported: string;
  speechMicBlocked: string;
  speechTryAgain: string;
  speechStartError: string;
  helplineNames: Record<'112' | '181' | '104' | '14416', { name: string; description: string }>;
}

export const UI_STRINGS: Record<LanguageCode, UiStrings> = {
  en: {
    brandName: 'Sakhi Udaan',
    pageTitle: 'Sakhi Udaan — Health, Doctors & Local Work for Women',
    brandFooterLine1: 'Health & Doctors',
    brandFooterLine2: 'Career & Local Work',
    brandPartnerLine1: 'Verified Network',
    brandPartnerLine2: 'Zero-PII Partner Hub',
    brandPrintSubtitle: 'Private Phone Summary',
    privacyBanner: '100% Free · No Login · Notes stay private on your phone',
    emergencyBtn: 'Emergency 112 / 181',
    emergencyModalTitle: '24x7 Free India Emergency Helplines',
    emergencyModalCloseAria: 'Close emergency helplines',
    emergencyModalWarning:
      'If you or someone with you has heavy bleeding, chest pain, fainting, high fever during or after pregnancy, or feels unsafe, call a helpline below right away.',
    emergencyCallLabel: 'Call',
    liteModeLabel: 'Low Data',
    liteModeOnLabel: 'Low Data: ON',
    quickHideLabel: 'Hide Screen (Esc)',
    quickHideMobileLabel: 'Hide',
    quickHideTitle: 'Hide screen quickly (Press Esc)',
    partnerPortalLabel: 'Partners',
    navHome: 'Home',
    navDoctorsCategory: 'Doctors & Health',
    navCareerCategory: 'Career & Work',
    navSakhiAi: 'Sakhi AI',
    navMapCategory: 'Nearby Map',
    navVault: 'My Health Notes',
    navAsk: 'Doctors & Health',
    navMap: 'Nearby Map',
    navWork: 'Career & Work',
    subDoctorsPrep: 'Prepare Doctor Questions',
    subDoctorsPrepHint: 'Speak your concern & get questions to ask a doctor',
    subDoctorsVideo: 'Talk to a Doctor (Video / Audio)',
    subDoctorsVideoHint: 'Verified female doctors & free eSanjeevani link',
    subDoctorsMedicine: 'Low-Cost Medicines',
    subDoctorsMedicineHint: 'Check Jan Aushadhi prices & save up to 80%',
    subDoctorsNotes: 'My Private Health Notes',
    subDoctorsNotesHint: 'Save checkups, reminders & lock with 4-digit PIN',
    subCareerKaam: '60-Sec Work Card (Kaam Parichay)',
    subCareerKaamHint: 'Speak your skills to build a WhatsApp work card',
    subCareerSchemes: 'Govt Schemes & Bachat Gat',
    subCareerSchemesHint: 'SHG funds, Mudra loans & free RSETI courses',
    subCareerScam: 'Check Fake Job Message',
    subCareerScamHint: 'Paste any WhatsApp offer to spot fee or OTP scams',
    subCareerMentors: 'Talk to Women Mentors',
    subCareerMentorsHint: 'Free guidance & voice interview practice',
    subMapAll: 'All Nearby Places',
    subMapClinics: 'Hospitals & Clinics (PHC)',
    subMapMedicines: 'Jan Aushadhi & Pharmacies',
    subMapWork: 'Safe Local Daytime Work',
    subMapChildcare: 'Anganwadi & Palna Childcare',
    subMapTraining: 'Free Training Centers (RSETI)',
    mapLegendNearby: 'Nearby place',
    mapLegendSelected: 'Selected place',
    mapAreaAll: 'All Pune & Pimpri',
    mapAreaPcmc: 'Pimpri-Chinchwad',
    mapAreaPune: 'Pune City',
    mapAreaRural: 'Mulshi / Rural',
    dockCare: 'Notes',
    dockAsk: 'Doctors',
    dockAi: 'Sakhi AI',
    dockMap: 'Map',
    dockWork: 'Career',
    dockMicAria: 'Talk to Sakhi AI now',
    heroTitleStart: 'Trusted doctors and local work, made ',
    heroTitleAccent: 'simple.',
    heroSubtitle:
      'Speak in Marathi, Hindi, or English. Prepare for doctor visits, save on medicines, and find safe daytime work near your village.',
    heroPrimaryCta: 'Doctors & Health',
    heroSecondaryCta: 'Career & Work',
    heroHelperCta: 'ASHA Helper Mode',
    demoPersonaBtn: 'Try Demo: Sunita Tai',
    demoLoadedNotice: 'Demo active: Sunita Tai (Mulshi, 412108)',
    guestBannerText: 'ASHA Helper Mode is ON — nothing is saved on this phone',
    guestWipeBtn: 'Finish & Clear',
    homeChooseTitle: 'How can we help you ',
    homeChooseAccent: 'today?',
    homeChooseSub: 'Tap any option below. No account needed, and your private notes never leave this phone.',
    homeDoctorCardDesc: 'Talk to verified doctors, check cheap generic medicines, and keep your health notes safe.',
    homeCareerCardDesc: 'Make your work card by speaking, explore Bachat Gat schemes, and check fake job messages.',
    homeMapStripTitle: 'Find verified places near your village',
    homeMapStripSub: 'See clinics, Jan Aushadhi pharmacies, daytime work, childcare, and free training on one easy map.',
    homeMapStripCta: 'Open Nearby Map',
    homeStoriesTitle: 'Trusted by women across ',
    homeStoriesAccent: 'rural Maharashtra.',
    voiceSpeak: 'Speak',
    voiceListening: 'Listening...',
    audioListen: 'Listen',
    audioStop: 'Stop Audio',
    verifiedSourceLabel: 'Verified Source',
    lastUpdatedLabel: 'Updated',
    mapsQuotaNotice:
      'Google Maps daily limit was reached. Switched cleanly to the offline Village Map & List View.',
    mapsQuotaLink: 'Check Maps Quota',
    errorTitle: 'Sakhi Udaan paused safely',
    errorBody:
      'Your local health notes remain safely on this phone. Please reload to continue.',
    errorReloadBtn: 'Reload Sakhi Udaan',
    footerDigestTitle: 'Village & ASHA Updates',
    footerDigestDesc:
      'Get verified Jan Aushadhi updates, RSETI training dates, and Palna childcare openings.',
    footerDigestJoined:
      'Saved — we never store personal contact info in cloud health tables.',
    footerDigestPlaceholder: 'Partner or NGO email',
    footerDigestBtn: 'Join',
    footerColCare: 'Doctors & Health',
    footerColWork: 'Career & Work',
    footerColHelplines: '24x7 Free Helplines',
    footerLinkVault: 'My Private Health Notes',
    footerLinkShield: 'Prepare Doctor Questions',
    footerLinkDoctors: 'Talk to a Doctor',
    footerLinkMedicines: 'Low-Cost Medicines',
    footerLinkMap: 'Nearby Places Map',
    footerLinkKaam: '60-Sec Work Card',
    footerLinkScam: 'Check Fake Job Message',
    footerLinkPartner: 'Partner Portal',
    footerHelplines: {
      h112: '112 — Police / Ambulance',
      h181: '181 — Women Helpline',
      h104: '104 — Free Health Advice',
      h14416: '14416 — Mental Wellness',
      h1930: '1930 — Cyber Fraud Help',
    },
    footerEscPrefix: 'Press',
    footerEscSuffix: 'anytime to quickly hide your screen.',
    toastSavedLocally: 'Saved safely on this phone only.',
    toastDoctorQuestionsSaved: 'Doctor questions saved in your private notes.',
    toastReminderAdded: 'Reminder added on this phone.',
    toastKaamSaved: 'Work card saved on this phone.',
    toastDemoLoaded: 'Demo loaded: Sunita Tai (Mulshi Village, 412108).',
    toastGuestActive: 'ASHA Helper Mode is on — nothing is saved on this phone.',
    toastGuestWiped: 'Helper session cleared cleanly.',
    toastPinEnabled: '4-digit PIN lock turned on.',
    toastPinRemoved: 'PIN lock removed.',
    toastAllWiped: 'All private notes wiped from this phone.',
    speechUnsupported:
      'Voice typing is not supported in this browser. Please type below or open in Chrome.',
    speechMicBlocked: 'Mic permission is off. Please allow mic access or type below.',
    speechTryAgain: 'Could not hear clearly. Please tap Speak again or type.',
    speechStartError: 'Could not start microphone on this phone.',
    helplineNames: {
      '112': {
        name: 'Emergency Police & Ambulance',
        description: '24x7 Police, Ambulance & Immediate Safety Help',
      },
      '181': {
        name: 'Women Helpline (Mission Shakti)',
        description: '24x7 Confidential Women Safety & Sakhi Centre',
      },
      '104': {
        name: 'Government Health Helpline',
        description: 'Free Maternal, Anemia, Nutrition & PHC Guidance',
      },
      '14416': {
        name: 'Tele-MANAS Mental Wellness',
        description: 'Free 24x7 Counselling in Marathi, Hindi & English',
      },
    },
  },
  mr: {
    brandName: 'सखी उडान',
    pageTitle: 'सखी उडान — डॉक्टर, आरोग्य आणि गावाजवळचे काम',
    brandFooterLine1: 'डॉक्टर व आरोग्य',
    brandFooterLine2: 'काम व कमाईच्या संधी',
    brandPartnerLine1: 'तपासलेले नेटवर्क',
    brandPartnerLine2: 'विना-नाव पार्टनर केंद्र',
    brandPrintSubtitle: 'फक्त फोनवरील सुरक्षित माहिती',
    privacyBanner: 'पूर्णपणे मोफत · लॉगिन नाही · तुमच्या नोंदी फक्त याच फोनवर राहतात',
    emergencyBtn: 'तातडीची मदत 112 / 181',
    emergencyModalTitle: '24 तास मोफत सरकारी मदत नंबर',
    emergencyModalCloseAria: 'मदत नंबर बंद करा',
    emergencyModalWarning:
      'तुम्हाला किंवा तुमच्या सोबतच्या महिलेला जास्त रक्तस्त्राव, छातीत दुखणे, चक्कर येणे, गरोदरपणात किंवा बाळंतपणानंतर जास्त ताप, किंवा घरात धोका वाटल्यास लगेच खालील नंबरवर फोन करा.',
    emergencyCallLabel: 'कॉल करा',
    liteModeLabel: 'कमी डेटा',
    liteModeOnLabel: 'कमी डेटा: चालू',
    quickHideLabel: 'स्क्रीन लपवा (Esc)',
    quickHideMobileLabel: 'लपवा',
    quickHideTitle: 'लगेच साधी स्क्रीन दाखवा (Esc दाबा)',
    partnerPortalLabel: 'पार्टनर',
    navHome: 'होम',
    navDoctorsCategory: 'डॉक्टर व आरोग्य',
    navCareerCategory: 'काम व करियर',
    navSakhiAi: 'सखी AI',
    navMapCategory: 'जवळचा नकाशा',
    navVault: 'माझ्या आरोग्य नोंदी',
    navAsk: 'डॉक्टर व आरोग्य',
    navMap: 'जवळचा नकाशा',
    navWork: 'काम व करियर',
    subDoctorsPrep: 'डॉक्टरांचे प्रश्न तयार करा',
    subDoctorsPrepHint: 'बोलून सांगा व डॉक्टरला काय विचारायचे ते मिळवा',
    subDoctorsVideo: 'डॉक्टरांशी बोला (व्हिडिओ / ऑडिओ)',
    subDoctorsVideoHint: 'महिला डॉक्टर आणि मोफत eSanjeevani सल्ला',
    subDoctorsMedicine: 'स्वस्त औषधे (जन औषधी)',
    subDoctorsMedicineHint: 'गोळ्यांचे दर तपासा आणि 80% पर्यंत वाचवा',
    subDoctorsNotes: 'माझ्या खाजगी आरोग्य नोंदी',
    subDoctorsNotesHint: 'तपासण्या व आठवणी जपा, 4-अंकी लॉक लावा',
    subCareerKaam: '60-सेकंद काम कार्ड (काम परिचय)',
    subCareerKaamHint: 'तुमची कौशल्ये बोलून WhatsApp काम कार्ड बनवा',
    subCareerSchemes: 'सरकारी योजना व बचत गट',
    subCareerSchemesHint: 'बचत गट मदत, मुद्रा कर्ज व मोफत प्रशिक्षण',
    subCareerScam: 'फसवा जॉब मेसेज तपासा',
    subCareerScamHint: 'पैसे किंवा OTP मागणारे फसवे मेसेज ओळखा',
    subCareerMentors: 'महिला मार्गदर्शकांशी बोला',
    subCareerMentorsHint: 'मोफत सल्ला आणि बोलून मुलाखतीचा सराव',
    subMapAll: 'सर्व जवळची ठिकाणे',
    subMapClinics: 'दवाखाने व प्राथमिक आरोग्य केंद्र',
    subMapMedicines: 'जन औषधी व मेडिकल',
    subMapWork: 'गावाजवळचे सुरक्षित दिवसाचे काम',
    subMapChildcare: 'अंगणवाडी व पाळणाघर',
    subMapTraining: 'मोफत प्रशिक्षण केंद्र (RSETI)',
    mapLegendNearby: 'जवळचे ठिकाण',
    mapLegendSelected: 'निवडलेले ठिकाण',
    mapAreaAll: 'संपूर्ण पुणे व पिंपरी',
    mapAreaPcmc: 'पिंपरी-चिंचवड',
    mapAreaPune: 'पुणे शहर',
    mapAreaRural: 'मुळशी / ग्रामीण',
    dockCare: 'नोंदी',
    dockAsk: 'डॉक्टर',
    dockAi: 'सखी AI',
    dockMap: 'नकाशा',
    dockWork: 'काम',
    dockMicAria: 'सखी AI शी बोला',
    heroTitleStart: 'भरवशाचे डॉक्टर आणि गावाजवळचे काम, अगदी ',
    heroTitleAccent: 'सोप्या भाषेत.',
    heroSubtitle:
      'मराठी, हिंदी किंवा इंग्रजीत बोला. डॉक्टरांची तयारी करा, स्वस्त औषधे शोधा आणि घराजवळ सुरक्षित दिवसाचे काम मिळवा.',
    heroPrimaryCta: 'डॉक्टर व आरोग्य',
    heroSecondaryCta: 'काम व करियर',
    heroHelperCta: 'आशा मदत मोड',
    demoPersonaBtn: 'डेमो पहा: सुनीता ताई',
    demoLoadedNotice: 'डेमो सुरू: सुनीता ताई (मुळशी, 412108)',
    guestBannerText: 'आशा मदत मोड चालू आहे — फोनवर काहीही साठवले जात नाही',
    guestWipeBtn: 'काम झाले — साफ करा',
    homeChooseTitle: 'आज तुम्हाला कशाची मदत ',
    homeChooseAccent: 'हवी आहे?',
    homeChooseSub: 'खालील कोणताही पर्याय निवडा. लॉगिनची गरज नाही आणि तुमच्या नोंदी फक्त याच फोनवर राहतात.',
    homeDoctorCardDesc: 'खऱ्या डॉक्टरांशी बोला, स्वस्त जन औषधी गोळ्या शोधा आणि स्वतःच्या आरोग्य नोंदी सुरक्षित ठेवा.',
    homeCareerCardDesc: 'बोलून काम कार्ड तयार करा, बचत गट व सरकारी योजना पहा आणि फसवे मेसेज तपासा.',
    homeMapStripTitle: 'तुमच्या गावाजवळची खरी ठिकाणे शोधा',
    homeMapStripSub: 'दवाखाने, जन औषधी, दिवसाचे काम, पाळणाघर आणि मोफत प्रशिक्षण केंद्र एकाच सोप्या नकाशावर पहा.',
    homeMapStripCta: 'नकाशा उघडा',
    homeStoriesTitle: 'महाराष्ट्रातील महिलांचा ',
    homeStoriesAccent: 'विश्वास.',
    voiceSpeak: 'बोला',
    voiceListening: 'ऐकत आहे...',
    audioListen: 'ऐका',
    audioStop: 'थांबवा',
    verifiedSourceLabel: 'खरी सरकारी माहिती',
    lastUpdatedLabel: 'अपडेट',
    mapsQuotaNotice:
      'Google मॅपची आजची मर्यादा संपली आहे. त्यामुळे गावाचा साधा नकाशा सुरू केला आहे.',
    mapsQuotaLink: 'मॅप माहिती पहा',
    errorTitle: 'सखी उडान सुरक्षितपणे थांबले आहे',
    errorBody: 'तुमच्या आरोग्य नोंदी याच फोनवर सुरक्षित आहेत. कृपया पेज पुन्हा उघडा.',
    errorReloadBtn: 'पुन्हा उघडा',
    footerDigestTitle: 'गाव व आशा आरोग्य माहिती',
    footerDigestDesc: 'जन औषधी केंद्र, RSETI प्रशिक्षण आणि पाळणाघराची नवीन माहिती मिळवा.',
    footerDigestJoined: 'नोंद झाली आहे — आम्ही कोणतीही खाजगी माहिती सर्व्हरवर ठेवत नाही.',
    footerDigestPlaceholder: 'पार्टनर किंवा NGO ईमेल',
    footerDigestBtn: 'जोडा',
    footerColCare: 'डॉक्टर व आरोग्य',
    footerColWork: 'काम व करियर',
    footerColHelplines: '24 तास मोफत मदत नंबर',
    footerLinkVault: 'माझ्या आरोग्य नोंदी',
    footerLinkShield: 'डॉक्टरांचे प्रश्न तयार करा',
    footerLinkDoctors: 'डॉक्टरांशी बोला',
    footerLinkMedicines: 'स्वस्त जन औषधी',
    footerLinkMap: 'जवळचा नकाशा',
    footerLinkKaam: '60-सेकंद काम कार्ड',
    footerLinkScam: 'फसवा मेसेज तपासा',
    footerLinkPartner: 'पार्टनर पोर्टल',
    footerHelplines: {
      h112: '112 — पोलीस / अ‍ॅम्ब्युलन्स',
      h181: '181 — महिला मदत नंबर',
      h104: '104 — सरकारी आरोग्य सल्ला',
      h14416: '14416 — मन स्वास्थ्य सल्ला',
      h1930: '1930 — ऑनलाइन फसवणूक मदत',
    },
    footerEscPrefix: 'कधीही',
    footerEscSuffix: 'दाबा आणि लगेच स्क्रीन लपवा.',
    toastSavedLocally: 'फक्त तुमच्या याच फोनवर सुरक्षित ठेवले.',
    toastDoctorQuestionsSaved: 'डॉक्टरांचे प्रश्न खाजगी नोंदीत जपले.',
    toastReminderAdded: 'आठवण फोनवर जोडली.',
    toastKaamSaved: 'काम कार्ड फोनवर सुरक्षित ठेवले.',
    toastDemoLoaded: 'सुनीता ताईंचा डेमो सुरू (मुळशी गाव, 412108).',
    toastGuestActive: 'आशा मदत मोड चालू — फोनवर काहीही साठवले जाणार नाही.',
    toastGuestWiped: 'मदत सत्र साफ केले.',
    toastPinEnabled: '4-अंकी पिन लॉक सुरू केले.',
    toastPinRemoved: 'पिन लॉक काढले.',
    toastAllWiped: 'या फोनवरील सर्व खाजगी नोंदी पुसल्या गेल्या.',
    speechUnsupported:
      'या ब्राउझरमध्ये बोलून टाइप करणे चालत नाही. खाली टाइप करा किंवा Chrome वापरा.',
    speechMicBlocked: 'माइकची परवानगी बंद आहे. कृपया परवानगी द्या किंवा खाली टाइप करा.',
    speechTryAgain: 'नीट ऐकू आले नाही. कृपया पुन्हा "बोला" दाबा किंवा टाइप करा.',
    speechStartError: 'या फोनवर माइक सुरू करता आला नाही.',
    helplineNames: {
      '112': {
        name: 'पोलीस व अ‍ॅम्ब्युलन्स मदत',
        description: '24 तास पोलीस, अ‍ॅम्ब्युलन्स आणि तात्काळ सुरक्षा मदत',
      },
      '181': {
        name: 'महिला मदत नंबर (मिशन शक्ती)',
        description: '24 तास महिला सुरक्षा आणि सखी वन स्टॉप सेंटर मदत',
      },
      '104': {
        name: 'सरकारी आरोग्य मदत नंबर',
        description: 'आईची काळजी, रक्तवाढ आणि दवाखाना माहिती (मोफत)',
      },
      '14416': {
        name: 'Tele-MANAS मन स्वास्थ्य सेवा',
        description: 'मराठी, हिंदी आणि इंग्रजीतून 24 तास मोफत सल्ला',
      },
    },
  },
  hi: {
    brandName: 'सखी उड़ान',
    pageTitle: 'सखी उड़ान — डॉक्टर, सेहत और गाँव के पास काम',
    brandFooterLine1: 'डॉक्टर और सेहत',
    brandFooterLine2: 'काम और कमाई के मौके',
    brandPartnerLine1: 'जांचा हुआ नेटवर्क',
    brandPartnerLine2: 'बिना-नाम पार्टनर केंद्र',
    brandPrintSubtitle: 'सिर्फ़ फ़ोन पर सुरक्षित जानकारी',
    privacyBanner: 'पूरी तरह मुफ़्त · बिना लॉगिन · आपके नोट्स सिर्फ़ इसी फ़ोन पर रहते हैं',
    emergencyBtn: 'तुरंत मदद 112 / 181',
    emergencyModalTitle: '24 घंटे मुफ़्त सरकारी मदद नंबर',
    emergencyModalCloseAria: 'मदद नंबर बंद करें',
    emergencyModalWarning:
      'यदि आपको या आपके साथ की महिला को तेज खून आना, सीने में दर्द, बेहोशी, गर्भावस्था या डिलीवरी के बाद तेज बुखार, या कोई खतरा लगे तो तुरंत नीचे दिए नंबर पर कॉल करें।',
    emergencyCallLabel: 'कॉल करें',
    liteModeLabel: 'कम डेटा',
    liteModeOnLabel: 'कम डेटा: चालू',
    quickHideLabel: 'स्क्रीन छिपाएं (Esc)',
    quickHideMobileLabel: 'छिपाएं',
    quickHideTitle: 'तुरंत सादी स्क्रीन दिखाएं (Esc दबाएं)',
    partnerPortalLabel: 'पार्टनर',
    navHome: 'होम',
    navDoctorsCategory: 'डॉक्टर व सेहत',
    navCareerCategory: 'काम व करियर',
    navSakhiAi: 'सखी AI',
    navMapCategory: 'पास का नक्शा',
    navVault: 'मेरे सेहत नोट्स',
    navAsk: 'डॉक्टर व सेहत',
    navMap: 'पास का नक्शा',
    navWork: 'काम व करियर',
    subDoctorsPrep: 'डॉक्टर के सवाल तैयार करें',
    subDoctorsPrepHint: 'बोलकर बताएं और डॉक्टर से पूछने के सवाल पाएं',
    subDoctorsVideo: 'डॉक्टर से बात करें (वीडियो / ऑडियो)',
    subDoctorsVideoHint: 'महिला डॉक्टर और मुफ़्त eSanjeevani सलाह',
    subDoctorsMedicine: 'सस्ती दवाइयां (जन औषधि)',
    subDoctorsMedicineHint: 'दवाओं के दाम देखें और 80% तक बचाएं',
    subDoctorsNotes: 'मेरे निजी सेहत नोट्स',
    subDoctorsNotesHint: 'जांच व यादें सुरक्षित रखें, 4-अंक का लॉक लगाएं',
    subCareerKaam: '60-सेकंड काम कार्ड (काम परिचय)',
    subCareerKaamHint: 'अपना हुनर बोलकर WhatsApp काम कार्ड बनाएं',
    subCareerSchemes: 'सरकारी योजनाएं व बचत गट',
    subCareerSchemesHint: 'स्वयं सहायता समूह, मुद्रा लोन और मुफ़्त कोर्स',
    subCareerScam: 'फर्जी जॉब मेसेज जांचें',
    subCareerScamHint: 'पैसे या OTP मांगने वाले नकली मेसेज पहचानें',
    subCareerMentors: 'महिला मेंटर से बात करें',
    subCareerMentorsHint: 'मुफ़्त मार्गदर्शन और बोलकर इंटरव्यू अभ्यास',
    subMapAll: 'सभी नज़दीकी जगहें',
    subMapClinics: 'अस्पताल और क्लिनिक (PHC)',
    subMapMedicines: 'जन औषधि और मेडिकल',
    subMapWork: 'गाँव के पास सुरक्षित दिन का काम',
    subMapChildcare: 'आंगनवाड़ी और पालना घर',
    subMapTraining: 'मुफ़्त ट्रेनिंग सेंटर (RSETI)',
    mapLegendNearby: 'पास की जगह',
    mapLegendSelected: 'चुनी हुई जगह',
    mapAreaAll: 'पूरा पुणे व पिंपरी',
    mapAreaPcmc: 'पिंपरी-चिंचवड',
    mapAreaPune: 'पुणे शहर',
    mapAreaRural: 'मुलशी / ग्रामीण',
    dockCare: 'नोट्स',
    dockAsk: 'डॉक्टर',
    dockAi: 'सखी AI',
    dockMap: 'नक्शा',
    dockWork: 'काम',
    dockMicAria: 'सखी AI से बात करें',
    heroTitleStart: 'भरोसेमंद डॉक्टर और गाँव के पास काम, अब बेहद ',
    heroTitleAccent: 'आसान।',
    heroSubtitle:
      'मराठी, हिंदी या अंग्रेज़ी में बोलें। डॉक्टर से मिलने की तैयारी करें, सस्ती दवाइयां खोजें और घर के पास सुरक्षित दिन का काम पाएं।',
    heroPrimaryCta: 'डॉक्टर व सेहत',
    heroSecondaryCta: 'काम व करियर',
    heroHelperCta: 'आशा हेल्प मोड',
    demoPersonaBtn: 'डेमो देखें: सुनीता ताई',
    demoLoadedNotice: 'डेमो चालू: सुनीता ताई (मुलशी, 412108)',
    guestBannerText: 'आशा हेल्प मोड चालू है — इस फ़ोन पर कुछ सेव नहीं होगा',
    guestWipeBtn: 'काम पूरा — साफ़ करें',
    homeChooseTitle: 'आज आपको किस चीज़ में मदद ',
    homeChooseAccent: 'चाहिए?',
    homeChooseSub: 'नीचे कोई भी विकल्प चुनें। लॉगिन की ज़रूरत नहीं और आपके नोट्स सिर्फ़ इसी फ़ोन पर रहते हैं।',
    homeDoctorCardDesc: 'असली डॉक्टर से बात करें, सस्ती जन औषधि दवाइयां देखें और अपने सेहत नोट्स सुरक्षित रखें।',
    homeCareerCardDesc: 'बोलकर अपना काम कार्ड बनाएं, बचत गट व सरकारी योजनाएं देखें और फर्जी जॉब मेसेज जांचें।',
    homeMapStripTitle: 'अपने गाँव के पास भरोसेमंद जगहें खोजें',
    homeMapStripSub: 'अस्पताल, जन औषधि, दिन का काम, पालना घर और मुफ़्त ट्रेनिंग सेंटर एक ही आसान नक्शे पर देखें।',
    homeMapStripCta: 'नक्शा खोलें',
    homeStoriesTitle: 'महाराष्ट्र की महिलाओं का ',
    homeStoriesAccent: 'भरोसा।',
    voiceSpeak: 'बोलें',
    voiceListening: 'सुन रहे हैं...',
    audioListen: 'सुनें',
    audioStop: 'रोकें',
    verifiedSourceLabel: 'पक्की सरकारी जानकारी',
    lastUpdatedLabel: 'अपडेट',
    mapsQuotaNotice:
      'Google मैप की आज की सीमा पूरी हो गई है। इसलिए गाँव का आसान नक्शा चालू कर दिया गया है।',
    mapsQuotaLink: 'मैप जानकारी देखें',
    errorTitle: 'सखी उड़ान सुरक्षित रूप से रुका है',
    errorBody: 'आपके निजी नोट्स इसी फ़ोन पर सुरक्षित हैं। कृपया पेज दोबारा खोलें।',
    errorReloadBtn: 'दोबारा खोलें',
    footerDigestTitle: 'गाँव व आशा अपडेट्स',
    footerDigestDesc: 'जन औषधि केंद्र, RSETI ट्रेनिंग और पालना घर की नई जानकारी पाएं।',
    footerDigestJoined: 'नोट कर लिया गया — हम कोई निजी जानकारी सर्वर पर नहीं रखते।',
    footerDigestPlaceholder: 'पार्टनर या NGO ईमेल',
    footerDigestBtn: 'जुड़ें',
    footerColCare: 'डॉक्टर व सेहत',
    footerColWork: 'काम व करियर',
    footerColHelplines: '24 घंटे मुफ़्त मदद नंबर',
    footerLinkVault: 'मेरे निजी सेहत नोट्स',
    footerLinkShield: 'डॉक्टर के सवाल तैयार करें',
    footerLinkDoctors: 'डॉक्टर से बात करें',
    footerLinkMedicines: 'सस्ती जन औषधि',
    footerLinkMap: 'पास का नक्शा',
    footerLinkKaam: '60-सेकंड काम कार्ड',
    footerLinkScam: 'फर्जी मेसेज जांचें',
    footerLinkPartner: 'पार्टनर पोर्टल',
    footerHelplines: {
      h112: '112 — पुलिस / एम्बुलेंस',
      h181: '181 — महिला हेल्पलाइन',
      h104: '104 — सरकारी सेहत सलाह',
      h14416: '14416 — मन की बात व सलाह',
      h1930: '1930 — ऑनलाइन ठगी मदद',
    },
    footerEscPrefix: 'कभी भी',
    footerEscSuffix: 'दबाएं और तुरंत स्क्रीन छिपाएं।',
    toastSavedLocally: 'सिर्फ़ आपके इसी फ़ोन पर सुरक्षित सेव हो गया।',
    toastDoctorQuestionsSaved: 'डॉक्टर से पूछने वाले सवाल निजी नोट्स में सेव हो गए।',
    toastReminderAdded: 'रिमाइंडर फ़ोन पर जुड़ गया।',
    toastKaamSaved: 'काम कार्ड फ़ोन पर सेव हो गया।',
    toastDemoLoaded: 'सुनीता ताई का डेमो चालू (मुलशी गाँव, 412108)।',
    toastGuestActive: 'आशा हेल्प मोड चालू — फ़ोन पर कुछ सेव नहीं होगा।',
    toastGuestWiped: 'हेल्प सेशन साफ़ कर दिया गया।',
    toastPinEnabled: '4-अंक का पिन लॉक चालू हो गया।',
    toastPinRemoved: 'पिन लॉक हटाया गया।',
    toastAllWiped: 'इस फ़ोन से सभी निजी नोट्स मिटा दिए गए।',
    speechUnsupported:
      'इस ब्राउज़र में बोलकर टाइप करना उपलब्ध नहीं है। नीचे लिखें या Chrome खोलें।',
    speechMicBlocked: 'माइक की अनुमति बंद है। कृपया माइक चालू करें या नीचे लिखें।',
    speechTryAgain: 'साफ़ सुनाई नहीं दिया। कृपया फिर से "बोलें" दबाएं या लिखें।',
    speechStartError: 'इस फ़ोन पर माइक चालू नहीं हो सका।',
    helplineNames: {
      '112': {
        name: 'पुलिस व एम्बुलेंस मदद',
        description: '24 घंटे पुलिस, एम्बुलेंस और तुरंत सुरक्षा सहायता',
      },
      '181': {
        name: 'महिला हेल्पलाइन (मिशन शक्ति)',
        description: '24 घंटे महिला सुरक्षा और सखी वन स्टॉप सेंटर मदद',
      },
      '104': {
        name: 'सरकारी स्वास्थ्य हेल्पलाइन',
        description: 'माँ की देखभाल, खून की कमी और अस्पताल जानकारी (मुफ़्त)',
      },
      '14416': {
        name: 'Tele-MANAS मानसिक स्वास्थ्य सेवा',
        description: 'मराठी, हिंदी और अंग्रेज़ी में 24 घंटे मुफ़्त सलाह',
      },
    },
  },
};
