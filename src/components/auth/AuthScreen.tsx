import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import type { AuthType, LanguageCode } from '../../../shared/types';
import { VERIFIED_HELPLINES } from '../../data/verifiedDirectory';
import type { AuthActionResult } from '../../hooks/useAuthVault';
import { BrandLogo } from '../layout/BrandLogo';

interface AuthScreenProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onLogin: (params: {
    authType?: AuthType;
    identifier: string;
    password: string;
    fallbackLanguage: LanguageCode;
  }) => Promise<AuthActionResult>;
  onRegister: (params: {
    authType: AuthType;
    identifier: string;
    password: string;
    displayName?: string;
    language: LanguageCode;
  }) => Promise<AuthActionResult>;
  onLoginDemoSunita: (lang: LanguageCode) => Promise<AuthActionResult>;
  onStartGuestMode: () => void;
  onQuickHide: () => void;
}

const AUTH_COPY: Record<
  LanguageCode,
  {
    eyebrow: string;
    headlineStart: string;
    headlineAccent: string;
    headlineEnd: string;
    subcopy: string;
    trust1Title: string;
    trust1Desc: string;
    trust2Title: string;
    trust2Desc: string;
    trust3Title: string;
    trust3Desc: string;
    helplineBtn: string;
    quickHideLabel: string;
    tabSignIn: string;
    tabRegister: string;
    modePhone: string;
    modeUsername: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneHint: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    usernameHint: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    signInCta: string;
    registerCta: string;
    signingIn: string;
    creatingAccount: string;
    demoHelperTitle: string;
    demoBtn: string;
    demoCredsNote: string;
    guestBtn: string;
    sharedPhoneFoot: string;
    errPhone: string;
    errUsername: string;
    errPasswordShort: string;
    errPasswordMismatch: string;
    helplineModalTitle: string;
    helplineModalClose: string;
  }
