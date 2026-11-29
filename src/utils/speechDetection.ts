import type { LanguageCode } from '../../shared/types';

export interface LanguageDetectionResult {
  language: LanguageCode;
  confidence: 'high' | 'medium' | 'fallback';
  script: 'devanagari' | 'latin' | 'mixed';
}

export interface RetryDecision {
  shouldRetry: boolean;
  delayMs: number;
  fatal: boolean;
}

const DEVANAGARI_CHAR_RE = /[\u0900-\u097F]/g;
const LATIN_CHAR_RE = /[A-Za-z]/g;

// Distinct Marathi Devanagari markers (including ळ which is uniquely Marathi/Konkani)
const MARATHI_DEVANAGARI_MARKERS = [
  'ळ',
  'आहे',
  'आहेत',
  'मध्ये',
  'कुठे',
  'तुम्ही',
  'माझ्या',
  'माझे',
  'माझा',
  'ताई',
  'दवाखाना',
  'दवाखाने',
  'नाही',
  'करा',
  'सांगा',
  'दाखवा',
  'येथे',
  'स्वस्त',
  'औषध',
  'औषधी',
  'पाहिजे',
  'उघडा',
  'नकाशा',
  'बचत गट',
  'काम',
  'डॉक्टरकडे',
];

// Distinct Hindi Devanagari markers
const HINDI_DEVANAGARI_MARKERS = [
  'है',
  'हैं',
  'कहाँ',
  'कहां',
  'में',
  'अस्पताल',
  'कृपया',
  'नहीं',
  'मैं',
  'क्या',
  'कैसे',
  'दवाई',
  'दवाइयां',
  'चाहिए',
  'बताओ',
  'बताइए',
  'दिखाओ',
  'दिखाइए',
  'सस्ता',
  'सस्ती',
  'खोलो',
  'नक्शा',
  'नौकरी',
  'मेरे',
  'मेरा',
];

// Romanized Marathi clues
const MARATHI_ROMAN_MARKERS = [
  'kuthe',
  'aahe',
  'ahe',
  'madhe',
  'dawakhana',
  'davakhana',
  'aushadh',
  'dakhva',
  'dakhwa',
  'sanga',
  'pahije',
  'nakasha',
  'tai',
  'bachat gat',
  'kaam parichay',
  'ughada',
];

// Romanized Hindi clues
const HINDI_ROMAN_MARKERS = [
  'kahan',
  'kaha',
  'aspatal',
  'dawai',
  'batao',
  'bataiye',
  'dikhao',
  'chahiye',
  'sasta',
  'sasti',
  'naukri',
  'naksha',
  'kholo',
  'mera',
  'mujhe',
  'kaise',
];

const ENGLISH_COMMON_MARKERS = [
  'hospital',
  'clinic',
  'doctor',
  'medicine',
  'pharmacy',
  'work',
  'job',
  'scam',
  'map',
  'nearby',
  'where',
  'show',
  'open',
  'help',
  'please',
  'what',
  'which',
  'scheme',
  'childcare',
  'training',
  'free',
];

function scoreMarkers(haystack: string, markers: string[]): number {
  let score = 0;
  for (const marker of markers) {
    if (haystack.includes(marker)) {
      score += marker === 'ळ' ? 3 : 2;
    }
  }
  return score;
}

/**
 * Detects whether a spoken Web Speech API transcript is Marathi, Hindi, or English,
 * distinguishing Devanagari Marathi vs. Hindi and Romanized transliterations.
 */
