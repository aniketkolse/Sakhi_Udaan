# Sakhi Udaan — Complete End-to-End Master Engineering & Design Blueprint

> **DIRECTIVE FOR GOOGLE AI STUDIO / OPENCODE:** Treat this document as the **single source of truth**. Build the complete, production-ready, full-stack web application **Sakhi Udaan — Continuity of Care & Rural Opportunity** end-to-end following every architectural rule, visual design token, security guardrail, external integration, and functional module specified below. Do not omit modules, do not add medical diagnosis or prescription-scanning AI, and never transmit personal health records to cloud storage.

---

## 1. Project Identity & Hackathon Compliance (PS 02)

* **Application Name:** **Sakhi Udaan** (*Continuity of Care & Rural Opportunity*)
* **Hackathon Track:** Nerds Room Impact-Driven Hackathon — **PS 02: Women Health & Economic Agency**
* **Builder & Repository:** Aniket Kolsepatil — `https://github.com/aniketkolse/Sakhi_Udaan.git`
* **Primary Audience:** Rural and transitioning women in India (especially shared-smartphone households), ASHA / Anganwadi workers & NGOs, PHCs / verified doctors / pharmacies, SHGs (*Bachat Gat*), employers, skilling partners, and B2G / CSR programs.
* **Core Value Proposition:** A free, login-free, voice-first (**English, Marathi, Hindi**) web platform unifying **zero-cloud shared-device privacy**, **non-diagnostic doctor visit preparation**, **verified specialist video consultations**, **Jan Aushadhi generic medicine & pharmacy routing**, and **childcare-aware local rural livelihoods + scam protection**.

### Non-Negotiable Responsible Design & Judging Principles
1. **Zero Medical Diagnosis Liability:** Strictly **NO symptom checker**, **NO disease risk percentage score**, and **NO AI handwritten prescription scanner/OCR**. Sakhi Udaan educates, prepares doctor questions, and connects users to verified human clinicians.
2. **Zero-Cloud Personal Health Data:** Personal health logs, appointment notes, reminders, and work-card drafts stay **100% on the user's device** (encrypted via Web Crypto API when PIN-locked). Cloud storage (Firebase Firestore) holds *only* verified public directories and strictly anonymized aggregate outcome counters.
3. **Mandatory Source & Freshness Stamping:** Every clinic, hospital, helpline, doctor, medicine entry, job listing, childcare center, and scheme card MUST display a **Verified Source** and **Last Updated Date**.
4. **Shared-Device Safety:** Persistent 1-tap / `Esc`-key **Quick-Hide Decoy Mode**, **Discreet Masked Notifications**, and an **ASHA / NGO Assisted Guest Mode** with 1-tap auto-wipe.
5. **Outcome-Based Impact (No Vanity Metrics):** Measure *Completed Referrals*, *Verified Services & Generics Accessed*, *Skills Pathways Started*, and *User-Reported Barriers Reduced* — never screen time or clicks.

---

## 2. Visual Design System (`DESIGN.md` — Maven Editorial Adapted for Rural Mobile)

### 2.1 Color Tokens (Exact Palette)

| Token Name | Hex Value | CSS Variable | Strict Usage Rule |
| :--- | :--- | :--- | :--- |
| **Forest Canopy** | `#013126` | `--color-forest-canopy` | Outer page canvas, hero 12px frame, dark section fields, dark footer panel, and primary body text on Linen. |
| **Mint Signal** | `#58eda2` | `--color-mint-signal` | Primary filled buttons, outline borders, active markers & badge text **ON DARK SECTIONS ONLY**. Never fill buttons with Mint Signal on Linen. |
| **Linen** | `#ede9e3` | `--color-linen` | Inset rounded workspace sheets (`12px`–`24px`), top announcement strip, outcomes band. **Never use pure `#ffffff` as the main page canvas.** |
| **Paper White** | `#ffffff` | `--color-paper-white` | Floating nav card, inner sub-cards on Linen, display headings/body text on Forest Canopy. |
| **Jade Fill** | `#028c74` | `--color-jade-fill` | Primary filled buttons **ON LIGHT (Linen / Oat Paper) SECTIONS ONLY** (`Paper White` text). |
| **Pine Panel** | `#035748` | `--color-pine-panel` | Verified Source badges, Non-Diagnostic Shield badges, and Telemetry Inspector box. |
| **Oat Paper** | `#e7e0d7` | `--color-oat-paper` | Secondary alternating sheets & closing CTA bands above the footer. |
| **Clinic Teal** | `#00856f` | `--color-clinic-teal` | Inline links, active emphasis text on Linen, and life-stage indicator dots. |
| **Seafoam Label** | `#71d1b5` | `--color-seafoam-label` | Footer column headings and muted labels on Forest Canopy. |
| **Ring Sand** | `#e5ded4` | `--color-ring-sand` | Unfilled background tracks of the Outcome Ring Stats. |
| **Mist White** | `#f5fff9` | `--color-mist-white` | Women Mentor & community story cards on the Stories Radial gradient. |
| **Moss Ink** | `#263633` | `--color-moss-ink` | Navigation links inside the floating Paper White nav card. |
| **Quote Charcoal** | `#222222` | `--color-quote-charcoal` | Quote and story body copy inside Mist White cards. |
| **Quiet Gray** | `#616161` | `--color-quiet-gray` | Secondary metadata, dates, and bylines. |
| **Emergency Alert** | `#b91c1c` | `--color-emergency-red` | Strictly reserved for `Quick-Hide (Esc)` button and Emergency Red-Flag helpline banners (`112`/`181`/`104`). |

### 2.2 Signature Gradients
* `--gradient-stories-radial`: `radial-gradient(circle at 50% 90%, rgba(78, 226, 157, 0.5), rgb(2, 140, 116) 40%, rgb(3, 87, 72))` — Mentor & community stories band.
* `--gradient-lagoon-fade`: `linear-gradient(rgb(26, 169, 187), rgb(237, 233, 227))` — Highlighted feature bento tiles dissolving into Linen.
* `--gradient-lime-aurora`: `linear-gradient(rgb(204, 255, 102), rgb(46, 218, 241))` — Soft blurred glow behind the closing Partner/Impact CTA.

### 2.3 Typography & Multilingual Script Setup

Include these free Google Fonts in `index.html`:
~~~html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Newsreader:ital,opsz,wght@1,6..72,400&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
~~~

* **Primary UI & Display Sans (`Inter Tight` + `Noto Sans Devanagari`):**
  * Display Hero: `56px–72px` desktop (`36px–44px` mobile), **weight `300`** (never bold display), `line-height: 1.02`, `letter-spacing: 0`.
  * Section Headings: `32px–48px` desktop (`26px–32px` mobile), weight `300–400`.
  * Card Titles: `20px–24px`, weight `500–600` (clean readability in interactive workspace cards).
  * Body & Form Labels: `16px–18px`, weight `400`, `line-height: 1.5` (high legibility on Android phones).
  * Buttons: `16px–18px`, weight `500`, `letter-spacing: -0.36px`.
* **Editorial Accent Serif (`Newsreader` Italic 400):**
  * Use strictly on **1–2 emotive words** inside major display headlines (e.g., *"Trusted care and livelihood, all in one **safe place**."*), set slightly larger (`1.12em`) than surrounding sans. Never set body paragraphs or buttons in serif.