> = {
  en: {
    eyebrow: 'PRIVATE CARE & RURAL LIVELIHOOD VAULT',
    headlineStart: 'Your health notes & ',
    headlineAccent: 'work journey',
    headlineEnd: ', locked safely for you alone.',
    subcopy:
      'Designed for shared family phones. Sign in with your mobile number or a simple username—no SMS OTP fees, no plain-text data stored on servers.',
    trust1Title: 'End-to-End Encrypted History',
    trust1Desc:
      'Your Care Vault notes, doctor questions, reminders, and Kaam Parichay are encrypted on this device before syncing.',
    trust2Title: 'Shared-Phone Safe by Default',
    trust2Desc:
      'Closing this tab or pressing Esc immediately clears your active session so family members cannot open your private notes.',
    trust3Title: 'Works With or Without a Phone Number',
    trust3Desc:
      'Use a 10-digit Indian mobile number or pick any private username (e.g., sunita_satara) with a 6+ character password.',
    helplineBtn: 'Emergency Helplines (112 / 181 / 104)',
    quickHideLabel: 'Quick-Hide (Esc)',
    tabSignIn: 'Sign In',
    tabRegister: 'Create Account',
    modePhone: 'Phone Number',
    modeUsername: 'Username (No Phone)',
    phoneLabel: '10-Digit Mobile Number',
    phonePlaceholder: '98765 43210',
    phoneHint: 'No SMS OTP needed. Your number is hashed on the server.',
    usernameLabel: 'Private Username',
    usernamePlaceholder: 'e.g. sunita_satara',
    usernameHint: '3–24 characters: lowercase letters, numbers, or underscore (_).',
    displayNameLabel: 'First Name or Nickname (Optional)',
    displayNamePlaceholder: 'e.g. Sunita Tai',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    signInCta: 'Unlock My Sakhi Udaan',
    registerCta: 'Create Encrypted Account',
    signingIn: 'Decrypting your vault...',
    creatingAccount: 'Setting up encrypted vault...',
    demoHelperTitle: 'Quick Demo for Judges & First-Time Visitors',
    demoBtn: 'Try Demo Account (Sunita Tai)',
    demoCredsNote: 'Username: sunita_tai · Phone: 9876543210 · Password: sakhi123',
    guestBtn: 'Helping Someone? Continue in ASHA / NGO Guest Mode (No Account, Auto-Wipe)',
    sharedPhoneFoot: 'Fresh browser opens always ask for Sign In · Press Esc anytime for decoy screen.',
    errPhone: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
    errUsername: 'Username must be 3–24 characters using lowercase letters, numbers, or _.',
    errPasswordShort: 'Password must be at least 6 characters long.',
    errPasswordMismatch: 'Both passwords must match.',
    helplineModalTitle: '24x7 Verified Free Helplines (No Login Needed)',
    helplineModalClose: 'Close',
  },
  mr: {
    eyebrow: 'खाजगी आरोग्य व ग्रामीण रोजगार तिजोरी',
    headlineStart: 'तुमच्या आरोग्य नोंदी आणि ',
    headlineAccent: 'कामाचा प्रवास',
    headlineEnd: ', फक्त तुमच्यासाठी सुरक्षित.',
    subcopy:
      'कुटुंबातील सामायिक फोनसाठी सुरक्षित. मोबाईल नंबर किंवा फक्त युजरनेमने साइन इन करा—कोणताही OTP खर्च नाही, सर्व्हरवर साध्या मजकुरात माहिती साठवली जात नाही.',
    trust1Title: 'एंड-टू-एंड एनक्रिप्टेड इतिहास',
    trust1Desc:
      'तुमच्या आरोग्य नोंदी, डॉक्टरांचे प्रश्न, स्मरणपत्रे आणि काम परिचय सिंक होण्यापूर्वी याच फोनवर एनक्रिप्ट होतात.',
    trust2Title: 'सामायिक फोनवर पूर्ण सुरक्षित',
    trust2Desc:
      'टॅब बंद केल्यास किंवा Esc दाबल्यास सत्र लगेच बंद होते—घरातील इतर कोणालाही खाजगी नोंदी दिसत नाहीत.',
    trust3Title: 'फोन नंबरशिवायही खाते बनवा',
    trust3Desc:
      '१० अंकी मोबाईल नंबर किंवा स्वतःचे युजरनेम (उदा. sunita_satara) आणि ६+ अक्षरांचा पासवर्ड वापरा.',
    helplineBtn: 'तातडीची मदत (112 / 181 / 104)',
    quickHideLabel: 'लपवा (Esc)',
    tabSignIn: 'साइन इन',
    tabRegister: 'नवीन खाते बनवा',
    modePhone: 'मोबाईल नंबर',
    modeUsername: 'युजरनेम (फोनशिवाय)',
    phoneLabel: '१० अंकी मोबाईल नंबर',
    phonePlaceholder: '98765 43210',
    phoneHint: 'OTP ची गरज नाही. तुमचा नंबर सर्व्हरवर सुरक्षित हॅश केला जातो.',
    usernameLabel: 'खाजगी युजरनेम',
    usernamePlaceholder: 'उदा. sunita_satara',
    usernameHint: '३–२४ अक्षरे: इंग्रजी लहान अक्षरे (a-z), अंक किंवा _ वापरा.',
    displayNameLabel: 'नाव किंवा टोपणनाव (ऐच्छिक)',
    displayNamePlaceholder: 'उदा. सुनीता ताई',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'किमान ६ अक्षरे',
    confirmPasswordLabel: 'पासवर्ड पुन्हा लिहा',
    confirmPasswordPlaceholder: 'तोच पासवर्ड पुन्हा टाका',
    signInCta: 'माझे सखी उडान उघडा',
    registerCta: 'एनक्रिप्टेड खाते तयार करा',
    signingIn: 'तुमची तिजोरी उघडत आहे...',
    creatingAccount: 'सुरक्षित खाते तयार होत आहे...',
    demoHelperTitle: 'तत्काळ डेमो पाहण्यासाठी',
    demoBtn: 'डेमो खाते वापरा (सुनीता ताई)',
    demoCredsNote: 'Username: sunita_tai · Phone: 9876543210 · Password: sakhi123',
    guestBtn: 'इतरांना मदत करत आहात? ASHA / NGO गेस्ट मोड (खात्याशिवाय, ऑटो-वाइप)',
    sharedPhoneFoot: 'नवीन टॅब उघडल्यावर नेहमी साइन इन आवश्यक · स्क्रीन लपवण्यासाठी कधीही Esc दाबा.',
    errPhone: 'कृपया ६ ते ९ ने सुरू होणारा योग्य १० अंकी भारतीय मोबाईल नंबर टाका.',
    errUsername: 'युजरनेम ३–२४ अक्षरांचे (a-z, 0-9 किंवा _) असावे.',
    errPasswordShort: 'पासवर्ड किमान ६ अक्षरांचा असावा.',
    errPasswordMismatch: 'दोन्ही पासवर्ड सारखे नाहीत.',
    helplineModalTitle: '२४x७ मोफत हेल्पलाईन (लॉगिनशिवाय)',
    helplineModalClose: 'बंद करा',
  },
  hi: {
    eyebrow: 'निजी स्वास्थ्य व ग्रामीण आजीविका तिजोरी',
    headlineStart: 'आपके स्वास्थ्य नोट्स और ',
    headlineAccent: 'काम का सफर',
    headlineEnd: ', केवल आपके लिए सुरक्षित।',
    subcopy:
      'साझा पारिवारिक फोन के लिए सुरक्षित। मोबाइल नंबर या सरल यूज़रनेम से साइन इन करें—कोई OTP शुल्क नहीं, सर्वर पर कोई सादा टेक्स्ट डेटा नहीं।',
    trust1Title: 'एंड-टू-एंड एन्क्रिप्टेड इतिहास',
    trust1Desc:
      'आपके केयर वॉल्ट नोट्स, डॉक्टर के सवाल, रिमाइंडर और काम परिचय सिंक से पहले इसी डिवाइस पर एन्क्रिप्ट होते हैं।',
    trust2Title: 'साझा फोन पर पूरी तरह सुरक्षित',
    trust2Desc:
      'टैब बंद करने या Esc दबाने पर सत्र तुरंत साफ हो जाता है ताकि कोई अन्य सदस्य आपके निजी नोट्स न देख सके।',
    trust3Title: 'फोन नंबर के साथ या बिना भी खाता',
    trust3Desc:
      '10 अंकों का भारतीय मोबाइल नंबर या कोई भी निजी यूज़रनेम (जैसे sunita_satara) और 6+ अक्षरों का पासवर्ड चुनें।',
    helplineBtn: 'आपातकालीन हेल्पलाइन (112 / 181 / 104)',
    quickHideLabel: 'तुरंत छुपाएं (Esc)',
    tabSignIn: 'साइन इन',
    tabRegister: 'नया खाता बनाएं',
    modePhone: 'मोबाइल नंबर',
    modeUsername: 'यूज़रनेम (बिना फोन)',
    phoneLabel: '10 अंकों का मोबाइल नंबर',
    phonePlaceholder: '98765 43210',
    phoneHint: 'SMS OTP की आवश्यकता नहीं। आपका नंबर सर्वर पर हैश रहता है।',
    usernameLabel: 'निजी यूज़रनेम',
    usernamePlaceholder: 'जैसे sunita_satara',
    usernameHint: '3–24 अक्षर: छोटे अंग्रेज़ी अक्षर (a-z), अंक या अंडरस्कोर (_)।',
    displayNameLabel: 'पहला नाम या उपनाम (वैकल्पिक)',
    displayNamePlaceholder: 'जैसे सुनीता ताई',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
    confirmPasswordPlaceholder: 'पासवर्ड दोबारा लिखें',
    signInCta: 'मेरा सखी उड़ान खोलें',
    registerCta: 'एन्क्रिप्टेड खाता बनाएं',
    signingIn: 'आपका वॉल्ट डिक्रिप्ट हो रहा है...',
    creatingAccount: 'सुरक्षित खाता बन रहा है...',
    demoHelperTitle: 'त्वरित डेमो के लिए',
    demoBtn: 'डेमो खाता आज़माएं (सुनीता ताई)',
    demoCredsNote: 'Username: sunita_tai · Phone: 9876543210 · Password: sakhi123',
    guestBtn: 'किसी की मदद कर रही हैं? ASHA / NGO गेस्ट मोड (बिना खाते, ऑटो-वाइप)',
    sharedPhoneFoot: 'हर नए टैब पर साइन इन ज़रूरी · स्क्रीन छुपाने के लिए कभी भी Esc दबाएं।',
    errPhone: 'कृपया 6–9 से शुरू होने वाला सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
    errUsername: 'यूज़रनेम 3–24 अक्षरों का (a-z, 0-9 या _) होना चाहिए।',
    errPasswordShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    errPasswordMismatch: 'दोनों पासवर्ड एक जैसे होने चाहिए।',
    helplineModalTitle: '24x7 निःशुल्क हेल्पलाइन (लॉगिन के बिना)',
    helplineModalClose: 'बंद करें',
  },
};

