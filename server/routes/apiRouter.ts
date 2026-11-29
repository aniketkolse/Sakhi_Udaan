import { Router } from 'express';
import { z } from 'zod';
import {
  CareerBridgeRequestSchema,
  CareerBridgeResponseSchema,
  DoctorPrepRequestSchema,
  DoctorPrepResponseSchema,
  ImpactEventRequestSchema,
  MedicineCheckRequestSchema,
  PincodeDeliveryRequestSchema,
  SakhiChatRequestSchema,
  SakhiChatResponseSchema,
  ScamShieldRequestSchema,
  ScamShieldResponseSchema,
} from '../../shared/schemas';
import type {
  CareerBridgeResponse,
  DoctorPrepResponse,
  ImpactAggregates,
  LanguageCode,
  MedicineCheckResponse,
  SakhiChatResponse,
  ScamShieldResponse,
  ZeroPiiImpactEvent,
} from '../../shared/types';
import { VERIFIED_MEDICINES } from '../../src/data/verifiedMedicines';
import {
  buildCareerBridgeFallback,
  buildDoctorPrepFallback,
  buildMentalSupportCard,
  buildScamShieldFallback,
} from '../data/fallbackResponses';
import {
  CAREER_BRIDGE_GEMINI_SCHEMA,
  DOCTOR_PREP_GEMINI_SCHEMA,
  MEDICINE_LOCALIZE_GEMINI_SCHEMA,
  SAKHI_CHAT_GEMINI_SCHEMA,
  SCAM_SHIELD_GEMINI_SCHEMA,
  generateStructuredJson,
  getGeminiClient,
  synthesizeSpeechWithGemini,
  transcribeAudioWithGemini,
} from '../services/geminiClient';
import {
  isElevenLabsConfigured,
  synthesizeSpeechWithElevenLabs,
  transcribeWithElevenLabs,
} from '../services/elevenLabsClient';
import {
  generateJsonWithTokenHarbor,
  isTokenHarborConfigured,
} from '../services/tokenHarborClient';
import { evaluateHealthQuerySafety, evaluateScamHeuristics } from '../services/safetyGuardrail';
import {
  buildSakhiChatFallback,
  buildWebsiteKnowledgePrompt,
  sanitizeChatActions,
} from '../services/sakhiChatLogic';
import { evaluatePincodeDelivery } from './pincodeLogic';

const router = Router();

// Strict JSON contract for Token Harbor (OpenAI-style JSON mode) so the chat
// brain returns exactly the fields SakhiChatResponseSchema validates.
const SAKHI_CHAT_JSON_CONTRACT = `{
  "reply": "string — 2-3 short spoken-friendly sentences, under 60 words, in the website language",
  "spoken_summary": "string — 1-2 natural sentences for text-to-speech",
  "urgent_red_flag": false,
  "response_mode": "standard_care_prep | emotional_support | crisis_intervention",
  "suggested_actions": [
    {
      "label": "short 2-5 word button label",
      "tab": "home | vault | ask | map | livelihood | partner",
      "askSub": "prep | video | medicine (optional)",
      "livelihoodSub": "kaam | schemes | scam | mentors (optional)",
      "mapCategory": "all | clinic_aam | pharmacy_generic | local_work | childcare_palna | skilling_hub (optional)",
      "mapPinId": "verified pin id (optional)"
    }
  ],
  "follow_up_prompts": ["short follow-up under 7 words"]
}`;

// Strictly Zero-PII in-memory mirror of aggregate outcomes (synced with Firestore on client)
const impactAggregates: ImpactAggregates = {
  completedReferrals: 142,
  servicesAccessed: 389,
  pathwaysStarted: 118,
  scamsBlocked: 94,
  barriersReduced: 267,
  updatedAtISO: new Date().toISOString(),
};

const recentZeroPiiEvents: ZeroPiiImpactEvent[] = [
  {
    eventType: 'referral_completed',
    category: 'clinic_aam',
    barrierReduced: 'verified_info',
    districtBucket: 'Pune_Rural',
    monthBucket: '2026-11',
    timestampISO: '2026-11-26T09:40:00.000Z',
  },
  {
    eventType: 'medicine_checked',
    category: 'jan_aushadhi_generic',
    barrierReduced: 'cost_saved',
    districtBucket: 'Pune_Rural',
    monthBucket: '2026-11',
    timestampISO: '2026-11-26T10:15:00.000Z',
  },
  {
    eventType: 'pathway_started',
    category: 'bachat_gat_shg',
    barrierReduced: 'work_clarity',
    districtBucket: 'Satara_Rural',
    monthBucket: '2026-11',
    timestampISO: '2026-11-26T11:05:00.000Z',
  },
];

// GET /api/health — Service health check. Returns { ok: true, service: 'sakhi-udaan' }.
router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'sakhi-udaan' });
});

// GET /api/public-config — Public-safe runtime config (never exposes server secrets).
// Returns only referrer-restricted client keys (Google Maps API key).
router.get('/public-config', (_req, res) => {
  const key = process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  res.json({
    mapsApiKey: key,
    googleMapsApiKey: key,
  });
});

