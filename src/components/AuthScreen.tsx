import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { auth, googleProvider } from '../lib/firebase';
import { ensureUserProfile } from '../services/firestoreService';
import { Language, SCHEMA_LIMITS } from '../types/safereach';

interface AuthScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onAuthComplete?: () => void;
}

type AuthMode = 'signin' | 'signup';

function mapAuthError(code: string, lang: Language): string {
  const isMy = lang === 'my';
  switch (code) {
    case 'auth/invalid-email':
      return isMy ? 'အီးမေးလ်ပုံစံ မှားယွင်းနေပါသည်။' : 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return isMy
        ? 'အီးမေးလ် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။'
        : 'Invalid email or password. Please check and try again.';
    case 'auth/email-already-in-use':
      return isMy
        ? 'ဤအီးမေးလ်ဖြင့် အကောင့်ဖွင့်ထားပြီးသား ဖြစ်ပါသည်။ အကောင့်ဝင်ရန် ရွေးချယ်ပါ။'
        : 'An account with this email already exists. Switch to Sign In.';
    case 'auth/weak-password':
      return isMy
        ? 'စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရပါမည်။'
        : 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return isMy
        ? 'ကြိုးစားမှုများလွန်းနေပါသည်။ ခေတ္တစောင့်ပြီး ထပ်မံကြိုးစားပါ။'
        : 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return isMy ? 'Google အကောင့်ဝင်ခြင်းကို ပိတ်လိုက်ပါသည်။' : 'Google sign-in popup was closed.';
    case 'auth/popup-blocked':
      return isMy
        ? 'Browser မှ popup ကို ပိတ်ထားပါသည်။ Popup ခွင့်ပြုပေးပါ။'
        : 'Popup was blocked by your browser. Please allow popups for this site.';
    default:
      return isMy ? 'အကောင့်ဝင်ရောက်ရာတွင် အမှားအယွင်းရှိပါသည်။' : 'Authentication failed. Please try again.';
  }
}

