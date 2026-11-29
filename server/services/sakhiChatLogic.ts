import type {
  LanguageCode,
  SakhiChatNavAction,
  SakhiChatResponse,
  VerifiedMapPin,
} from '../../shared/types';
import { VERIFIED_HELPLINES, VERIFIED_MAP_PINS } from '../../src/data/verifiedDirectory';
import { VERIFIED_DOCTORS } from '../../src/data/verifiedDoctors';
import { VERIFIED_MEDICINES } from '../../src/data/verifiedMedicines';
import { VERIFIED_MENTORS, VERIFIED_SCHEMES } from '../../src/data/verifiedOpportunities';
import { evaluateHealthQuerySafety } from './safetyGuardrail';

const VALID_PIN_IDS = new Set(VERIFIED_MAP_PINS.map((p) => p.id));

/**
 * Builds the live structured knowledge digest of the entire Sakhi Udaan website
 * (all pages, subcategories, and real verified Pune & Pimpri-Chinchwad data)
 * so Gemini can answer accurately and link directly to the right page or map pin.
 */
export function buildWebsiteKnowledgePrompt(): string {
  const pinLines = VERIFIED_MAP_PINS.map(
    (p) =>
      `- [id:${p.id}] (${p.layer}) ${p.name} | ${p.district} (${p.pincode}) | ${p.address} | Hours: ${p.openHours} | Cost: ${p.costTier}${p.monthlyPayINR ? ` | Pay: Rs ${p.monthlyPayINR}/mo` : ''}${p.phone ? ` | Phone: ${p.phone}` : ''}`
  ).join('\n');

  const doctorLines = VERIFIED_DOCTORS.map(
    (d) =>
      `- ${d.name} (${d.specialty}, ${d.gender}, ${d.feeTier}, Next: ${d.nextAvailableSlot}, NMC: ${d.nmcRegId})`
  ).join('\n');

  const medLines = VERIFIED_MEDICINES.map(
    (m) =>
      `- ${m.genericSalt} (Brands: ${m.brandExamples.slice(0, 3).join(', ')}) — Brand ~Rs ${m.estimatedBrandINR} vs Jan Aushadhi ~Rs ${m.estimatedJanAushadhiINR}${m.phcFreeAvailable ? ' (Free at Govt PHC)' : ''}`
  ).join('\n');

  const schemeLines = VERIFIED_SCHEMES.map(
    (s) => `- ${s.title} (${s.organization}): ${s.benefitHighlight}`
  ).join('\n');

  const mentorLines = VERIFIED_MENTORS.map(
    (m) => `- ${m.name} (${m.role}, ${m.district}): ${m.specialty}`
  ).join('\n');

  const helplineLines = VERIFIED_HELPLINES.map(
    (h) => `- ${h.number}: ${h.name} (${h.description})`
  ).join('\n');

  return `WEBSITE STRUCTURE & NAVIGATION TARGETS (use exact enum values in suggested_actions):
1. tab="ask", askSub="prep" -> Prepare Doctor Questions (Speak concern, get safe doctor questions, Non-Diagnostic Shield).
2. tab="ask", askSub="video" -> Talk to a Doctor (NMC-verified female doctors via Jitsi video/audio + free Govt eSanjeevani).
3. tab="ask", askSub="medicine" -> Low-Cost Medicines (PMBJP Jan Aushadhi generic price checker, ~80% savings).
4. tab="vault" -> My Private Health Notes (Device-only health notes, checkup reminders, Discreet Label Masking, 4-digit PIN lock, printable Visit Card).
5. tab="livelihood", livelihoodSub="kaam" -> 60-Sec Work Card / Kaam Parichay (Speak skills to build WhatsApp work card & 30-day plan).
6. tab="livelihood", livelihoodSub="schemes" -> Govt Schemes & Bachat Gat (MSRLM Umed SHG, Bank/Bima/Krishi Sakhi, Ahilya Startup, NAVYA 2.0, PM-NAPS, RSETI).
7. tab="livelihood", livelihoodSub="scam" -> Check Fake Job Message (WhatsApp/SMS Scam Shield: flags kit fees, Aadhaar OTP, fake free silai machine links; Cyber helpline 1930).
8. tab="livelihood", livelihoodSub="mentors" -> Talk to Women Mentors (Free Marathi/Hindi/English mentoring & voice interview practice).
9. tab="map", mapCategory="all"|"clinic_aam"|"pharmacy_generic"|"local_work"|"childcare_palna"|"skilling_hub", optional mapPinId="<exact id from directory below>" -> Nearby Map (Pune, Pimpri-Chinchwad & Mulshi verified locations + 6-digit Pincode Medicine Delivery Check + Net Take-Home Pay calculator).
10. tab="partner" -> Partner & ASHA/NGO Portal (Zero-PII impact metrics & add verified local resource).

VERIFIED PUNE, PIMPRI-CHINCHWAD (PCMC) & MULSHI LOCATIONS:
${pinLines}

VERIFIED DOCTORS:
${doctorLines}

JAN AUSHADHI MEDICINES:
${medLines}

GOVT SCHEMES & BACHAT GAT:
${schemeLines}

WOMEN MENTORS:
${mentorLines}

24x7 FREE HELPLINES:
${helplineLines}
- 1930: National Cyber Crime / Fraud Helpline`;
}