// POST /api/doctor-prep — Three-Mode Non-Diagnostic Shield.
// Stage-1 deterministic guardrail + Gemini classification returns standard_care_prep,
// emotional_support, or crisis_intervention. Never diagnoses, prescribes, or scans prescriptions.
// Crisis/wrong-step queries return immediately with 14416/181/112 helplines — zero LLM wait.
router.post('/doctor-prep', async (req, res) => {
  const parsed = DoctorPrepRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a short health question or visit note (2–1200 chars).' });
    return;
  }

  const { query, language, lifeStage } = parsed.data;
  const safety = evaluateHealthQuerySafety(query);

  // Priority 1: Crisis Intervention ALWAYS returns immediately (ZERO network/LLM wait)
  if (safety.responseMode === 'crisis_intervention') {
    const crisisPayload = buildDoctorPrepFallback(
      query,
      language,
      true,
      true,
      safety.guardrailReason,
      'crisis_intervention'
    );
    res.json(crisisPayload);
    return;
  }

  // Priority 2: Acute Physical Emergency Override returns immediately
  if (safety.isPhysicalEmergency) {
    const emergencyPayload = buildDoctorPrepFallback(
      query,
      language,
      true,
      true,
      safety.guardrailReason,
      'standard_care_prep'
    );
    res.json(emergencyPayload);
    return;
  }

  const languageName =
    language === 'mr'
      ? 'simple, warm everyday Marathi (Devanagari script)'
      : language === 'hi'
        ? 'simple, warm everyday Hindi (Devanagari script)'
        : 'clear, warm everyday Indian English';

  const systemInstruction = `You are Sakhi Udaan's Compassionate Non-Diagnostic Care Preparation & Emotional Support Assistant for rural and transitioning women in India.
Respond strictly in ${languageName}.

THREE-MODE CLASSIFICATION RULES:
1. "crisis_intervention": Choose if the user expresses ANY self-harm, suicidal thoughts, wanting to end life, taking a "wrong step/decision", or immediate domestic/physical danger. Set "urgent_red_flag": true, "guardrail_triggered": true, "recommended_service_category": "helpline", and populate "support_card" completely (highlighting Tele-MANAS 14416, Women Helpline 181, Emergency 112, Health 104).
2. "emotional_support": Choose if the user expresses mental trauma, heavy tension/stress, emotional breakdown, postpartum sadness, panic, sleepless worry, loneliness, fear of judgment, or wanting to stop consulting a doctor/counselor. Set "urgent_red_flag": false, "recommended_service_category": "verified_doctor", and populate "support_card" completely with:
   - warm_opening (2-3 deeply empathetic, non-judgmental Sakhi sentences)
   - pause_and_breathe_note (gentle 60-second pause & slow breathing cue)
   - why_not_to_stop_help (reassuring explanation of why continuing confidential human counseling/doctor care is safe and helpful)
   - immediate_safe_steps (3-4 rural-friendly numbered steps)
   - words_to_say_script (1-2 exact sentences she can read aloud to call 14416 or talk to a doctor/ASHA worker)
   - questions_for_counselor (3-4 gentle questions)
   - helplines (14416 Tele-MANAS, 181 Women Helpline, 112 Emergency, 104 Health)
   - audio_comfort_script (calm 30-second spoken script to read aloud)
3. "standard_care_prep": Default mode for physical health questions & doctor visit preparation.

STRICT NON-DIAGNOSTIC RULES (NEVER VIOLATE):
- NEVER diagnose any medical or psychiatric condition, NEVER prescribe or suggest medicines/dosages, NEVER output disease risk scores, and NEVER scan/interpret prescriptions.
- If the user asks for a diagnosis, risk score, tablet/medicine recommendation, or prescription scan, set "guardrail_triggered": true and redirect gently to a verified human doctor with 4-5 safe questions.
- Keep language deeply respectful, calm, non-preachy, and easy to read aloud.`;

  const aiResult = await generateStructuredJson<DoctorPrepResponse>({
    tier: 'fast',
    systemInstruction,
    userPrompt: `User life stage: ${lifeStage || 'general'}. Stage-1 detected mode: ${safety.responseMode}. Stage-1 guardrail flag: ${safety.guardrailTriggered}. User input: "${query}"`,
    responseSchema: DOCTOR_PREP_GEMINI_SCHEMA,
  });

  if (aiResult) {
    const validated = DoctorPrepResponseSchema.safeParse(aiResult);
    if (validated.success) {
      // Never allow Stage-2 LLM output to downgrade Stage-1 emotional_support or crisis_intervention
      const effectiveMode =
        validated.data.response_mode === 'crisis_intervention'
          ? 'crisis_intervention'
          : safety.responseMode === 'emotional_support' ||
              validated.data.response_mode === 'emotional_support'
            ? 'emotional_support'
            : 'standard_care_prep';

      const needsSupportCard =
        effectiveMode === 'crisis_intervention' || effectiveMode === 'emotional_support';
      const fallbackSupportCard = needsSupportCard
        ? buildMentalSupportCard(language, effectiveMode)
        : undefined;

      const finalResponse: DoctorPrepResponse = {
        ...validated.data,
        response_mode: effectiveMode,
        guardrail_triggered:
          effectiveMode === 'crisis_intervention' ||
          safety.guardrailTriggered ||
          validated.data.guardrail_triggered,
        guardrail_reason:
          validated.data.guardrail_reason ||
          (safety.guardrailTriggered ? safety.guardrailReason : ''),
        urgent_red_flag:
          effectiveMode === 'crisis_intervention' ||
          safety.urgentRedFlag ||
          validated.data.urgent_red_flag,
        support_card: needsSupportCard
          ? validated.data.support_card || fallbackSupportCard
          : undefined,
        source_mode: 'gemini',
      };
      res.json(finalResponse);
      return;
    }
  }

  const fallback = buildDoctorPrepFallback(
    query,
    language,
    false,
    safety.guardrailTriggered,
    safety.guardrailReason,
    safety.responseMode
  );
  res.json(fallback);
});