export function AuthScreen({
  lang,
  onChangeLang,
  darkMode,
  onToggleDark,
  onAuthComplete,
}: AuthScreenProps) {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerDisabledNotice, setProviderDisabledNotice] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
    setProviderDisabledNotice(false);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setProviderDisabledNotice(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg(
        lang === 'my'
          ? 'အီးမေးလ်နှင့် စကားဝှက် ထည့်သွင်းပါ။'
          : 'Please enter both your email and password.',
      );
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg(lang === 'my' ? 'အမည်အပြည့်အစုံ ထည့်သွင်းပါ။' : 'Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg(
          lang === 'my'
            ? 'စကားဝှက်သည် အနည်းဆုံး ၆ လုံး ရှိရပါမည်။'
            : 'Password must be at least 6 characters.',
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(
          lang === 'my'
            ? 'စကားဝှက် နှစ်ခု တူညီမှုမရှိပါ။'
            : 'Passwords do not match.',
        );
        return;
      }
      if ((contactName.trim() && !contactPhone.trim()) || (!contactName.trim() && contactPhone.trim())) {
        setErrorMsg(
          lang === 'my'
            ? 'အရေးပေါ်ဆက်သွယ်ရန်သူ အမည်နှင့် ဖုန်းနံပါတ် နှစ်ခုစလုံး ဖြည့်ပါ။'
            : 'Please enter both contact name and phone number, or leave both blank.',
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const cleanName = fullName.trim().slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
        await updateProfile(cred.user, { displayName: cleanName });
        await ensureUserProfile(cred.user, {
          displayName: cleanName,
          preferredLang: lang,
          initialContactName: contactName.trim(),
          initialContactPhone: contactPhone.trim(),
        });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Non-fatal if verification email rate-limited
        }
        onAuthComplete?.();
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await ensureUserProfile(cred.user, { preferredLang: lang });
        onAuthComplete?.();
      }
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'auth/operation-not-allowed') {
        setProviderDisabledNotice(true);
      } else {
        setErrorMsg(mapAuthError(code, lang));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setProviderDisabledNotice(false);
    setSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(cred.user, { preferredLang: lang });
      onAuthComplete?.();
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      setErrorMsg(mapAuthError(code, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg(
        lang === 'my'
          ? 'စကားဝှက်ပြန်လည်သတ်မှတ်ရန် အီးမေးလ်ကို အရင်ထည့်ပါ။'
          : 'Enter your email address above first to reset your password.',
      );
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMsg(t.resetEmailSent);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'auth/operation-not-allowed') {
        setProviderDisabledNotice(true);
      } else {
        setErrorMsg(mapAuthError(code, lang));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Compact Top Bar */}
      <header className="w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {!logoFailed ? (
              <img
                src="/assets/aistudio/photo_2026-12-17_19-52-54_73076830.jpg"
                alt="SafeReach Emblem"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
            )}
            <span className="font-semibold text-base tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {t.brandTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeLang(lang === 'en' ? 'my' : 'en')}
              className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              aria-label="Switch language"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{lang === 'en' ? 'မြန်မာ' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDark}
              className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center cursor-pointer"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark HUD mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Balanced Split Layout */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 lg:py-12">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Brand & Safety Narrative */}
          <section className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-4 mb-6">
                {!logoFailed ? (
                  <img
                    src="/assets/aistudio/photo_2026-12-17_19-52-54_73076830.jpg"
                    alt="SafeReach — ဘေးကင်းလက်လှမ်း"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-9 h-9 text-teal-400" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
                    {t.brandMyanmar}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.tagline}
                  </p>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight text-balance mb-4">
                {t.authHeroTitle}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mb-8">
                {t.authHeroSubtitle}
              </p>

              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80 border-t border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    01. {t.authFeature1Title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {t.authFeature1Desc}
                  </p>
                </div>
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    02. {t.authFeature2Title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {t.authFeature2Desc}
                  </p>
                </div>
                <div className="py-4">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    03. {t.authFeature3Title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {t.authFeature3Desc}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Auth Card */}
          <section className="lg:col-span-6 flex items-center">
            <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
              {/* Segmented Sign In / Sign Up Switcher */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => switchMode('signin')}
                  className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.signInTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => switchMode('signup')}
                  className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t.signUpTab}
                </button>
              </div>

              {/* Error / Info Alerts */}
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-sm text-red-800 dark:text-red-200"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {providerDisabledNotice && (
                <div
                  role="alert"
                  className="mb-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-sm text-amber-900 dark:text-amber-200"
                >
                  <p className="font-semibold mb-1">{t.emailProviderDisabledTitle}</p>
                  <p className="text-xs leading-relaxed opacity-90">{t.emailProviderDisabledDesc}</p>
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="mb-5 p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-900/60 flex items-start gap-2.5 text-sm text-teal-800 dark:text-teal-200"
                >
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-teal-600 dark:text-teal-400" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleEmailAuth} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-fullname"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {t.fullNameLabel}
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-fullname"
                        type="text"
                        autoComplete="name"
                        maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={lang === 'my' ? 'ဥပမာ - မောင်မောင်' : 'Aye Min Thu'}
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      maxLength={SCHEMA_LIMITS.EMAIL_MAX}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      {t.passwordLabel}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                      >
                        {t.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <>
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {t.confirmPasswordLabel}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                        {t.optionalContactTitle}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          maxLength={SCHEMA_LIMITS.CONTACT_NAME_MAX}
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={t.contactNameLabel}
                          aria-label={t.contactNameLabel}
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                        />
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="tel"
                            maxLength={SCHEMA_LIMITS.PHONE_MAX}
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            placeholder="+95 9..."
                            aria-label={t.contactPhoneLabel}
                            className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-600"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] px-5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-sm font-semibold hover:bg-slate-800 dark:hover:bg-teal-500 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? lang === 'my'
                      ? 'လုပ်ဆောင်နေသည်...'
                      : 'Processing...'
                    : mode === 'signin'
                      ? t.signInSubmit
                      : t.signUpSubmit}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span className="text-xs font-medium text-slate-400">{t.orContinueWith}</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[48px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors inline-flex items-center justify-center gap-3 disabled:opacity-60 cursor-pointer"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{t.googleSignIn}</span>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
