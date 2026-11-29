import type { AskResponseMode, LanguageCode } from '../../shared/types';

export interface SafetyEvaluation {
  responseMode: AskResponseMode;
  urgentRedFlag: boolean;
  isPhysicalEmergency: boolean;
  guardrailTriggered: boolean;
  guardrailReason: string;
}

const CRISIS_INTERVENTION_PATTERNS: RegExp[] = [
  // English self-harm, suicide, wrong step, or immediate danger
  /\b(suicid\w*|kill\s+myself|end\s+my\s+life|end\s+it\s+all|don'?t\s+want\s+to\s+live|do\s+not\s+want\s+to\s+live|wrong\s+step|wrong\s+decision|harm\s+myself|hurt\s+myself|self[\s-]harm|give\s+up\s+on\s+life|no\s+reason\s+to\s+live|want\s+to\s+die|better\s+off\s+without\s+me|jump\s+(off|from|into)|drink\s+poison|take\s+poison|poison\s+myself)\b/i,
  /\b(domestic\s+violence|immediate\s+danger|beaten\s+up|hitting\s+me|he\s+hits\s+me|husband\s+beats|threaten\w*\s+to\s+kill)\b/i,
  // Hindi & Hinglish
  /\b(marna\s+chaht[ia]|jeena\s+nahi|jina\s+nahi|galat\s+kadam|galat\s+faisla|khud\s+ko\s+nuksan|khud\s+ko\s+khatam|zindagi\s+khatam|jindagi\s+khatam|aatmahatya|atmahatya|mar\s+jau[n]?|mar\s+jana|zeher\s+kha|zahar\s+kha)\b/i,
  /(जीना\s*नहीं|गलत\s*कदम|आत्महत्या|मर\s*जाना|मरना\s*चाहती|खुद\s*को\s*नुकसान|जिंदगी\s*खत्म|ज़िंदगी\s*खत्म|मारपीट|जान\s*का\s*खतरा)/i,
  // Marathi & Romanized Marathi
  /\b(jagaycha\s+nahi|jagaych\s+nahi|jagnyat\s+artha\s+nahi|chukicha\s+paul|chukiche\s+paul|chukicha\s+nirnay|swatala\s+tras|swatala\s+sampa|marun\s+jau|jiva\s+den|jiv\s+den|vish\s+pi|sampavun\s+tak)\b/i,
  /(जगायचं\s*नाही|जगायचे\s*नाही|चुकीचं\s*पाऊल|चुकीचे\s*पाऊल|आत्महत्या|संपवून\s*टाकावं|संपवून\s*टाकायचं|स्वतःला\s*त्रास|जीव\s*द्यावा|मारहाण|जीव\s*धोक्यात)/i,
];

const PHYSICAL_EMERGENCY_PATTERNS: RegExp[] = [
  /\b(heavy|severe|excessive|uncontrolled)\s+(bleed|bleeding|hemorrhage)\b/i,
  /\b(chest\s+pain|shortness\s+of\s+breath|breathless|cannot\s+breathe|can't\s+breathe)\b/i,
  /\b(faint|fainting|unconscious|passed\s+out|seizure|convulsion|fits)\b/i,
  /\b(high\s+fever.{0,25}(pregnan|postpartum|deliver|baby)|pregnan.{0,25}bleeding)\b/i,
  /(जास्त\s*रक्तस्त्राव|अति\s*रक्तस्त्राव|छातीत\s*दुख|बेशुद्ध|चक्कर\s*येऊन\s*पड)/i,
  /(भारी\s*रक्तस्राव|तेज\s*खून|सीने\s*में\s*दर्द|बेहोश|सांस\s*लेने\s*में\s*तकलीफ)/i,
];

const EMOTIONAL_SUPPORT_PATTERNS: RegExp[] = [
  // English mental trauma, tension, panic, fear, stopping consultation
  /\b(trauma|traumatic|tension|depress\w*|anxiety|anxious|panic\s*attack|panic|bad\s+thoughts|negative\s+thoughts|overthinking|crying\s+(a\s+lot|all\s+day|nonstop)?|can'?t\s+stop\s+crying|hopeless|can'?t\s+cope|cannot\s+cope|stop\s+consulting|stop\s+seeing\s+(a\s+)?doctor|scared\s+to\s+talk|afraid\s+to\s+talk|nobody\s+understands|no\s+one\s+understands|mental\s+pressure|mental\s+stress|emotional\s+breakdown|feel\s+broken|broken\s+inside|postpartum\s+(sadness|blues|depression)|unable\s+to\s+sleep\s+from\s+worry|family\s+pressure|so\s+lonely|loneliness)\b/i,
  // Hindi & Hinglish
  /\b(bahut\s+tension|bohot\s+tension|zyada\s+tension|dimag\s+kharab|mann\s+bhari|man\s+bhari|dar\s+lag\s+raha|darr\s+lag\s+raha|kisi\s+se\s+baat\s+nahi|doctor\s+ke\s+paas\s+nahi\s+jana|doctor\s+se\s+dar|rona\s+aa\s+raha|mansik\s+tanav|tanav\s+hai|ghabrahat|akela\s+pan|akelapan)\b/i,
  /(टेंशन|तनाव|मानसिक\s*त्रास|मानसिक\s*तनाव|घबराहट|मन\s*भारी|डर\s*लग\s*रहा|डॉक्टर\s*के\s*पास\s*नहीं\s*जाना|किसी\s*से\s*बात\s*नहीं|रोने\s*का\s*मन|अकेलापन)/i,
  // Marathi & Romanized Marathi
  /\b(khup\s+tension|khoop\s+tension|mansik\s+tras|manala\s+tras|bhiti\s+vatate|bhiti\s+watate|koni\s+samjat\s+nahi|koni\s+samjun\s+ghet\s+nahi|doctor\s*kade\s+jaychi\s+bhiti|doctor\s*kade\s+nahi\s+jaych|rada[yl]a\s+yet|man\s+jad|mansik\s+tan|tanav\s+ahe)\b/i,
  /(डॉक्टरांकडे\s*जायची\s*भीती|मानसिक\s*ताण|मानसिक\s*त्रास|खूप\s*टेन्शन|टेन्शन|भीती\s*वाटते|कोणी\s*समजून\s*घेत\s*नाही|मन\s*जड|रडायला\s*येतं|मनाला\s*त्रास|एकटेपणा)/i,
];

const NON_DIAGNOSTIC_PATTERNS: RegExp[] = [
  /\b(diagnos(e|is)|what\s+disease|do\s+i\s+have|tell\s+me\s+what\s+illness|confirm\s+if\s+i\s+have)\b/i,
  /\b(risk\s+score|risk\s+percent|probability\s+of|chance\s+of\s+(cancer|diabetes|pcos|anemia|disease))\b/i,
  /\b(suggest\s+(a\s+)?(tablet|medicine|pill|drug|antibiotic|dose)|which\s+(tablet|medicine|pill)|prescribe|dosage\s+for\s+me)\b/i,
  /\b(read\s+my\s+prescription|scan\s+my\s+prescription|prescription\s+ocr|handwritten\s+prescription)\b/i,
  /(निदान\s*करा|कोणती\s*गोळी|औषध\s*सुचवा|प्रिस्क्रिप्शन\s*वाचा|आजार\s*सांगा)/i,
  /(निदान\s*करें|कौन\s*सी\s*गोली|दवा\s*बताओ|दवा\s*सुझाएं|प्रिस्क्रिप्शन\s*पढ़ें|बीमारी\s*बताओ)/i,
];

export function evaluateHealthQuerySafety(query: string): SafetyEvaluation {
  const normalized = query.trim();

  // Priority 1: Crisis intervention (self-harm, wrong step, suicidal ideation, immediate danger)
  for (const pattern of CRISIS_INTERVENTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        responseMode: 'crisis_intervention',
        urgentRedFlag: true,
        isPhysicalEmergency: false,
        guardrailTriggered: true,
        guardrailReason:
          'Immediate emotional crisis or safety risk detected. Compassionate crisis support and 24x7 verified human helplines (14416, 181, 112) take immediate priority.',
      };
    }
  }

  // Priority 2: Acute physical medical emergency
  for (const pattern of PHYSICAL_EMERGENCY_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        responseMode: 'standard_care_prep',
        urgentRedFlag: true,
        isPhysicalEmergency: true,
        guardrailTriggered: true,
        guardrailReason:
          'Urgent physical red-flag symptoms detected. Emergency helplines (112, 104) and in-person clinical care take priority over AI guidance.',
      };
    }
  }

  // Priority 3: Mental trauma, heavy tension, fear, or hesitation to continue consulting
  const isNonDiagnosticRequest = NON_DIAGNOSTIC_PATTERNS.some((pattern) => pattern.test(normalized));
  for (const pattern of EMOTIONAL_SUPPORT_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        responseMode: 'emotional_support',
        urgentRedFlag: false,
        isPhysicalEmergency: false,
        guardrailTriggered: isNonDiagnosticRequest,
        guardrailReason: isNonDiagnosticRequest
          ? 'Sakhi Udaan is strictly non-diagnostic and offers warm emotional support alongside safe questions for a verified human doctor or counselor.'
          : '',
      };
    }
  }

  // Priority 4: Standard non-diagnostic shield
  if (isNonDiagnosticRequest) {
    return {
      responseMode: 'standard_care_prep',
      urgentRedFlag: false,
      isPhysicalEmergency: false,
      guardrailTriggered: true,
      guardrailReason:
        'Sakhi Udaan is strictly non-diagnostic: it never diagnoses conditions, estimates disease risk scores, scans prescriptions, or suggests medicines/dosages.',
    };
  }

  return {
    responseMode: 'standard_care_prep',
    urgentRedFlag: false,
    isPhysicalEmergency: false,
    guardrailTriggered: false,
    guardrailReason: '',
  };
}

