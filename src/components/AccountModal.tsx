import React, { useState } from 'react';
import { sendEmailVerification, signOut, User } from 'firebase/auth';
import { CheckCircle2, LogOut, MailWarning, Save, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { auth } from '../lib/firebase';
import { updateUserProfile } from '../services/firestoreService';
import { Language, SCHEMA_LIMITS, UserProfile } from '../types/safereach';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser: User;
  profile: UserProfile;
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export function AccountModal({
  open,
  onClose,
  firebaseUser,
  profile,
  lang,
  onChangeLang,
}: AccountModalProps) {
  const t = TRANSLATIONS[lang];
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [phone, setPhone] = useState(profile.phone || '');
  const [bloodType, setBloodType] = useState(profile.bloodType || '');
  const [medicalNote, setMedicalNote] = useState(profile.medicalNote || '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [verifySent, setVerifySent] = useState(false);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateUserProfile(profile.uid, {
        displayName,
        phone,
        bloodType,
        medicalNote,
        preferredLang: lang,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await sendEmailVerification(firebaseUser);
      setVerifySent(true);
    } catch {
      // Ignore rate limit
    }
  };

  const handleRefreshUser = async () => {
    await firebaseUser.reload();
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 id="account-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.profileTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{profile.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!firebaseUser.emailVerified && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 space-y-2">
            <div className="flex items-start gap-2">
              <MailWarning className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{verifySent ? t.verificationSent : t.verifyEmailBanner}</span>
            </div>
            <div className="flex items-center gap-3 pl-6">
              <button
                type="button"
                onClick={handleResendVerification}
                className="font-semibold underline cursor-pointer"
              >
                {t.resendVerification}
              </button>
              <button
                type="button"
                onClick={handleRefreshUser}
                className="font-semibold underline cursor-pointer"
              >
                {t.refreshStatus}
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.fullNameLabel}
            </label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.phoneLabel}
              </label>
              <input
                type="tel"
                maxLength={SCHEMA_LIMITS.PHONE_MAX}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+95 9..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.bloodTypeLabel}
              </label>
              <input
                type="text"
                maxLength={SCHEMA_LIMITS.BLOOD_TYPE_MAX}
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                placeholder="O+, A+, B-..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.medicalNoteLabel}
            </label>
            <textarea
              rows={2}
              maxLength={SCHEMA_LIMITS.MEDICAL_NOTE_MAX}
              value={medicalNote}
              onChange={(e) => setMedicalNote(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Language / ဘာသာစကား
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
                  lang === 'en'
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('my')}
                className={`min-h-[40px] rounded-xl border text-xs font-semibold cursor-pointer ${
                  lang === 'my'
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                မြန်မာဘာသာ
              </button>
            </div>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.signOut}</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {savedNotice ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.profileSaved}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t.saveProfile}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
