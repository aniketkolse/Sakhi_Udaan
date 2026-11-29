export type LanguageCode = 'en' | 'mr' | 'hi';

export type ActiveTab = 'home' | 'vault' | 'ask' | 'chat' | 'map' | 'livelihood' | 'partner';

export type LifeStageKey = 'postpartum' | 'caregiving' | 'returning' | 'skilling' | 'general';

export interface CareNote {
  id: string;
  dateISO: string;
  title: string;
  discreetAlias: string;
  notes: string;
  savedQuestions: string[];
}

export interface PreventiveReminder {
  id: string;
  title: string;
  discreetAlias: string;
  dueDateISO: string;
  completed: boolean;
  category: 'maternal' | 'anemia' | 'screening' | 'vaccine';
}

export interface ThirtyDayStep {
  week: string;
  focus: string;
  action: string;
  done: boolean;
}

export interface KaamParichayDraft {
  spokenSummary: string;
  skills: string[];
  preferredWorkType: string;
  generatedCardText: string;
  headlineEncouragement?: string;
  transferableStrengths?: string[];
  formalResumeBullets: string[];
  recommendedRoles?: Array<{
    role_title: string;
    why_it_fits: string;
    flexibility_type: string;
  }>;
  matchedSchemeTags?: string[];
  thirtyDayPlan: ThirtyDayStep[];
}

export type AuthType = 'phone' | 'username';

export type VaultSyncStatus = 'idle' | 'syncing' | 'synced' | 'local_only' | 'guest';

export interface AuthUser {
  userId: string;
  authType: AuthType;
  maskedIdentifier: string;
  displayName?: string;
  encryptionSalt: string;
  isDemo?: boolean;
}

export interface EncryptedVaultEnvelope {
  encryptedPayload: string;
  iv: string;
  schemaVersion: '2.0';
  updatedAtISO: string;
}

export interface SavedScamCheckItem {
  dateISO: string;
  verdict: 'GREEN' | 'AMBER' | 'RED';
  snippet: string;
}

export interface SavedMedicineHistoryItem {
  dateISO: string;
  query: string;
}

export interface PrivateLocalVault {
  schemaVersion: '1.0' | '2.0';
  pinEnabled: boolean;
  discreetMode: boolean;
  liteMode: boolean;
  language: LanguageCode;
  personaName?: string;
  villagePincode?: string;
  lifeStageBandwidth: {
    stage: LifeStageKey;
    dailyFreeHours: number;
    deviceAccess: 'shared_phone' | 'personal_phone' | 'laptop';
    maxCommuteKm: number;
  };
  careNotes: CareNote[];
  preventiveReminders: PreventiveReminder[];
  kaamParichayDraft?: KaamParichayDraft;
  startedPathwayIds: string[];
  savedMapPins?: string[];
  completedReferrals?: string[];
  medicineHistory?: SavedMedicineHistoryItem[];
  scamCheckHistory?: SavedScamCheckItem[];
  askHistory?: string[];
}

export type MapLayerCategory =
  | 'clinic_aam'
  | 'pharmacy_generic'
  | 'local_work'
  | 'childcare_palna'
  | 'skilling_hub';

export interface VerifiedMapPin {
  id: string;
  name: string;
  layer: MapLayerCategory;
  subCategory: string;
  address: string;
  district: string;
  pincode: string;
  lat: number;
  lng: number;
  phone?: string;
  whatsapp?: string;
  openHours: string;
  costTier: 'Free' | 'Govt' | 'Subsidized' | 'Paid Role';
  verifiedSource: string;
  lastUpdatedISO: string;
  lastConfirmedStockISO?: string;
  monthlyPayINR?: number;
  daytimeOnly?: boolean;
  shiftTiming?: string;
  defaultCommuteCostINR?: number;
  nearestPalnaKm?: number;
  nearestPalnaName?: string;
}

export interface VerifiedDoctor {
  id: string;
  name: string;
  specialty:
    | 'Gynecology'
    | 'Obstetrics'
    | 'General Physician'
    | 'Pediatrics'
    | 'Nutrition'
    | 'Mental Wellness';
  gender: 'Female' | 'Male';
  languages: LanguageCode[];
  nmcRegId: string;
  verifiedSource: string;
  lastUpdatedISO: string;
  feeTier: 'Free (Govt eSanjeevani)' | 'Subsidized NGO' | 'Verified Partner';
  esanjeevaniUrl?: string;
  jitsiRoomSlug: string;
  nextAvailableSlot: string;
  experienceYears: number;
  bio: string;
}

export interface VerifiedMedicineEntry {
  id: string;
  brandExamples: string[];
  genericSalt: string;
  category: string;
  janAushadhiAvailable: boolean;
  estimatedBrandINR: number;
  estimatedJanAushadhiINR: number;
  phcFreeAvailable: boolean;
  verifiedSource: string;
  lastUpdatedISO: string;
  storageNote: string;
  pharmacistChecks: string[];
}

export interface LivelihoodScheme {
  id: string;
  title: string;
  category: 'Bachat Gat / SHG' | 'Sakhi Cadre' | 'Apprenticeship' | 'Skilling' | 'Women Startup Grant';
  organization: string;
  benefitHighlight: string;
  eligibility: string;
  documentsRequired: string[];
  officialUrl: string;
  verifiedSource: string;
  lastUpdatedISO: string;
}