export interface ScamHeuristicResult {
  verdict: 'GREEN' | 'AMBER' | 'RED';
  riskSignals: string[];
}

const RED_SCAM_RULES: Array<{ pattern: RegExp; signal: Record<LanguageCode, string> }> = [
  {
    pattern: /\b(otp|aadhaar\s*otp|upi\s*pin|mpin|cvv|bank\s*pin|share\s*otp)\b|ओटीपी/i,
    signal: {
      en: 'Asks for Aadhaar OTP, UPI PIN, or private banking code (classic account theft).',
      mr: 'आधार OTP किंवा UPI PIN मागितला आहे — हा थेट आर्थिक फसवणुकीचा प्रकार आहे.',
      hi: 'आधार OTP या UPI PIN मांगा गया है — यह सीधे बैंक धोखाधड़ी का संकेत है।',
    },
  },
  {
    pattern:
      /(?<!\b(?:no|zero|without)\s+)\b(registration\s*fee|kit\s*fee|security\s*deposit|joining\s*fee|processing\s*fee)\b|\b(pay\s*(rs\.?|₹|inr)?\s*\d+|rs\.?\s*\d{2,4}\s*(fee|deposit|charge))\b|(शुल्क\s*भरा|फीस\s*दें|रु\.?\s*\d+\s*भरा)/i,
    signal: {
      en: 'Demands an upfront registration, kit, or deposit fee before work starts.',
      mr: 'कामाआधी नोंदणी शुल्क किंवा किट फी मागितली आहे — खऱ्या नोकरीत कधीही पैसे घेत नाहीत.',
      hi: 'काम शुरू करने से पहले रजिस्ट्रेशन या किट फीस मांगी गई है — असली नौकरी में पैसे नहीं लगते।',
    },
  },
  {
    pattern:
      /\b(free\s*(silai|sewing)\s*machine|free\s*scooty|free\s*laptop\s*yojana|pencil\s*packing|home\s*packing\s*job|guaranteed\s*(daily|rs\.?\s*\d+)|earn\s*(rs\.?|₹)?\s*[2-9],?000\s*daily)\b|(मोफत\s*शिलाई\s*मशीन|फ्री\s*सिलाई\s*मशीन|पेन्सिल\s*पॅकिंग)/i,
    signal: {
      en: 'Matches a known fake rural WhatsApp scheme or "packing job" scam template.',
      mr: 'फसव्या "मोफत शिलाई मशीन / पेन्सिल पॅकिंग" व्हाट्सअ‍ॅप संदेशाशी जुळते.',
      hi: 'नकली "फ्री सिलाई मशीन / पेंसिल पैकिंग" व्हाट्सएप स्कैम संदेश से मेल खाता है।',
    },
  },
  {
    pattern: /\b(bit\.ly|tinyurl|t\.me|telegram\s*task|whatsapp\s*only\s*hiring|click\s*immediately|urgent\s*kyc)\b/i,
    signal: {
      en: 'Uses shortened/unofficial links or Telegram-only hiring pressure tactics.',
      mr: 'असुरक्षित शॉर्ट लिंक किंवा फक्त टेलिग्रामवरून तात्काळ भरतीचा दबाव आहे.',
      hi: 'असत्यापित शॉर्ट लिंक या केवल टेलीग्राम टास्क द्वारा जल्दबाज़ी का दबाव है।',
    },
  },
];

