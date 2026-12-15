import { useEffect, useState } from 'react';
import { BellRing, Building2, ExternalLink, Loader2, Mail, MessageCircle, Phone, Plus, RotateCcw, Save, Smartphone, Sparkles, Trash2 } from 'lucide-react';
import { whatsappLink } from '../../components/FloatingWhatsApp';
import Headline from '../../components/Headline';
import ImagePicker from '../../components/admin/ImagePicker';
import { ErrorState, Spinner } from '../../components/Status';
import { useSiteSettings } from '../../context/SiteSettings';
import { useToast } from '../../context/UiFeedback';
import api, { errorMessage } from '../../lib/api';
import useFetch from '../../lib/useFetch';

const toForm = (s) => ({
  heroHeadline: s.heroHeadline || '',
  heroHighlight: s.heroHighlight || '',
  heroImage: s.heroImage || '',
  offices: s.offices?.length ? s.offices.map((o) => ({ label: o.label || '', address: o.address || '' })) : [{ label: '', address: '' }],
  phones: s.phones?.length ? [...s.phones] : [''],
  email: s.email || '',
  hours: s.hours || '',
  whatsappNumber: s.whatsappNumber || '',
  whatsappMessage: s.whatsappMessage || '',
  isWhatsappEnabled: s.isWhatsappEnabled !== false,
  notifyEmail: s.notifyEmail || '',
  notifySmsPhone: s.notifySmsPhone || '',
  isEmailAlertEnabled: s.isEmailAlertEnabled !== false,
  isSmsAlertEnabled: s.isSmsAlertEnabled !== false,
});

const cleanNumber = (n) => String(n || '').replace(/\D/g, '');
const validWhatsapp = (n) => /^\d{8,15}$/.test(cleanNumber(n));
const validSmsPhone = (n) => /^\d{10,15}$/.test(cleanNumber(n));
const validEmail = (e) => /^\S+@\S+\.\S+$/.test(String(e || '').trim());

