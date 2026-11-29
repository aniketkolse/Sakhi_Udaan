import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { LanguageCode } from '../../shared/types';

// Validated active models per @google/genai guidelines:
// - Fast structured JSON: gemini-3.1-flash-lite
// - General & multi-turn chat: gemini-4-hydrogen
// - Audio transcription: gemini-3.5-transcribe
// - Real-time voice conversation: gemini-3.8-live (used in liveVoiceBridge.ts)
const FAST_MODEL = process.env.GEMINI_MODEL_FAST || 'gemini-3.1-flash-lite';
const GENERAL_MODEL =
  process.env.GEMINI_MODEL_GENERAL || process.env.GEMINI_MODEL_REASONING || 'gemini-4-hydrogen';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';

let cachedClient: GoogleGenAI | null = null;
let cachedBetaClient: GoogleGenAI | null = null;

function readServerApiKey(): string | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'your_google_ai_studio_api_key_here') {
    return null;
  }
  return apiKey;
}

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = readServerApiKey();
  if (!apiKey) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

/**
 * v1beta client required by @google/genai >= 3.x for Live API (gemini-3.8-live)
 * and speech/transcription preview endpoints (gemini-3.5-transcribe), since v3.x defaults to v1.
 */
export function getGeminiBetaClient(): GoogleGenAI | null {
  const apiKey = readServerApiKey();
  if (!apiKey) return null;
  if (!cachedBetaClient) {
    cachedBetaClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedBetaClient;
}

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

export async function generateStructuredJson<T>(options: {
  tier: 'fast' | 'reasoning';
  systemInstruction: string;
  userPrompt: string;
  history?: ChatTurnInput[];
  responseSchema: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<T | null> {
  const client = getGeminiClient();
  if (!client) {
    console.warn('[SakhiUdaan Gemini] GEMINI_API_KEY not configured on server.');
    return null;
  }

  const model = options.tier === 'reasoning' ? GENERAL_MODEL : FAST_MODEL;
  const timeoutMs = options.timeoutMs ?? 15000;

  try {
    const normalizedHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const turn of options.history ?? []) {
      const text = turn.text?.trim();
      if (!text) continue;
      const role = turn.role === 'assistant' ? 'model' : 'user';
      // Gemini multi-turn history must begin with a user turn
      if (normalizedHistory.length === 0 && role === 'model') continue;
      const prev = normalizedHistory[normalizedHistory.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text = `${prev.parts[0].text}\n${text}`;
      } else {
        normalizedHistory.push({ role, parts: [{ text }] });
      }
    }
    // Ensure the last history turn before our new userPrompt is a model turn
    if (normalizedHistory.length > 0 && normalizedHistory[normalizedHistory.length - 1].role === 'user') {
      normalizedHistory.pop();
    }

    const contents =
      normalizedHistory.length > 0
        ? [
            ...normalizedHistory,
            {
              role: 'user',
              parts: [{ text: options.userPrompt }],
            },
          ]
        : options.userPrompt;

    const config: Record<string, unknown> = {
      systemInstruction: options.systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: options.responseSchema as never,
    };

    // Keep gemini-4-hydrogen responsive for interactive chat/roadmaps
    if (model === 'gemini-4-hydrogen') {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }

    const requestPromise = client.models.generateContent({
      model,
      contents: contents as never,
      config: config as never,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs);
    });

    const response = await Promise.race([requestPromise, timeoutPromise]);
    const text = response.text?.trim();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    console.warn(
      `[SakhiUdaan Gemini fallback triggered for ${model}]:`,
      err instanceof Error ? err.message : String(err)
    );
    return null;
  }
}

function cleanTranscriptOutput(raw: string): string {
  const cleaned = raw
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/\[(?:silence|inaudible|no speech|background noise|music|blank_audio)\]/gi, '')
    .replace(/\((?:silence|inaudible|no speech|background noise|music)\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^(none|nothing|empty|no speech|silence|\.+|-+)$/i.test(cleaned)) {
    return '';
  }
  return cleaned;
}

export async function transcribeAudioWithGemini(options: {
  base64Audio: string;
  mimeType: string;
  language: LanguageCode;
}): Promise<{ transcript: string; model: string }> {
  const betaClient = getGeminiBetaClient();
  const defaultClient = getGeminiClient();
  if (!betaClient || !defaultClient) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const langHint =
    options.language === 'mr'
      ? 'Marathi in Devanagari script (मराठी)'
      : options.language === 'hi'
        ? 'Hindi in Devanagari script (हिन्दी)'
        : 'English';

  const contents = {
    parts: [
      {
        inlineData: {
          mimeType: options.mimeType,
          data: options.base64Audio,
        },
      },
      {
        text: `Listen carefully to the spoken audio. The speaker may speak in ${langHint} (or mix Indian English with Marathi/Hindi). Transcribe the exact spoken words cleanly into ${langHint}. Return ONLY the spoken transcript with no explanations, quotes, or timestamps. If there is only silence or background noise with no speech, return an empty string.`,
      },
    ],
  };

  const errors: string[] = [];

  // Pass 1: Dedicated speech transcription model (v1beta).
  // If it succeeds cleanly (including returning "" for silence), trust it immediately
  // so general LLMs never hallucinate speech out of background noise!
  try {
    const response = await betaClient.models.generateContent({
      model: TRANSCRIBE_MODEL,
      contents,
    });
    const transcript = cleanTranscriptOutput(response.text ?? '');
    return { transcript, model: TRANSCRIBE_MODEL };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`${TRANSCRIBE_MODEL}: ${msg}`);
    console.warn(`[SakhiUdaan Transcribe ${TRANSCRIBE_MODEL} error]:`, msg);
  }

  // Pass 2 (error-only fallback): Multimodal gemini-4-hydrogen if dedicated transcribe model errored
  try {
    const fallbackResponse = await defaultClient.models.generateContent({
      model: GENERAL_MODEL,
      contents,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    const transcript = cleanTranscriptOutput(fallbackResponse.text ?? '');
    return { transcript, model: GENERAL_MODEL };
  } catch (fallbackErr) {
    const msg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
    errors.push(`${GENERAL_MODEL}: ${msg}`);
    console.warn(`[SakhiUdaan Transcribe ${GENERAL_MODEL} error]:`, msg);
    throw new Error(errors.join(' | '));
  }
}

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

export async function synthesizeSpeechWithGemini(options: {
  text: string;
  language: LanguageCode;
}): Promise<{ audioBase64: string; mimeType: string; model: string }> {
  const betaClient = getGeminiBetaClient();
  if (!betaClient) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const style =
    options.language === 'mr'
      ? 'Warm, calm, clear everyday Marathi female voice'
      : options.language === 'hi'
        ? 'Warm, calm, clear everyday Hindi female voice'
        : 'Warm, calm, clear Indian English female voice';

  const response = await betaClient.models.generateContent({
    model: TTS_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: options.text,
            speechMetadata: { style },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const audioBase64 =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? '';
  if (!audioBase64) {
    throw new Error('TTS returned empty audio.');
  }

  return {
    audioBase64,
    mimeType: 'audio/wav',
    model: TTS_MODEL,
  };
}

export const DOCTOR_PREP_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    response_mode: {
      type: Type.STRING,
      enum: ['standard_care_prep', 'emotional_support', 'crisis_intervention'],
    },
    guardrail_triggered: { type: Type.BOOLEAN },
    guardrail_reason: { type: Type.STRING },
    urgent_red_flag: { type: Type.BOOLEAN },
    urgent_action_message: { type: Type.STRING },
    non_diagnostic_notice: { type: Type.STRING },
    topic_title: { type: Type.STRING },
    plain_language_explainer: { type: Type.ARRAY, items: { type: Type.STRING } },
    questions_for_doctor: { type: Type.ARRAY, items: { type: Type.STRING } },
    what_to_note_before_visit: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommended_service_category: {
      type: Type.STRING,
      enum: ['clinic_aam', 'pharmacy_generic', 'helpline', 'verified_doctor'],
    },
    support_card: {
      type: Type.OBJECT,
      properties: {
        warm_opening: { type: Type.STRING },
        pause_and_breathe_note: { type: Type.STRING },
        why_not_to_stop_help: { type: Type.STRING },
        immediate_safe_steps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step_number: { type: Type.INTEGER },
              title: { type: Type.STRING },
              instruction: { type: Type.STRING },
            },
            required: ['step_number', 'title', 'instruction'],
          },
        },
        words_to_say_script: { type: Type.STRING },
        questions_for_counselor: { type: Type.ARRAY, items: { type: Type.STRING } },
        helplines: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              number: { type: Type.STRING },
              availability: { type: Type.STRING },
              note: { type: Type.STRING },
            },
            required: ['name', 'number', 'availability', 'note'],
          },
        },
        audio_comfort_script: { type: Type.STRING },
      },
      required: [
        'warm_opening',
        'pause_and_breathe_note',
        'why_not_to_stop_help',
        'immediate_safe_steps',
        'words_to_say_script',
        'questions_for_counselor',
        'helplines',
        'audio_comfort_script',
      ],
    },
  },
  required: [
    'response_mode',
    'guardrail_triggered',
    'urgent_red_flag',
    'non_diagnostic_notice',
    'topic_title',
    'plain_language_explainer',
    'questions_for_doctor',
    'what_to_note_before_visit',
    'recommended_service_category',
  ],
};

