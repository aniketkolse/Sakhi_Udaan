import type { ActiveTab, LanguageCode, LifeStageKey } from '../../shared/types';

export interface HomeStrings {
  heroBadge: string;
  activeProfilePrefix: string;
  demoSubnote: string;
  section2TitleStart: string;
  section2TitleAccent: string;
  section2Subtitle: string;
  lifeStageCards: Array<{
    stage: LifeStageKey;
    targetTab: ActiveTab;
    dotColor: string;
    title: string;
    caption: string;
  }>;
  newServiceCards: Array<{
    badge: string;
    title: string;
    caption: string;
    targetTab: ActiveTab;
  }>;
  section3TitleStart: string;
  section3TitleAccent: string;
  section3Subtitle: string;
  bento1Title: string;
  bento1Chips: string[];
  bento1Cta: string;
  bento2Title: string;
  bento2Tags: string[];
  bento2Cta: string;
  bento3Title: string;
  bento3Tags: string[];
  bento3Cta: string;
  section4TitleStart: string;
  section4TitleAccent: string;
  section4Cta: string;
  outcomeSavingsEmphasis: string;
  outcomeSavingsDetail: string;
  outcomeReferralsEmphasis: string;
  outcomeReferralsDetail: string;
  outcomePathwaysEmphasis: string;
  outcomePathwaysDetail: string;
  outcomePrivacyEmphasis: string;
  outcomePrivacyDetailPrefix: string;
  outcomePrivacyDetailSuffix: string;
  section5TitleStart: string;
  section5TitleAccent: string;
  audienceRows: Array<{
    label: string;
    summary: string;
    ctaLabel: string;
    targetTab: ActiveTab;
    isGuestTrigger?: boolean;
  }>;
  ecosystemTitle: string;
  section6TitleStart: string;
  section6TitleAccent: string;
  section6Cta: string;
  prevStoryAria: string;
  nextStoryAria: string;
  memberStories: Array<{
    quote: string;
    name: string;
    byline: string;
  }>;
  section7TitleStart: string;
  section7TitleAccent: string;
  section7Subtitle: string;
  section7CtaWomen: string;
  section7CtaPartners: string;
}