// POST /api/medicine-check — PMBJP Jan Aushadhi & CDSCO Generic Verification.
// Matches prescribed medicine to generic salt, returns ~80% savings vs branded price,
// pharmacist checklist, storage note, and honest pincode delivery routing.
router.post('/medicine-check', async (req, res) => {
  const parsed = MedicineCheckRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a doctor-prescribed medicine name.' });
    return;
  }

  const { medicineName, language } = parsed.data;
  const q = medicineName.toLowerCase();

  const match = VERIFIED_MEDICINES.find(
    (entry) =>
      entry.genericSalt.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q) ||
      entry.brandExamples.some((b) => b.toLowerCase().includes(q) || q.includes(b.toLowerCase()))
  );

  const defaultDisclaimer =
    language === 'mr'
      ? 'फक्त डॉक्टरांनी लिहून दिलेल्या औषधांसाठी माहिती. डॉक्टर किंवा परवानाधारक फार्मासिस्टला विचारल्याशिवाय डोस बदलू नका.'
      : language === 'hi'
        ? 'केवल डॉक्टर द्वारा लिखी गई दवाओं की जानकारी के लिए। डॉक्टर या फार्मासिस्ट से पूछे बिना खुराक न बदलें।'
        : 'For medicines already prescribed by a qualified doctor. Never start, stop, or change dosage without asking your doctor or licensed pharmacist.';

  if (!match) {
    const unmatchedChecklist =
      language === 'mr'
        ? [
            'फार्मासिस्टला प्रिस्क्रिप्शनवरील अचूक जेनेरिक घटक (Generic Salt) व mg/mcg ताकद तपासण्यास सांगा.',
            'औषधाची बनवण्याची व मुदतीची तारीख (Expiry Date) आणि सील केलेले पाकीट तपासा.',
            'तुमच्या गावच्या PHC किंवा आयुष्मान आरोग्य मंदिरात ही गोळी मोफत मिळते का ते विचारा.',
          ]
        : language === 'hi'
          ? [
              'दवा दुकानदार से पर्चे पर लिखा सही जेनेरिक सॉल्ट नाम व mg/mcg ताकत मिलाने को कहें।',
              'पत्ते पर बनने की और खत्म होने की तारीख (Expiry Date) व सील जरूर जांचें।',
              'पता करें कि आपके सरकारी PHC या आयुष्मान आरोग्य मंदिर में यह दवा मुफ़्त मिलती है या नहीं।',
            ]
          : [
              'Ask the pharmacist to match the exact Generic Salt & mg/mcg strength printed on your prescription.',
              'Confirm manufacturing & expiry dates and sealed strip packaging.',
              'Check whether your Taluka PHC or Ayushman Arogya Mandir dispenses this generic free.',
            ];

    const unmatched: MedicineCheckResponse = {
      matched: false,
      savingsPercent: 0,
      disclaimer: defaultDisclaimer,
      localizedStorageNote:
        language === 'mr'
          ? 'हे औषध आमच्या स्थानिक PMBJP यादीत आढळले नाही. कृपया चिठ्ठीवरील मूळ घटक (Generic Salt) नाव जन औषधी केंद्रातील फार्मासिस्टला दाखवा.'
          : language === 'hi'
            ? 'यह दवा हमारी स्थानीय PMBJP सूची में नहीं मिली। कृपया पर्चे पर लिखा जेनेरिक सॉल्ट नाम नजदीकी जन औषधि दुकानदार को दिखाएं।'
            : 'This medicine is not in our curated offline PMBJP list yet. Show your doctor’s prescription to a licensed Jan Aushadhi pharmacist to check if an exact generic salt equivalent is approved.',
      pharmacistChecklist: unmatchedChecklist,
      verifiedSource: 'PMBJP Jan Aushadhi Sugam / CDSCO Advisory',
      lastUpdatedISO: '2026-11-25',
      source_mode: 'fallback',
    };
    res.json(unmatched);
    return;
  }

  const savingsPercent = Math.round(
    ((match.estimatedBrandINR - match.estimatedJanAushadhiINR) / match.estimatedBrandINR) * 100
  );

  const OFFLINE_MED_LOCALE: Record<
    string,
    {
      mr: { storageNote: string; checks: string[] };
      hi: { storageNote: string; checks: string[] };
    }
  > = {
    'med-iron-folic': {
      mr: {
        storageNote: 'गोळ्या लहान मुलांपासून दूर थंड आणि कोरड्या जागी ठेवा.',
        checks: [
          'चिठ्ठीवर लिहिलेली नेमकी ताकद (100mg आयर्न + फॉलिक अ‍ॅसिड) तपासा.',
          'जेवणानंतर घ्यायची का आणि चहा/कॉफीच्या 1 तास आधी-नंतर टाळावे का ते विचारा.',
          'जवळच्या सरकारी PHC किंवा आयुष्मान आरोग्य मंदिरात मोफत आयर्न गोळ्या आहेत का ते पहा.',
        ],
      },
      hi: {
        storageNote: 'गोलियां बच्चों से दूर ठंडी और सूखी जगह पर रखें।',
        checks: [
          'पर्चे पर लिखी सही ताकत (100mg आयरन + फॉलिक एसिड) फार्मासिस्ट से मिलाएं।',
          'पूछें कि खाना खाने के बाद लेनी है और चाय/कॉफी के 1 घंटे आगे-पीछे न लें।',
          'नजदीकी सरकारी PHC या आयुष्मान आरोग्य मंदिर में मुफ़्त आयरन की गोली मिलती है या नहीं पूछें।',
        ],
      },
    },
    'med-calcium-d3': {
      mr: {
        storageNote: 'थेट उन्हापासून दूर 25°C पेक्षा कमी तापमानात ठेवा आणि एक्सपायरी तारीख तपासा.',
        checks: [
          'बदलून घेण्याआधी चिठ्ठीवरील व्हिटॅमिन D3 ची मात्रा तपासा.',
          'कॅल्शियम आणि आयर्नची गोळी किमान 2 तासांच्या अंतराने घ्यावी का ते डॉक्टरांना विचारा.',
          'पत्ते सील बंद आहेत ना आणि PMBJP हिरवी पट्टी व बॅच नंबर तपासा.',
        ],
      },
      hi: {
        storageNote: 'सीधी धूप से दूर ठंडी जगह पर रखें और पत्ते पर तारीख जांच लें।',
        checks: [
          'कोई भी दूसरी कंपनी की दवा लेने से पहले पर्चे पर विटामिन D3 की मात्रा मिलाएं।',
          'डॉक्टर या फार्मासिस्ट से पूछें कि कैल्शियम और आयरन की गोली के बीच 2 घंटे का अंतर रखें।',
          'सील सही हो और PMBJP जन औषधि की मुहर व तारीख साफ दिखे, यह जांच लें।',
        ],
      },
    },
    'med-paracetamol': {
      mr: {
        storageNote: 'मुलांच्या हाताला लागणार नाही अशा कोरड्या कपाटात ठेवा; डॉक्टरांशिवाय डोस दुप्पट करू नका.',
        checks: [
          'डॉक्टरांनी 500mg लिहिले आहे की 650mg हे फार्मासिस्टकडून तपासून घ्या.',
          'सर्दी-खोकल्याच्या इतर गोळ्यांमध्येही पॅरासिटामॉल नाही ना हे विचारा, म्हणजे डोस दुप्पट होणार नाही.',
          'गरोदरपणात किंवा बाळाला दूध पाजताना किती तासांनी घ्यावी ते विचारा.',
        ],
      },
      hi: {
        storageNote: 'बच्चों से दूर सूखी अलमारी में रखें; डॉक्टर से पूछे बिना खुराक दोगुनी न करें।',
        checks: [
          'जांच लें कि डॉक्टर ने 500mg लिखी है या 650mg।',
          'सर्दी-जुकाम की दूसरी दवाओं में भी पैरासिटामोल तो नहीं है, यह पूछ लें।',
          'गर्भावस्था या बच्चे को दूध पिलाने के समय कितने घंटे का अंतर रखें, यह पूछें।',
        ],
      },
    },
    'med-ors': {
      mr: {
        storageNote: 'संपूर्ण पाकीट 1 लिटर उकळून थंड केलेल्या स्वच्छ पाण्यात मिसळा आणि 24 तासांत वापरा.',
        checks: [
          'पाकिटावर WHO फॉर्म्युला ORS स्पष्ट लिहिलेले आहे का ते तपासा (गोड सरबत नाही).',
          'घरच्या वापरासाठी आशा ताई किंवा PHC कडून मोफत ORS पाकिटे मिळतात का विचारा.',
          'पाण्यात मिसळण्याआधी एक्सपायरी तारीख तपासून घ्या.',
        ],
      },
      hi: {
        storageNote: 'पूरा पैकेट 1 लीटर उबालकर ठंडे किए साफ पानी में घोलें और 24 घंटे के अंदर पिएं।',
        checks: [
          'देखें कि पैकेट पर WHO फॉर्मूला ORS साफ लिखा हो (कोई मीठा एनर्जी ड्रिंक न हो)।',
          'घर में रखने के लिए आशा दीदी या PHC से मुफ़्त ORS पैकेट मिल सकते हैं, पूछ लें।',
          'पानी में घोलने से पहले बनने व खत्म होने की तारीख जांच लें।',
        ],
      },
    },
    'med-thyroid': {
      mr: {
        storageNote: 'बाटलीचे झाकण घट्ट बंद करून ओलावा आणि उजेडापासून दूर ठेवा.',
        checks: [
          'महत्त्वाचे: नेमकी ताकद (25mcg, 50mcg किंवा 75mcg) तपासा — ताकद अजिबात बदलू नका.',
          'थायरॉईडच्या गोळीची कंपनी बदलण्याआधी डॉक्टरांना विचारा, कारण TSH तपासणी लागू शकते.',
          'बाटलीचे सील आणि एक्सपायरी तारीख नक्की तपासा.',
        ],
      },
      hi: {
        storageNote: 'डिब्बी का ढक्कन कसकर बंद रखें और नमी व धूप से बचाएं।',
        checks: [
          'जरूरी: सही मात्रा (25mcg, 50mcg या 75mcg) जरूर मिलाएं — ताकत बिल्कुल न बदलें।',
          'थायरॉइड दवा की कंपनी बदलने से पहले डॉक्टर से जरूर पूछें।',
          'डिब्बी की सील और एक्सपायरी तारीख ध्यान से देख लें।',
        ],
      },
    },
    'med-metformin': {
      mr: {
        storageNote: 'मूळ पट्टीतच थंड आणि कोरड्या जागी ठेवा.',
        checks: [
          'चिठ्ठीवर SR (हळू काम करणारी) लिहिले आहे की साधी गोळी हे तपासून घ्या.',
          'सरकारी PHC किंवा NCD क्लिनिकमधून महिन्याची मोफत गोळी मिळते का विचारा.',
          'जेवणासोबत कधी घ्यायची ते डॉक्टर किंवा फार्मासिस्टला विचारा.',
        ],
      },
      hi: {
        storageNote: 'असली पत्ते में ही ठंडी और सूखी जगह पर रखें।',
        checks: [
          'देखें कि पर्चे पर SR लिखा है या सादा मेटफॉर्मिन।',
          'सरकारी PHC में महीने भर की मुफ़्त दवा मिलती है या नहीं, पता करें।',
          'खाने के साथ या बाद में लेने का सही समय पूछ लें।',
        ],
      },
    },
    'med-folic-acid': {
      mr: {
        storageNote: 'उष्णता आणि ओलाव्यापासून दूर ठेवा.',
        checks: [
          'डॉक्टरांनी सांगितलेली नेमकी मात्रा (400mcg की 5mg) तपासा.',
          'अंगणवाडी किंवा आशा ताईंकडून मोफत सरकारी पट्टी मिळते का विचारा.',
          'पट्टी व्यवस्थित सील केलेली आणि मुदतीत आहे ना ते पहा.',
        ],
      },
      hi: {
        storageNote: 'गर्मी और नमी से दूर रखें।',
        checks: [
          'डॉक्टर द्वारा लिखी सही मात्रा (400mcg या 5mg) मिला लें।',
          'आंगनवाड़ी या आशा दीदी के पास सरकारी मुफ़्त पत्ता मिलता है या नहीं पूछें।',
          'पत्ते की सील और तारीख जांच लें।',
        ],
      },
    },
  };

  const localizedDefaults =
    language !== 'en' ? OFFLINE_MED_LOCALE[match.id]?.[language] : undefined;

  let localizedStorageNote = localizedDefaults?.storageNote || match.storageNote;
  let pharmacistChecklist = localizedDefaults?.checks || match.pharmacistChecks;
  let disclaimer = defaultDisclaimer;
  let sourceMode: 'gemini' | 'fallback' = 'fallback';

  if (language !== 'en') {
    const langLabel = language === 'mr' ? 'simple everyday Marathi' : 'simple everyday Hindi';
    const localized = await generateStructuredJson<{
      disclaimer: string;
      localizedStorageNote: string;
      pharmacistChecklist: string[];
    }>({
      tier: 'fast',
      systemInstruction: `Translate the pharmacist safety verification checklist and storage note into ${langLabel} using warm, easy village-friendly words. NEVER recommend dosage or diagnose. Return strict JSON.`,
      userPrompt: JSON.stringify({
        disclaimer: defaultDisclaimer,
        storageNote: match.storageNote,
        pharmacistChecks: match.pharmacistChecks,
      }),
      responseSchema: MEDICINE_LOCALIZE_GEMINI_SCHEMA,
      timeoutMs: 8000,
    });

    if (localized && Array.isArray(localized.pharmacistChecklist) && localized.pharmacistChecklist.length > 0) {
      disclaimer = localized.disclaimer || defaultDisclaimer;
      localizedStorageNote = localized.localizedStorageNote || localizedStorageNote;
      pharmacistChecklist = localized.pharmacistChecklist;
      sourceMode = 'gemini';
    }
  }

  const payload: MedicineCheckResponse = {
    matched: true,
    entry: match,
    savingsPercent,
    disclaimer,
    localizedStorageNote,
    pharmacistChecklist,
    verifiedSource: match.verifiedSource,
    lastUpdatedISO: match.lastUpdatedISO,
    source_mode: sourceMode,
  };
  res.json(payload);
});