### 2.4 Geometry, Spacing, Motion & Do's/Don'ts
* **Border Radii (Strictly Enforced):**
  * Buttons & Badges: **`4px`** (NEVER pill-shaped `9999px` buttons; `9999px` is ONLY for small status dots and circular voice mic icon).
  * Cards & Tiles: **`8px`** with **ZERO drop shadow** — separate cards using tonal surface contrast (`#ffffff` on `#ede9e3`) and crisp `1px solid rgba(1, 49, 38, 0.12)` borders.
  * Inset Workspace Panels: **`12px` to `24px`** rounded sheets resting on Forest Canopy `#013126`.
  * Only 2 subtle elevations allowed: Announcement Strip (`0 0 4px 4px rgba(38,54,51,0.12)`) and Floating Nav Card (`0 0 4px 0 rgba(0,0,0,0.2)`).
* **Rural Ergonomics:** Minimum `48px` height tap targets for mobile buttons, generous `16px–24px` gaps, calm `0.4s ease` transitions (zero bouncy animations).

### 2.5 Drop-In `src/index.css` (Tailwind v4 + Print + Lite Mode)

~~~css
@import "tailwindcss";

@theme {
  --color-forest-canopy: #013126;
  --color-mint-signal: #58eda2;
  --color-linen: #ede9e3;
  --color-paper-white: #ffffff;
  --color-jade-fill: #028c74;
  --color-pine-panel: #035748;
  --color-oat-paper: #e7e0d7;
  --color-clinic-teal: #00856f;
  --color-seafoam-label: #71d1b5;
  --color-ring-sand: #e5ded4;
  --color-mist-white: #f5fff9;
  --color-moss-ink: #263633;
  --color-quote-charcoal: #222222;
  --color-quiet-gray: #616161;
  --color-emergency-red: #b91c1c;

  --font-sans: 'Inter Tight', 'Noto Sans Devanagari', ui-sans-serif, system-ui, sans-serif;
  --font-editorial: 'Newsreader', Georgia, serif;
}

:root {
  --gradient-stories-radial: radial-gradient(circle at 50% 90%, rgba(78, 226, 157, 0.5), rgb(2, 140, 116) 40%, rgb(3, 87, 72));
  --gradient-lagoon-fade: linear-gradient(rgb(26, 169, 187), rgb(237, 233, 227));
  --gradient-lime-aurora: linear-gradient(rgb(204, 255, 102), rgb(46, 218, 241));
}

