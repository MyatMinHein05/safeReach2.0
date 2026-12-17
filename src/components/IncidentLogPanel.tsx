import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, SosEvent } from '../types/safereach';

interface IncidentLogPanelProps {
  events: SosEvent[];
  lang: Language;
}

export function IncidentLogPanel({ events, lang }: IncidentLogPanelProps) {
  const t = TRANSLATIONS[lang];

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.historyTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.historySubtitle}
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {events.length} events
        </span>
      </div>

      {events.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <Clock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.historyEmpty}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {events.map((ev) => {
            const isActive = ev.status === 'ACTIVE';
            return (
              <div key={ev.id} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {isActive ? (
                      <>
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        <span className="text-red-700 dark:text-red-400">{t.statusActive}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        <span className="text-teal-700 dark:text-teal-400">{t.statusResolved}</span>
                      </>
                    )}
                    <span className="text-slate-400 font-normal">·</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {ev.mode === 'SMS_ONLY' ? t.smsOnlyMode : t.onlineMode}
                    </span>
                  </div>

                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {ev.createdAt ? ev.createdAt.toLocaleString() : 'Just now'} · {ev.durationSeconds}s
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono">{ev.locationLabel}</span>
                </div>

                <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 font-mono text-xs text-slate-600 dark:text-slate-400 break-words">
                  {ev.smsPayload}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