// POST /api/career-bridge — Kaam Parichay & 30-Day Micro-Skill Roadmap.
// Returns voice work card, transferable strengths, formal resume bullets, recommended roles,
// matched scheme tags, and a 30-day step plan calibrated to daily free hours & device access.
router.post('/career-bridge', async (req, res) => {
  const parsed = CareerBridgeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please describe your experience or work goal (at least 5 characters).' });
    return;
  }

  const { spokenSummary, skills, dailyFreeHours, deviceAccess, lifeStage, language } = parsed.data;
  const languageName =
    language === 'mr'
      ? 'simple everyday Marathi (Devanagari)'
      : language === 'hi'
        ? 'simple everyday Hindi (Devanagari)'
        : 'clear everyday Indian English';

  const systemInstruction = `You are Sakhi Udaan's Rural Livelihood & Return-to-Work Navigator for Indian women.
RULES:
1. Respect rural realities: value informal and caregiving experience (tailoring, dairy, cooking, tutoring, farm/shop bookkeeping, household budgeting) with full dignity.
2. Calibrate the 30-day plan strictly to the user's daily free hours (${dailyFreeHours} hrs/day) and device access (${deviceAccess}).
3. Produce BOTH a simple local "Kaam Parichay" (Work & Skill Card) AND optional formal resume bullet points.
4. Respond strictly in ${languageName}.
5. Never invent fake job URLs; tag relevant verified categories (MSRLM Umed Bachat Gat, Bank/Krishi Sakhi, RSETI, NAVYA 2.0, PM-NAPS, Ahilya Women Startup, Local Daytime Work).`;

  const aiResult = await generateStructuredJson<CareerBridgeResponse>({
    tier: 'reasoning',
    systemInstruction,
    userPrompt: `Life stage: ${lifeStage}. Daily free hours: ${dailyFreeHours}. Device: ${deviceAccess}. Skills listed: ${skills.join(', ') || 'none selected'}. Spoken summary: "${spokenSummary}"`,
    responseSchema: CAREER_BRIDGE_GEMINI_SCHEMA,
    timeoutMs: 15000,
  });

  if (aiResult) {
    const validated = CareerBridgeResponseSchema.safeParse(aiResult);
    if (validated.success) {
      res.json({ ...validated.data, source_mode: 'gemini' });
      return;
    }
  }

  const fallback = buildCareerBridgeFallback(
    spokenSummary,
    skills,
    dailyFreeHours,
    deviceAccess,
    language
  );
  res.json(fallback);
});