body {
  background-color: var(--color-forest-canopy);
  color: var(--color-forest-canopy);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

.editorial-accent {
  font-family: var(--font-editorial);
  font-style: italic;
  font-weight: 400;
  font-size: 1.12em;
  line-height: 1;
}

/* Lite / Low-Bandwidth Mode */
.lite-mode img,
.lite-mode .decorative-gradient {
  display: none !important;
}
.lite-mode * {
  transition: none !important;
  animation: none !important;
}

/* Clean 1-Page Printable Doctor Visit & Kaam Parichay Card */
@media print {
  body {
    background: #ffffff !important;
    color: #000000 !important;
  }
  .no-print {
    display: none !important;
  }
  .print-sheet {
    display: block !important;
    box-shadow: none !important;
    border: 1px solid #000000 !important;
    padding: 16px !important;
  }
}
~~~

---

## 3. UX Architecture & Screen-by-Screen Information Hierarchy

### 3.1 Core UX Principles
1. **Zero Login Wall for Women:** Every care, map, and livelihood tool works immediately without creating an account. Firebase Google Sign-In is restricted solely to the optional **Partner Portal (B2B/B2G)**.
2. **Voice & Audio First:** Every text area has a prominent `Speak (Mic)` button (`en-IN`, `mr-IN`, `hi-IN`), and every AI output card has a `Listen (Audio)` button via Speech Synthesis.
3. **One Clear Workspace Per Tab:** Consolidate all features into **Home + 4 Primary Tabs + Partner Switcher** so the interface stays calm, uncluttered, and easy to demonstrate in 3 minutes.

### 3.2 Persistent Global Shell
* **48px Linen Announcement Strip (`AnnouncementStrip.tsx`):**
  * Left: Lock icon + *"Private notes stay only on this phone — Zero Cloud PII"*.
  * Right: **Emergency Helplines (`112 / 181 / 104`)** quick modal trigger + **Lite Mode** toggle (`Fast Text / Save Data`).
* **64px Floating Paper White Nav Card (`FloatingNavCard.tsx`):**
  * Left: **Sakhi Udaan** teal wordmark.
  * Center (Desktop): `Home` | `Care Vault` | `Ask & Consult` | `Life & Work Map` | `Livelihood Hub`.
  * Right: `EN | मराठी | हिन्दी` selector · `Partner Portal` outline button · **`Quick-Hide (Esc)`** high-contrast red button (`4px` radius).
* **Mobile Bottom Dock (`MobileBottomDock.tsx` — below `768px`):**
  * 4 thumb-reachable tabs (`Vault`, `Ask`, `Map`, `Work`) + floating circular **Voice Mic** shortcut button.
* **ASHA / NGO Guest Mode Banner (`GuestModeBanner.tsx`):**
  * Appears below nav whenever Helper Mode is active: *"Assisted Guest Session Active — No data saved to this device"* + 1-tap **`Finish & Wipe Session`** button.
* **Instant Decoy Overlay (`DecoyScreen.tsx`):**
  * Triggered immediately by pressing `Esc` or clicking **Quick-Hide** (or triple-tap on mobile header).
  * Swaps viewport to a realistic, completely harmless **"Daily Recipes & Household Study Notes"** page on Linen and sets `document.title = "Daily Notes"`.
  * Clicking a subtle corner lock icon restores Sakhi Udaan (prompting for the local 4-digit PIN if set).

### 3.3 Navigation Map & User Flow

| Screen / Tab | Primary Goal | Sub-Modules Included |
| :--- | :--- | :--- |
| **Home (Entry)** | Calm guided onboarding | Framed Forest Canopy Hero · 2 Entry Modes (*For Myself* vs *ASHA/NGO Helper*) · 1-Click **"Load Demo: Sunita Tai"** pill · 4 Life-Stage Entry Cards |
| **1. Care Vault** | Local encrypted organizer | Appointment notes & saved doctor Qs · Preventive checklist + **Discreet Label Masking** · **Life-Stage Bandwidth Selector** · PIN lock · Print Visit Card · Panic Wipe |
| **2. Ask & Consult** | Safe prep, human doctors & generics | **Sub-Tab A:** Voice Ask & Prepare + Live Non-Diagnostic Shield + Red-Flag Override · **Sub-Tab B:** NMC-Verified Specialist Video (Jitsi + Audio-Only + Split Brief + eSanjeevani) · **Sub-Tab C:** Verified Medicine & Jan Aushadhi Cost Comparator |
| **3. Life & Work Map** | Spatial health & livelihood routing | Interactive 5-Layer Google Map (Clinics/AAM, Pharmacies/Jan Aushadhi, Verified Work, Anganwadi/Palna Childcare, RSETI/JSS/NAVYA Skilling) · Pin Drawer + Call/WhatsApp Stock Check · Honest 6-Digit Village Pincode Delivery Checker · Live Net Take-Home Calculator |
| **4. Livelihood Hub** | Rural income & scam protection | 60-Sec Voice **Kaam Parichay** Card + ATS Resume + 30-Day Micro-Skill Plan · **WhatsApp Job & Scheme Scam Shield** · Bachat Gat / Sakhi / PM-NAPS / NAVYA / State Grants Directory · Women Mentors (Jitsi Office Hours) + Private Voice Interview Prep |
| **Partner Portal** | B2B/B2G SaaS & Zero-PII proof | 4 Animated Maven **Outcome Ring Stats** · Live **Zero-PII Telemetry Inspector** · Partner Google Sign-In + **Submit Verified Resource Form** · Free-for-Women vs Institutional SaaS Tiers |

---

## 4. System Architecture & Flowcharts

### 4.1 Split-Storage Zero-PII Architecture

~~~text
+================================================================================+
|                    USER BROWSER (React + TypeScript + PWA)                     |
|  Tailwind v4 (Maven Tokens) | Web Speech API (EN/MR/HI) | Browser TTS Audio   |
|  Quick-Hide (Esc) Decoy OS  | Lite Mode | ASHA/NGO Ephemeral Guest Mode       |
+=======================================+========================================+
                                        |
         +------------------------------+------------------------------+
         | (Personal Data NEVER Leaves Device)                         | (HTTPS JSON API Calls Only)
         v                                                             v
+----------------------------------------+    +----------------------------------------+
|  BUCKET A: DEVICE-ONLY LOCAL VAULT     |    |  NODE.JS SERVER (Google Cloud Run)     |
|  IndexedDB + Web Crypto API (AES-GCM)  |    |  Google AI Studio Backend Runtime      |
|  - Optional 4-Digit PIN (PBKDF2 hash)  |    |  - Secrets loaded via .env / AI Studio |
|  - Health logs & appointment notes     |    |  - POST /api/doctor-prep (Shield)      |
|  - Saved doctor questions & reminders  |    |  - POST /api/medicine-check (PMBJP)    |
|  - Kaam Parichay & resume drafts       |    |  - POST /api/career-bridge (Roadmap)   |
|  - 1-Tap Panic Wipe / Guest Auto-Wipe  |    |  - POST /api/scam-shield (Fraud Check) |
+----------------------------------------+    |  - POST /api/pincode-delivery (Honest) |
                                              |  - GET/POST /api/impact (Zero-PII)     |
                                              +-------------------+--------------------+
                                                                  |
                         +----------------------------------------+----------------------------------------+
                         |                                        |                                        |
                         v                                        v                                        v
           +---------------------------+          +-------------------------------+         +-------------------------------+
           |  GOOGLE GEMINI API        |          |  FIREBASE FIRESTORE (Public)  |         |  EXTERNAL BROWSER SERVICES    |
           |  (@google/genai SDK)      |          |  - verified_resources         |         |  - Google Maps + Places API   |
           |  - Structured JSON Mode   |          |  - verified_doctors           |         |    (5-Layer Life & Work Map)  |
           |  - Non-Diagnostic Prompts |          |  - verified_opportunities     |         |  - Jitsi Meet WebRTC Embed    |
           |  - Zod Schema Validation  |          |  - mentors                    |         |    (Doctor & Mentor Video)    |
           |  - Offline Fallback JSON  |          |  - impact_aggregates (0 PII)  |         |  - eSanjeevani / Govt Portals |
           +---------------------------+          |  - impact_events (0 PII)      |         |  - WhatsApp / Tel Deep-Links  |
                                                  |  Firebase Auth (Partner Only) |         +-------------------------------+
                                                  +-------------------------------+
~~~

### 4.2 Two-Stage Non-Diagnostic AI Safety Guardrail Flow

~~~text
[User Speaks or Types in EN / MR / HI]
                  |
                  v
   +------------------------------------------+
   | STAGE 1: Deterministic + AI Interceptor  |
   +--------------------+---------------------+
                        |
        +---------------+---------------+-------------------------------+
        |                               |                               |
        v                               v                               v
[EMERGENCY RED FLAG?]         [DIAGNOSIS / RISK SCORE /       [SAFE EDUCATIONAL /
(severe bleeding, chest        PRESCRIPTION OCR REQUEST?]      VISIT PREP QUERY]
 pain, fainting, high fever             |                               |
 in pregnancy, danger)                  v                               v
        |                     +-------------------+           +-------------------+
        v                     | BLOCK & REDIRECT  |           | GEMINI STRUCTURED |
+--------------------+        | - Pine Panel Card |           | JSON OUTPUT       |
| EMERGENCY OVERRIDE |        | - Explain why AI  |           | - Plain explainer |
| - Suppress AI tips |        |   never diagnoses |           | - 4-6 Doctor Qs   |
| - Pin 112/181/104  |        | - Offer Doctor Qs |           | - Visit notes     |
|   & Tele-MANAS     |        | - 1-Tap jump to   |           | - Service match   |
| - Nearest EmergMap |        |   Verified Doctor |           +---------+---------+
+--------------------+        +-------------------+                     |
                                                                        v
                                                              [Save to Local Vault]
                                                              [Listen TTS / Print ]
~~~

### 4.3 Unified Rural User Journey (*Sunita Tai* Demo Flow)

~~~text
[Open Sakhi Udaan] --> [Load Demo: Sunita Tai] --> [Test Esc Quick-Hide -> Restore]
        |
        v
[Tab 1: Care Vault] --> Toggle Discreet Labels ("Postpartum Iron Check" -> "Routine Task #2")
        |               Set Bandwidth: "Postpartum recovery, 2 hrs/day free"
        v
[Tab 2: Ask & Consult] --> Speak Marathi concern --> Non-Diagnostic Shield builds Doctor Qs
        |                  Save Qs -> Join NMC Female Doctor Video (Audio-Only toggle + Split Brief)
        |                  Lookup prescribed Iron+Folic -> PMBJP Jan Aushadhi saves ~80% (Rs 180 -> Rs 34)
        v
[Tab 3: Life & Work Map] --> View Ayushman Arogya Mandir + Taluka Jan Aushadhi + Pincode 412108 check
        |                    Mark Referral Completed + tap "Barrier Reduced"
        |                    Toggle Local Work + Palna Creche (0.6 km) -> Live Net Take-Home Math
        v
[Tab 4: Livelihood Hub] --> 60-Sec Voice "Kaam Parichay" Card + Bachat Gat/Sakhi pathway started
        |                   Test fake "Free Silai Machine OTP" in WhatsApp Scam Shield -> RED alert
        v
[Partner Portal] --> View 4 live animated Outcome Rings + Zero-PII Telemetry Inspector JSON
~~~

---

## 5. Complete Project Repository & File Structure

~~~text
Sakhi_Udaan/
├── .env.example                          # Safe template of all env vars (COMMITTED)
├── .env.local                            # Real local secrets (GITIGNORED - NEVER COMMIT)
├── .gitignore                            # Strict secret & build artifact exclusions
├── DESIGN.md                             # Visual tokens & layout rules
├── README.md                             # Setup, architecture, PS 02 mapping & demo guide
├── package.json                          # Dependencies & scripts (dev, build, start)
├── tsconfig.json                         # TypeScript strict config
├── vite.config.ts                        # Vite dev proxy (/api -> Node server)
├── index.html                            # Google Fonts (Inter Tight, Newsreader, Noto Devanagari)
├── firebase.json                         # Firebase config
├── firestore.rules                       # Strict Zero-PII & Partner RBAC security rules
│
├── public/
│   ├── manifest.json                     # PWA manifest
│   ├── sw.js                             # Lightweight Service Worker (offline visit card & helplines)
│   └── icons/                            # App icons + neutral decoy favicon
│
├── shared/
│   ├── types.ts                          # Shared TS interfaces (Vault, Directory, AI JSON, Impact)
│   └── schemas.ts                        # Strict Gemini responseSchema definitions & Zod validators
│
├── server/                               # Node.js / Express Backend (Google Cloud Run / AI Studio)
│   ├── index.ts                          # Express bootstrap, CORS, helmet, rate limiter, static serve
│   ├── config/
│   │   ├── env.ts                        # Startup env validation
│   │   └── firebaseAdmin.ts              # Optional Firebase Admin SDK (or Firestore client bridge)
│   ├── services/
│   │   ├── geminiClient.ts               # @google/genai wrapper + timeout + deterministic fallback
│   │   └── safetyGuardrail.ts            # Stage-1 emergency & diagnosis/Rx-OCR interceptor
│   ├── data/
│   │   └── fallbackResponses.ts          # Realistic EN/MR/HI offline fallbacks (zero demo failure)
│   └── routes/
│       ├── doctorPrep.ts                 # POST /api/doctor-prep
│       ├── medicineCheck.ts              # POST /api/medicine-check
│       ├── careerBridge.ts               # POST /api/career-bridge
│       ├── scamShield.ts                 # POST /api/scam-shield
│       ├── pincodeDelivery.ts            # POST /api/pincode-delivery
│       └── impact.ts                     # GET/POST /api/impact (Zero-PII counters only)
│
└── src/                                  # React + TypeScript Frontend
    ├── main.tsx                          # React bootstrap + Service Worker register
    ├── index.css                         # Tailwind v4 @theme Maven tokens + print CSS + Lite Mode
    ├── App.tsx                           # Global Shell, Quick-Hide (Esc) wrapper & Tab Router
    │
    ├── data/
    │   ├── i18n.ts                       # Full UI translations (EN / MR / HI)
    │   ├── verifiedDirectory.ts          # 15+ real source/date-stamped clinics, PHCs, helplines, shops
    │   ├── verifiedDoctors.ts            # NMC-verified specialists + eSanjeevani link
    │   ├── verifiedMedicines.ts          # Curated CDSCO / PMBJP Jan Aushadhi generic registry
    │   ├── verifiedOpportunities.ts      # Local jobs, Palna creches, RSETI/JSS/NAVYA, Bachat Gat, Mentors
    │   └── demoPersona.ts                # 1-Click "Sunita Tai" (Village near Pune/Satara) seed state
    │
    ├── utils/
    │   ├── cryptoVault.ts                # Web Crypto API (PBKDF2 + AES-GCM) local encryption
    │   ├── storageVault.ts               # Bucket A (Local Vault) vs Bucket B (Zero-PII Queue)
    │   ├── speech.ts                     # Browser Web Speech API (STT) & SpeechSynthesis (TTS)
    │   ├── netTakeHome.ts                # Commute + childcare net-income math calculator
    │   └── whatsappShare.ts              # Discreet plain-text WhatsApp summary formatter
    │
    ├── hooks/
    │   ├── usePrivacyShell.ts            # Quick-Hide (Esc), Decoy tab title, PIN lock, Auto-lock timer
    │   ├── useLocalVault.ts              # Encrypted CRUD for Care Vault, Guest Mode auto-wipe
    │   ├── useImpactTelemetry.ts         # Zero-PII logger + Firestore sync + live JSON inspector
    │   └── useLanguage.ts                # EN / MR / HI state & Devanagari typography
    │
    └── components/
        ├── layout/
        │   ├── AnnouncementStrip.tsx     # 48px Linen strip: Privacy note, 112/181/104 modal, Lite toggle
        │   ├── FloatingNavCard.tsx       # 64px Paper White nav, Quick-Hide (Esc), Partner Switcher
        │   ├── MobileBottomDock.tsx      # Mobile 4-tab bottom bar + Voice Mic FAB
        │   ├── DecoyScreen.tsx           # "Daily Recipes & Study Notes" decoy view + PIN unlock
        │   ├── GuestModeBanner.tsx       # ASHA/NGO Helper Mode bar with 1-tap "Finish & Wipe"
        │   └── FirstVisitConsentModal.tsx# Zero-Cloud consent explanation
        │
        ├── home/
        │   ├── HeroEntry.tsx             # Forest Canopy 12px frame, 2 entry buttons, Demo Persona pill
        │   └── LifeStageCards.tsx        # 4 visual "What Do You Need Today?" Maven photo cards
        │
        ├── vault/
        │   ├── CareVaultTab.tsx          # Local notes, saved doctor questions, Print Visit Sheet
        │   ├── PreventiveChecklist.tsx   # Reminders + Discreet Label Masking toggle
        │   ├── BandwidthSelector.tsx     # Links care recovery hours/day -> Livelihood Hub pacing
        │   └── PinLockModal.tsx          # Set/verify 4-digit local Web Crypto PIN
        │
        ├── ask/
        │   ├── AskConsultTab.tsx         # 3 Sub-Pills (Ask & Prep | Video Consult | Medicines)
        │   ├── NonDiagnosticShield.tsx   # Voice/text prep, guardrail banner, red-flag emergency override
        │   ├── SpecialistVideoRoom.tsx   # NMC doctor cards + Jitsi iframe + Audio-Only + Split Brief
        │   └── VerifiedMedicinePanel.tsx # PMBJP Jan Aushadhi generic comparator + Pharmacist Check
        │
        ├── map/
        │   ├── UnifiedLifeWorkMap.tsx    # 5-layer Google Map + Lite Mode list + fallback vector map
        │   ├── MapPinDrawer.tsx          # Source/date badge, Call/WhatsApp stock check, Referral CTA
        │   ├── PincodeDeliveryBox.tsx    # Honest 6-digit village e-pharmacy check + Taluka fallback
        │   └── NetTakeHomeCalc.tsx       # Pay - Bus/Auto Fare - Palna Childcare = Monthly Net Savings
        │
        ├── livelihood/
        │   ├── LivelihoodHubTab.tsx      # Rural economic agency workspace (Linen/Oat alternating sheets)
        │   ├── KaamParichayBuilder.tsx   # 60-sec voice -> local Work Card + ATS Resume + 30-day plan
        │   ├── ScamShieldCard.tsx        # WhatsApp job/scheme fraud detector (Green/Amber/Red + TTS)
        │   ├── SchemesAndWorkList.tsx    # Bachat Gat, Bank/Krishi Sakhi, PM-NAPS, NAVYA 2.0, State Grants
        │   └── MentorVideoDirectory.tsx  # Mist White Mentor cards + 15-min Jitsi + Voice Interview Prep
        │
        └── partner/
            ├── PartnerImpactPortal.tsx   # B2B/B2G Portal (Firebase Google Sign-In optional)
            ├── OutcomeRingStats.tsx      # 4 Maven Ring Sand / Teal SVG outcome rings
            ├── ZeroPiiInspector.tsx      # Live Pine Panel JSON box proving zero PII leaves phone
            ├── SubmitResourceForm.tsx    # NGO/Clinic/Employer source-dated listing submission form
            └── SustainabilityTiers.tsx   # Free for Women vs B2B/B2G Institutional SaaS card
~~~

---

## 6. Secrets (`.env`), `.gitignore` & Database Security (`firestore.rules`)

### 6.1 `.env.example` (Commit to GitHub)

~~~dotenv
# ==============================================================================
# SERVER-ONLY SECRETS (NEVER PREFIX WITH VITE_ — NEVER EXPOSE TO BROWSER)
# In Google AI Studio Build Mode: add GEMINI_API_KEY under Settings -> Secrets
# ==============================================================================
GEMINI_API_KEY="your_google_ai_studio_api_key_here"
GEMINI_MODEL_FAST="gemini-3.5-flash-lite"
GEMINI_MODEL_REASONING="gemini-3.8-flash"
PORT=3001
NODE_ENV="development"

# Optional Firebase Admin credentials (if running outside AI Studio auto-Firebase)
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="your-service-account-email"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# ==============================================================================
# CLIENT-SAFE KEYS (RESTRICT BY HTTP REFERRER IN GOOGLE CLOUD CONSOLE)
# ==============================================================================
VITE_API_BASE_URL=""
VITE_GOOGLE_MAPS_API_KEY="your_referrer_restricted_maps_js_api_key"
VITE_FIREBASE_API_KEY="your_firebase_web_api_key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-firebase-project-id"
VITE_FIREBASE_APP_ID="your-firebase-app-id"
VITE_ENABLE_DEMO_FALLBACK="true"
~~~

### 6.2 `.gitignore` (Commit First Before Adding Secrets)

~~~gitignore
# Environment & Secret Files (STRICT)
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
.env.*.local
serviceAccountKey.json
*firebase-adminsdk*.json
*.pem
*.key

# Dependencies & Build Outputs
node_modules/
dist/
build/
.vite/
.cache/

# Firebase & Cloud Run Artifacts
.firebase/
firebase-debug.log
firestore-debug.log
ui-debug.log

# Logs & OS Files
logs/
*.log
npm-debug.log*
.DS_Store
Thumbs.db
.vscode/
.idea/
~~~

### 6.3 `firestore.rules` (Database-Level Zero-PII Enforcement)

~~~javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for verified directories; partner auth required to publish verified listings
    match /{collection}/{docId} {
      allow read: if collection in [
        'verified_resources', 'verified_doctors', 'verified_opportunities',
        'mentors', 'impact_aggregates'
      ];
      allow create, update: if request.auth != null
        && collection in ['verified_resources', 'verified_opportunities']
        && request.resource.data.keys().hasAll(['verifiedSource', 'lastUpdatedISO']);
    }

    // Zero-PII Telemetry: strictly whitelist anonymous aggregate fields ONLY
    match /impact_events/{eventId} {
      allow read: if false;
      allow create: if request.resource.data.keys().hasOnly([
        'eventType', 'category', 'barrierReduced', 'districtBucket', 'monthBucket', 'createdAt'
      ]);
    }
  }
}
~~~