export const CAREER_BRIDGE_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline_encouragement: { type: Type.STRING },
    kaam_parichay_summary: { type: Type.STRING },
    transferable_strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    formal_resume_bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommended_roles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role_title: { type: Type.STRING },
          why_it_fits: { type: Type.STRING },
          flexibility_type: { type: Type.STRING },
        },
        required: ['role_title', 'why_it_fits', 'flexibility_type'],
      },
    },
    thirty_day_steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          week: { type: Type.STRING },
          focus: { type: Type.STRING },
          action: { type: Type.STRING },
        },
        required: ['week', 'focus', 'action'],
      },
    },
    matched_scheme_tags: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'headline_encouragement',
    'kaam_parichay_summary',
    'transferable_strengths',
    'formal_resume_bullets',
    'recommended_roles',
    'thirty_day_steps',
    'matched_scheme_tags',
  ],
};

export const SCAM_SHIELD_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    verdict: { type: Type.STRING, enum: ['GREEN', 'AMBER', 'RED'] },
    risk_signals: { type: Type.ARRAY, items: { type: Type.STRING } },
    plain_explanation: { type: Type.STRING },
    safe_next_steps: { type: Type.ARRAY, items: { type: Type.STRING } },
    spoken_warning_script: { type: Type.STRING },
  },
  required: [
    'verdict',
    'risk_signals',
    'plain_explanation',
    'safe_next_steps',
    'spoken_warning_script',
  ],
};