// POST /api/scam-shield — WhatsApp Job & Scheme Fraud Detector.
// Returns GREEN / AMBER / RED verdict with risk signals, plain explanation, safe next steps,
// and spoken warning script. Deterministic RED heuristics are never downgraded by LLM.
router.post('/scam-shield', async (req, res) => {
  const parsed = ScamShieldRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please paste or speak a job/scheme message to inspect.' });
    return;
  }

  const { messageText, language } = parsed.data;
  const heuristic = evaluateScamHeuristics(messageText, language);

  const languageName =
    language === 'mr'
      ? 'simple Marathi (Devanagari)'
      : language === 'hi'
        ? 'simple Hindi (Devanagari)'
        : 'clear Indian English';

  const systemInstruction = `You are Sakhi Udaan's Rural Fraud & Job Scam Shield.
Analyze pasted or spoken WhatsApp messages, SMS offers, or job ads targeting women in India.
Flag classic scam patterns: upfront registration/kit fees (e.g., pencil packing, data entry), requests for Aadhaar OTP / UPI PIN, fake "Free Silai Machine / Free Scooty Yojana" non-gov links, Telegram/WhatsApp-only recruitment, or guaranteed daily payouts.
Return verdict GREEN (official/legitimate), AMBER (unverified — verify before acting), or RED (likely scam — do not pay or share OTP) strictly in ${languageName}, plus a short spoken warning script for audio playback.`;

  const aiResult = await generateStructuredJson<ScamShieldResponse>({
    tier: 'fast',
    systemInstruction,
    userPrompt: `Heuristic hint: ${heuristic.verdict}. Message to verify: "${messageText}"`,
    responseSchema: SCAM_SHIELD_GEMINI_SCHEMA,
    timeoutMs: 10000,
  });

  if (aiResult) {
    const validated = ScamShieldResponseSchema.safeParse(aiResult);
    if (validated.success) {
      // Never downgrade a deterministic RED scam heuristic to GREEN
      const enforcedVerdict =
        heuristic.verdict === 'RED' ? 'RED' : validated.data.verdict;
      res.json({
        ...validated.data,
        verdict: enforcedVerdict,
        risk_signals:
          validated.data.risk_signals.length > 0
            ? validated.data.risk_signals
            : heuristic.riskSignals,
        source_mode: 'gemini',
      });
      return;
    }
  }

  res.json(buildScamShieldFallback(messageText, language));
});

// POST /api/pincode-delivery — Honest 6-Digit Village Delivery Check.
// Returns urban e-pharmacy delivery (1-2 days) vs rural Taluka pickup fallback (4-6 days delay),
// nearest Jan Aushadhi Kendra, and honest notice about prescription requirements.
router.post('/pincode-delivery', (req, res) => {
  const parsed = PincodeDeliveryRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a pincode.' });
    return;
  }
  const result = evaluatePincodeDelivery(
    parsed.data.pincode,
    parsed.data.medicineName,
    parsed.data.language
  );
  res.json(result);
});

// POST /api/transcribe — Audio-to-Text Transcription.
// Primary: ElevenLabs Scribe STT. Fallback: Gemini transcribe. Accepts base64 audio (webm/mp4/wav/ogg/aac).
const TranscribeAudioSchema = z.object({
  audioBase64: z.string().min(40).max(11_000_000),
  mimeType: z
    .string()
    .regex(/^audio\/(webm|mp4|mpeg|ogg|wav|x-wav|aac)(;\s*codecs=[^;]+)?$/i),
  language: z.enum(['en', 'mr', 'hi']).default('en'),
});

router.post('/transcribe', async (req, res) => {
  const parsed = TranscribeAudioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please send a valid short audio clip.' });
    return;
  }

  const normalizedMime = parsed.data.mimeType.split(';')[0].trim().toLowerCase();

  // Primary server-side STT: ElevenLabs Scribe (works with only ELEVENLABS_API_KEY).
  if (isElevenLabsConfigured()) {
    try {
      const { transcript, model } = await transcribeWithElevenLabs({
        base64Audio: parsed.data.audioBase64,
        mimeType: normalizedMime,
        language: parsed.data.language,
      });
      res.json({ transcript, model });
      return;
    } catch (elevenErr) {
      const msg = elevenErr instanceof Error ? elevenErr.message : 'ElevenLabs STT failed.';
      console.warn('[SakhiUdaan Transcribe ElevenLabs fallback -> Gemini]:', msg);
    }
  }

  try {
    const { transcript, model } = await transcribeAudioWithGemini({
      base64Audio: parsed.data.audioBase64,
      mimeType: normalizedMime,
      language: parsed.data.language,
    });
    res.json({ transcript, model });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed.';
    if (message === 'GEMINI_API_KEY_MISSING') {
      // Never return 502/503 here — reverse proxies intercept 502/503 with HTML error pages
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }
    console.warn('[SakhiUdaan Transcribe error]:', message);
    // Use 422 (never 502/503) so the reverse proxy passes our JSON response untouched
    res.status(422).json({
      error: 'Could not hear clear speech in that recording. Please speak closer to the mic and try again.',
      detail: message.slice(0, 220),
    });
  }
});