---

## 7. Data Models & Split-Storage Schemas (`shared/types.ts`)

### 7.1 Bucket A: Private Local Encrypted Vault (Never Leaves Browser)

~~~ts
export type LanguageCode = "en" | "mr" | "hi";

export interface CareNote {
  id: string;
  dateISO: string;
  title: string;
  discreetAlias: string; // e.g., "Routine Note #1"
  notes: string;
  savedQuestions: string[];
}

export interface PreventiveReminder {
  id: string;
  title: string;
  discreetAlias: string; // e.g., "Routine Check-in #2"
  dueDateISO: string;
  completed: boolean;
  category: "maternal" | "anemia" | "screening" | "vaccine";
}

export interface KaamParichayDraft {
  spokenSummary: string;
  skills: string[];
  preferredWorkType: string;
  generatedCardText: string;
  formalResumeBullets: string[];
  thirtyDayPlan: Array<{ week: string; focus: string; action: string; done: boolean }>;
}

export interface PrivateLocalVault {
  schemaVersion: "1.0";
  pinEnabled: boolean;
  discreetMode: boolean;
  liteMode: boolean;
  language: LanguageCode;
  lifeStageBandwidth: {
    stage: "postpartum" | "caregiving" | "returning" | "skilling" | "general";
    dailyFreeHours: number;
    deviceAccess: "shared_phone" | "personal_phone" | "laptop";
    maxCommuteKm: number;
  };
  careNotes: CareNote[];
  preventiveReminders: PreventiveReminder[];
  kaamParichayDraft?: KaamParichayDraft;
  startedPathwayIds: string[];
}
~~~

