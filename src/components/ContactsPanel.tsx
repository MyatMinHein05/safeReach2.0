import React, { useState } from 'react';
import { PhoneCall, Plus, Star, Trash2, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  addEmergencyContact,
  deleteEmergencyContact,
  setPrimaryContact,
} from '../services/firestoreService';
import { EmergencyContact, Language, SCHEMA_LIMITS } from '../types/safereach';

interface ContactsPanelProps {
  uid: string;
  contacts: EmergencyContact[];
  lang: Language;
}

export function ContactsPanel({ uid, contacts, lang }: ContactsPanelProps) {
  const t = TRANSLATIONS[lang];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || phone.trim().length < 3) {
      setFormError(
        lang === 'my'
          ? 'အမည်နှင့် မှန်ကန်သော ဖုန်းနံပါတ် ထည့်သွင်းပါ။'
          : 'Please enter a contact name and valid phone number.',
      );
      return;
    }

    setSaving(true);
    try {
      await addEmergencyContact(uid, {
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.trim() || (lang === 'my' ? 'မိသားစု' : 'Family'),
        isPrimary: contacts.length === 0,
      });
      setName('');
      setPhone('');
      setRelationship('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add Contact Form */}
      <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t.addContactBtn}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
          {t.contactsSubtitle}
        </p>

        {formError && (
          <p className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-200">
            {formError}
          </p>
        )}

        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.contactNameLabel}
            </label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.CONTACT_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'my' ? 'ဥပမာ - ဒေါ်မြ' : 'Daw Mya'}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.contactPhoneLabel}
            </label>
            <input
              type="tel"
              maxLength={SCHEMA_LIMITS.PHONE_MAX}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+95 9 123 456 789"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.relationshipLabel}
            </label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.RELATIONSHIP_MAX}
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder={lang === 'my' ? 'မိသားစု / မိတ်ဆွေ' : 'Mother / Friend'}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[46px] px-5 rounded-xl bg-slate-900 dark:bg-teal-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addContactBtn}</span>
          </button>
        </form>
      </section>

      {/* Contact List */}
      <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.contactsTitle}
          </h2>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {contacts.length} saved
          </span>
        </div>

        {contacts.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Users className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.noPrimaryContact}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {contact.name}
                    </p>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      · {contact.relationship}
                    </span>
                    {contact.isPrimary && (
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 inline-flex items-center gap-1">
                        · <Star className="w-3 h-3 fill-current" /> {t.primaryLabel}
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-sm text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                    {contact.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${encodeURIComponent(contact.phone)}`}
                    className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <span>{t.callNow}</span>
                  </a>

                  {!contact.isPrimary && (
                    <button
                      type="button"
                      onClick={() => void setPrimaryContact(uid, contacts, contact.id)}
                      className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                    >
                      {t.setPrimary}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void deleteEmergencyContact(uid, contact.id)}
                    aria-label={t.deleteBtn}
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