export function detectSpokenLanguage(
  transcript: string,
  fallbackLanguage: LanguageCode
): LanguageDetectionResult {
  const clean = transcript.trim();
  if (!clean) {
    return { language: fallbackLanguage, confidence: 'fallback', script: 'latin' };
  }

  const devanagariCount = (clean.match(DEVANAGARI_CHAR_RE) || []).length;
  const latinCount = (clean.match(LATIN_CHAR_RE) || []).length;
  const script: 'devanagari' | 'latin' | 'mixed' =
    devanagariCount > 0 && latinCount > 0
      ? 'mixed'
      : devanagariCount > 0
        ? 'devanagari'
        : 'latin';

  const lower = clean.toLowerCase();

  if (devanagariCount >= 2) {
    const mrScore = scoreMarkers(clean, MARATHI_DEVANAGARI_MARKERS);
    const hiScore = scoreMarkers(clean, HINDI_DEVANAGARI_MARKERS);

    if (mrScore > hiScore && mrScore >= 2) {
      return { language: 'mr', confidence: mrScore >= 4 ? 'high' : 'medium', script };
    }
    if (hiScore > mrScore && hiScore >= 2) {
      return { language: 'hi', confidence: hiScore >= 4 ? 'high' : 'medium', script };
    }
    // Pure Devanagari with tie or neutral nouns (e.g. "पिंपरी"): respect active Devanagari preference
    if (fallbackLanguage === 'mr' || fallbackLanguage === 'hi') {
      return { language: fallbackLanguage, confidence: 'medium', script };
    }
    return { language: 'mr', confidence: 'medium', script };
  }

  // Predominantly Latin script — check Romanized Marathi/Hindi vs English
  const mrRoman = scoreMarkers(lower, MARATHI_ROMAN_MARKERS);
  const hiRoman = scoreMarkers(lower, HINDI_ROMAN_MARKERS);
  const enScore = scoreMarkers(lower, ENGLISH_COMMON_MARKERS);

  if (mrRoman > hiRoman && mrRoman > enScore && mrRoman >= 2) {
    return { language: 'mr', confidence: mrRoman >= 4 ? 'high' : 'medium', script };
  }
  if (hiRoman > mrRoman && hiRoman > enScore && hiRoman >= 2) {
    return { language: 'hi', confidence: hiRoman >= 4 ? 'high' : 'medium', script };
  }
  if (enScore >= 2) {
    return { language: 'en', confidence: enScore >= 4 ? 'high' : 'medium', script };
  }

  return { language: fallbackLanguage, confidence: 'fallback', script };
}

/**
 * Returns prioritized BCP-47 speech recognition locales for a preferred app language.
 */
export function getLocalePriorityQueue(preferred: LanguageCode): string[] {
  if (preferred === 'mr') return ['mr-IN', 'hi-IN', 'en-IN'];
  if (preferred === 'hi') return ['hi-IN', 'mr-IN', 'en-IN'];
  return ['en-IN', 'mr-IN', 'hi-IN'];
}

/**
 * Evaluates whether a Web Speech API stream error should trigger an exponential-backoff retry.
 */
export function shouldRetryRecognitionError(
  errorCode: string,
  attempt: number,
  maxRetries = 3
): RetryDecision {
  const code = (errorCode || '').toLowerCase();

  // Fatal permission or unsupported errors should never retry
  if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'language-not-supported') {
    return { shouldRetry: false, delayMs: 0, fatal: true };
  }

  if (attempt >= maxRetries) {
    return { shouldRetry: false, delayMs: 0, fatal: false };
  }

  // Transient stream/network/audio errors & silence restarts
  if (
    code === 'network' ||
    code === 'audio-capture' ||
    code === 'aborted' ||
    code === 'no-speech' ||
    code === 'start-failed'
  ) {
    const delays = [350, 700, 1200];
    const delayMs = delays[Math.min(attempt, delays.length - 1)] ?? 1200;
    return { shouldRetry: true, delayMs, fatal: false };
  }

  return { shouldRetry: false, delayMs: 0, fatal: false };
}

/**
 * Detects whether the user explicitly asked Sakhi AI to open or navigate to a screen right away
 * (e.g., "open nearby map", "take me to fake job checker", "नकाशा उघडा", "अस्पताल दिखाओ").
 */
export function hasExplicitNavigationCommand(transcript: string): boolean {
  const lower = transcript.toLowerCase().trim();
  const patterns = [
    /\b(open|go to|take me to|show me|navigate to|switch to|launch)\b/,
    /(उघड|उघडा|दाखव|दाखवा|ने|जा|घेऊन जा)/,
    /(खोल|खोलो|खोलिए|दिखा|दिखाओ|दिखाइए|ले चलो|जाओ)/,
  ];
  return patterns.some((re) => re.test(lower));
}