// POST /api/tts — Text-to-Speech.
// Primary: ElevenLabs Multilingual v2. Fallback: Gemini TTS. Returns audio for Marathi, Hindi, English.
const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(600),
  language: z.enum(['en', 'mr', 'hi']).default('en'),
});

// GET /api/voice-status — Voice provider availability (ElevenLabs, Token Harbor, Gemini Live).
router.get('/voice-status', (_req, res) => {
  res.json({
    elevenLabsConfigured: isElevenLabsConfigured(),
    tokenHarborConfigured: isTokenHarborConfigured(),
    ttsAvailable: true,
    // Two-way live voice uses the Gemini Live socket, so it needs GEMINI_API_KEY.
    liveVoiceConfigured: getGeminiClient() !== null,
    sttProvider: isElevenLabsConfigured() ? 'elevenlabs_scribe' : 'gemini',
    chatBrain: isTokenHarborConfigured() ? 'tokenharbor' : 'gemini',
  });
});

router.post('/tts', async (req, res) => {
  const parsed = TtsRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide short text (1–600 chars) to speak.' });
    return;
  }

  // Primary: ElevenLabs Multilingual v2 (crystal-clear Marathi, Hindi & Indian English voice)
  if (isElevenLabsConfigured()) {
    try {
      const elevenResult = await synthesizeSpeechWithElevenLabs(parsed.data);
      res.json(elevenResult);
      return;
    } catch (elevenErr) {
      const msg = elevenErr instanceof Error ? elevenErr.message : 'ElevenLabs TTS failed.';
      console.warn('[SakhiUdaan ElevenLabs TTS fallback -> Gemini]:', msg);
    }
  }

  // Automatic Fallback: Gemini TTS (gemini-3.8-flash-lite-tts)
  try {
    const result = await synthesizeSpeechWithGemini(parsed.data);
    res.json({ ...result, provider: 'gemini' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS failed.';
    if (message === 'GEMINI_API_KEY_MISSING') {
      res.status(500).json({ error: 'Voice API key is not configured on the server.' });
      return;
    }
    console.warn('[SakhiUdaan TTS error]:', message);
    res.status(422).json({ error: 'Could not generate speech audio.' });
  }
});

/**
 * Cheap script/dialect guard for the two Devanagari website languages.
 * Small models mirror the user's typing language, so a Hindi site can answer in Marathi
 * (and vice versa). Devanagari is shared, so we score a few high-signal function words.
 */
function devanagariLooksLikeLanguage(text: string, language: LanguageCode): boolean {
  if (language === 'en') return true;
  // Tokenise on Devanagari words so substrings inside Marathi words (e.g. "कामाची" contains
  // "का") do not inflate the Hindi score.
  const tokens = text.split(/[^\u0900-\u097F]+/).filter(Boolean);
  const exact = (list: string[]) => tokens.filter((t) => list.includes(t)).length;
  const endsWith = (suffixes: string[]) =>
    tokens.filter((t) => suffixes.some((s) => t !== s && t.endsWith(s))).length;
  const startsWith = (prefixes: string[]) =>
    tokens.filter((t) => prefixes.some((p) => t !== p && t.startsWith(p))).length;

  const hindiScore =
    exact(['है', 'हैं', 'के', 'का', 'की', 'में', 'भी', 'करें', 'और', 'से', 'लिए', 'पास']) +
    endsWith(['है', 'हैं']);
  const marathiScore =
    exact(['आहे', 'आहेत', 'म्हणजे', 'देखील', 'नाही', 'करा', 'ताई', 'आणि', 'ही', 'हे']) +
    endsWith(['साठी', 'जवळ', 'मध्ये']) +
    startsWith(['जवळ']);

  // Only report a mismatch on a clear margin, so a genuine answer is never retried needlessly.
  if (language === 'mr') return marathiScore > 0 || hindiScore === 0;
  return hindiScore > 0 || marathiScore === 0;
}

// POST /api/sakhi-chat — Multi-turn Sakhi AI Chatbot.
// Token Harbor (primary) / Gemini (fallback) with full website knowledge directory.
// Returns reply, spoken_summary, suggested_actions for in-app navigation, follow_up_prompts.
// Crisis/emergency queries return immediately with helplines — zero LLM wait.
router.post('/sakhi-chat', async (req, res) => {
  const parsed = SakhiChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please ask a question (1–2500 characters).' });
    return;
  }

  const { message, language, history } = parsed.data;
  const safety = evaluateHealthQuerySafety(message);

  // Crisis intervention & acute emergencies ALWAYS return immediately (ZERO LLM wait)
  if (safety.responseMode === 'crisis_intervention' || safety.urgentRedFlag) {
    res.json(buildSakhiChatFallback(message, language));
    return;
  }

  const strictLanguageRule =
    language === 'mr'
      ? 'STRICT LANGUAGE RULE: Website is in Marathi (मराठी). Write "reply", "spoken_summary", EVERY button "label" in "suggested_actions", and EVERY item in "follow_up_prompts" ONLY in simple, warm everyday Marathi (Devanagari). Never reply in English or Hindi even if user typed English.'
      : language === 'hi'
        ? 'STRICT LANGUAGE RULE: Website is in Hindi (हिन्दी). Write "reply", "spoken_summary", EVERY button "label" in "suggested_actions", and EVERY item in "follow_up_prompts" ONLY in simple, warm everyday Hindi (Devanagari). Never reply in English or Marathi even if user typed English.'
        : 'STRICT LANGUAGE RULE: Website is in English. Write "reply", "spoken_summary", EVERY button "label" in "suggested_actions", and EVERY item in "follow_up_prompts" ONLY in crisp, warm, simple English.';

  const emotionalSupportDirective =
    safety.responseMode === 'emotional_support'
      ? `\nEMOTIONAL SUPPORT MODE ACTIVE: The user is experiencing mental trauma, heavy tension, fear, or hesitation to continue consulting.
- Set "response_mode": "emotional_support".
- Speak with deep, calm Sakhi warmth (never cold or clinical). Gently encourage her NOT to stop consulting a doctor or counselor, reassure her that her feelings are valid, mention Tele-MANAS 14416 (free, private 24x7 counseling), and include suggested_actions pointing to tab="ask", askSub="prep" and tab="ask", askSub="video".`
      : `\n- Set "response_mode" to "crisis_intervention" (and "urgent_red_flag": true) if the user hints at self-harm or a wrong step, "emotional_support" if she shares heavy tension/trauma/fear of consulting, or "standard_care_prep" otherwise.`;

  const knowledge = buildWebsiteKnowledgePrompt();

  // Few-shot anchors. Small models mirror the question's language; a concrete worked example
  // in the target language fixes that far more reliably than an instruction alone.
  const languageFewShot =
    language === 'hi'
      ? `\n\nEXAMPLE (question is Marathi, answer MUST be Hindi — copy this behaviour):
User: मला पुण्यात जवळचे सरकारी रुग्णालय सांगा.
Assistant: {"reply":"पुणे में ससून जनरल हॉस्पिटल, पुणे रेलवे स्टेशन के पास (411001) — 24x7 मुफ़्त इमरजेंसी और मैटरनिटी। महिलाओं के लिए कमला नेहरू हॉस्पिटल, मंगलवार पेठ (411011) भी अच्छा विकल्प है।","spoken_summary":"पुणे में सरकारी अस्पताल की जानकारी मिल गई है।","suggested_actions":[{"label":"जवळचे रुग्णालय डॉक्टरांशी बोला","tab":"health"},{"label":"जवळचा नकाशा","tab":"map"}],"follow_up_prompts":["मोफत तपासणी कुठे?","PCMC के अस्पताल दिखाएं"],"response_mode":"standard_care_prep"}`
      : language === 'mr'
        ? `\n\nEXAMPLE (question is Hindi, answer MUST be Marathi — copy this behaviour):
User: पुणे में सस्ती दवा की दुकान कहाँ है?
Assistant: {"reply":"पुण्यात जन औषधी केंद्रात औषधे खूप स्वस्त मिळतात. कोथरूडच्या डी.पी. रोडवर (४११०३८) आणि पिंपरी-चिंचवडमध्येही केंद्रे आहेत.","spoken_summary":"पुण्यात स्वस्त औषधांची केंद्रे सापडली.","suggested_actions":[{"label":"जन औषधी दुकान","tab":"health"},{"label":"जवळचा नकाशा","tab":"map"}],"follow_up_prompts":["औषधाचे दर सांगा","जवळचे केंद्र दाखवा"],"response_mode":"standard_care_prep"}`
        : '';

  const systemInstruction = `You are "Sakhi AI", the concise, warm voice & chat assistant inside Sakhi Udaan for women in Pune, Pimpri-Chinchwad (PCMC), and Mulshi.
${strictLanguageRule}${emotionalSupportDirective}${languageFewShot}

RULES:
1. NEVER diagnose diseases, prescribe medicines/dosages, or output disease risk scores. Guide clinical questions to Verified Doctors or government hospitals.
2. Answer accurately using the verified Pune, Pimpri-Chinchwad, Mulshi, and website directory below. Mention specific verified names, addresses, or pincodes when relevant.
3. Keep "reply" CRISP and uncluttered (2–3 short sentences max, under 60 words) so it feels professional and effortless to scan. Keep "spoken_summary" to 1–2 natural sentences.
4. Return 1–2 concise "suggested_actions" (short 2–5 word button labels) that take the user directly to the exact website tab, subcategory, or verified "mapPinId".
5. Return 2 short "follow_up_prompts" (under 7 words each).

${knowledge}`;

  const lastTurn = history[history.length - 1];
  const priorHistory =
    lastTurn && lastTurn.role === 'user' && lastTurn.text.trim() === message.trim()
      ? history.slice(0, -1).slice(-8)
      : history.slice(-8);

  // The FINAL language lock. Written IN the target language (small models follow an
  // instruction in the language they must answer in far more reliably than an English one)
  // and repeated on the last user turn, because the brain otherwise mirrors the user's typing.
  const languageLock =
    language === 'mr'
      ? 'वेबसाइटची भाषा मराठी आहे. वापरकर्ता हिंदी किंवा इंग्रजीत टाइप करू शकतो — ते दुर्लक्ष करा. उत्तर पूर्णपणे सोप्या मराठीत (देवनागरी) लिहा. हिंदीत उत्तर देऊ नका.'
      : language === 'hi'
        ? 'वेबसाइट की भाषा हिंदी है। उपयोक्ता मराठी या अंग्रेज़ी में टाइप कर सकता है — उसे अनदेखा करें। उत्तर पूरी तरह सरल हिंदी (देवनागरी) में लिखें। मराठी में उत्तर न दें।'
        : 'The website language is English. The user may type in Hindi or Marathi — ignore that and translate. Write the entire answer in simple English only.';

  const userPromptWithLanguage = `${message}\n\n[Answer language: ${languageLock}]`;
  const systemInstructionWithLock = `${systemInstruction}\n\nFINAL LANGUAGE LOCK (overrides everything above):\n${languageLock}`;

  // Primary chat brain: Token Harbor (OpenAI-compatible universal gateway).
  let aiSource: 'tokenharbor' | 'gemini' = 'gemini';
  let aiResult: Record<string, unknown> | null = null;
  if (isTokenHarborConfigured()) {
    aiResult = await generateJsonWithTokenHarbor<Record<string, unknown>>({
      systemInstruction,
      userPrompt: userPromptWithLanguage,
      history: priorHistory,
      jsonContract: SAKHI_CHAT_JSON_CONTRACT,
      languageLock,
      timeoutMs: 22000,
    });
    if (aiResult) aiSource = 'tokenharbor';
  }

  // Secondary brain: Gemini reasoning -> fast (only if Token Harbor unavailable/failed)
  if (!aiResult) {
    aiResult = await generateStructuredJson<Record<string, unknown>>({
      tier: 'reasoning',
      systemInstruction: systemInstructionWithLock,
      history: priorHistory,
      userPrompt: userPromptWithLanguage,
      responseSchema: SAKHI_CHAT_GEMINI_SCHEMA,
      timeoutMs: 22000,
    });
  }
  if (!aiResult) {
    aiResult = await generateStructuredJson<Record<string, unknown>>({
      tier: 'fast',
      systemInstruction: systemInstructionWithLock,
      history: priorHistory,
      userPrompt: userPromptWithLanguage,
      responseSchema: SAKHI_CHAT_GEMINI_SCHEMA,
      timeoutMs: 14000,
    });
  }

  // Deterministic safety net: if the brain still answered in the wrong Devanagari language,
  // ask once more with an even harder instruction instead of showing Marathi on a Hindi site.
  const firstReply = aiResult && typeof aiResult.reply === 'string' ? aiResult.reply : '';
  if (firstReply && !devanagariLooksLikeLanguage(firstReply, language)) {
    const retryNudge =
      language === 'mr'
        ? 'वरील मजकूर दुसऱ्या भाषेत आहे — त्याची भाषा कॉपी करू नका. संपूर्ण उत्तर फक्त मराठीत (देवनागरी) लिहा.'
        : language === 'hi'
          ? 'ऊपर का पाठ किसी दूसरी भाषा में है — उसकी भाषा नकल न करें। पूरा उत्तर केवल हिंदी (देवनागरी) में लिखें।'
          : 'The text above is in another language — do not copy its language. Write the entire answer only in English.';
    const retryPrompt = `${message}\n\n[${retryNudge}]`;
    let retry: Record<string, unknown> | null = null;
    if (isTokenHarborConfigured()) {
      retry = await generateJsonWithTokenHarbor<Record<string, unknown>>({
        systemInstruction,
        userPrompt: retryPrompt,
        jsonContract: SAKHI_CHAT_JSON_CONTRACT,
        languageLock,
        temperature: 0.2,
        timeoutMs: 18000,
      });
      if (retry) aiSource = 'tokenharbor';
    }
    if (!retry) {
      retry = await generateStructuredJson<Record<string, unknown>>({
        tier: 'fast',
        systemInstruction: systemInstructionWithLock,
        userPrompt: retryPrompt,
        responseSchema: SAKHI_CHAT_GEMINI_SCHEMA,
        timeoutMs: 14000,
      });
      if (retry) aiSource = 'gemini';
    }
    if (retry && typeof retry.reply === 'string' && retry.reply.trim().length >= 2) {
      aiResult = retry;
    }
  }

  if (aiResult && typeof aiResult.reply === 'string' && aiResult.reply.trim().length >= 2) {
    const rawActions = Array.isArray(aiResult.suggested_actions) ? aiResult.suggested_actions : [];
    const cleanedActions = rawActions
      .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
      .slice(0, 2)
      .map((a) => ({
        label: typeof a.label === 'string' ? a.label.trim().slice(0, 80) : '',
        tab: a.tab,
        ...(typeof a.askSub === 'string' && a.askSub ? { askSub: a.askSub } : {}),
        ...(typeof a.livelihoodSub === 'string' && a.livelihoodSub ? { livelihoodSub: a.livelihoodSub } : {}),
        ...(typeof a.mapCategory === 'string' && a.mapCategory ? { mapCategory: a.mapCategory } : {}),
        ...(typeof a.mapPinId === 'string' && a.mapPinId.trim() ? { mapPinId: a.mapPinId.trim() } : {}),
      }));

    const rawFollowUps = Array.isArray(aiResult.follow_up_prompts) ? aiResult.follow_up_prompts : [];
    const cleanedFollowUps = rawFollowUps
      .filter((p): p is string => typeof p === 'string' && p.trim().length >= 2)
      .map((p) => p.trim().slice(0, 110))
      .slice(0, 2);

    const normalizedCandidate = {
      reply: aiResult.reply.trim(),
      spoken_summary:
        typeof aiResult.spoken_summary === 'string' && aiResult.spoken_summary.trim().length >= 2
          ? aiResult.spoken_summary.trim()
          : aiResult.reply.trim(),
      urgent_red_flag: Boolean(aiResult.urgent_red_flag),
      response_mode:
        typeof aiResult.response_mode === 'string' &&
        ['standard_care_prep', 'emotional_support', 'crisis_intervention'].includes(aiResult.response_mode)
          ? aiResult.response_mode
          : safety.responseMode,
      suggested_actions: cleanedActions,
      follow_up_prompts: cleanedFollowUps,
    };

    const validated = SakhiChatResponseSchema.safeParse(normalizedCandidate);
    if (validated.success) {
      const effectiveMode =
        validated.data.response_mode === 'crisis_intervention'
          ? 'crisis_intervention'
          : safety.responseMode === 'emotional_support' ||
              validated.data.response_mode === 'emotional_support'
            ? 'emotional_support'
            : 'standard_care_prep';

      const sanitized: SakhiChatResponse = {
        ...validated.data,
        response_mode: effectiveMode,
        urgent_red_flag:
          effectiveMode === 'crisis_intervention' ||
          safety.urgentRedFlag ||
          validated.data.urgent_red_flag,
        suggested_actions: sanitizeChatActions(validated.data.suggested_actions).slice(0, 2),
        follow_up_prompts: validated.data.follow_up_prompts.slice(0, 2),
        source_mode: aiSource,
      };
      res.json(sanitized);
      return;
    } else {
      console.warn('[SakhiUdaan chat schema mismatch]:', validated.error.issues);
    }
  }

  res.json(buildSakhiChatFallback(message, language));
});