export const MEDICINE_LOCALIZE_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    disclaimer: { type: Type.STRING },
    localizedStorageNote: { type: Type.STRING },
    pharmacistChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['disclaimer', 'localizedStorageNote', 'pharmacistChecklist'],
};

export const SAKHI_CHAT_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    spoken_summary: { type: Type.STRING },
    urgent_red_flag: { type: Type.BOOLEAN },
    response_mode: {
      type: Type.STRING,
      enum: ['standard_care_prep', 'emotional_support', 'crisis_intervention'],
    },
    suggested_actions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          tab: {
            type: Type.STRING,
            enum: ['home', 'vault', 'ask', 'map', 'livelihood', 'partner'],
          },
          askSub: {
            type: Type.STRING,
            enum: ['prep', 'video', 'medicine'],
          },
          livelihoodSub: {
            type: Type.STRING,
            enum: ['kaam', 'schemes', 'scam', 'mentors'],
          },
          mapCategory: {
            type: Type.STRING,
            enum: [
              'all',
              'clinic_aam',
              'pharmacy_generic',
              'local_work',
              'childcare_palna',
              'skilling_hub',
            ],
          },
          mapPinId: { type: Type.STRING },
        },
        required: ['label', 'tab'],
      },
    },
    follow_up_prompts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'reply',
    'spoken_summary',
    'urgent_red_flag',
    'suggested_actions',
    'follow_up_prompts',
  ],
};
