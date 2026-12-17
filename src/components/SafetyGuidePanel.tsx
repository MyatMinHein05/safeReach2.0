import React from 'react';
import { BatteryCharging, Compass, PhoneForwarded, Radio } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language } from '../types/safereach';

interface SafetyGuidePanelProps {
  lang: Language;
}

export function SafetyGuidePanel({ lang }: SafetyGuidePanelProps) {
  const t = TRANSLATIONS[lang];
  const isMy = lang === 'my';

  const cards = [
    {
      icon: Radio,
      title: isMy ? '၁. SMS သီးသန့် မုဒ်' : '01. Zero-Data SMS Fallback',
      body: isMy
        ? 'မိုဘိုင်းဒေတာ ပြတ်တောက်နေချိန်တွင် စာလုံးရေ ၁၆၀ အောက် GSM-7 စာသားသည် ဆက်သွယ်မှုလိုင်းအနည်းငယ်ဖြင့်ပင် ပေးပို့နိုင်သည်။'
        : 'Standard GSM-7 payloads under 160 characters transmit in a single cellular SMS packet even when mobile data is completely unavailable.',
    },
    {
      icon: Compass,
      title: isMy ? '၂. တည်နေရာ မှတ်သားခြင်း' : '02. Coordinate & Landmark Protocol',
      body: isMy
        ? 'GPS ဖမ်းယူရန် အချိန်ကြာမြင့်ပါက နောက်ဆုံးသိရှိထားသော တည်နေရာ သို့မဟုတ် အနီးဆုံး လမ်းအမည်ကို ပူးတွဲပေးပို့ပါ။'
        : 'If live GPS cannot lock within 6 seconds indoors, switch to Demo/Last Known coordinates or call out a visible street intersection.',
    },
    {
      icon: PhoneForwarded,
      title: isMy ? '၃. ၁၅ စက္ကန့် အလိုအလျောက် တိုးမြှင့်မှု' : '03. 15-Second Escalation Window',
      body: isMy
        ? 'SOS စတင်ပြီး ၁၅ စက္ကန့်အတွင်း ဘေးကင်းကြောင်း အတည်မပြုပါက အဓိကဆက်သွယ်ရန်သူထံ တိုက်ရိုက်ဖုန်းခေါ်ဆိုရန် စနစ်က ဦးစားပေးဖော်ပြပေးသည်။'
        : 'If an alert is not confirmed safe within 15 seconds, SafeReach escalates and highlights direct voice calling to your primary contact.',
    },
    {
      icon: BatteryCharging,
      title: isMy ? '၄. ဘက်ထရီ ထိန်းသိမ်းခြင်း' : '04. Battery Preservation',
      body: isMy
        ? 'အရေးပေါ်အခြေအနေတွင် မလိုအပ်သော App များကို ပိတ်ထားပြီး မျက်နှာပြင်အလင်းရောင်ကို လျှော့ချထားပါ။'
        : 'Dim your display and close background media apps during an active incident so your device stays reachable for callbacks.',
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
        {t.guideTitle}
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
        {t.guideSubtitle}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="p-5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60"
            >
              <Icon className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-3" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {card.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {card.body}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