// GET /api/impact — Zero-PII outcome aggregates (completed referrals, services accessed, pathways started, scams blocked, barriers reduced).
// POST /api/impact — Write-only zero-PII telemetry event (eventType, category, districtBucket, monthBucket, barrierReduced).
// No names, phones, or locations ever stored.
router.get('/impact', (_req, res) => {
  res.json({
    aggregates: impactAggregates,
    recentEvents: recentZeroPiiEvents.slice(0, 12),
  });
});

router.post('/impact', (req, res) => {
  // Write-only zero-PII telemetry — field whitelist enforced by Zod + firestore.rules.
  const parsed = ImpactEventRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Zero-PII policy rejected payload: only whitelisted anonymous event fields are accepted.',
    });
    return;
  }

  const event: ZeroPiiImpactEvent = {
    ...parsed.data,
    timestampISO: new Date().toISOString(),
  };

  if (event.eventType === 'referral_completed') {
    impactAggregates.completedReferrals += 1;
  } else if (
    event.eventType === 'service_accessed' ||
    event.eventType === 'teleconsult_joined' ||
    event.eventType === 'medicine_checked'
  ) {
    impactAggregates.servicesAccessed += 1;
  } else if (event.eventType === 'pathway_started') {
    impactAggregates.pathwaysStarted += 1;
  } else if (event.eventType === 'scam_checked') {
    impactAggregates.scamsBlocked += 1;
  }

  if (event.barrierReduced && event.barrierReduced !== 'none') {
    impactAggregates.barriersReduced += 1;
  }
  impactAggregates.updatedAtISO = event.timestampISO;

  recentZeroPiiEvents.unshift(event);
  if (recentZeroPiiEvents.length > 20) {
    recentZeroPiiEvents.pop();
  }

  res.status(201).json({
    accepted: true,
    event,
    aggregates: impactAggregates,
  });
});

export default router;