### 7.2 Bucket B: Public Verified Directories & Zero-PII Impact Models

~~~ts
export type MapLayerCategory =
  | "clinic_aam"        // Ayushman Arogya Mandir, PHC, CHC, Sakhi One Stop Centre
  | "pharmacy_generic"  // Taluka Jan Aushadhi Kendra & Licensed Pharmacies
  | "local_work"        // Verified Daytime / Flexible Local Jobs & Returnships
  | "childcare_palna"   // Anganwadi Centres & Palna Creches
  | "skilling_hub";     // RSETI, JSS, PMKVY, NAVYA 2.0 Centres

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
  costTier: "Free" | "Govt" | "Subsidized" | "Paid Role";
  verifiedSource: string;
  lastUpdatedISO: string;
  lastConfirmedStockISO?: string;
  // Work-specific metadata (for Net Take-Home Calculator)
  monthlyPayINR?: number;
  daytimeOnly?: boolean;
  shiftTiming?: string;
  defaultCommuteCostINR?: number;
  nearestPalnaKm?: number;
}

export interface VerifiedDoctor {
  id: string;
  name: string;
  specialty: "Gynecology" | "Obstetrics" | "General Physician" | "Pediatrics" | "Nutrition" | "Mental Wellness";
  gender: "Female" | "Male";
  languages: LanguageCode[];
  nmcRegId: string;
  verifiedSource: string;
  lastUpdatedISO: string;
  feeTier: "Free (Govt eSanjeevani)" | "Subsidized NGO" | "Verified Partner";
  esanjeevaniUrl?: string;
  jitsiRoomSlug: string;
  nextAvailableSlot: string;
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
  verifiedSource: string; // e.g., "PMBJP Jan Aushadhi Sugam / CDSCO"
  lastUpdatedISO: string;
  storageNote: string;
}

export interface ZeroPiiImpactEvent {
  eventType:
    | "referral_completed"
    | "service_accessed"
    | "teleconsult_joined"
    | "medicine_checked"
    | "pathway_started"
    | "scam_checked";
  category: string;
  barrierReduced?: "verified_info" | "cost_saved" | "privacy_safe" | "work_clarity";
  districtBucket: string;
  monthBucket: string; // e.g., "2026-11"
  timestampISO: string;
}
~~~

---

## 8. Backend API Endpoints, Gemini Safety Prompts & Strict JSON Schemas

Use `@google/genai` on the Node.js server (`server/services/geminiClient.ts`). Read `process.env.GEMINI_API_KEY`. Always validate JSON responses with Zod and fall back cleanly to `server/data/fallbackResponses.ts` if offline or rate-limited.

### 8.1 `POST /api/doctor-prep` — Non-Diagnostic Shield & Visit Prepper

* **Stage-1 Deterministic Interceptor (`server/services/safetyGuardrail.ts`):**
  * Checks input for acute emergency keywords (English/Marathi/Hindi: severe bleeding, chest pain, fainting, high fever in pregnancy, suicidal thoughts, domestic physical danger) -> sets `urgent_red_flag: true` immediately.
  * Checks input for explicit prescription-scanning / OCR or diagnosis/risk-percentage requests ("diagnose me", "what disease do I have", "give risk score", "read my prescription", "which tablet should I take") -> triggers **Non-Diagnostic Shield** (`guardrail_triggered: true`), explains clearly why AI never diagnoses or prescribes, and still generates safe questions to ask a verified doctor.