export interface WomenMentor {
  id: string;
  name: string;
  role: string;
  organization: string;
  district: string;
  languages: LanguageCode[];
  specialty: string;
  quote: string;
  officeHours: string;
  jitsiRoomSlug: string;
  verifiedSource: string;
  lastUpdatedISO: string;
}

export interface HelplineItem {
  number: string;
  name: string;
  description: string;
  verifiedSource: string;
  lastUpdatedISO: string;
}

export type AskResponseMode =
  | 'standard_care_prep'
  | 'emotional_support'
  | 'crisis_intervention';

export interface MentalSupportStep {
  step_number: number;
  title: string;
  instruction: string;
}

export interface MentalSupportHelpline {
  name: string;
  number: string;
  availability: string;
  note: string;
}

export interface MentalSupportCard {
  warm_opening: string;
  pause_and_breathe_note: string;
  why_not_to_stop_help: string;
  immediate_safe_steps: MentalSupportStep[];
  words_to_say_script: string;
  questions_for_counselor: string[];
  helplines: MentalSupportHelpline[];
  audio_comfort_script: string;
}

export interface DoctorPrepResponse {
  response_mode: AskResponseMode;
  guardrail_triggered: boolean;
  guardrail_reason?: string;
  urgent_red_flag: boolean;
  urgent_action_message?: string;
  non_diagnostic_notice: string;
  topic_title: string;
  plain_language_explainer: string[];
  questions_for_doctor: string[];
  what_to_note_before_visit: string[];
  recommended_service_category: 'clinic_aam' | 'pharmacy_generic' | 'helpline' | 'verified_doctor';
  support_card?: MentalSupportCard;
  source_mode?: 'gemini' | 'fallback';
}

export type AskPrepareResponse = DoctorPrepResponse;

export interface MedicineCheckResponse {
  matched: boolean;
  entry?: VerifiedMedicineEntry;
  savingsPercent: number;
  disclaimer: string;
  localizedStorageNote: string;
  pharmacistChecklist: string[];
  verifiedSource: string;
  lastUpdatedISO: string;
  source_mode?: 'gemini' | 'fallback';
}

export interface CareerBridgeResponse {
  headline_encouragement: string;
  kaam_parichay_summary: string;
  transferable_strengths: string[];
  formal_resume_bullets: string[];
  recommended_roles: Array<{
    role_title: string;
    why_it_fits: string;
    flexibility_type: string;
  }>;
  thirty_day_steps: Array<{
    week: string;
    focus: string;
    action: string;
  }>;
  matched_scheme_tags: string[];
  source_mode?: 'gemini' | 'fallback';
}

export interface ScamShieldResponse {
  verdict: 'GREEN' | 'AMBER' | 'RED';
  risk_signals: string[];
  plain_explanation: string;
  safe_next_steps: string[];
  spoken_warning_script: string;
  source_mode?: 'gemini' | 'fallback';
}

export interface PincodeDeliveryResponse {
  pincode: string;
  valid: boolean;
  areaLabel: string;
  deliveryMode: 'urban_epharmacy' | 'rural_pickup_fallback';
  deliveryEstimate: string;
  honestNotice: string;
  prescriptionRequired: boolean;
  onlineOptions: Array<{
    name: string;
    url: string;
    eta: string;
    note: string;
  }>;
  nearestOfflineKendra: {
    name: string;
    address: string;
    phone: string;
    whatsapp: string;
    distanceHint: string;
    verifiedSource: string;
    lastUpdatedISO: string;
  };
}

export type ImpactEventType =
  | 'referral_completed'
  | 'service_accessed'
  | 'teleconsult_joined'
  | 'medicine_checked'
  | 'pathway_started'
  | 'scam_checked';

export type BarrierReducedType =
  | 'verified_info'
  | 'cost_saved'
  | 'privacy_safe'
  | 'work_clarity'
  | 'none';

export interface ZeroPiiImpactEvent {
  eventType: ImpactEventType;
  category: string;
  barrierReduced?: BarrierReducedType;
  districtBucket: string;
  monthBucket: string;
  timestampISO: string;
}

export interface ImpactAggregates {
  completedReferrals: number;
  servicesAccessed: number;
  pathwaysStarted: number;
  scamsBlocked: number;
  barriersReduced: number;
  updatedAtISO: string;
}

export interface SakhiChatNavAction {
  label: string;
  tab: Exclude<ActiveTab, 'chat'>;
  askSub?: 'prep' | 'video' | 'medicine';
  livelihoodSub?: 'kaam' | 'schemes' | 'scam' | 'mentors';
  mapCategory?: MapLayerCategory | 'all';
  mapPinId?: string;
}

export interface SakhiChatResponse {
  reply: string;
  spoken_summary: string;
  urgent_red_flag: boolean;
  response_mode?: AskResponseMode;
  suggested_actions: SakhiChatNavAction[];
  follow_up_prompts: string[];
  source_mode?: 'gemini' | 'tokenharbor' | 'fallback';
}