export default function SettingsPanel() {
  // Admin endpoint: includes the private inquiry-alert settings the public site never sees.
  const { data, loading, error, reload } = useFetch('/settings/admin', null);
  const { reload: reloadLiveSite } = useSiteSettings();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (data) setForm(toForm(data));
  }, [data]);

  if (loading && !form) return <Spinner label="Loading site settings…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!form) return null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setList = (k, i, value) => setForm((f) => ({ ...f, [k]: f[k].map((x, j) => (j === i ? value : x)) }));
  const addRow = (k, empty) => setForm((f) => ({ ...f, [k]: [...f[k], empty] }));
  const removeRow = (k, i) => setForm((f) => ({ ...f, [k]: f[k].filter((_, j) => j !== i) }));

  const highlightMissing = form.heroHighlight && !form.heroHeadline.includes(form.heroHighlight);

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.offices.some((o) => o.address.trim())) return toast.error('Please keep at least one office address.');
    if (!form.phones.some((p) => p.trim())) return toast.error('Please keep at least one phone number.');
    if (!validWhatsapp(form.whatsappNumber)) {
      return toast.error('WhatsApp number must be 8-15 digits including the country code, e.g. 919099000575.');
    }
    if (!validEmail(form.notifyEmail)) return toast.error('Please enter a valid admin notification email.');
    if (form.notifySmsPhone && !validSmsPhone(form.notifySmsPhone)) {
      return toast.error('Admin SMS number must be 10-15 digits including the country code, e.g. 919099000575.');
    }
    setBusy(true);
    try {
      const { data: saved } = await api.put('/settings', {
        ...form,
        whatsappNumber: cleanNumber(form.whatsappNumber),
        notifySmsPhone: cleanNumber(form.notifySmsPhone),
      });
      setForm(toForm(saved));
      await reloadLiveSite();
      toast.success('Saved to Live Website!');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 xl:grid-cols-2">
      {/* HERO */}
      <section className="card space-y-5 p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold"><Sparkles className="h-5 w-5 text-brand-400" /> Home page hero</h2>

        <In label="Hero headline" hint="Press Enter for a line break.">
          <textarea className="input min-h-20" value={form.heroHeadline} onChange={set('heroHeadline')} maxLength={160} required />
        </In>
        <In label="Highlighted word (shown in blue)" hint={highlightMissing ? 'This word does not appear in the headline, so nothing will be highlighted.' : 'Optional. Must appear exactly in the headline.'} warn={highlightMissing}>
          <input className="input" value={form.heroHighlight} onChange={set('heroHighlight')} maxLength={60} placeholder="respond" />
        </In>

        {/* Live preview of the headline */}
        <div className="rounded-xl border border-white/10 bg-ink-950/70 p-5">
          <span className="text-[10px] tracking-[0.25em] text-slate-500 uppercase">Preview</span>
          <p className="mt-2 font-display text-3xl leading-tight font-semibold text-slate-50">
            <Headline text={form.heroHeadline} highlight={form.heroHighlight} />
          </p>
        </div>

        <ImagePicker
          label="Hero image"
          value={form.heroImage}
          onChange={(v) => setForm((f) => ({ ...f, heroImage: v }))}
          hint="Shown in the preview card next to the headline. Leave empty for the built-in living room photo."
        />
      </section>

      {/* CONTACT */}
      <section className="card space-y-6 p-6">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold"><Building2 className="h-5 w-5 text-brand-400" /> Surat offices</h2>
          <p className="mt-1 text-xs text-slate-500">Shown in the footer and on the Contact page. The first office is the main address.</p>
        </div>
        <div className="space-y-3">
          {form.offices.map((o, i) => (
            <div key={i} className="rounded-xl border border-white/10 p-4">
              <div className="flex gap-2">
                <input className="input py-2" value={o.label} onChange={(e) => setList('offices', i, { ...o, label: e.target.value })} placeholder="Label, e.g. Vesu Office" maxLength={80} />
                <button type="button" onClick={() => removeRow('offices', i)} disabled={form.offices.length === 1} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-30" aria-label="Remove office">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea className="input mt-2 min-h-16" value={o.address} onChange={(e) => setList('offices', i, { ...o, address: e.target.value })} placeholder="Full address" maxLength={300} />
            </div>
          ))}
          <button type="button" onClick={() => addRow('offices', { label: '', address: '' })} className="btn-ghost btn-sm">
            <Plus className="h-3.5 w-3.5" /> Add office (e.g. Udhna Magdalla Road)
          </button>
        </div>

        <div>
          <h3 className="flex items-center gap-2 font-sans text-sm font-semibold text-slate-200"><Phone className="h-4 w-4 text-brand-400" /> Phone numbers</h3>
          <div className="mt-3 space-y-2">
            {form.phones.map((p, i) => (
              <div key={i} className="flex gap-2">
                <input className="input py-2" type="tel" value={p} onChange={(e) => setList('phones', i, e.target.value)} placeholder="+91 90990 00575" maxLength={30} />
                <button type="button" onClick={() => removeRow('phones', i)} disabled={form.phones.length === 1} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-30" aria-label="Remove phone">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => addRow('phones', '')} className="btn-ghost btn-sm">
              <Plus className="h-3.5 w-3.5" /> Add phone
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <In label="Email"><input className="input" type="email" value={form.email} onChange={set('email')} /></In>
          <In label="Opening hours"><input className="input" value={form.hours} onChange={set('hours')} maxLength={80} /></In>
        </div>
      </section>

      {/* WHATSAPP */}
      <section className="card space-y-5 p-6 xl:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-semibold">
              <MessageCircle className="h-5 w-5 text-[#25D366]" /> WhatsApp chat button
            </h2>
            <p className="mt-1 text-xs text-slate-500">The green button at the bottom-right of every public page.</p>
          </div>
          <Toggle
            checked={form.isWhatsappEnabled}
            onChange={(v) => setForm((f) => ({ ...f, isWhatsappEnabled: v }))}
            label={form.isWhatsappEnabled ? 'Button shown on website' : 'Button hidden'}
          />
        </div>

        <div className={`grid gap-5 lg:grid-cols-[1fr_1.4fr] ${form.isWhatsappEnabled ? '' : 'opacity-60'}`}>
          <In
            label="WhatsApp number (with country code)"
            hint={
              form.whatsappNumber && !validWhatsapp(form.whatsappNumber)
                ? 'Use 8-15 digits including the country code, e.g. 919099000575 (no + or spaces needed).'
                : `Chat link: wa.me/${cleanNumber(form.whatsappNumber) || '…'}`
            }
            warn={Boolean(form.whatsappNumber) && !validWhatsapp(form.whatsappNumber)}
          >
            <input className="input" type="tel" inputMode="numeric" value={form.whatsappNumber} onChange={set('whatsappNumber')} placeholder="919099000575" maxLength={20} />
          </In>
          <In label="Default pre-filled message" hint={`${form.whatsappMessage.length}/500 · the visitor can edit it before sending`}>
            <textarea className="input min-h-20" value={form.whatsappMessage} onChange={set('whatsappMessage')} maxLength={500} />
          </In>
        </div>

        {validWhatsapp(form.whatsappNumber) && (
          <a
            href={whatsappLink(form.whatsappNumber, form.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost btn-sm"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Test chat link
          </a>
        )}
      </section>

      {/* INQUIRY ALERTS (private: never shown on the public site) */}
      <section className="card space-y-5 p-6 xl:col-span-2">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            <BellRing className="h-5 w-5 text-brand-400" /> New inquiry alerts
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Every Contact / Site Visit form submission is saved here and also sent to you by email and SMS.
            Mail and SMS keys live in the server's <code className="text-slate-400">.env</code> file; alerts are skipped quietly until they are added.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Mail className="h-4 w-4 text-brand-400" /> Email alerts</span>
              <Toggle
                checked={form.isEmailAlertEnabled}
                onChange={(v) => setForm((f) => ({ ...f, isEmailAlertEnabled: v }))}
                label={form.isEmailAlertEnabled ? 'On' : 'Off'}
              />
            </div>
            <div className={form.isEmailAlertEnabled ? '' : 'opacity-60'}>
              <In
                label="Admin notification email"
                hint={form.notifyEmail && !validEmail(form.notifyEmail) ? 'Please enter a valid email address.' : 'Gets the full lead details. The client also gets a short thank-you email if they left an address.'}
                warn={Boolean(form.notifyEmail) && !validEmail(form.notifyEmail)}
              >
                <input className="input" type="email" value={form.notifyEmail} onChange={set('notifyEmail')} placeholder="sales@autoconsolutions.in" required />
              </In>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Smartphone className="h-4 w-4 text-brand-400" /> SMS alerts</span>
              <Toggle
                checked={form.isSmsAlertEnabled}
                onChange={(v) => setForm((f) => ({ ...f, isSmsAlertEnabled: v }))}
                label={form.isSmsAlertEnabled ? 'On' : 'Off'}
              />
            </div>
            <div className={form.isSmsAlertEnabled ? '' : 'opacity-60'}>
              <In
                label="Admin SMS / WhatsApp number (with country code)"
                hint={
                  form.notifySmsPhone && !validSmsPhone(form.notifySmsPhone)
                    ? 'Use 10-15 digits including the country code, e.g. 919099000575.'
                    : 'Receives a one-line text for each new lead.'
                }
                warn={Boolean(form.notifySmsPhone) && !validSmsPhone(form.notifySmsPhone)}
              >
                <input className="input" type="tel" inputMode="numeric" value={form.notifySmsPhone} onChange={set('notifySmsPhone')} placeholder="919099000575" maxLength={20} />
              </In>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-3 xl:col-span-2">
        <button type="button" className="btn-ghost" onClick={() => data && setForm(toForm(data))} disabled={busy}>
          <RotateCcw className="h-4 w-4" /> Discard changes
        </button>
        <button type="submit" className="btn-brand min-w-48" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {busy ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 rounded-full text-sm text-slate-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
    >
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-[#25D366]' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
      {label}
    </button>
  );
}

function In({ label, hint, warn, children }) {
  return (
    <div className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className={`mt-1.5 block text-xs ${warn ? 'text-amber-300' : 'text-slate-500'}`}>{hint}</span>}
    </div>
  );
}