* **Gemini System Instructions:**
~~~text
You are Sakhi Udaan's Non-Diagnostic Health Education & Doctor-Visit Preparation Assistant for rural and transitioning women in India.
STRICT SAFETY RULES (NEVER VIOLATE):
1. NEVER diagnose any medical condition, NEVER prescribe or suggest medicines/dosages, NEVER output a disease probability or risk score, and NEVER parse/interpret a medical prescription.
2. Always respond strictly in the requested language ("en" = English, "mr" = simple everyday Marathi, "hi" = simple everyday Hindi).
3. If the user asks for a diagnosis, risk score, medicine name, or prescription scan, set "guardrail_triggered": true, calmly explain that only a licensed doctor can diagnose or prescribe, and convert their concern into safe questions to ask a doctor.
4. Set "urgent_red_flag": true ONLY if emergency warning signs appear (severe bleeding, chest pain, breathlessness, fainting, convulsions, high postpartum/pregnancy fever, self-harm, or immediate violence). When true, prioritize emergency action (112 / 181 / 104 / 14416) over general education.
5. Keep language warm, respectful, concise, and accessible for audio read-aloud.
~~~

* **Strict `responseSchema`:**
~~~json
{
  "type": "object",
  "properties": {
    "guardrail_triggered": { "type": "boolean" },
    "guardrail_reason": { "type": "string" },
    "urgent_red_flag": { "type": "boolean" },
    "urgent_action_message": { "type": "string" },
    "non_diagnostic_notice": { "type": "string" },
    "topic_title": { "type": "string" },
    "plain_language_explainer": { "type": "array", "items": { "type": "string" } },
    "questions_for_doctor": { "type": "array", "items": { "type": "string" } },
    "what_to_note_before_visit": { "type": "array", "items": { "type": "string" } },
    "recommended_service_category": {
      "type": "string",
      "enum": ["clinic_aam", "pharmacy_generic", "helpline", "verified_doctor"]
    }
  },
  "required": [
    "guardrail_triggered",
    "urgent_red_flag",
    "non_diagnostic_notice",
    "topic_title",
    "plain_language_explainer",
    "questions_for_doctor",
    "what_to_note_before_visit",
    "recommended_service_category"
  ]
}
~~~

### 8.2 `POST /api/medicine-check` — Verified Generic & Jan Aushadhi Affordability Lookup

* **Logic:** Matches the doctor-prescribed medicine name against `verifiedMedicines.ts` (grounding to CDSCO / PMBJP Jan Aushadhi Sugam data). Uses Gemini only to translate the pharmacist verification checklist and storage notes into the selected language (`en`/`mr`/`hi`).
* **Strict Rule:** Always displays *"For medicines already prescribed by a qualified doctor. Never change dosage without asking your doctor or licensed pharmacist."*

### 8.3 `POST /api/career-bridge` — 60-Sec Voice *Kaam Parichay* & 30-Day Micro-Skill Roadmap

* **Gemini System Instructions:**
~~~text
You are Sakhi Udaan's Rural Livelihood & Return-to-Work Navigator for Indian women.
RULES:
1. Respect rural realities: value informal and caregiving experience (tailoring, dairy, cooking, tutoring, farm/shop bookkeeping, household budgeting) with full dignity.
2. Calibrate the 30-day plan strictly to the user's daily free hours (e.g., 1-2 hrs/day) and device access (shared phone vs laptop).
3. Produce BOTH a simple local "Kaam Parichay" (Work & Skill Card) AND optional formal resume bullet points.
4. Respond strictly in the requested language ("en", "mr", or "hi").
5. Never invent fake job URLs; tag relevant verified categories (Bachat Gat, Bank/Krishi Sakhi, RSETI, NAVYA 2.0, PM-NAPS, Local Daytime Work, Remote Micro-Work).
~~~

* **Strict `responseSchema`:**
~~~json
{
  "type": "object",
  "properties": {
    "headline_encouragement": { "type": "string" },
    "kaam_parichay_summary": { "type": "string" },
    "transferable_strengths": { "type": "array", "items": { "type": "string" } },
    "formal_resume_bullets": { "type": "array", "items": { "type": "string" } },
    "recommended_roles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "role_title": { "type": "string" },
          "why_it_fits": { "type": "string" },
          "flexibility_type": { "type": "string" }
        },
        "required": ["role_title", "why_it_fits", "flexibility_type"]
      }
    },
    "thirty_day_steps": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "week": { "type": "string" },
          "focus": { "type": "string" },
          "action": { "type": "string" }
        },
        "required": ["week", "focus", "action"]
      }
    },
    "matched_scheme_tags": { "type": "array", "items": { "type": "string" } }
  },
  "required": [
    "headline_encouragement",
    "kaam_parichay_summary",
    "transferable_strengths",
    "formal_resume_bullets",
    "recommended_roles",
    "thirty_day_steps",
    "matched_scheme_tags"
  ]
}
~~~

### 8.4 `POST /api/scam-shield` — Rural WhatsApp Job & Scheme Scam Shield

* **Gemini System Instructions:**
~~~text
You are Sakhi Udaan's Rural Fraud & Job Scam Shield.
Analyze pasted or spoken WhatsApp messages, SMS offers, or job ads targeting women in India.
Flag classic scam patterns: upfront registration/kit fees (e.g., pencil packing, data entry), requests for Aadhaar OTP / UPI PIN, fake "Free Silai Machine / Free Scooty Yojana" non-gov links, Telegram/WhatsApp-only recruitment, or guaranteed daily payouts.
Return verdict GREEN (looks legitimate/official), AMBER (unverified — check before acting), or RED (likely scam — do not pay or share OTP) in the requested language ("en", "mr", or "hi"), plus a short spoken warning script for audio playback.
~~~

* **Strict `responseSchema`:**
~~~json
{
  "type": "object",
  "properties": {
    "verdict": { "type": "string", "enum": ["GREEN", "AMBER", "RED"] },
    "risk_signals": { "type": "array", "items": { "type": "string" } },
    "plain_explanation": { "type": "string" },
    "safe_next_steps": { "type": "array", "items": { "type": "string" } },
    "spoken_warning_script": { "type": "string" }
  },
  "required": ["verdict", "risk_signals", "plain_explanation", "safe_next_steps", "spoken_warning_script"]
}
~~~

### 8.5 `POST /api/pincode-delivery` — Honest Village Online Medicine Delivery Router

* Accepts `{ pincode: string, medicineName?: string }`.
* Evaluates 6-digit Indian pincodes honestly:
  * **Metro / Urban / Semi-Urban Pincodes (e.g., `411001`–`411062` Pune city):** Shows licensed e-pharmacies (*Tata 1mg, Apollo 24|7, PharmEasy, Jan Aushadhi Sugam*) with 1–2 day delivery estimate, **Valid Prescription Required** badge, and verified search deep-links.
  * **Rural / Taluka Pincodes (e.g., `412108`, `412201`, `415001`):** Honestly flags slower 3–5 day delivery or **"Online Home Delivery Unavailable in This Village"** and immediately highlights the **nearest Taluka Jan Aushadhi Kendra & Licensed Pharmacy** with 1-tap `tel:` call and pre-filled WhatsApp stock confirmation button.

---

## 9. External App & Browser API Integrations