export const HOME_STRINGS: Record<LanguageCode, HomeStrings> = {
  en: {
    heroBadge: 'Free · Zero Login · English, मराठी & हिन्दी',
    activeProfilePrefix: 'Active profile:',
    demoSubnote: 'Pre-loads Mulshi 412108 notes, discreet labels & Kaam Parichay',
    section2TitleStart: 'The only care & opportunity companion, ',
    section2TitleAccent: 'all in one place.',
    section2Subtitle:
      'Supporting every rural and transitioning woman across health, maternal care, childcare reality, and safe local income.',
    lifeStageCards: [
      {
        stage: 'postpartum',
        targetTab: 'vault',
        dotColor: '#58eda2',
        title: 'Maternal & Postpartum Care',
        caption: 'Private device-only Care Vault, discreet check-in labels & 1-page Visit Card',
      },
      {
        stage: 'general',
        targetTab: 'ask',
        dotColor: '#00856f',
        title: 'Verified Doctors & Generics',
        caption: 'Non-Diagnostic Shield, NMC-verified video doctors & ~80% Jan Aushadhi savings',
      },
      {
        stage: 'caregiving',
        targetTab: 'map',
        dotColor: '#1aa9bb',
        title: 'Childcare & Village Map',
        caption: 'PHCs, Palna crèches, honest village pincode delivery & local daytime work',
      },
      {
        stage: 'returning',
        targetTab: 'livelihood',
        dotColor: '#c86d51',
        title: 'Care-Break to Livelihood',
        caption: '60-second voice Kaam Parichay, Bachat Gat schemes & WhatsApp Scam Shield',
      },
    ],
    newServiceCards: [
      {
        badge: 'NEW · NON-DIAGNOSTIC SHIELD',
        title: 'Jan Aushadhi & Safe Doctor Prep',
        caption: 'Speak in English, मराठी, or हिन्दी — never diagnoses, always connects to human doctors.',
        targetTab: 'ask',
      },
      {
        badge: 'NEW · 5-LAYER SPATIAL MAP',
        title: 'Pincode Delivery & Net Take-Home',
        caption: 'Compare local daytime pay minus bus fare and free Govt Palna childcare in seconds.',
        targetTab: 'map',
      },
      {
        badge: 'NEW · SCAM SHIELD',
        title: 'WhatsApp Job & Scheme Safety Check',
        caption: 'Catch fake Silai Machine OTP scams and upfront fee frauds before losing a rupee.',
        targetTab: 'livelihood',
      },
    ],
    section3TitleStart: 'Care & dignity that meets her ',
    section3TitleAccent: 'where she is.',
    section3Subtitle:
      'Every doctor, clinic, Jan Aushadhi pharmacy, and local work role is source- and date-stamped — built for shared smartphones and rural bandwidth.',
    bento1Title: 'NMC-verified specialists & non-diagnostic visit prep',
    bento1Chips: [
      'Gynecology',
      'Postpartum Care',
      'Anemia & IFA',
      'Pediatrics',
      'Nutrition',
      'Tele-MANAS 14416',
      'eSanjeevani Free',
    ],
    bento1Cta: 'Open Ask & Consult',
    bento2Title: 'Voice-first in English, मराठी & हिन्दी across blocks',
    bento2Tags: ['Mulshi 412108', 'Paud PHC', 'Pirangut Palna', 'Satara', 'Pune'],
    bento2Cta: 'Explore 5-Layer Map',
    bento3Title: 'Device-only Care Vault built for shared family phones',
    bento3Tags: ['AES-GCM 4-Digit PIN', 'Esc Decoy Screen', 'Discreet Labels', 'Zero Cloud PII'],
    bento3Cta: 'Open Private Care Vault',
    section4TitleStart: 'Real health & livelihood outcomes, ',
    section4TitleAccent: 'proven.',
    section4Cta: 'Inspect Live Zero-PII Telemetry',
    outcomeSavingsEmphasis: 'Lower generic medicine cost',
    outcomeSavingsDetail: 'through verified PMBJP Jan Aushadhi & free PHC strips',
    outcomeReferralsEmphasis: 'Verified care & work referrals',
    outcomeReferralsDetail: 'completed across PHCs, pharmacies & daytime roles (Zero-PII)',
    outcomePathwaysEmphasis: 'Livelihood pathways started',
    outcomePathwaysDetail: 'via 60-second Kaam Parichay, Bachat Gat & RSETI hubs',
    outcomePrivacyEmphasis: 'Device-only health privacy',
    outcomePrivacyDetailPrefix: 'plus',
    outcomePrivacyDetailSuffix: 'WhatsApp job & OTP scams screened',
    section5TitleStart: 'Built for every ',
    section5TitleAccent: 'partner in care.',
    audienceRows: [
      {
        label: 'For Rural & Transitioning Women',
        summary:
          'Zero login required. Keep health notes, discreet reminders, and your 60-second Kaam Parichay locked safely on your phone with instant Esc Quick-Hide.',
        ctaLabel: 'Open Private Care Vault',
        targetTab: 'vault',
      },
      {
        label: 'For ASHA & Anganwadi Workers',
        summary:
          'Assist multiple village women on one shared phone using 1-tap Assisted Guest Mode — zero personal health records remain on your device after a session.',
        ctaLabel: 'Launch ASHA Guest Mode',
        targetTab: 'ask',
        isGuestTrigger: true,
      },
      {
        label: 'For Clinics, PHCs & NGOs',
        summary:
          'Publish source- and date-stamped Ayushman Arogya Mandirs, Jan Aushadhi stocks, and Palna crèches while tracking live Zero-PII referral outcomes.',
        ctaLabel: 'Open Partner Portal',
        targetTab: 'partner',
      },
      {
        label: 'For Employers & Bachat Gats',
        summary:
          'Connect directly with women returning from care breaks through verified daytime roles, zero-fee pledges, and structured 1-page Kaam Parichay cards.',
        ctaLabel: 'Explore Livelihood Hub',
        targetTab: 'livelihood',
      },
    ],
    ecosystemTitle: 'VERIFIED PUBLIC DIRECTORIES & ECOSYSTEM SOURCES',
    section6TitleStart: 'Real journeys, ',
    section6TitleAccent: 'shared with pride.',
    section6Cta: 'Meet Verified Women Mentors',
    prevStoryAria: 'Previous member story',
    nextStoryAria: 'Next member story',
    memberStories: [
      {
        quote:
          '“After my baby was born in Mulshi, I used to forget half my questions at the PHC. Now I speak in Marathi, hide labels on our shared phone, and save almost 80% buying Jan Aushadhi iron strips.”',
        name: 'Sunita Tai',
        byline: 'New Mother & SHG Member · Paud Village, Pune (412108)',
      },
      {
        quote:
          '“When a WhatsApp forward asked for Rs 499 and my Aadhaar OTP for a free sewing machine, Scam Shield flagged it RED immediately. Instead I joined our verified Umed Bachat Gat and RSETI batch.”',
        name: 'Rekha More',
        byline: 'Founder, Gramin Vastra Unit · Ahilya Women Startup Grantee',
      },
      {
        quote:
          '“Pairing the Pirangut daytime clinic shift with the free Palna Crèche showed me I actually take home Rs 10,960 every month with 9 hours left for my family. Clarity changed everything.”',
        name: 'Kavita Shinde',
        byline: 'Umed Cluster Mentor · Mulshi Women Federation',
      },
    ],
    section7TitleStart: 'Ready for care & opportunity that ',
    section7TitleAccent: 'stays with you?',
    section7Subtitle:
      'Free forever for rural and transitioning women, ASHA workers, and families. Funded sustainably through verified district & employer partnerships.',
    section7CtaWomen: 'For Women & Families',
    section7CtaPartners: 'For Clinics & Partners',
  },
  mr: {
    heroBadge: 'मोफत · लॉगिन नाही · English, मराठी व हिन्दी',
    activeProfilePrefix: 'सुरू प्रोफाइल:',
    demoSubnote: 'मुळशी 412108 च्या नोंदी, लपवलेली नावे आणि काम परिचय लगेच दिसेल',
    section2TitleStart: 'आरोग्य आणि कामाची साथ देणारा सोबती, एकाच ',
    section2TitleAccent: 'ठिकाणी.',
    section2Subtitle:
      'गावाकडच्या आणि पुन्हा काम सुरू करणाऱ्या प्रत्येक महिलेसाठी आरोग्य, आईची काळजी, पाळणाघर आणि जवळचे सुरक्षित काम.',
    lifeStageCards: [
      {
        stage: 'postpartum',
        targetTab: 'vault',
        dotColor: '#58eda2',
        title: 'आई आणि बाळंतपण काळजी',
        caption: 'फक्त फोनवर राहणाऱ्या खाजगी नोंदी, नावे लपवण्याची सोय व 1-पानी डॉक्टर कार्ड',
      },
      {
        stage: 'general',
        targetTab: 'ask',
        dotColor: '#00856f',
        title: 'खरे डॉक्टर व स्वस्त गोळ्या',
        caption: 'आजार न सांगणारी सुरक्षित तयारी, नोंदणीकृत व्हिडिओ डॉक्टर व जन औषधी बचत',
      },
      {
        stage: 'caregiving',
        targetTab: 'map',
        dotColor: '#1aa9bb',
        title: 'पाळणाघर व गावचा मॅप',
        caption: 'जवळचा दवाखाना, पाळणाघर, पिनकोड औषध तपासणी व दिवसाचे काम',
      },
      {
        stage: 'returning',
        targetTab: 'livelihood',
        dotColor: '#c86d51',
        title: 'घर सांभाळून कामाची सुरुवात',
        caption: '60 सेकंदांत बोलून काम परिचय कार्ड, बचत गट योजना व फसवे मेसेज तपासणी',
      },
    ],
    newServiceCards: [
      {
        badge: 'नवीन · सुरक्षित डॉक्टर तयारी',
        title: 'जन औषधी व डॉक्टर भेट तयारी',
        caption: 'मराठी, हिंदी किंवा इंग्रजीत बोला — आजार ठरवत नाही, थेट खऱ्या डॉक्टरांशी जोडते.',
        targetTab: 'ask',
      },
      {
        badge: 'नवीन · 5-पदरी गाव मॅप',
        title: 'पिनकोड औषध व हातात उरणारे पैसे',
        caption: 'दिवसाच्या पगारातून बस भाडे आणि मोफत पाळणाघर वजा करून खरी बचत पहा.',
        targetTab: 'map',
      },
      {
        badge: 'नवीन · फसवणूक सुरक्षा',
        title: 'WhatsApp नोकरी व योजना तपासणी',
        caption: 'खोटी शिलाई मशीन, OTP किंवा आधी पैसे मागणारे मेसेज लगेच ओळखा.',
        targetTab: 'livelihood',
      },
    ],
    section3TitleStart: 'तिच्या गरजेनुसार काळजी आणि ',
    section3TitleAccent: 'सन्मान.',
    section3Subtitle:
      'प्रत्येक डॉक्टर, दवाखाना, जन औषधी दुकान आणि काम सरकारी स्रोतावरून तपासलेले व तारखेसह — घरच्या शेअर फोनवर आणि कमी नेटवरही चालते.',
    bento1Title: 'नोंदणीकृत महिला डॉक्टर व भेट तयारी',
    bento1Chips: [
      'स्त्रीरोग तज्ज्ञ',
      'बाळंतपण काळजी',
      'रक्तवाढ व लोह',
      'लहान मुले',
      'योग्य आहार',
      'Tele-MANAS 14416',
      'eSanjeevani मोफत',
    ],
    bento1Cta: 'विचारा व सल्ला उघडा',
    bento2Title: 'मराठी, हिंदी व इंग्रजीतून बोलून वापरा',
    bento2Tags: ['मुळशी 412108', 'पौड दवाखाना', 'पिरंगुट पाळणाघर', 'सातारा', 'पुणे'],
    bento2Cta: '5-पदरी मॅप पहा',
    bento3Title: 'घरच्या शेअर फोनसाठी बनवलेल्या खाजगी नोंदी',
    bento3Tags: ['4-अंकी पिन लॉक', 'Esc साधी स्क्रीन', 'नावे लपवा', 'बाहेर डेटा नाही'],
    bento3Cta: 'खाजगी नोंदी उघडा',
    section4TitleStart: 'आरोग्य आणि कामाची खरी ',
    section4TitleAccent: 'प्रगती.',
    section4Cta: 'विना-नाव आकडेवारी पहा',
    outcomeSavingsEmphasis: 'स्वस्त जेनेरिक गोळ्या',
    outcomeSavingsDetail: 'PMBJP जन औषधी केंद्र आणि मोफत सरकारी दवाखान्यातून बचत',
    outcomeReferralsEmphasis: 'तपासलेले दवाखाने व कामाची जोडणी',
    outcomeReferralsDetail: 'दवाखाने, मेडिकल आणि दिवसाच्या कामात मदत (कोणतेही नाव न ठेवता)',
    outcomePathwaysEmphasis: 'कामाचे नवे मार्ग सुरू',
    outcomePathwaysDetail: '60-सेकंद काम परिचय, बचत गट आणि RSETI प्रशिक्षणातून',
    outcomePrivacyEmphasis: 'फक्त फोनवर खाजगी सुरक्षा',
    outcomePrivacyDetailPrefix: 'सोबतच',
    outcomePrivacyDetailSuffix: 'फसवे नोकरी व OTP मेसेज तपासले',
    section5TitleStart: 'मदत करणाऱ्या प्रत्येकासाठी ',
    section5TitleAccent: 'सोपे साधन.',
    audienceRows: [
      {
        label: 'गावाकडच्या आणि महिलांसाठी',
        summary:
          'लॉगिनची गरज नाही. तुमच्या आरोग्याच्या नोंदी, लपवलेले रिमाइंडर आणि काम परिचय कार्ड फोनवर सुरक्षित ठेवा; गरज पडल्यास Esc दाबून लगेच लपवा.',
        ctaLabel: 'खाजगी नोंदी उघडा',
        targetTab: 'vault',
      },
      {
        label: 'आशा ताई व अंगणवाडी सेविकांसाठी',
        summary:
          'एकाच फोनवर गावातील अनेक महिलांना मदत करा — आशा मदत मोडमध्ये काम झाल्यावर एका टॅपमध्ये सर्व माहिती साफ होते.',
        ctaLabel: 'आशा मदत मोड सुरू करा',
        targetTab: 'ask',
        isGuestTrigger: true,
      },
      {
        label: 'दवाखाने, PHC आणि NGO साठी',
        summary:
          'सरकारी दवाखाने, जन औषधी दुकाने आणि पाळणाघरांची खरी माहिती मॅपवर टाका आणि विना-नाव आकडेवारी पहा.',
        ctaLabel: 'पार्टनर पोर्टल उघडा',
        targetTab: 'partner',
      },
      {
        label: 'नियोक्ते व बचत गटांसाठी',
        summary:
          'घरची जबाबदारी सांभाळून काम शोधणाऱ्या महिलांशी दिवसाची शिफ्ट, शून्य फी आणि 1-पानी काम परिचय कार्डद्वारे थेट जोडून घ्या.',
        ctaLabel: 'काम व कमाई पहा',
        targetTab: 'livelihood',
      },
    ],
    ecosystemTitle: 'तपासलेली सरकारी केंद्रे व माहिती स्रोत',
    section6TitleStart: 'खरे प्रवास, ',
    section6TitleAccent: 'अभिमानाने सांगितलेले.',
    section6Cta: 'मार्गदर्शक महिलांशी बोला',
    prevStoryAria: 'मागील अनुभव पहा',
    nextStoryAria: 'पुढील अनुभव पहा',
    memberStories: [
      {
        quote:
          '“मुळशीत बाळंतपणानंतर मी दवाखान्यात डॉक्टरांना निम्मे प्रश्न विचारायची विसरून जायचे. आता मी मराठीत बोलून प्रश्न लिहून ठेवते, फोनवर नावे लपवते आणि जन औषधीतून 80% कमी पैशात आयर्नच्या गोळ्या घेते.”',
        name: 'सुनीता ताई',
        byline: 'नवी आई व बचत गट सदस्या · पौड गाव, पुणे (412108)',
      },
      {
        quote:
          '“मोफत शिलाई मशीनसाठी WhatsApp वर 499 रुपये आणि आधार OTP मागितला तेव्हा Scam Shield ने लगेच लाल धोक्याचा इशारा दिला. मी पैसे वाचवून आमच्या उमेद बचत गट व RSETI बॅचला जोडले.”',
        name: 'रेखा मोरे',
        byline: 'ग्रामीण वस्त्र युनिट · अहिल्या महिला स्टार्टअप लाभार्थी',
      },
      {
        quote:
          '“पिरंगुटच्या दिवसाच्या कामासोबत मोफत पाळणाघर जोडल्यावर महिन्याला बस भाडे जाऊन हातात 10,960 रुपये उरतात आणि घराला 9 तास मिळतात हे समजले.”',
        name: 'कविता शिंदे',
        byline: 'उमेद क्लस्टर मेंटर · मुळशी महिला संघ',
      },
    ],
    section7TitleStart: 'तुमच्या सोबत राहणारी काळजी आणि ',
    section7TitleAccent: 'संधी हवी का?',
    section7Subtitle:
      'महिला, आशा ताई आणि कुटुंबांसाठी नेहमी मोफत. जिल्हा संस्था व पार्टनर्सच्या मदतीने चालणारे.',
    section7CtaWomen: 'महिला व कुटुंबांसाठी',
    section7CtaPartners: 'दवाखाने व पार्टनर्ससाठी',
  },
  hi: {
    heroBadge: 'मुफ़्त · बिना लॉगिन · English, मराठी व हिन्दी',
    activeProfilePrefix: 'चालू प्रोफ़ाइल:',
    demoSubnote: 'मुलशी 412108 के नोट्स, छिपे नाम और काम परिचय तुरंत दिखेंगे',
    section2TitleStart: 'सेहत और काम का पूरा साथ, एक ही ',
    section2TitleAccent: 'जगह।',
    section2Subtitle:
      'गाँव की और घर से फिर काम शुरू करने वाली हर महिला के लिए सेहत, माँ की देखभाल, पालना घर और पास का सुरक्षित काम।',
    lifeStageCards: [
      {
        stage: 'postpartum',
        targetTab: 'vault',
        dotColor: '#58eda2',
        title: 'माँ और डिलीवरी के बाद देखभाल',
        caption: 'सिर्फ़ फ़ोन पर रहने वाले निजी नोट्स, नाम छिपाने की सुविधा व 1-पेज डॉक्टर कार्ड',
      },
      {
        stage: 'general',
        targetTab: 'ask',
        dotColor: '#00856f',
        title: 'असली डॉक्टर व सस्ती दवाइयां',
        caption: 'बीमारी तय नहीं करते, रजिस्टर्ड वीडियो डॉक्टर व ~80% जन औषधि बचत',
      },
      {
        stage: 'caregiving',
        targetTab: 'map',
        dotColor: '#1aa9bb',
        title: 'पालना घर व गाँव का मैप',
        caption: 'नजदीकी अस्पताल, पालना घर, पिनकोड दवा जांच और दिन की नौकरी',
      },
      {
        stage: 'returning',
        targetTab: 'livelihood',
        dotColor: '#c86d51',
        title: 'घर संभालकर काम की शुरुआत',
        caption: '60 सेकंड में बोलकर काम परिचय कार्ड, बचत गट योजनाएं व फर्जी मेसेज जांच',
      },
    ],
    newServiceCards: [
      {
        badge: 'नया · सुरक्षित डॉक्टर तैयारी',
        title: 'जन औषधि व डॉक्टर भेंट तैयारी',
        caption: 'हिंदी, मराठी या अंग्रेज़ी में बोलें — बीमारी नहीं बताता, सीधे असली डॉक्टर से जोड़ता है।',
        targetTab: 'ask',
      },
      {
        badge: 'नया · 5-लेयर गाँव मैप',
        title: 'पिनकोड दवा व हाथ में बचत',
        caption: 'दिन की कमाई में से किराया और मुफ़्त पालना घर घटाकर असली मासिक बचत देखें।',
        targetTab: 'map',
      },
      {
        badge: 'नया · स्कैम सुरक्षा',
        title: 'WhatsApp नौकरी व योजना जांच',
        caption: 'नकली सिलाई मशीन, OTP या पहले फीस मांगने वाले मेसेज तुरंत पकड़ें।',
        targetTab: 'livelihood',
      },
    ],
    section3TitleStart: 'हर महिला तक उसकी जरूरत के हिसाब से ',
    section3TitleAccent: 'देखभाल।',
    section3Subtitle:
      'हर डॉक्टर, अस्पताल, जन औषधि दुकान और काम सरकारी जानकारी और तारीख के साथ — साझा फ़ोन और कम इंटरनेट पर भी आसान।',
    bento1Title: 'रजिस्टर्ड महिला डॉक्टर व भेंट तैयारी',
    bento1Chips: [
      'महिला रोग विशेषज्ञ',
      'डिलीवरी देखभाल',
      'खून व आयरन',
      'बच्चों की सेहत',
      'सही खान-पान',
      'Tele-MANAS 14416',
      'eSanjeevani मुफ़्त',
    ],
    bento1Cta: 'पूछें व सलाह खोलें',
    bento2Title: 'हिंदी, मराठी व अंग्रेज़ी में बोलकर चलाएं',
    bento2Tags: ['मुलशी 412108', 'पौड PHC', 'पिरंगुट पालना', 'सातारा', 'पुणे'],
    bento2Cta: '5-लेयर मैप देखें',
    bento3Title: 'साझा फ़ोन के लिए बने निजी नोट्स',
    bento3Tags: ['4-अंक पिन लॉक', 'Esc सादी स्क्रीन', 'नाम छिपाएं', 'बाहर डेटा नहीं'],
    bento3Cta: 'निजी नोट्स खोलें',
    section4TitleStart: 'सेहत और कमाई के सच्चे ',
    section4TitleAccent: 'नतीजे।',
    section4Cta: 'बिना-नाम आंकड़े देखें',
    outcomeSavingsEmphasis: 'सस्ती जेनेरिक दवाइयां',
    outcomeSavingsDetail: 'PMBJP जन औषधि केंद्र और सरकारी अस्पताल से बड़ी बचत',
    outcomeReferralsEmphasis: 'जांचे हुए अस्पताल व काम के जुड़ाव',
    outcomeReferralsDetail: 'अस्पताल, मेडिकल स्टोर और दिन के काम में मदद (बिना नाम सेव किए)',
    outcomePathwaysEmphasis: 'काम के नए रास्ते शुरू',
    outcomePathwaysDetail: '60-सेकंड काम परिचय, बचत गट और RSETI ट्रेनिंग से',
    outcomePrivacyEmphasis: 'सिर्फ़ फ़ोन पर पूरी गोपनीयता',
    outcomePrivacyDetailPrefix: 'साथ ही',
    outcomePrivacyDetailSuffix: 'फर्जी नौकरी व OTP मेसेज जांचे गए',
    section5TitleStart: 'देखभाल से जुड़े हर साथी के ',
    section5TitleAccent: 'लिए।',
    audienceRows: [
      {
        label: 'गाँव और घर से काम चाहने वाली महिलाओं के लिए',
        summary:
          'किसी लॉगिन की जरूरत नहीं। सेहत के नोट्स, छिपे रिमाइंडर और काम परिचय अपने फ़ोन में सुरक्षित रखें और Esc दबाकर तुरंत छिपाएं।',
        ctaLabel: 'निजी नोट्स खोलें',
        targetTab: 'vault',
      },
      {
        label: 'आशा दीदी व आंगनवाड़ी कार्यकर्ताओं के लिए',
        summary:
          'एक ही फ़ोन से कई महिलाओं की मदद करें — आशा हेल्प मोड में काम पूरा होते ही 1 टैप में सारी जानकारी साफ़ हो जाती है।',
        ctaLabel: 'आशा हेल्प मोड चालू करें',
        targetTab: 'ask',
        isGuestTrigger: true,
      },
      {
        label: 'अस्पताल, PHC और NGO के लिए',
        summary:
          'सरकारी अस्पताल, जन औषधि दुकान और पालना घर की तारीख सहित पक्की जानकारी मैप पर डालें और बिना-नाम नतीजे देखें।',
        ctaLabel: 'पार्टनर पोर्टल खोलें',
        targetTab: 'partner',
      },
      {
        label: 'रोजगार देने वालों व बचत गट के लिए',
        summary:
          'दिन की पक्की शिफ्ट, बिना किसी फीस और 1-पेज काम परिचय कार्ड के ज़रिए मेहनती महिलाओं से सीधे जुड़ें।',
        ctaLabel: 'काम और कमाई देखें',
        targetTab: 'livelihood',
      },
    ],
    ecosystemTitle: 'पक्के सरकारी पोर्टल व भरोसेमंद स्रोत',
    section6TitleStart: 'सच्ची कहानियां, ',
    section6TitleAccent: 'गर्व के साथ।',
    section6Cta: 'महिला मेंटर्स से मिलें',
    prevStoryAria: 'पिछली कहानी देखें',
    nextStoryAria: 'अगली कहानी देखें',
    memberStories: [
      {
        quote:
          '“मुलशी में डिलीवरी के बाद मैं अस्पताल में आधे सवाल पूछना भूल जाती थी। अब मैं बोलकर सवाल लिख लेती हूं, फ़ोन में नाम छिपाती हूं और जन औषधि से लगभग 80% कम दाम में आयरन की गोलियां लेती हूं।”',
        name: 'सुनीता ताई',
        byline: 'नई माँ व बचत गट सदस्य · पौड गाँव, पुणे (412108)',
      },
      {
        quote:
          '“जब WhatsApp पर मुफ़्त सिलाई मशीन के लिए 499 रुपये और आधार OTP मांगा गया, तो Scam Shield ने तुरंत लाल चेतावनी दी। मैंने पैसे बचाए और असली उमेद बचत गट व RSETI से जुड़ गई।”',
        name: 'रेखा मोरे',
        byline: 'ग्रामीण वस्त्र इकाई · अहिल्या महिला स्टार्टअप लाभार्थी',
      },
      {
        quote:
          '“पिरंगुट में दिन की शिफ्ट के साथ मुफ़्त पालना घर जोड़कर पता चला कि बस किराया काटकर भी महीने के 10,960 रुपये बचते हैं और परिवार के लिए 9 घंटे मिलते हैं।”',
        name: 'कविता शिंदे',
        byline: 'उमेद क्लस्टर मेंटर · मुलशी महिला संघ',
      },
    ],
    section7TitleStart: 'क्या आप ऐसी मदद चाहते हैं जो ',
    section7TitleAccent: 'हमेशा साथ रहे?',
    section7Subtitle:
      'महिलाओं, आशा कार्यकर्ताओं और परिवारों के लिए हमेशा मुफ़्त। जिला संस्थाओं और पार्टनर्स के सहयोग से संचालित।',
    section7CtaWomen: 'महिलाओं व परिवारों के लिए',
    section7CtaPartners: 'अस्पताल व पार्टनर्स के लिए',
  },
};