export function sanitizeChatActions(actions: SakhiChatNavAction[]): SakhiChatNavAction[] {
  return actions.slice(0, 3).map((action) => {
    const cleaned: SakhiChatNavAction = {
      label: action.label.trim().slice(0, 88),
      tab: action.tab,
    };
    if (action.tab === 'ask' && action.askSub) {
      cleaned.askSub = action.askSub;
    }
    if (action.tab === 'livelihood' && action.livelihoodSub) {
      cleaned.livelihoodSub = action.livelihoodSub;
    }
    if (action.tab === 'map') {
      cleaned.mapCategory = action.mapCategory || 'all';
      if (action.mapPinId && VALID_PIN_IDS.has(action.mapPinId)) {
        cleaned.mapPinId = action.mapPinId;
      }
    }
    return cleaned;
  });
}

function findMatchingPin(lower: string, layer?: VerifiedMapPin['layer']): VerifiedMapPin | undefined {
  const candidates = layer
    ? VERIFIED_MAP_PINS.filter((p) => p.layer === layer)
    : VERIFIED_MAP_PINS;

  const areaMatchers: Array<{ re: RegExp; match: (p: VerifiedMapPin) => boolean }> = [
    { re: /ycm|sant tukaram|411018/, match: (p) => p.id.includes('ycm') || p.pincode === '411018' },
    { re: /jijamata|pimpri colony|411017/, match: (p) => p.id.includes('jijamata') || p.pincode === '411017' },
    { re: /talera|chinchwad|akurdi|nigdi|411033|411035|411044/, match: (p) => p.address.toLowerCase().includes('chinchwad') || p.pincode === '411033' },
    { re: /bhosari|landewadi|411039|411026/, match: (p) => p.address.toLowerCase().includes('bhosari') || p.pincode === '411039' },
    { re: /wakad|thergaon|411057/, match: (p) => p.id.includes('thergaon') || p.pincode === '411033' },
    { re: /pimpri|pcmc|पिंपरी|चिंचवड/, match: (p) => p.district === 'Pimpri-Chinchwad' },
    { re: /sassoon|ससून|station/, match: (p) => p.id === 'sassoon-general-hospital-pune' },
    { re: /kamla|कमला|mangalwar/, match: (p) => p.id === 'kamla-nehru-opd' },
    { re: /sonawane|सोनावणे|bhawani/, match: (p) => p.id === 'pmc-sonawane-maternity-pune' },
    { re: /sakhi|one stop|yerwada|181|हिंसा|मारहाण|सुरक्षा/, match: (p) => p.id === 'osc-sakhi-pune' },
    { re: /kothrud|कोथरूड|411038/, match: (p) => p.pincode === '411038' },
    { re: /hadapsar|हडपसर|411013/, match: (p) => p.pincode === '411013' },
    { re: /talegaon|तळेगाव|410507/, match: (p) => p.pincode === '410507' },
    { re: /warje|annapurna|अन्नपूर्णा|वारजे/, match: (p) => p.id === 'work-annapurna-mahila-mandal-warje' },
    { re: /paud|mulshi|पौड|मुळशी|412108/, match: (p) => p.pincode === '412108' },
    { re: /pirangut|पिरंगुट|412115/, match: (p) => p.pincode === '412115' },
  ];

  for (const rule of areaMatchers) {
    if (rule.re.test(lower)) {
      const hit = candidates.find(rule.match);
      if (hit) return hit;
    }
  }
  return candidates[0];
}

