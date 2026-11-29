import { z } from 'zod';

export const LanguageSchema = z.enum(['en', 'mr', 'hi']).default('en');

// DoctorPrepRequestSchema — input for POST /api/doctor-prep (health query, language, life stage).
export const DoctorPrepRequestSchema = z.object({
  query: z.string().trim().min(2).max(1200),
  language: LanguageSchema,
  lifeStage: z.string().max(40).optional(),
});

export const AskResponseModeSchema = z.enum([
  'standard_care_prep',
  'emotional_support',
  'crisis_intervention',
]);

export const MentalSupportCardSchema = z.object({
  warm_opening: z.string().min(4),
  pause_and_breathe_note: z.string().min(4),
  why_not_to_stop_help: z.string().min(4),
  immediate_safe_steps: z
    .array(
      z.object({
        step_number: z.number().int().min(1).max(6),
        title: z.string().min(2),
        instruction: z.string().min(4),
      })
    )
    .min(1),
  words_to_say_script: z.string().min(4),
  questions_for_counselor: z.array(z.string().min(2)).min(1),
  helplines: z
    .array(
      z.object({
        name: z.string().min(2),
        number: z.string().min(2),
        availability: z.string().min(2),
        note: z.string().min(2),
      })
    )
    .min(1),
  audio_comfort_script: z.string().min(4),
});

export const DoctorPrepResponseSchema = z.object({
  response_mode: AskResponseModeSchema.optional().default('standard_care_prep'),
  guardrail_triggered: z.boolean(),
  guardrail_reason: z.string().optional().default(''),
  urgent_red_flag: z.boolean(),
  urgent_action_message: z.string().optional().default(''),
  non_diagnostic_notice: z.string(),
  topic_title: z.string(),
  plain_language_explainer: z.array(z.string()).min(1),
  questions_for_doctor: z.array(z.string()).min(1),
  what_to_note_before_visit: z.array(z.string()).min(1),
  recommended_service_category: z.enum([
    'clinic_aam',
    'pharmacy_generic',
    'helpline',
    'verified_doctor',
  ]),
  support_card: MentalSupportCardSchema.optional(),
});

// MedicineCheckRequestSchema — input for POST /api/medicine-check (medicine name + language).
export const MedicineCheckRequestSchema = z.object({
  medicineName: z.string().trim().min(2).max(160),
  language: LanguageSchema,
});

// CareerBridgeRequestSchema — input for POST /api/career-bridge (work history, skills, free hours, device, language).
export const CareerBridgeRequestSchema = z.object({
  spokenSummary: z.string().trim().min(5).max(1500),
  skills: z.array(z.string().max(80)).max(15).optional().default([]),
  dailyFreeHours: z.number().min(1).max(12).default(2),
  deviceAccess: z.enum(['shared_phone', 'personal_phone', 'laptop']).default('shared_phone'),
  lifeStage: z.string().max(40).default('general'),
  language: LanguageSchema,
});

export const CareerBridgeResponseSchema = z.object({
  headline_encouragement: z.string(),
  kaam_parichay_summary: z.string(),
  transferable_strengths: z.array(z.string()).min(1),
  formal_resume_bullets: z.array(z.string()).min(1),
  recommended_roles: z
    .array(
      z.object({
        role_title: z.string(),
        why_it_fits: z.string(),
        flexibility_type: z.string(),
      })
    )
    .min(1),
  thirty_day_steps: z
    .array(
      z.object({
        week: z.string(),
        focus: z.string(),
        action: z.string(),
      })
    )
    .min(1),
  matched_scheme_tags: z.array(z.string()).min(1),
});

// ScamShieldRequestSchema — input for POST /api/scam-shield (WhatsApp/SMS message text + language).
export const ScamShieldRequestSchema = z.object({
  messageText: z.string().trim().min(4).max(2000),
  language: LanguageSchema,
});

export const ScamShieldResponseSchema = z.object({
  verdict: z.enum(['GREEN', 'AMBER', 'RED']),
  risk_signals: z.array(z.string()),
  plain_explanation: z.string(),
  safe_next_steps: z.array(z.string()).min(1),
  spoken_warning_script: z.string(),
});

// PincodeDeliveryRequestSchema — input for POST /api/pincode-delivery (6-digit pincode + optional medicine + language).
export const PincodeDeliveryRequestSchema = z.object({
  pincode: z.string().trim().max(12),
  medicineName: z.string().trim().max(120).optional(),
  language: LanguageSchema,
});

export const ImpactEventRequestSchema = z
  .object({
    eventType: z.enum([
      'referral_completed',
      'service_accessed',
      'teleconsult_joined',
      'medicine_checked',
      'pathway_started',
      'scam_checked',
    ]),
    category: z.string().trim().min(2).max(48),
    barrierReduced: z
      .enum(['verified_info', 'cost_saved', 'privacy_safe', 'work_clarity', 'none'])
      .optional(),
    districtBucket: z.string().trim().min(2).max(48),
    monthBucket: z.string().regex(/^20[2-9][0-9]-(0[1-9]|1[0-2])$/),
  })
  .strict();

export const SakhiChatNavActionSchema = z.object({
  label: z.string().trim().min(2).max(90),
  tab: z.enum(['home', 'vault', 'ask', 'map', 'livelihood', 'partner']),
  askSub: z.enum(['prep', 'video', 'medicine']).optional(),
  livelihoodSub: z.enum(['kaam', 'schemes', 'scam', 'mentors']).optional(),
  mapCategory: z
    .enum(['all', 'clinic_aam', 'pharmacy_generic', 'local_work', 'childcare_palna', 'skilling_hub'])
    .optional(),
  mapPinId: z.string().trim().max(80).optional(),
});

// SakhiChatRequestSchema — input for POST /api/sakhi-chat (message, language, active tab, conversation history).
export const SakhiChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2500),
  language: LanguageSchema,
  activeTab: z.enum(['home', 'vault', 'ask', 'chat', 'map', 'livelihood', 'partner']).optional().default('chat'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().trim().min(1).max(1500),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

export const SakhiChatResponseSchema = z.object({
  reply: z.string().min(2),
  spoken_summary: z.string().min(2),
  urgent_red_flag: z.boolean().default(false),
  response_mode: AskResponseModeSchema.optional().default('standard_care_prep'),
  suggested_actions: z.array(SakhiChatNavActionSchema).max(3).default([]),
  follow_up_prompts: z.array(z.string().min(2).max(120)).max(3).default([]),
});

