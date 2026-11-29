import { GoogleGenAI, Type } from '@google/genai';

const FAST_MODEL = process.env.GEMINI_MODEL_FAST || 'gemini-3.5-flash-lite';
const REASONING_MODEL = process.env.GEMINI_MODEL_REASONING || 'gemini-4-hydrogen';

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'your_google_ai_studio_api_key_here') {
    return null;
  }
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

export async function generateStructuredJson<T>(options: {
  tier: 'fast' | 'reasoning';
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<T | null> {
  const client = getGeminiClient();
  if (!client) {
    return null;
  }

  const model = options.tier === 'reasoning' ? REASONING_MODEL : FAST_MODEL;
  const timeoutMs = options.timeoutMs ?? 12000;

  try {
    const requestPromise = client.models.generateContent({
      model,
      contents: options.userPrompt,
      config: {
        systemInstruction: options.systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: options.responseSchema as never,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Gemini request timed out')), timeoutMs);
    });

    const response = await Promise.race([requestPromise, timeoutPromise]);
    const text = response.text?.trim();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    console.warn(`[SakhiUdaan Gemini fallback triggered for ${model}]:`, err instanceof Error ? err.message : String(err));
    return null;
  }
}

export const DOCTOR_PREP_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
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
  },
  required: [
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