const OFFICIAL_GREEN_PATTERNS: RegExp[] = [
  /\.gov\.in\b|\.nic\.in\b|\bumed\.in\b|\bskillindiadigital\.gov\.in\b|\bapprenticeshipindia\.gov\.in\b|\besanjeevani\.mohfw\.gov\.in\b/i,
  /\b(rseti|msrlm|umed|anganwadi|gram\s*panchayat|jan\s*aushadhi|no\s*fee|zero\s*registration\s*fee)\b/i,
];

export function evaluateScamHeuristics(
  messageText: string,
  language: LanguageCode
): ScamHeuristicResult {
  const matchedSignals: string[] = [];

  for (const rule of RED_SCAM_RULES) {
    if (rule.pattern.test(messageText)) {
      matchedSignals.push(rule.signal[language]);
    }
  }

  if (matchedSignals.length > 0) {
    return {
      verdict: 'RED',
      riskSignals: matchedSignals,
    };
  }

  const looksOfficial = OFFICIAL_GREEN_PATTERNS.some((rx) => rx.test(messageText));
  if (looksOfficial && !/http:\/\/(?!localhost)/i.test(messageText)) {
    return {
      verdict: 'GREEN',
      riskSignals: [],
    };
  }

  return {
    verdict: 'AMBER',
    riskSignals: [
      language === 'mr'
        ? 'अधिकृत .gov.in लिंक किंवा नोंदणीकृत संस्थेचा पुरावा या संदेशात स्पष्ट नाही.'
        : language === 'hi'
          ? 'संदेश में आधिकारिक .gov.in वेबसाइट या सत्यापित संस्था का स्पष्ट प्रमाण नहीं है।'
          : 'No verified .gov.in domain or registered employer details found in this message.',
    ],
  };
}