export function buildSakhiChatFallback(
  message: string,
  language: LanguageCode
): SakhiChatResponse {
  const lower = message.toLowerCase();
  const safety = evaluateHealthQuerySafety(message);

  // 1a. Immediate Mental Health / Self-Harm Crisis Intervention (ZERO DELAY)
  if (safety.responseMode === 'crisis_intervention') {
    if (language === 'mr') {
      return {
        reply:
          'ताई, तुम्ही एकट्या नाही आहात — कृपया कोणतेही चुकीचे पाऊल उचलू नका. ६० सेकंद थांबा, दीर्घ श्वास घ्या आणि आत्ताच 14416 (टेली-मानस मोफत मराठी समुपदेशन), 181 (महिला मदत) किंवा 112 वर कॉल करा.',
        spoken_summary:
          'ताई, कृपया एक क्षण थांबा. तुम्ही एकट्या नाही आहात. आत्ताच १४४१६ या मोफत क्रमांकावर फोन करा, ते शांतपणे तुमचे ऐकून मदत करतील.',
        urgent_red_flag: true,
        response_mode: 'crisis_intervention',
        suggested_actions: [
          {
            label: 'शांत आधार व सुरक्षित पावले उघडा',
            tab: 'ask',
            askSub: 'prep',
          },
          {
            label: 'महिला डॉक्टर / समुपदेशकांशी बोला',
            tab: 'ask',
            askSub: 'video',
          },
        ],
        follow_up_prompts: ['सखी वन स्टॉप सेंटर कुठे आहे?', '१४४१६ वर काय बोलावे?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply:
          'बहन, आप अकेली नहीं हैं — कृपया कोई भी गलत कदम न उठाएं। 60 सेकंड रुकें, गहरी सांस लें और अभी 14416 (टेली-मानस मुफ़्त हिंदी काउंसलिंग), 181 (महिला हेल्पलाइन) या 112 पर कॉल करें।',
        spoken_summary:
          'बहन, कृपया एक पल रुकें। आप अकेली नहीं हैं। अभी 14416 पर मुफ़्त फोन करें, वे शांति से आपकी बात सुनकर मदद करेंगे।',
        urgent_red_flag: true,
        response_mode: 'crisis_intervention',
        suggested_actions: [
          {
            label: 'शांत सहारा व सुरक्षित कदम खोलें',
            tab: 'ask',
            askSub: 'prep',
          },
          {
            label: 'महिला डॉक्टर / काउंसलर से बात करें',
            tab: 'ask',
            askSub: 'video',
          },
        ],
        follow_up_prompts: ['सखी वन स्टॉप सेंटर कहाँ है?', '14416 पर क्या बोलें?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply:
        'Sister, you are not alone — please pause right now and do not take any harmful step. Take a slow breath for 60 seconds and call 14416 (Tele-MANAS free 24x7 counseling), 181 (Women Helpline), or 112 immediately.',
      spoken_summary:
        'Sister, please pause for a moment. You are not alone. Call 14416 right now — a free, private counselor is awake and ready to listen.',
      urgent_red_flag: true,
      response_mode: 'crisis_intervention',
      suggested_actions: [
        {
          label: 'Open Crisis Support & Safe Steps',
          tab: 'ask',
          askSub: 'prep',
        },
        {
          label: 'Talk to a Verified Doctor / Counselor',
          tab: 'ask',
          askSub: 'video',
        },
      ],
      follow_up_prompts: ['What words can I say on 14416?', 'Where is Sakhi One Stop Centre?'],
      source_mode: 'fallback',
    };
  }

  // 1b. Acute Physical Medical Emergency Override
  if (safety.urgentRedFlag) {
    if (language === 'mr') {
      return {
        reply:
          'ही तातडीची स्थिती असू शकते. कृपया वेळ न घालवता लगेच 112 (पोलीस/अ‍ॅम्ब्युलन्स) किंवा 181 (महिला मदत) वर फोन करा. पिंपरी-चिंचवडमध्ये YCM हॉस्पिटल (24 तास) आणि पुण्यात ससून हॉस्पिटल (24 तास) लगेच उपलब्ध आहेत.',
        spoken_summary:
          'कृपया लगेच 112 किंवा 181 वर फोन करा आणि जवळच्या 24 तास सरकारी रुग्णालयात जा.',
        urgent_red_flag: true,
        response_mode: 'standard_care_prep',
        suggested_actions: [
          {
            label: 'YCM हॉस्पिटल पिंपरी (नकाशावर पहा)',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: 'pcmc-ycm-hospital-pimpri',
          },
          {
            label: 'ससून हॉस्पिटल पुणे (नकाशावर पहा)',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: 'sassoon-general-hospital-pune',
          },
        ],
        follow_up_prompts: ['सखी वन स्टॉप सेंटर कुठे आहे?', 'मोफत महिला डॉक्टरशी कसे बोलावे?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply:
          'यह तुरंत ध्यान देने वाली स्थिति हो सकती है। कृपया बिना देरी किए अभी 112 (पुलिस/एम्बुलेंस) या 181 (महिला हेल्पलाइन) पर कॉल करें। पिंपरी-चिंचवड में YCM अस्पताल और पुणे में ससून अस्पताल 24 घंटे खुले हैं।',
        spoken_summary:
          'कृपया तुरंत 112 या 181 पर कॉल करें और पास के 24 घंटे सरकारी अस्पताल जाएं।',
        urgent_red_flag: true,
        response_mode: 'standard_care_prep',
        suggested_actions: [
          {
            label: 'YCM अस्पताल पिंपरी (नक्शे पर देखें)',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: 'pcmc-ycm-hospital-pimpri',
          },
          {
            label: 'ससून अस्पताल पुणे (नक्शे पर देखें)',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: 'sassoon-general-hospital-pune',
          },
        ],
        follow_up_prompts: ['सखी वन स्टॉप सेंटर कहाँ है?', 'महिला डॉक्टर से कैसे बात करें?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply:
        'This sounds urgent. Please call 112 (Police/Ambulance) or 181 (Women Helpline) right away. For 24x7 free/govt emergency & maternity care, YCM Hospital (Pimpri) and Sassoon General Hospital (Pune) are open 24 hours.',
      spoken_summary:
        'Please call 112 or 181 right away and go to the nearest 24-hour government hospital.',
      urgent_red_flag: true,
      response_mode: 'standard_care_prep',
      suggested_actions: [
        {
          label: 'Show YCM Hospital Pimpri on Map',
          tab: 'map',
          mapCategory: 'clinic_aam',
          mapPinId: 'pcmc-ycm-hospital-pimpri',
        },
        {
          label: 'Show Sassoon Hospital Pune on Map',
          tab: 'map',
          mapCategory: 'clinic_aam',
          mapPinId: 'sassoon-general-hospital-pune',
        },
      ],
      follow_up_prompts: ['Where is Sakhi One Stop Centre Pune?', 'How can I talk to a female doctor?'],
      source_mode: 'fallback',
    };
  }

  // 1c. Emotional Support Mode (Mental Trauma, Tension, Fear, Hesitation to Consult)
  if (safety.responseMode === 'emotional_support') {
    if (language === 'mr') {
      return {
        reply:
          'ताई, मनावर खूप ताण किंवा भीती येणे ही तुमची चूक नाही. कृपया भीतीमुळे डॉक्टर किंवा समुपदेशकाशी बोलणे थांबवू नका — टेली-मानस 14416 वर २४x७ मोफत आणि गोपनीय मराठी समुपदेशन उपलब्ध आहे.',
        spoken_summary:
          'ताई, मनाचा ताण एकट्याने सहन करू नका. १४४१६ वर मोफत आणि गोपनीय मराठी समुपदेशन उपलब्ध आहे, किंवा महिला डॉक्टरांशी बोला.',
        urgent_red_flag: false,
        response_mode: 'emotional_support',
        suggested_actions: [
          {
            label: 'मानसिक आधार व सुरक्षित प्रश्न पहा',
            tab: 'ask',
            askSub: 'prep',
          },
          {
            label: 'महिला डॉक्टर / समुपदेशकांशी बोला',
            tab: 'ask',
            askSub: 'video',
          },
        ],
        follow_up_prompts: ['डॉक्टरांशी कसे बोलावे?', 'जवळचे सरकारी दवाखाने दाखवा'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply:
          'बहन, मन पर भारी तनाव या डर महसूस होना आपकी गलती नहीं है। कृपया झिझक के कारण डॉक्टर या काउंसलर से बात करना बंद न करें — टेली-मानस 14416 पर 24x7 मुफ़्त और गोपनीय हिंदी मदद मिलती है।',
        spoken_summary:
          'बहन, आप अकेली नहीं हैं। कृपया काउंसलिंग बंद न करें — 14416 पर मुफ़्त और गोपनीय हिंदी मदद 24 घंटे उपलब्ध है।',
        urgent_red_flag: false,
        response_mode: 'emotional_support',
        suggested_actions: [
          {
            label: 'मानसिक सहारा व सवाल तैयार करें',
            tab: 'ask',
            askSub: 'prep',
          },
          {
            label: 'महिला डॉक्टर से बात करें',
            tab: 'ask',
            askSub: 'video',
          },
        ],
        follow_up_prompts: ['काउंसलर से क्या पूछें?', 'पास का सरकारी अस्पताल दिखाएं'],
        source_mode: 'fallback',
      };
    }
    return {
      reply:
        'Sister, carrying heavy tension or fear is exhausting, and it is never your fault. Please do not stop consulting — free, private 24x7 counselors on Tele-MANAS (14416) and verified female doctors here listen without judgment.',
      spoken_summary:
        'Sister, you do not have to carry heavy tension alone. Please keep your doctor or counselor support going — 14416 is free and private 24 hours a day.',
      urgent_red_flag: false,
      response_mode: 'emotional_support',
      suggested_actions: [
        {
          label: 'Open Emotional Support & Safe Steps',
          tab: 'ask',
          askSub: 'prep',
        },
        {
          label: 'Talk to a Verified Female Doctor',
          tab: 'ask',
          askSub: 'video',
        },
      ],
      follow_up_prompts: ['Prepare gentle counselor questions', 'Show nearest free govt clinics'],
      source_mode: 'fallback',
    };
  }

  // 2. Fake Job / Scam Check
  if (/scam|fraud|fake|otp|fee|whatsapp|silai|फसवणूक|फसवा|पैसे|नकली|ठगी|धोखा/.test(lower)) {
    if (language === 'mr') {
      return {
        reply:
          'खरी सरकारी योजना किंवा कंपनी कधीही आधी नोंदणी फी, किट पैसे किंवा आधार OTP मागत नाही. तुम्ही तो WhatsApp मेसेज आमच्या "फसवा जॉब मेसेज तपासा" भागात पेस्ट करून लगेच तपासू शकता. पैसे गेले असल्यास 1930 वर कॉल करा.',
        spoken_summary:
          'खरी कंपनी कधीही आधी फी किंवा OTP मागत नाही. तुमचा मेसेज तपासण्यासाठी खालील बटण दाबा.',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'फसवा जॉब मेसेज आता तपासा',
            tab: 'livelihood',
            livelihoodSub: 'scam',
          },
          {
            label: 'पिंपरी-पुणे सुरक्षित दिवसाचे काम पहा',
            tab: 'map',
            mapCategory: 'local_work',
          },
        ],
        follow_up_prompts: ['पिंपरीमध्ये बचत गट कसा नोंदवायचा?', '60-सेकंद काम कार्ड कसे बनवायचे?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply:
          'कोई भी असली सरकारी योजना या कंपनी पहले रजिस्ट्रेशन फीस, किट के पैसे या आधार OTP नहीं मांगती। आप वह WhatsApp मेसेज हमारे "फर्जी जॉब मेसेज जांचें" पेज पर डालकर तुरंत जांच सकती हैं। ठगी होने पर 1930 पर कॉल करें।',
        spoken_summary:
          'असली कंपनी कभी पहले फीस या OTP नहीं मांगती। मेसेज जांचने के लिए नीचे दिया बटन दबाएं।',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'फर्जी जॉब मेसेज अभी जांचें',
            tab: 'livelihood',
            livelihoodSub: 'scam',
          },
          {
            label: 'पिंपरी-पुणे में सुरक्षित दिन का काम देखें',
            tab: 'map',
            mapCategory: 'local_work',
          },
        ],
        follow_up_prompts: ['पिंपरी में बचत गट कैसे जोड़ें?', '60-सेकंड काम कार्ड कैसे बनाएं?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply:
        'No genuine government scheme or employer asks for upfront kit fees, registration charges, or Aadhaar OTP. You can paste any suspicious WhatsApp message into our Scam Shield tool to check it in seconds. For cyber fraud, call 1930.',
      spoken_summary:
        'Genuine jobs never ask for upfront fees or OTP. Tap the button below to check your WhatsApp message now.',
      urgent_red_flag: false,
      suggested_actions: [
        {
          label: 'Open Check Fake Job Message',
          tab: 'livelihood',
          livelihoodSub: 'scam',
        },
        {
          label: 'See Verified Local Work in Pune & Pimpri',
          tab: 'map',
          mapCategory: 'local_work',
        },
      ],
      follow_up_prompts: ['How do I join a Bachat Gat in Pimpri?', 'How do I make a 60-sec work card?'],
      source_mode: 'fallback',
    };
  }

  // 3. Jan Aushadhi / Generic Medicines / Pincode Delivery
  if (/medicine|jan aushadhi|pharmacy|tablet|generic|price|iron|calcium|thyroid|औषध|गोळी|जन औषधी|दवा|दवाई|मेडिकल|पिनकोड/.test(lower)) {
    const store = findMatchingPin(lower, 'pharmacy_generic') || VERIFIED_MAP_PINS.find((p) => p.id === 'pmbjp-pimpri-ha-colony')!;
    if (language === 'mr') {
      const mrDistrict = store.district.toLowerCase().includes('pimpri')
        ? 'पिंपरी-चिंचवड'
        : store.district.toLowerCase().includes('mulshi')
          ? 'मुळशी'
          : 'पुणे';
      return {
        reply: `PMBJP जन औषधी केंद्रात डॉक्टरांनी लिहून दिलेल्या गोळ्या सुमारे 80% स्वस्त मिळतात (उदा. आयर्न + फॉलिक अ‍ॅसिड ₹34, कॅल्शियम ₹28). जवळचे अधिकृत दुकान: ${store.name} (${store.address}, पिनकोड ${store.pincode}). तुमचे औषध तपासण्यासाठी खालील बटण दाबा.`,
        spoken_summary: `जन औषधी दुकानात गोळ्या 80 टक्के स्वस्त मिळतात. जवळचे दुकान ${store.pincode} मध्ये आहे.`,
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'स्वस्त औषधे दर तपासा',
            tab: 'ask',
            askSub: 'medicine',
          },
          {
            label: `${mrDistrict} जन औषधी नकाशावर पहा`,
            tab: 'map',
            mapCategory: 'pharmacy_generic',
            mapPinId: store.id,
          },
        ],
        follow_up_prompts: ['पिंपरीमध्ये सरकारी हॉस्पिटल कुठे आहे?', 'माझ्या गावात औषध डिलिव्हरी मिळेल का?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply: `PMBJP जन औषधि केंद्र में डॉक्टर की लिखी दवाइयां लगभग 80% सस्ती मिलती हैं (जैसे आयरन + फोलिक एसिड ₹34, कैल्शियम ₹28)। पास की सरकारी दुकान: ${store.name} (${store.address}, पिनकोड ${store.pincode})। दाम देखने के लिए नीचे बटन दबाएं।`,
        spoken_summary: `जन औषधि केंद्र पर दवाइयां 80 प्रतिशत सस्ती मिलती हैं। पास की दुकान पिनकोड ${store.pincode} में है।`,
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'सस्ती दवाइयों के दाम देखें',
            tab: 'ask',
            askSub: 'medicine',
          },
          {
            label: 'नक्शे पर जन औषधि केंद्र देखें',
            tab: 'map',
            mapCategory: 'pharmacy_generic',
            mapPinId: store.id,
          },
        ],
        follow_up_prompts: ['पिंपरी में सरकारी अस्पताल कहाँ है?', 'मेरे पिनकोड पर दवा डिलीवरी होगी क्या?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply: `PMBJP Jan Aushadhi Kendras offer doctor-prescribed generic medicines at up to ~80% lower cost (for example Iron + Folic Acid at ~Rs 34 vs Rs 180 branded). A verified store near you is ${store.name} (${store.address}, ${store.pincode}).`,
      spoken_summary: `Jan Aushadhi Kendras save up to 80 percent on medicines. You can check prices or open ${store.name} on the map below.`,
      urgent_red_flag: false,
      suggested_actions: [
        {
          label: 'Open Low-Cost Medicines Checker',
          tab: 'ask',
          askSub: 'medicine',
        },
        {
          label: `Show ${store.name.split('—')[1]?.trim() || 'Jan Aushadhi'} on Map`,
          tab: 'map',
          mapCategory: 'pharmacy_generic',
          mapPinId: store.id,
        },
      ],
      follow_up_prompts: ['Which govt hospitals are in Pimpri-Chinchwad?', 'Check medicine delivery for 411018'],
      source_mode: 'fallback',
    };
  }

  // 4. Hospitals, Doctors & Clinics in Pune / Pimpri / Mulshi
  if (/hospital|clinic|doctor|phc|maternity|pregnant|ycm|jijamata|talera|bhosari|sassoon|kamla|sonawane|डॉक्टर|दवाखाना|हॉस्पिटल|रुग्णालय|प्रसूती|गरोदर|अस्पताल|डिलीवरी|गर्भवती/.test(lower)) {
    const clinic = findMatchingPin(lower, 'clinic_aam') || VERIFIED_MAP_PINS[0];
    if (language === 'mr') {
      return {
        reply: `पिंपरी-चिंचवड आणि पुण्यात मोफत/सरकारी प्रसूती व महिला आरोग्य सेवा उपलब्ध आहेत — जसे ${clinic.name} (${clinic.address}, ${clinic.pincode}, वेळ: ${clinic.openHours}). तुम्ही घरबसल्या महिला डॉक्टरांशी व्हिडिओ/ऑडिओवर बोलू शकता किंवा डॉक्टरला विचारण्याचे प्रश्न तयार करू शकता.`,
        spoken_summary: `${clinic.name} येथे सरकारी महिला आरोग्य सेवा मिळतात. तुम्ही खालील बटणाने नकाशा पाहू शकता किंवा महिला डॉक्टरांशी बोलू शकता.`,
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'नकाशावर हे हॉस्पिटल पहा',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: clinic.id,
          },
          {
            label: 'महिला डॉक्टरांशी बोला (व्हिडिओ / ऑडिओ)',
            tab: 'ask',
            askSub: 'video',
          },
          {
            label: 'डॉक्टरांचे प्रश्न तयार करा',
            tab: 'ask',
            askSub: 'prep',
          },
        ],
        follow_up_prompts: ['पिंपरीत स्वस्त जन औषधी दुकान कुठे आहे?', 'माझ्या आरोग्य नोंदी लॉक कशा करायच्या?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply: `पिंपरी-चिंचवड और पुणे में मुफ़्त व सरकारी महिला अस्पताल उपलब्ध हैं — जैसे ${clinic.name} (${clinic.address}, ${clinic.pincode}, समय: ${clinic.openHours})। आप घर बैठे महिला डॉक्टर से वीडियो/ऑडियो पर बात भी कर सकती हैं या डॉक्टर से पूछने के सवाल तैयार कर सकती हैं।`,
        spoken_summary: `${clinic.name} में सरकारी महिला स्वास्थ्य सेवा उपलब्ध है। नीचे बटन दबाकर नक्शा देखें या महिला डॉक्टर से बात करें।`,
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'नक्शे पर यह अस्पताल देखें',
            tab: 'map',
            mapCategory: 'clinic_aam',
            mapPinId: clinic.id,
          },
          {
            label: 'महिला डॉक्टर से बात करें',
            tab: 'ask',
            askSub: 'video',
          },
          {
            label: 'डॉक्टर के सवाल तैयार करें',
            tab: 'ask',
            askSub: 'prep',
          },
        ],
        follow_up_prompts: ['पिंपरी में जन औषधि दुकान कहाँ है?', 'अपने सेहत नोट्स पर पिन लॉक कैसे लगाएं?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply: `Verified government & free maternity hospitals in Pimpri-Chinchwad and Pune include ${clinic.name} (${clinic.address}, ${clinic.pincode} · ${clinic.openHours}). You can also speak with verified female doctors on audio/video or prepare your visit questions safely here.`,
      spoken_summary: `${clinic.name} is open for women's care. Tap below to view it on the map or talk to a verified female doctor.`,
      urgent_red_flag: false,
      suggested_actions: [
        {
          label: `Show on Nearby Map (${clinic.pincode})`,
          tab: 'map',
          mapCategory: 'clinic_aam',
          mapPinId: clinic.id,
        },
        {
          label: 'Talk to a Verified Female Doctor',
          tab: 'ask',
          askSub: 'video',
        },
        {
          label: 'Prepare Doctor Questions',
          tab: 'ask',
          askSub: 'prep',
        },
      ],
      follow_up_prompts: ['Where is the nearest Jan Aushadhi in Pimpri?', 'How do I keep my health notes private?'],
      source_mode: 'fallback',
    };
  }

  // 5. Private Health Notes / PIN Lock / Quick-Hide Privacy
  if (/note|vault|pin|lock|hide|private|privacy|discreet|shared phone|नोंदी|लॉक|लपवा|खाजगी|नोट्स|छिपा|निजी/.test(lower)) {
    if (language === 'mr') {
      return {
        reply:
          'तुमच्या सर्व आरोग्य नोंदी आणि आठवणी फक्त तुमच्याच फोनवर राहतात (क्लाउडवर जात नाहीत). तुम्ही 4-अंकी पिन लॉक लावू शकता, नावे लपवण्याचा "गोपनीय मोड" सुरू करू शकता, किंवा कधीही Esc दाबून स्क्रीन लपवू शकता.',
        spoken_summary:
          'तुमच्या आरोग्य नोंदी फक्त याच फोनवर सुरक्षित राहतात आणि त्यावर 4-अंकी पिन लॉक लावता येतो.',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'माझ्या खाजगी आरोग्य नोंदी उघडा',
            tab: 'vault',
          },
        ],
        follow_up_prompts: ['डॉक्टरांचे प्रश्न कसे जपायचे?', 'पिंपरी-पुणे दवाखाने नकाशावर दाखवा'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply:
          'आपके सभी सेहत नोट्स और रिमाइंडर सिर्फ़ इसी फ़ोन पर रहते हैं (इंटरनेट सर्वर पर नहीं जाते)। आप 4-अंक का पिन लॉक लगा सकती हैं, नाम छिपाने वाला मोड चालू कर सकती हैं, या कभी भी Esc दबाकर स्क्रीन छिपा सकती हैं।',
        spoken_summary:
          'आपके सभी सेहत नोट्स सिर्फ़ इसी फ़ोन पर सुरक्षित रहते हैं और आप 4-अंक का पिन लॉक लगा सकती हैं।',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: 'मेरे निजी सेहत नोट्स खोलें',
            tab: 'vault',
          },
        ],
        follow_up_prompts: ['डॉक्टर से पूछने के सवाल कैसे बनाएं?', 'पुणे और पिंपरी के अस्पताल दिखाएं'],
        source_mode: 'fallback',
      };
    }
    return {
      reply:
        'All your health notes, reminders, and doctor questions stay strictly on your own phone—never sent to any cloud server. You can turn on a 4-digit PIN lock, mask sensitive labels for shared phones, or press Esc anytime to switch to a decoy screen.',
      spoken_summary:
        'Your health notes stay strictly on this phone with optional 4-digit PIN lock and label masking. Tap below to open them.',
      urgent_red_flag: false,
      suggested_actions: [
        {
          label: 'Open My Private Health Notes',
          tab: 'vault',
        },
      ],
      follow_up_prompts: ['How do I prepare doctor questions?', 'Show Pimpri-Chinchwad hospitals on map'],
      source_mode: 'fallback',
    };
  }

  // 6. Career, Work, Bachat Gat, Schemes, Childcare & Free Training (RSETI/MAVIM)
  if (/work|job|career|bachat|shg|scheme|loan|mudra|rseti|mavim|training|stitch|tailor|kaam|parichay|mentor|childcare|palna|anganwadi|काम|करियर|बचत गट|योजना|प्रशिक्षण|पाळणाघर|अंगणवाडी|नोकरी|नौकरी|ट्रेनिंग|कर्ज|लोन/.test(lower)) {
    const isTraining = /rseti|mavim|training|skill|course|प्रशिक्षण|ट्रेनिंग|शिक/.test(lower);
    const isChildcare = /childcare|palna|creche|anganwadi|पाळणाघर|अंगणवाडी|पालना|आंगनवाड़ी/.test(lower);
    const pin = isChildcare
      ? findMatchingPin(lower, 'childcare_palna')
      : isTraining
        ? findMatchingPin(lower, 'skilling_hub')
        : findMatchingPin(lower, 'local_work');

    if (language === 'mr') {
      return {
        reply: `पुणे आणि पिंपरी-चिंचवडमध्ये महिलांसाठी अनेक सरकारी मदत व सुरक्षित दिवसाच्या कामाच्या संधी आहेत — जसे PCMC समाज विकास विभाग (बचत गट कक्ष, पिंपरी), बँक ऑफ महाराष्ट्र RSETI (हडपसर व तळेगाव दाभाडे मोफत प्रशिक्षण), माविम (MAVIM) पुणे, आणि अन्नपूर्णा महिला मंडळ. तुम्ही फक्त 60 सेकंद बोलून तुमचे काम कार्डही बनवू शकता.`,
        spoken_summary:
          'पिंपरी-चिंचवड आणि पुण्यात बचत गट, मोफत RSETI प्रशिक्षण आणि सुरक्षित दिवसाचे काम उपलब्ध आहे. खालील बटण दाबून लगेच पहा.',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: '60-सेकंद काम कार्ड बनवा',
            tab: 'livelihood',
            livelihoodSub: 'kaam',
          },
          {
            label: 'सरकारी योजना व बचत गट पहा',
            tab: 'livelihood',
            livelihoodSub: 'schemes',
          },
          ...(pin
            ? [
                {
                  label: 'नकाशावर केंद्र पहा',
                  tab: 'map' as const,
                  mapCategory: pin.layer,
                  mapPinId: pin.id,
                },
              ]
            : []),
        ],
        follow_up_prompts: ['फसवा WhatsApp जॉब मेसेज कसा ओळखावा?', 'महिला मार्गदर्शकांशी मोफत कसे बोलावे?'],
        source_mode: 'fallback',
      };
    }
    if (language === 'hi') {
      return {
        reply: `पुणे और पिंपरी-चिंचवड में महिलाओं के लिए कई सरकारी योजनाएं और सुरक्षित दिन के काम हैं — जैसे PCMC समाज विकास विभाग (पिंपरी बचत गट केंद्र), बैंक ऑफ महाराष्ट्र RSETI (हडपसर व तलेगांव मुफ़्त ट्रेनिंग), माविम (MAVIM) पुणे और अन्नपूर्णा महिला मंडल। आप 60 सेकंड बोलकर अपना काम कार्ड भी बना सकती हैं।`,
        spoken_summary:
          'पुणे और पिंपरी-चिंचवड में बचत गट, मुफ़्त RSETI ट्रेनिंग और सुरक्षित दिन का काम उपलब्ध है। नीचे दिए बटन से तुरंत खोलें।',
        urgent_red_flag: false,
        suggested_actions: [
          {
            label: '60-सेकंड काम कार्ड बनाएं',
            tab: 'livelihood',
            livelihoodSub: 'kaam',
          },
          {
            label: 'सरकारी योजनाएं व बचत गट देखें',
            tab: 'livelihood',
            livelihoodSub: 'schemes',
          },
          ...(pin
            ? [
                {
                  label: 'नक्शे पर केंद्र देखें',
                  tab: 'map' as const,
                  mapCategory: pin.layer,
                  mapPinId: pin.id,
                },
              ]
            : []),
        ],
        follow_up_prompts: ['फर्जी जॉब मेसेज कैसे पहचानें?', 'महिला मेंटर से मुफ़्त बात कैसे करें?'],
        source_mode: 'fallback',
      };
    }
    return {
      reply: `We have verified Pune & Pimpri-Chinchwad work and free training hubs—including PCMC Mahila Bachat Gat Cell (Pimpri), Bank of Maharashtra RSETI (Hadapsar & Talegaon Dabhade), MAVIM Pune, Annapurna Mahila Mandal (Warje), and daytime local roles with Anganwadi/Palna childcare nearby. You can also speak for 60 seconds to create your WhatsApp Work Card.`,
      spoken_summary:
        'You can explore Pimpri and Pune Bachat Gat hubs, free RSETI training, and build your 60-second work card using the buttons below.',
      urgent_red_flag: false,
      suggested_actions: [
        {
          label: 'Build 60-Sec Work Card',
          tab: 'livelihood',
          livelihoodSub: 'kaam',
        },
        {
          label: 'Explore Govt Schemes & Bachat Gat',
          tab: 'livelihood',
          livelihoodSub: 'schemes',
        },
        ...(pin
          ? [
              {
                label: 'View Hub on Nearby Map',
                tab: 'map' as const,
                mapCategory: pin.layer,
                mapPinId: pin.id,
              },
            ]
          : []),
      ],
      follow_up_prompts: ['Check if a WhatsApp job offer is fake', 'Find Anganwadi childcare near Pimpri'],
      source_mode: 'fallback',
    };
  }

  // 7. Default Helpful Orientation Guide
  if (language === 'mr') {
    return {
      reply:
        'नमस्कार ताई! मी सखी AI आहे. मी तुम्हाला पुणे, पिंपरी-चिंचवड आणि मुळशीमधील सरकारी दवाखाने, स्वस्त जन औषधी दुकाने, बचत गट, मोफत प्रशिक्षण आणि फसवे मेसेज तपासण्यासाठी थेट योग्य पानावर नेऊ शकते. खालीलपैकी कोणत्या गोष्टीची मदत हवी आहे?',
      spoken_summary:
        'नमस्कार ताई! मी सखी AI आहे. तुम्हाला डॉक्टर, स्वस्त औषधे, काम किंवा जवळचा नकाशा कशाची मदत हवी आहे ते बोला किंवा खाली बटण दाबा.',
      urgent_red_flag: false,
      suggested_actions: [
        { label: 'डॉक्टर व आरोग्य उघडा', tab: 'ask', askSub: 'prep' },
        { label: 'काम व बचत गट उघडा', tab: 'livelihood', livelihoodSub: 'kaam' },
        { label: 'पुणे व पिंपरी नकाशा पहा', tab: 'map', mapCategory: 'all' },
      ],
      follow_up_prompts: [
        'पिंपरी-चिंचवडमध्ये सरकारी हॉस्पिटल कुठे आहे?',
        'स्वस्त जन औषधी दुकान दाखवा',
        'फसवा जॉब मेसेज कसा तपासायचा?',
      ],
      source_mode: 'fallback',
    };
  }
  if (language === 'hi') {
    return {
      reply:
        'नमस्ते बहन! मैं सखी AI हूँ। मैं आपको पुणे, पिंपरी-चिंचवड और मुलशी के सरकारी अस्पताल, सस्ती जन औषधि दुकान, बचत गट, मुफ़्त ट्रेनिंग और फर्जी जॉब मेसेज जांचने के लिए सीधे सही पेज पर ले जा सकती हूँ। आज किस चीज़ में मदद चाहिए?',
      spoken_summary:
        'नमस्ते बहन! मैं सखी AI हूँ। आपको डॉक्टर, सस्ती दवा, काम या पास का नक्शा किसमें मदद चाहिए, बोलकर बताएं या नीचे बटन दबाएं।',
      urgent_red_flag: false,
      suggested_actions: [
        { label: 'डॉक्टर व सेहत खोलें', tab: 'ask', askSub: 'prep' },
        { label: 'काम व बचत गट खोलें', tab: 'livelihood', livelihoodSub: 'kaam' },
        { label: 'पुणे व पिंपरी नक्शा देखें', tab: 'map', mapCategory: 'all' },
      ],
      follow_up_prompts: [
        'पिंपरी-चिंचवड में सरकारी अस्पताल कहाँ है?',
        'सस्ती जन औषधि दुकान दिखाएं',
        'फर्जी जॉब मेसेज कैसे जांचें?',
      ],
      source_mode: 'fallback',
    };
  }
  return {
    reply:
      'Hello! I am Sakhi AI. I know everything on this website—including verified Pune, Pimpri-Chinchwad, and Mulshi government hospitals, Jan Aushadhi pharmacies, female doctors, Bachat Gat schemes, free RSETI training, and scam checks. Ask me anything or tap a shortcut below and I will take you right there.',
    spoken_summary:
      'Hello! I am Sakhi AI. Ask me about doctors, low-cost medicines, local work, or Pune and Pimpri places, and I can take you straight there.',
    urgent_red_flag: false,
    suggested_actions: [
      { label: 'Go to Doctors & Health', tab: 'ask', askSub: 'prep' },
      { label: 'Go to Career & Work', tab: 'livelihood', livelihoodSub: 'kaam' },
      { label: 'Open Pune & Pimpri Map', tab: 'map', mapCategory: 'all' },
    ],
    follow_up_prompts: [
      'Which govt hospitals are in Pimpri-Chinchwad?',
      'Find Jan Aushadhi store near Pimpri or Kothrud',
      'How do I check a fake WhatsApp job offer?',
    ],
    source_mode: 'fallback',
  };
}
