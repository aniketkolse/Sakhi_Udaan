import { z } from 'zod';

export const LanguageSchema = z.enum(['en', 'mr', 'hi']).default('en');

export const DoctorPrepRequestSchema = z.object({
  query: z.string().trim().min(2).max(1200),
  language: LanguageSchema,
  lifeStage: z.string().max(40).optional(),
});

export const DoctorPrepResponseSchema = z.object({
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
});

export const MedicineCheckRequestSchema = z.object({
  medicineName: z.string().trim().min(2).max(160),
  language: LanguageSchema,
});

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
