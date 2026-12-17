import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  BookOpen,
  Clock,
  Globe,
  Moon,
  ShieldAlert,
  Sun,
  UserCircle2,
  Users,
} from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { AuthScreen } from './components/AuthScreen';
import { ContactsPanel } from './components/ContactsPanel';
import { IncidentLogPanel } from './components/IncidentLogPanel';
import { SafetyGuidePanel } from './components/SafetyGuidePanel';
import { SosConsole } from './components/SosConsole';
import { TRANSLATIONS } from './i18n/translations';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import {
  ensureUserProfile,
  subscribeContacts,
  subscribeSosEvents,
  updateUserProfile,
} from './services/firestoreService';
import { AppTab, EmergencyContact, Language, SosEvent, UserProfile } from './types/safereach';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [sosEvents, setSosEvents] = useState<SosEvent[]>([]);
  const [activeTab, setActiveTab] = useState<AppTab>('console');
  const [accountOpen, setAccountOpen] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('safereach_lang');
    return saved === 'my' ? 'my' : 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('safereach_theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('safereach_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('safereach_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('safereach_lang', lang);
  }, [lang]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        setContacts([]);
        setSosEvents([]);
      }
    });
    return unsubscribe;
  }, []);

  const uid = firebaseUser?.uid;

  useEffect(() => {
    if (!authReady || !uid || !firebaseUser) return;

    let cancelled = false;
    let unsubProfile: (() => void) | undefined;
    let unsubContacts: (() => void) | undefined;
    let unsubEvents: (() => void) | undefined;

    (async () => {
      try {
        const ensured = await ensureUserProfile(firebaseUser, { preferredLang: lang });
        if (cancelled) return;
        setProfile(ensured);
        setLang(ensured.preferredLang);

        const profilePath = `users/${uid}`;
        unsubProfile = onSnapshot(
          doc(db, 'users', uid),
          (snap) => {
            if (!snap.exists()) return;
            const data = snap.data();
            setProfile({
              uid: String(data.uid ?? uid),
              displayName: String(data.displayName ?? ensured.displayName),
              email: String(data.email ?? ensured.email),
              phone: typeof data.phone === 'string' ? data.phone : '',
              bloodType: typeof data.bloodType === 'string' ? data.bloodType : '',
              medicalNote: typeof data.medicalNote === 'string' ? data.medicalNote : '',
              preferredLang: data.preferredLang === 'my' ? 'my' : 'en',
              simulateNoData: Boolean(data.simulateNoData),
              useDemoCoords: Boolean(data.useDemoCoords),
            });
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.GET, profilePath);
            } catch (wrapped) {
              setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
            }
          },
        );

        unsubContacts = subscribeContacts(uid, setContacts, (err) => setFatalError(err));
        unsubEvents = subscribeSosEvents(uid, setSosEvents, (err) => setFatalError(err));
      } catch (err) {
        if (!cancelled) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    })();

    return () => {
      cancelled = true;
      unsubProfile?.();
      unsubContacts?.();
      unsubEvents?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, uid]);

  if (fatalError) {
    throw fatalError;
  }

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    if (profile) {
      void updateUserProfile(profile.uid, { preferredLang: nextLang });
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading SafeReach...
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <AuthScreen
        lang={lang}
        onChangeLang={setLang}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
      />
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Syncing safety profile...
        </div>
      </div>
    );
  }

  const t = TRANSLATIONS[lang];

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'console', label: t.navConsole, icon: ShieldAlert },
    { id: 'contacts', label: t.navContacts, icon: Users },
    { id: 'history', label: t.navHistory, icon: Clock },
    { id: 'guide', label: t.navGuide, icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-8">
      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('console')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandTitle}
          </button>

          {/* Zone 2: 4 single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-teal-600 dark:border-teal-400 text-slate-900 dark:text-slate-100 font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCircle2 className="w-4 h-4" />
              <span className="max-w-[120px] truncate">{profile.displayName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Workspace Utility Row (below header, outside Top Bar Contract) */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t.brandMyanmar} · {profile.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLanguageChange(lang === 'en' ? 'my' : 'en')}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{lang === 'en' ? 'မြန်မာ' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {activeTab === 'console' && (
          <SosConsole
            profile={profile}
            contacts={contacts}
            lang={lang}
            onNavigateContacts={() => setActiveTab('contacts')}
          />
        )}

        {activeTab === 'contacts' && (
          <ContactsPanel uid={profile.uid} contacts={contacts} lang={lang} />
        )}

        {activeTab === 'history' && <IncidentLogPanel events={sosEvents} lang={lang} />}

        {activeTab === 'guide' && <SafetyGuidePanel lang={lang} />}
      </main>

      {/* Mobile Bottom Tab Bar (under 15% combined viewport height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-none truncate max-w-[72px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Account & Safety Card Modal */}
      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        firebaseUser={firebaseUser}
        profile={profile}
        lang={lang}
        onChangeLang={handleLanguageChange}
      />
    </div>
  );
}
