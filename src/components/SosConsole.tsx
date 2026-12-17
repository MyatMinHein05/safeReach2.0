import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  MapPin,
  MessageSquare,
  Navigation,
  PhoneCall,
  RefreshCw,
  Square,
  UserPlus,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  createSosEvent,
  markSosEventEscalated,
  resolveSosEvent,
  updateUserProfile,
} from '../services/firestoreService';
import {
  ConnectivityMode,
  EmergencyContact,
  GeoFix,
  Language,
  OrchestratorLogEntry,
  UserProfile,
} from '../types/safereach';
import { HoldSafeButton, HoldSosButton } from './HoldButtons';

interface SosConsoleProps {
  profile: UserProfile;
  contacts: EmergencyContact[];
  lang: Language;
  onNavigateContacts: () => void;
}

const DEMO_COORDS = {
  latitude: 16.8409,
  longitude: 96.1735,
  label: '16.8409, 96.1735 (Yangon Demo)',
};

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function buildSmsPayload(displayName: string, fix: GeoFix): string {
  const safeName = displayName.replace(/[^\x20-\x7E]/g, '').trim().slice(0, 24) || 'SafeReach User';
  if (fix.latitude !== undefined && fix.longitude !== undefined) {
    const lat = fix.latitude.toFixed(4);
    const lng = fix.longitude.toFixed(4);
    return `SOS! ${safeName} needs help. Loc: ${lat},${lng} maps.google.com/?q=${lat},${lng}`.slice(
      0,
      160,
    );
  }
  return `SOS! ${safeName} needs urgent help. GPS unavailable - please call immediately.`.slice(
    0,
    160,
  );
}