export function AuthScreen({
  language,
  onChangeLanguage,
  onLogin,
  onRegister,
  onLoginDemoSunita,
  onStartGuestMode,
  onQuickHide,
}: AuthScreenProps) {
  const c = AUTH_COPY[language];
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [authType, setAuthType] = useState<AuthType>('phone');
  const [identifier, setIdentifier] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [showHelplines, setShowHelplines] = useState(false);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setErrorMsg(null);
  };

  const switchAuthType = (next: AuthType) => {
    setAuthType(next);
    setIdentifier('');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedId = identifier.trim();
    if (authType === 'phone') {
      const digits = trimmedId.replace(/[\s\-()]/g, '').replace(/^(\+91|91|0)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setErrorMsg(c.errPhone);
        return;
      }
    } else {
      const lower = trimmedId.toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(lower)) {
        setErrorMsg(c.errUsername);
        return;
      }
    }

    if (password.length < 6) {
      setErrorMsg(c.errPasswordShort);
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg(c.errPasswordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'register'
          ? await onRegister({
              authType,
              identifier: trimmedId,
              password,
              displayName: displayName.trim() || undefined,
              language,
            })
          : await onLogin({
              authType,
              identifier: trimmedId,
              password,
              fallbackLanguage: language,
            });

      if (!result.ok) {
        setErrorMsg(result.error || 'Authentication failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoClick = async () => {
    setErrorMsg(null);
    setDemoLoading(true);
    try {
      const res = await onLoginDemoSunita(language);
      if (!res.ok) {
        setErrorMsg(res.error || 'Demo sign-in failed.');
      }
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sakhi Udaan Sign In"
      className="fixed inset-0 z-50 bg-[#02130f]/75 backdrop-blur-xl flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Luxurious editorial dialog — deep emerald shell with light-green accents */}
      <div className="relative w-full max-w-[880px] my-auto rounded-[18px] overflow-hidden border border-[#58eda2]/25 bg-[#013126] text-[#eafff4] shadow-[0_40px_110px_-28px_rgba(0,0,0,0.72),0_0_0_1px_rgba(88,237,162,0.12)] flex flex-col max-h-[calc(100dvh-24px)] sm:max-h-[calc(100dvh-48px)]">
        <div
          className="h-[3px] w-full shrink-0 bg-gradient-to-r from-[#58eda2] via-[#86efac] to-[#58eda2]"
          aria-hidden="true"
        />
        {/* Compact top utility bar */}
        <header className="w-full border-b border-[#58eda2]/12 bg-[#02241b]/70 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <BrandLogo variant="footer" language={language} />

          <div className="flex flex-wrap items-center gap-2">
            {/* Language switcher */}
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center rounded-full border border-[#58eda2]/25 bg-[#02241b] p-0.5 text-xs font-medium"
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'mr', label: 'मराठी' },
                  { code: 'hi', label: 'हिन्दी' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  aria-pressed={language === opt.code}
                  className={`px-3 py-1.5 min-h-[32px] rounded-full transition-calm cursor-pointer ${
                    language === opt.code
                      ? 'bg-[#58eda2] text-[#013126] font-semibold shadow-[0_2px_10px_rgba(88,237,162,0.35)]'
                      : 'text-[#eafff4]/80 hover:text-[#eafff4]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowHelplines(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-full bg-[#035748]/70 text-[#d9ffe9] border border-[#58eda2]/30 text-xs font-medium hover:bg-[#035748] transition-calm cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-[#86efac]" aria-hidden="true" />
              <span className="hidden sm:inline">{c.helplineBtn}</span>
              <span className="sm:hidden">112 / 181 / 14416</span>
            </button>

            <button
              type="button"
              onClick={onQuickHide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-full border border-[#eafff4]/20 text-[#eafff4] text-xs font-medium hover:bg-[#eafff4] hover:text-[#013126] transition-calm cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{c.quickHideLabel}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Two-Column Dialog Body (Form First on Mobile) */}
        <div className="overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: deep emerald editorial panel with light-green accents */}
          <aside className="relative order-2 lg:order-1 lg:col-span-5 overflow-hidden border-t lg:border-t-0 lg:border-r border-[#58eda2]/15 bg-gradient-to-b from-[#02463a] via-[#013126] to-[#012219] p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full bg-[#86efac]/12 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative space-y-3.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#86efac]/12 border border-[#86efac]/30 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#b7ffd2]">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>{c.eyebrow}</span>
              </div>

              <h1 className="text-[23px] sm:text-[29px] font-light leading-[1.16] tracking-[-0.01em] text-[#f2fff9]">
                {c.headlineStart}
                <span className="editorial-accent italic text-[#a9f7c6]">{c.headlineAccent}</span>
                {c.headlineEnd}
              </h1>

              <p className="text-[13px] text-[#d7f2e6]/80 leading-relaxed">{c.subcopy}</p>
            </div>

            <ul className="relative space-y-3 pt-3.5 border-t border-[#86efac]/18">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#a9f7c6] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-[13px] font-medium text-[#f2fff9]">{c.trust1Title}</p>
                  <p className="text-[11.5px] text-[#cfe9dc]/72 leading-relaxed">{c.trust1Desc}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#a9f7c6] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-[13px] font-medium text-[#f2fff9]">{c.trust2Title}</p>
                  <p className="text-[11.5px] text-[#cfe9dc]/72 leading-relaxed">{c.trust2Desc}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#a9f7c6] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="text-[13px] font-medium text-[#f2fff9]">{c.trust3Title}</p>
                  <p className="text-[11.5px] text-[#cfe9dc]/72 leading-relaxed">{c.trust3Desc}</p>
                </div>
              </li>
            </ul>
          </aside>

          {/* Right Panel: light-green auth form sheet */}
          <section className="order-1 lg:order-2 lg:col-span-7 bg-[#f3fbf6] text-[#013126] p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Sign In / Create Account Tabs */}
              <div
                role="tablist"
                aria-label="Account mode"
                className="grid grid-cols-2 p-1 rounded-full bg-[#e2f3e9] border border-[#028c74]/14"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`min-h-[40px] rounded-full text-[13px] font-medium transition-calm cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#013126] text-[#d9ffe9] shadow-[0_6px_16px_-8px_rgba(1,49,38,0.7)]'
                      : 'text-[#013126]/70 hover:text-[#013126]'
                  }`}
                >
                  {c.tabSignIn}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`min-h-[40px] rounded-full text-[13px] font-medium transition-calm cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#013126] text-[#d9ffe9] shadow-[0_6px_16px_-8px_rgba(1,49,38,0.7)]'
                      : 'text-[#013126]/70 hover:text-[#013126]'
                  }`}
                >
                  {c.tabRegister}
                </button>
              </div>

              {/* Phone Number vs Username Switcher */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => switchAuthType('phone')}
                  aria-pressed={authType === 'phone'}
                  className={`min-h-[40px] px-3 rounded-[10px] border text-[12px] sm:text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-calm cursor-pointer ${
                    authType === 'phone'
                      ? 'bg-[#028c74] text-[#f2fff9] border-[#028c74] shadow-[0_6px_16px_-10px_rgba(2,140,116,0.8)]'
                      : 'bg-white text-[#013126]/85 border-[#013126]/12 hover:border-[#028c74]/35'
                  }`}
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{c.modePhone}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchAuthType('username')}
                  aria-pressed={authType === 'username'}
                  className={`min-h-[40px] px-3 rounded-[10px] border text-[12px] sm:text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-calm cursor-pointer ${
                    authType === 'username'
                      ? 'bg-[#028c74] text-[#f2fff9] border-[#028c74] shadow-[0_6px_16px_-10px_rgba(2,140,116,0.8)]'
                      : 'bg-white text-[#013126]/85 border-[#013126]/12 hover:border-[#028c74]/35'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{c.modeUsername}</span>
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {authType === 'phone' ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sakhi-auth-phone"
                      className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#013126]/60"
                    >
                      {c.phoneLabel}
                    </label>
                    <div className="flex items-stretch rounded-[10px] border border-[#013126]/12 bg-white shadow-[inset_0_1px_2px_rgba(1,49,38,0.04)] focus-within:border-[#028c74] focus-within:ring-2 focus-within:ring-[#58eda2]/35 overflow-hidden transition-calm">
                      <span className="px-3.5 flex items-center bg-[#e6f6ec] text-[#013126] text-[13px] font-semibold border-r border-[#013126]/10 select-none">
                        +91
                      </span>
                      <input
                        id="sakhi-auth-phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={c.phonePlaceholder}
                        className="flex-1 min-h-[46px] px-3.5 bg-transparent text-[#013126] text-[15px] placeholder:text-[#013126]/35 focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-[#013126]/50">{c.phoneHint}</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sakhi-auth-username"
                      className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#013126]/60"
                    >
                      {c.usernameLabel}
                    </label>
                    <input
                      id="sakhi-auth-username"
                      name="username"
                      type="text"
                      autoCapitalize="none"
                      autoCorrect="off"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={c.usernamePlaceholder}
                      className="w-full min-h-[46px] px-3.5 rounded-[10px] border border-[#013126]/12 bg-white text-[#013126] text-[15px] placeholder:text-[#013126]/35 shadow-[inset_0_1px_2px_rgba(1,49,38,0.04)] focus:outline-none focus:border-[#028c74] focus:ring-2 focus:ring-[#58eda2]/35 transition-calm"
                    />
                    <p className="text-[11px] text-[#013126]/50">{c.usernameHint}</p>
                  </div>
                )}

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sakhi-auth-displayname"
                      className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#013126]/60"
                    >
                      {c.displayNameLabel}
                    </label>
                    <input
                      id="sakhi-auth-displayname"
                      name="displayName"
                      type="text"
                      maxLength={50}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={c.displayNamePlaceholder}
                      className="w-full min-h-[46px] px-3.5 rounded-[10px] border border-[#013126]/12 bg-white text-[#013126] text-[15px] placeholder:text-[#013126]/35 shadow-[inset_0_1px_2px_rgba(1,49,38,0.04)] focus:outline-none focus:border-[#028c74] focus:ring-2 focus:ring-[#58eda2]/35 transition-calm"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="sakhi-auth-password"
                    className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#013126]/60"
                  >
                    {c.passwordLabel}
                  </label>
                  <div className="relative flex items-center rounded-[10px] border border-[#013126]/12 bg-white shadow-[inset_0_1px_2px_rgba(1,49,38,0.04)] focus-within:border-[#028c74] focus-within:ring-2 focus-within:ring-[#58eda2]/35 transition-calm">
                    <input
                      id="sakhi-auth-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={c.passwordPlaceholder}
                      className="flex-1 min-h-[46px] px-3.5 pr-12 bg-transparent text-[#013126] text-[15px] placeholder:text-[#013126]/35 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-[8px] text-[#013126]/55 hover:text-[#013126] hover:bg-[#e6f6ec] transition-calm cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="sakhi-auth-confirm"
                      className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#013126]/60"
                    >
                      {c.confirmPasswordLabel}
                    </label>
                    <input
                      id="sakhi-auth-confirm"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={c.confirmPasswordPlaceholder}
                      className="w-full min-h-[46px] px-3.5 rounded-[10px] border border-[#013126]/12 bg-white text-[#013126] text-[15px] placeholder:text-[#013126]/35 shadow-[inset_0_1px_2px_rgba(1,49,38,0.04)] focus:outline-none focus:border-[#028c74] focus:ring-2 focus:ring-[#58eda2]/35 transition-calm"
                    />
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-[10px] bg-red-50 border border-red-300/80 text-red-900 text-[11.5px] sm:text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || demoLoading}
                  className="w-full min-h-[46px] px-5 py-3 rounded-full bg-[#013126] hover:bg-[#035748] disabled:opacity-60 text-[#d9ffe9] text-[13.5px] sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_16px_32px_-16px_rgba(1,49,38,0.8)] transition-calm cursor-pointer"
                >
                  <span>
                    {submitting
                      ? mode === 'register'
                        ? c.creatingAccount
                        : c.signingIn
                      : mode === 'register'
                      ? c.registerCta
                      : c.signInCta}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Secondary options below hairline */}
            <div className="pt-4 border-t border-[#013126]/10 space-y-2.5">
              <div className="p-3 rounded-[12px] bg-[#e6f6ec] border border-[#028c74]/14 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#013126]/70 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#028c74]" aria-hidden="true" />
                    {c.demoHelperTitle}
                  </span>
                  <button
                    type="button"
                    disabled={submitting || demoLoading}
                    onClick={handleDemoClick}
                    className="px-3.5 py-1.5 min-h-[34px] rounded-full bg-white hover:bg-[#f3fbf6] border border-[#028c74]/25 disabled:opacity-60 text-[#013126] text-[11px] font-semibold transition-calm cursor-pointer"
                  >
                    {demoLoading ? c.signingIn : c.demoBtn}
                  </button>
                </div>
                <p className="text-[10px] text-[#013126]/50 font-mono break-words">{c.demoCredsNote}</p>
              </div>

              <button
                type="button"
                onClick={onStartGuestMode}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-full border border-[#028c74]/20 bg-white hover:bg-[#e6f6ec] text-[#013126] text-[11.5px] sm:text-xs font-medium inline-flex items-center justify-center gap-2 transition-calm cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-[#028c74] shrink-0" aria-hidden="true" />
                <span className="text-center">{c.guestBtn}</span>
              </button>

              <p className="text-[10px] text-[#013126]/45 text-center">{c.sharedPhoneFoot}</p>
            </div>
          </section>
        </div>
      </div>

      {/* Emergency Helplines Modal (Always Accessible Before Login) */}
      {showHelplines && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={c.helplineModalTitle}
          className="fixed inset-0 z-[60] bg-[#013126]/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-[18px] bg-[#f3fbf6] text-[#013126] border border-[#028c74]/20 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#013126]/10 pb-3">
              <h2 className="text-[15px] font-semibold text-[#013126]">{c.helplineModalTitle}</h2>
              <button
                type="button"
                onClick={() => setShowHelplines(false)}
                aria-label={c.helplineModalClose}
                className="min-w-[36px] min-h-[36px] rounded-full border border-[#013126]/12 flex items-center justify-center hover:bg-[#e6f6ec] transition-calm cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              {VERIFIED_HELPLINES.map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-[12px] bg-white border border-[#013126]/10 hover:border-[#028c74]/50 transition-calm"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#013126]">{h.name}</p>
                    <p className="text-xs text-[#013126]/60">{h.description}</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-full bg-[#013126] text-[#d9ffe9] text-sm font-bold shrink-0">
                    {h.number}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
