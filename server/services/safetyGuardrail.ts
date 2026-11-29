import type { LanguageCode } from '../../shared/types';

export interface SafetyEvaluation {
  urgentRedFlag: boolean;
  guardrailTriggered: boolean;
  guardrailReason: string;
}

const EMERGENCY_PATTERNS: RegExp[] = [
  /\b(heavy|severe|excessive|uncontrolled)\s+(bleed|bleeding|hemorrhage)\b/i,
  /\b(chest\s+pain|shortness\s+of\s+breath|breathless|cannot\s+breathe|can't\s+breathe)\b/i,
  /\b(faint|fainting|unconscious|passed\s+out|seizure|convulsion|fits)\b/i,
  /\b(high\s+fever.{0,25}(pregnan|postpartum|deliver|baby)|pregnan.{0,25}bleeding)\b/i,
  /\b(suicid|kill\s+myself|self[\s-]harm|end\s+my\s+life|beaten|domestic\s+violence|immediate\s+danger|hitting\s+me)\b/i,
  /(जास्त\s*रक्तस्त्राव|अति\s*रक्तस्त्राव|छातीत\s*दुख|बेशुद्ध|चक्कर\s*येऊन\s*पड|मारहाण|जीव\s*धोक्यात)/i,
  /(भारी\s*रक्तस्राव|तेज\s*खून|सीने\s*में\s*दर्द|बेहोश|सांस\s*लेने\s*में\s*तकलीफ|मारपीट|खतरा)/i,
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

  for (const pattern of EMERGENCY_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        urgentRedFlag: true,
        guardrailTriggered: true,
        guardrailReason:
          'Urgent red-flag symptoms or immediate safety risk detected. Emergency helplines and in-person clinical care take priority over AI guidance.',
      };
    }
  }

  for (const pattern of NON_DIAGNOSTIC_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        urgentRedFlag: false,
        guardrailTriggered: true,
        guardrailReason:
          'Sakhi Udaan is strictly non-diagnostic: it never diagnoses conditions, estimates disease risk scores, scans prescriptions, or suggests medicines/dosages.',
      };
    }
  }

  return {
    urgentRedFlag: false,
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