export function SosConsole({
  profile,
  contacts,
  lang,
  onNavigateContacts,
}: SosConsoleProps) {
  const t = TRANSLATIONS[lang];
  const primaryContact = useMemo(
    () => contacts.find((c) => c.isPrimary) || contacts[0] || null,
    [contacts],
  );

  const [geoFix, setGeoFix] = useState<GeoFix>(() =>
    profile.useDemoCoords
      ? {
          latitude: DEMO_COORDS.latitude,
          longitude: DEMO_COORDS.longitude,
          label: DEMO_COORDS.label,
          source: 'demo',
        }
      : {
          label: lang === 'my' ? 'တည်နေရာ ရှာဖွေနေသည်...' : 'Acquiring GPS fix...',
          source: 'fallback',
        },
  );
  const [locLoading, setLocLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Active SOS state
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [escalated, setEscalated] = useState(false);
  const [logs, setLogs] = useState<OrchestratorLogEntry[]>([]);
  const [busyAction, setBusyAction] = useState(false);

  // Quick-action offline checklist
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);
  const escalationTriggeredRef = useRef(false);

  const connectivityMode: ConnectivityMode = profile.simulateNoData ? 'SMS_ONLY' : 'ONLINE';

  const resolveGps = () => {
    if (profile.useDemoCoords) {
      setGeoFix({
        latitude: DEMO_COORDS.latitude,
        longitude: DEMO_COORDS.longitude,
        label: DEMO_COORDS.label,
        source: 'demo',
      });
      return;
    }

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoFix({
        label:
          lang === 'my'
            ? 'GPS မရနိုင်ပါ (Demo Coords ဖွင့်နိုင်သည်)'
            : 'GPS unavailable (enable Demo Coords if testing)',
        source: 'fallback',
      });
      return;
    }

    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocLoading(false);
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setGeoFix({
          latitude: lat,
          longitude: lng,
          label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          source: 'gps',
        });
      },
      () => {
        setLocLoading(false);
        setGeoFix((prev) =>
          prev.latitude !== undefined
            ? { ...prev, source: 'last_known' }
            : {
                label:
                  lang === 'my'
                    ? 'တည်နေရာခွင့်ပြုချက် မရှိသေးပါ'
                    : 'Location permission denied or unavailable',
                source: 'fallback',
              },
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 },
    );
  };

  useEffect(() => {
    resolveGps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.useDemoCoords]);

  useEffect(() => {
    if (!activeEventId) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeEventId]);

  useEffect(() => {
    if (!activeEventId || escalationTriggeredRef.current) return;
    if (elapsedSeconds >= 15) {
      escalationTriggeredRef.current = true;
      setEscalated(true);
      setLogs((prev) => [
        ...prev,
        {
          timestamp: '[00:15]',
          title:
            lang === 'my'
              ? 'အလိုအလျောက် အရေးကြီးအဆင့်သို့ တိုးမြှင့်ခြင်း'
              : 'Autonomous escalation triggered',
          detail: primaryContact
            ? lang === 'my'
              ? `${primaryContact.name} (${primaryContact.phone}) ထံ ချက်ချင်းဖုန်းခေါ်ရန် အသင့်ဖြစ်ပါပြီ။`
              : `No safe confirmation received. Call ${primaryContact.name} (${primaryContact.phone}) now.`
            : lang === 'my'
              ? 'အရေးပေါ်ဖုန်းနံပါတ် ထည့်သွင်းထားခြင်း မရှိပါ။ ဒေသဆိုင်ရာ အရေးပေါ်နံပါတ်ကို ခေါ်ဆိုပါ။'
              : 'No emergency contact configured. Dial local emergency services immediately.',
          level: 'alert',
        },
      ]);
      void markSosEventEscalated(profile.uid, activeEventId, elapsedSeconds);
    }
  }, [activeEventId, elapsedSeconds, lang, primaryContact, profile.uid]);

  const smsPayload = useMemo(
    () => buildSmsPayload(profile.displayName, geoFix),
    [profile.displayName, geoFix],
  );

  const handleTriggerSos = async () => {
    if (busyAction || activeEventId) return;
    setBusyAction(true);
    escalationTriggeredRef.current = false;
    setElapsedSeconds(0);
    setEscalated(false);

    const initialLogs: OrchestratorLogEntry[] = [
      {
        timestamp: '[00:00]',
        title:
          lang === 'my'
            ? 'ချိတ်ဆက်မှုနှင့် GPS တည်နေရာ စစ်ဆေးခြင်း'
            : 'Context & GPS location assessed',
        detail: `${connectivityMode === 'SMS_ONLY' ? 'SMS Only' : 'Online + SMS'} · ${geoFix.label}`,
        level: 'info',
      },
      {
        timestamp: '[00:01]',
        title:
          lang === 'my'
            ? 'SOS အရေးပေါ်အချက်ပေးစာ ပြင်ဆင်ပြီးပါပြီ'
            : 'SOS alert & GSM-7 SMS payload dispatched',
        detail: primaryContact
          ? `${primaryContact.name} (${primaryContact.phone}) · ${smsPayload.length}/160 chars`
          : `Saved to incident log · ${smsPayload.length}/160 chars`,
        level: 'success',
      },
    ];
    setLogs(initialLogs);

    try {
      const eventId = await createSosEvent(profile.uid, {
        mode: connectivityMode,
        latitude: geoFix.latitude,
        longitude: geoFix.longitude,
        locationLabel: geoFix.label,
        smsPayload,
        contactPhone: primaryContact?.phone || '',
      });
      setActiveEventId(eventId);
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmSafe = async () => {
    if (!activeEventId || busyAction) return;
    setBusyAction(true);
    try {
      await resolveSosEvent(profile.uid, activeEventId, elapsedSeconds, escalated);
      setActiveEventId(null);
      setElapsedSeconds(0);
      setEscalated(false);
      setLogs([]);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(smsPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const checklistItems = useMemo(
    () =>
      lang === 'my'
        ? [
            { id: 'c1', text: 'အနီးဆုံး လုံခြုံသော အများပြည်သူနေရာ သို့မဟုတ် မီးလင်းသည့်နေရာသို့ ရွှေ့ပါ' },
            { id: 'c2', text: 'ဖုန်းဘက်ထရီချွေတာရန် Screen Brightness လျှော့ချပါ' },
            { id: 'c3', text: 'အနီးနားရှိ လမ်းအမည် သို့မဟုတ် ထင်ရှားသောအမှတ်အသားကို မှတ်သားပါ' },
            { id: 'c4', text: 'SMS ပို့ပြီးပါက အရေးပေါ်ဖုန်းခေါ်ဆိုရန် အသင့်ထားပါ' },
          ]
        : [
            { id: 'c1', text: 'Move toward a well-lit, populated, or familiar safe location' },
            { id: 'c2', text: 'Lower screen brightness to preserve battery for calls and SMS' },
            { id: 'c3', text: 'Note nearby street names, mileposts, or visible landmarks' },
            { id: 'c4', text: 'Keep your primary contact ready on direct voice call' },
          ],
    [lang],
  );

  const smsHref = primaryContact
    ? `sms:${encodeURIComponent(primaryContact.phone)}?body=${encodeURIComponent(smsPayload)}`
    : `sms:?body=${encodeURIComponent(smsPayload)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Primary SOS Focal Zone */}
      <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        {!activeEventId ? (
          <div className="flex flex-col items-center text-center py-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
              {connectivityMode === 'SMS_ONLY' ? (
                <>
                  <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{t.smsOnlyMode}</span>
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{t.onlineMode}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {geoFix.latitude !== undefined ? 'GPS OK' : 'NO GPS'}
              </span>
            </div>

            <HoldSosButton
              label={t.holdToSos}
              holdingLabel={t.keepHolding}
              disabled={busyAction}
              onTrigger={handleTriggerSos}
            />

            <p className="text-sm text-slate-600 dark:text-slate-400 mt-6 max-w-sm">
              {t.holdHint}
            </p>

            {/* Primary Contact Summary */}
            <div className="w-full mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.primaryContactLabel}
                </p>
                {primaryContact ? (
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                    {primaryContact.name}{' '}
                    <span className="font-mono text-slate-500 dark:text-slate-400 font-normal">
                      · {primaryContact.phone}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                    {t.noPrimaryContact}
                  </p>
                )}
              </div>

              {!primaryContact && (
                <button
                  type="button"
                  onClick={onNavigateContacts}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-xs font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.addContactCta}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active SOS Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-red-700 dark:text-red-400">
                    {escalated ? t.sosEscalatedTitle : t.sosActiveTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {connectivityMode === 'SMS_ONLY' ? t.smsOnlyMode : t.onlineMode} · {geoFix.label}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Elapsed</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatElapsed(elapsedSeconds)}
                </p>
              </div>
            </div>

            {/* Direct Call & SMS Action Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {primaryContact ? (
                <a
                  href={`tel:${encodeURIComponent(primaryContact.phone)}`}
                  className={`min-h-[52px] px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors ${
                    escalated
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20'
                      : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                  }`}
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {t.callNow}: {primaryContact.name}
                  </span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateContacts}
                  className="min-h-[52px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{t.addContactCta}</span>
                </button>
              )}

              <a
                href={smsHref}
                className="min-h-[52px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>{t.sendSms}</span>
              </a>
            </div>

            {/* Orchestrator Decision Log */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                {t.orchestratorTitle}
              </h3>
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/60">
                {logs.map((entry, idx) => (
                  <div key={`${entry.timestamp}-${idx}`} className="p-3.5 flex items-start gap-3">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums shrink-0 mt-0.5 ${
                        entry.level === 'alert'
                          ? 'text-red-600 dark:text-red-400'
                          : entry.level === 'success'
                            ? 'text-teal-700 dark:text-teal-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {entry.timestamp}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 break-words">
                        {entry.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hold I'm Safe Cancel Button */}
            <div className="pt-2">
              <HoldSafeButton
                label={t.holdImSafe}
                disabled={busyAction}
                onConfirmSafe={handleConfirmSafe}
              />
              <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2">
                {t.imSafeHint}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Secondary Column: Location, Controls & Offline Checklist */}
      <aside className="lg:col-span-5 space-y-6">
        {/* Location & Demo Controls Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {t.locationLabel}
              </h3>
            </div>
            <button
              type="button"
              onClick={resolveGps}
              disabled={locLoading}
              className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
              <span>{t.refreshGps}</span>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80">
            <p className="font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums break-words">
              {geoFix.label}
            </p>
            {geoFix.latitude !== undefined && geoFix.longitude !== undefined && (
              <a
                href={`https://maps.google.com/?q=${geoFix.latitude},${geoFix.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline mt-2"
              >
                <Navigation className="w-3 h-3" />
                <span>Open in Maps</span>
              </a>
            )}
          </div>

          {/* Toggles */}
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80 border-t border-b border-slate-200/80 dark:border-slate-800/80">
            <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {t.simulateNoData}
              </span>
              <input
                type="checkbox"
                checked={profile.simulateNoData}
                onChange={(e) =>
                  void updateUserProfile(profile.uid, { simulateNoData: e.target.checked })
                }
                className="w-5 h-5 accent-teal-600 rounded cursor-pointer"
              />
            </label>

            <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {t.useDemoCoords}
              </span>
              <input
                type="checkbox"
                checked={profile.useDemoCoords}
                onChange={(e) =>
                  void updateUserProfile(profile.uid, { useDemoCoords: e.target.checked })
                }
                className="w-5 h-5 accent-teal-600 rounded cursor-pointer"
              />
            </label>
          </div>

          {/* GSM-7 SMS Payload Preview */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.smsPreviewLabel} ·{' '}
                <span className="font-mono tabular-nums">{smsPayload.length}/160</span>
              </span>
              <button
                type="button"
                onClick={handleCopyPayload}
                className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyPayload}</span>
              </button>
            </div>
            <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 font-mono text-xs text-slate-700 dark:text-slate-300 break-words leading-relaxed">
              {smsPayload}
            </p>
          </div>
        </div>

        {/* Offline Quick-Action Checklist Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.guideTitle}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            {t.guideSubtitle}
          </p>
          <ul className="space-y-2.5">
            {checklistItems.map((item) => {
              const checked = Boolean(checkedSteps[item.id]);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedSteps((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors flex items-start gap-3 text-left cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-teal-600 dark:text-teal-400 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <span
                      className={`text-xs leading-relaxed ${
                        checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