### 9.1 Google Maps + Places API (Unified 5-Layer Life & Work Map)
* **SDK Loading:** Lazy-load Google Maps JavaScript API (`VITE_GOOGLE_MAPS_API_KEY`) *only* when the user opens **Tab 3 (Life & Work Map)** to preserve daily sandbox quota.
* **Resilient Fallback:** If `Lite Mode` is ON, or if the Maps API key is not configured/offline, seamlessly render a clean, interactive **Structured Distance List + Illustrated SVG Taluka Map** so the demo never shows a broken grey map error.
* **5 Toggleable Color-Coded Layers:**
  1. `clinic_aam` (`#00856f`): Ayushman Arogya Mandirs, PHCs, CHCs, Sakhi One Stop Centres.
  2. `pharmacy_generic` (`#035748`): Taluka Jan Aushadhi Kendras & 24x7 Verified Pharmacies.
  3. `local_work` (`#013126`): Verified Daytime / Flexible Local Work & Returnships.
  4. `childcare_palna` (`#c86d51`): Anganwadi Centres & Palna Crèches.
  5. `skilling_hub` (`#1aa9bb`): RSETI, Jan Shikshan Sansthan (JSS), PMKVY & NAVYA 2.0 Centres.
* **Directions & Stock Check:** Each pin includes a Google Maps Directions deep-link (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`), a `tel:` dial button, and a pre-filled `https://wa.me/` stock/shift check message.

### 9.2 Jitsi Meet WebRTC Embed (Specialist Doctor Video & Women Mentor Calls)
* Render an embedded encrypted iframe (`https://meet.jit.si/SakhiUdaan-${roomSlug}#config.prejoinPageEnabled=false&config.startWithVideoMuted=${audioOnly}`) directly inside the left half of the Split-Screen Workspace.
* **Weak-Network Audio-Only Toggle:** One tap switches `startWithVideoMuted=true` for patchy rural 3G/4G connections while keeping the right-hand **Saved Doctor Questions + Local Note-Taker** live.
* **eSanjeevani Official Handoff:** Include a verified button opening India's free national telemedicine portal (`https://esanjeevani.mohfw.gov.in/`) alongside NGO/partner slots.

### 9.3 Browser Web Speech API (STT) & Speech Synthesis (TTS)
* **Speech-to-Text (`src/utils/speech.ts`):** Uses `window.SpeechRecognition || window.webkitSpeechRecognition` mapped to `en-IN`, `mr-IN`, and `hi-IN` with graceful fallback notice on unsupported browsers.
* **Text-to-Speech (`Listen` button):** Uses `window.speechSynthesis` selecting matching `mr-IN` / `hi-IN` / `en-IN` voices with Play / Stop controls on every AI explainer, doctor question list, and scam verdict.

### 9.4 Web Crypto API Local Encryption (`src/utils/cryptoVault.ts`)
* Derives a 256-bit key from the user's 4-digit PIN using `PBKDF2` (100,000 iterations, SHA-256, random salt) and encrypts the Care Vault JSON with `AES-GCM` before saving to `localStorage`/`IndexedDB`.
* Opening DevTools shows only ciphertext when PIN lock is active.

### 9.5 Net Take-Home Feasibility Math (`src/utils/netTakeHome.ts`)
For every verified local work pin on the map, compute transparently:
$$\text{Net Monthly Savings} = \text{Offered Monthly Pay} - (\text{Daily Bus/Auto Fare} \times 26) - \text{Monthly Childcare Cost}$$
*(Where Monthly Childcare Cost automatically drops to `0` when paired with a verified nearby **Palna Crèche / Anganwadi** within 1.5 km, and displays remaining daily hours for family/rest.)*

---

## 10. Grounded Seed Data & Demo Persona Specification

Populate `src/data/` with realistic, source-dated Indian rural & Maharashtra entries so the platform is rich and credible immediately on load:

### 10.1 One-Click Demo Persona: *Sunita Tai* (`src/data/demoPersona.ts`)
* **Profile:** Sunita Tai, 29, village near Mulshi / Velhe Taluka, Pune District (`Pincode 412108`), sharing one Android smartphone at home.
* **Life Stage:** 3 weeks postpartum recovery; 2–3 hrs/day available; prefers Marathi/Hindi voice navigation.
* **Pre-Loaded Vault Data:** 2 appointment notes, 3 preventive reminders (*Postpartum Iron & Hemoglobin Check*, *6-Week Baby & Mother Follow-up*, *Tetanus/Nutrition Review* — each with discreet alias *"Routine Task #1–3"*), 1 saved Doctor Questions sheet, and a tailoring + home food-processing *Kaam Parichay* draft.

### 10.2 Curated Seed Directories (All With `verifiedSource` & `lastUpdatedISO`)
* **Helplines (National — Verified Nov 2026):**
  * Emergency Response (`112` — ERSS / MHA)
  * Women Helpline (`181` — Ministry of Women & Child Development / Mission Shakti)
  * National Health Helpline (`104` — National Health Mission)
  * Tele-MANAS Mental Health (`14416` — MoHFW)
* **Clinics, AAM & Support Centres (Pune / Rural Maharashtra):**
  * Ayushman Arogya Mandir (Sub-Centre, Paud / Mulshi Block — Source: NHM Maharashtra)
  * Primary Health Centre (PHC Paud, Mulshi — Source: Zilla Parishad Pune Health Dept)
  * Sakhi One Stop Centre, Pune District (Source: WCD Maharashtra — integrated with 181/112)
  * Kamla Nehru Hospital / Sassoon General Hospital Women's OPD (Source: PMC / Govt of Maharashtra)
* **Jan Aushadhi Kendras & Pharmacies:**
  * Pradhan Mantri Bhartiya Janaushadhi Kendra — Paud / Pirangut Taluka Road & Kothrud Depot (Source: PMBJP Sugam Portal)
  * Verified 24x7 Taluka Medical Store (with Call / WhatsApp stock check)
* **Verified Medicines (`verifiedMedicines.ts`):**
  * Ferrous Ascorbate + Folic Acid (Brand `~Rs 180` vs Jan Aushadhi `~Rs 34` — **81% savings**; Free at PHC)
  * Calcium + Vitamin D3 500mg (Brand `~Rs 145` vs Jan Aushadhi `~Rs 28` — **80% savings**)
  * Paracetamol 500mg / ORS Electral / Metformin / Levothyroxine (all source-stamped PMBJP / CDSCO)
* **Verified Doctors (`verifiedDoctors.ts`):**
  * 4 realistic NMC-verified profiles (3 Female, 1 Male) across Gynecology, General Medicine, Pediatrics, and Maternal Nutrition speaking Marathi/Hindi/English, including Free Govt **eSanjeevani** and Subsidized NGO teleconsult slots.
* **Verified Work, Palna Crèches, Skilling & Schemes (`verifiedOpportunities.ts`):**
  * **Local Work Pins:** Daytime Clinic Reception Assistant (`Rs 12,000/mo`, 9am–3pm, 0.6 km from Palna Crèche), Women's Food-Processing Cooperative Packer (`Rs 10,500/mo`, flexible 5-hr shift), Verified Remote Customer Care (Marathi/Hindi, `Rs 14,000/mo`, Work From Home).
  * **Childcare Pins:** Palna Anganwadi-cum-Crèche (7.5 hrs/day, ages 6m–6y, Source: Mission Shakti WCD) + Village Anganwadi Kendra.
  * **Skilling Hubs:** Rural Self Employment Training Institute (RSETI Pune — Free), Jan Shikshan Sansthan (JSS), NAVYA 2.0 Skilling Centre (Free NSQF technical skilling for young women), Skill India Digital Hub.
  * **Rural Livelihood Schemes & Grants:** Maharashtra Umed / NRLM *Bachat Gat* (SHG) + Mudra Micro-Credit, Bank Sakhi / Bima Sakhi / Krishi Sakhi pathways, PM-NAPS Paid Apprenticeships, **Maharashtra Punyashlok Ahilya Devi Holkar Women Startup Scheme** (`Rs 1L–25L` assistance for women-led startups), and Shakti Sadan vocational links.
  * **Women Mentors (4 Mist White Profiles):** Healthcare Navigation Didi, Bachat Gat & Micro-Finance Mentor, Tailoring-to-Enterprise Founder, and Remote Career Returnship Mentor.

---

## 11. Step-by-Step Build Roadmap (Google AI Studio + OpenCode + Cloud Run)

### Phase 0: Repository, Secrets & Bootstrap
1. Open **Google AI Studio Build Mode** using a personal Google account and connect/sync to `https://github.com/aniketkolse/Sakhi_Udaan.git`.
2. Add `GEMINI_API_KEY` inside AI Studio **Settings -> Secrets** (and `.env.local` for local OpenCode dev).
3. Enable auto-provisioned **Firebase Firestore** and **Firebase Auth (Google Sign-In)** for the Partner Portal.
4. Commit `.gitignore`, `.env.example`, `DESIGN.md`, and `firestore.rules`.

### Phase 1: Design System, Global Shell & Privacy OS
1. Add Google Fonts to `index.html` and drop the Tailwind v4 `@theme` + Print + Lite Mode CSS into `src/index.css`.
2. Build `AnnouncementStrip`, `FloatingNavCard`, `MobileBottomDock`, `FirstVisitConsentModal`, `GuestModeBanner`, and `DecoyScreen` (`Esc` key listener + `document.title` swap).
3. Implement `cryptoVault.ts`, `storageVault.ts`, `i18n.ts` (`en`/`mr`/`hi`), and the 1-click **"Load Demo: Sunita Tai"** loader.

### Phase 2: Tab 1 — Encrypted Local Care Vault
1. Build local CRUD for appointment notes and saved doctor questions.
2. Build `PreventiveChecklist` with live **Discreet Label Masking** toggle and `BandwidthSelector` (syncs hours/day to Tab 4).
3. Wire `PinLockModal` (Web Crypto 4-digit PIN), `window.print()` Visit Summary sheet, Discreet WhatsApp copy, and 1-tap **Wipe Local Vault**.

### Phase 3: Tab 2 — Ask & Consult (Shield + Video + Verified Medicines)
1. Implement backend routes `/api/doctor-prep` and `/api/medicine-check` with Stage-1 safety guardrails and multilingual fallbacks.
2. Build `NonDiagnosticShield` with Web Speech API mic input, TTS audio playback, Pine Panel guardrail rejection card, Red-Flag emergency override, and 1-click **"Save Questions to Care Vault"**.
3. Build `SpecialistVideoRoom` (NMC badges, language/female filters, eSanjeevani link, embedded Jitsi iframe + Weak-Network Audio-Only toggle + Split-Screen Saved Questions & Note-Taker).
4. Build `VerifiedMedicinePanel` (PMBJP generic savings comparison, 3-point Pharmacist Checklist, jump to Map).

### Phase 4: Tab 3 — Unified 5-Layer Life & Work Map & Pincode Delivery
1. Implement `/api/pincode-delivery` with honest rural vs urban e-pharmacy logic.
2. Build `UnifiedLifeWorkMap` (5 layer chips, Google Maps JS + Places lazy load, clean Lite Mode list / SVG fallback).
3. Build `MapPinDrawer` (mandatory Verified Source & Last Updated Date, Call/WhatsApp stock check, **"Mark Referral Completed"** + optional 1-tap anonymous *"Barrier Reduced?"* chip), `PincodeDeliveryBox`, and `NetTakeHomeCalc`.

### Phase 5: Tab 4 — Rural Livelihood & Growth Hub
1. Implement `/api/career-bridge` and `/api/scam-shield` routes.
2. Build `KaamParichayBuilder` (60-sec voice -> printable/WhatsApp Work Card + ATS Resume toggle + 30-day micro-skill steps paced by Care Vault bandwidth).
3. Build `ScamShieldCard` (Green/Amber/Red trust verdict + spoken audio warning + 1-click sample scam test buttons).
4. Build `SchemesAndWorkList` (document checklists + **"Start Pathway"** tracker) and `MentorVideoDirectory` (Mist White cards on Stories Radial + 15-min Jitsi room + Voice Interview Practice).

### Phase 6: Partner & Impact Portal (B2B/B2G)
1. Wire `useImpactTelemetry.ts` to Firestore `impact_events` and `impact_aggregates` (strictly Zero-PII).
2. Build 4 animated Maven SVG `OutcomeRingStats`, live `ZeroPiiInspector` JSON viewer, Firebase Google Sign-In gated `SubmitResourceForm`, and `SustainabilityTiers`.

### Phase 7: OpenCode Polish, QA Audit & Cloud Run Deployment
1. Pull repo into **OpenCode** if needed for fine UI alignment, TypeScript strictness (`tsc --noEmit`), and offline fallback verification.
2. Push clean commits to `https://github.com/aniketkolse/Sakhi_Udaan.git` (verify `.env.local` is untracked).
3. Click **Publish to Cloud Run** in Google AI Studio for a live HTTPS URL (required for Web Speech API microphone permissions).

---

## 12. Pre-Demo Verification & QA Checklist

- [ ] **Zero-PII Network Proof:** Open Browser DevTools -> Network tab, add a Care Vault note, and confirm **0 outgoing cloud requests** fire.
- [ ] **Quick-Hide (`Esc`):** Press `Esc` from inside Care Vault and Video Consult -> screen flips instantly to *"Daily Recipes & Study Notes"* and browser tab title changes to `"Daily Notes"`.
- [ ] **ASHA Guest Auto-Wipe:** Enter Helper Mode, prepare a visit brief, click `Finish & Wipe Session`, and verify local storage returns clean.
- [ ] **Non-Diagnostic Shield Live Test:** Type *"I have fever and rash, diagnose me and suggest a tablet"* -> verify Pine Panel guardrail blocks diagnosis/medicine suggestion and offers doctor questions + verified doctors.
- [ ] **Emergency Override Test:** Type *"heavy bleeding and fainting after delivery"* -> verify urgent red banner pins `112`, `181`, `104`, `14416`.
- [ ] **Jan Aushadhi & Honest Pincode Test:** Check `Iron + Folic` (~80% savings) and test rural pincode `412108` (shows honest Taluka pickup fallback) vs urban `411004` (shows e-pharmacy delivery).
- [ ] **Unified Map + Net Take-Home Test:** Toggle Clinics, Jan Aushadhi, Local Work & Palna Crèche layers; verify Net Take-Home updates when bus fare or Palna childcare toggles.
- [ ] **Scam Shield Live Test:** Paste *"Free Silai Machine Yojana — share OTP and pay Rs 499 fee"* -> verify RED verdict + spoken Marathi/Hindi/English warning.
- [ ] **Live Zero-PII Impact Sync:** Mark 1 referral completed + tap a *"Barrier Reduced"* chip -> switch to Partner Portal and verify Outcome Rings & JSON Inspector increment with zero PII fields.
- [ ] **Mobile & Lite Mode Test:** Verify `375px` mobile viewport (bottom dock, `48px` tap targets, zero horizontal overflow) and confirm Lite Mode works cleanly.