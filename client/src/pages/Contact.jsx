import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Alert } from '../components/Status';
import api, { errorMessage } from '../lib/api';
import useFetch from '../lib/useFetch';
import { BUDGETS, PROPERTY_TYPES } from '../config/site';
import { useIndustries } from '../context/Industries';
import { useSite } from '../context/SiteSettings';

const EMPTY = {
  fullName: '',
  phone: '',
  email: '',
  city: 'Surat',
  propertyType: '',
  servicesInterested: [],
  estimatedBudget: '',
  message: '',
};

export default function Contact() {
  const SITE = useSite();
  const [params] = useSearchParams();
  const { data: services } = useFetch('/services', []);
  const { getIndustry, ready } = useIndustries();
  const [form, setForm] = useState(() => prefill(params, getIndustry));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  // ?industry= of an industry added in the admin panel is only known once the saved industries
  // have loaded: then fill in the property type and message, unless the visitor has typed already.
  useEffect(() => {
    if (!ready || !params.get('industry')) return;
    const fresh = prefill(params, getIndustry);
    setForm((f) => ({
      ...f,
      propertyType: f.propertyType || fresh.propertyType,
      message: f.message || fresh.message,
    }));
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const toggleService = (title) =>
    setForm((f) => ({
      ...f,
      servicesInterested: f.servicesInterested.includes(title)
        ? f.servicesInterested.filter((s) => s !== title)
        : [...f.servicesInterested, title],
    }));

  function validate() {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Please enter your name.';
    if (!/^[+\d][\d\s-]{7,}$/.test(form.phone.trim())) e.phone = 'Please enter a valid phone number.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setStatus({ state: 'sending', message: '' });
    try {
      const { data } = await api.post('/inquiries', form);
      setStatus({ state: 'sent', message: data.message });
      setForm(EMPTY);
    } catch (err) {
      setStatus({ state: 'error', message: errorMessage(err) });
    }
  }

  return (
    <>
      <PageHeader eyebrow="Request Site Visit / BOQ" title="Let's design your smart space.">
        Tell us a little about your property. Our engineer will call to schedule a site visit and prepare a detailed
        design and Bill of Quantities.
      </PageHeader>

      <section className="section pt-12">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="card p-6 sm:p-10">
            {status.state === 'sent' ? (
              <div className="flex flex-col items-center py-12 text-center">
                <CheckCircle2 className="h-14 w-14 text-led-400" strokeWidth={1.3} />
                <h2 className="mt-6 text-4xl font-semibold">Request received</h2>
                <p className="mt-3 max-w-md text-slate-400">{status.message}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link to="/projects" className="btn-ghost">View case studies</Link>
                  <button type="button" className="btn-brand" onClick={() => setStatus({ state: 'idle', message: '' })}>
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-6">
                {status.state === 'error' && <Alert>{status.message}</Alert>}

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name *" error={errors.fullName}>
                    <input className="input" value={form.fullName} onChange={set('fullName')} autoComplete="name" placeholder="Your name" />
                  </Field>
                  <Field label="Phone *" error={errors.phone}>
                    <input className="input" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+91 98XXX XXXXX" />
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" />
                  </Field>
                  <Field label="City">
                    <input className="input" value={form.city} onChange={set('city')} autoComplete="address-level2" />
                  </Field>
                  <Field label="Property type">
                    <select className="input" value={form.propertyType} onChange={set('propertyType')}>
                      <option value="">Select…</option>
                      {PROPERTY_TYPES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label="Estimated budget">
                    <select className="input" value={form.estimatedBudget} onChange={set('estimatedBudget')}>
                      <option value="">Select…</option>
                      {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </Field>
                </div>

                <fieldset>
                  <legend className="label">Services interested in</legend>
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    {services.map((s) => {
                      const checked = form.servicesInterested.includes(s.title);
                      return (
                        <label
                          key={s._id}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                            checked ? 'border-brand-500/50 bg-brand-500/10 text-brand-200' : 'border-white/10 text-slate-400 hover:border-white/20'
                          }`}
                        >
                          <input type="checkbox" className="h-4 w-4 accent-brand-500" checked={checked} onChange={() => toggleService(s.title)} />
                          {s.title}
                        </label>
                      );
                    })}
                    {services.length === 0 && <p className="text-sm text-slate-500">Describe what you need in the message below.</p>}
                  </div>
                </fieldset>

                <Field label="Message">
                  <textarea className="input min-h-32" value={form.message} onChange={set('message')} placeholder="Property size, stage of construction, rooms you'd like automated…" />
                </Field>

                <button type="submit" className="btn-brand w-full sm:w-auto" disabled={status.state === 'sending'}>
                  {status.state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {status.state === 'sending' ? 'Sending…' : 'Request Site Visit'}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-5">
            <div className="card space-y-5 p-6 text-sm">
              <h2 className="text-2xl font-semibold">{SITE.name}</h2>
              {SITE.offices.map((o, i) => (
                <p key={i} className="flex gap-3 text-slate-400">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                  <span>
                    {o.label && <span className="block font-medium text-slate-200">{o.label}</span>}
                    {o.address}
                  </span>
                </p>
              ))}
              <p className="flex gap-3 text-slate-400">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span className="flex flex-col gap-1">
                  {SITE.phones.map((p) => (
                    <a key={p.href} href={p.href} className="hover:text-brand-300">{p.label}</a>
                  ))}
                </span>
              </p>
              <a href={`mailto:${SITE.email}`} className="flex gap-3 text-slate-400 hover:text-brand-300"><Mail className="h-4 w-4 shrink-0 text-brand-400" />{SITE.email}</a>
              <p className="flex gap-3 text-slate-400"><Clock className="h-4 w-4 shrink-0 text-brand-400" />{SITE.hours}</p>
            </div>
            <div className="card p-6 text-sm">
              <h3 className="font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">What happens next</h3>
              <ol className="mt-4 space-y-3 text-slate-400">
                {['We call you within one working day', 'Site visit at a time that suits you', 'System design & itemised BOQ', 'Installation, programming & handover'].map((t, i) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-led-400/40 text-[10px] text-led-300">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-xs text-slate-500">Service area: {SITE.serviceArea}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

/*
 * Pre-fills the form from links on other pages:
 *   ?service=<title> (repeatable)  ticks those services (service and project pages)
 *   ?industry=<slug>               sets the property type and a starting message (Find Your Space)
 *   ?project=<title>               mentions the case study the visitor came from
 */
function prefill(params, getIndustry) {
  const industry = getIndustry(params.get('industry'));
  const project = params.get('project');
  const message = project
    ? `I'd like a similar solution to your "${project}" project.`
    : industry
      ? `I'm interested in automation solutions for ${industry.name.toLowerCase()}.`
      : '';
  return {
    ...EMPTY,
    propertyType: industry?.contactPropertyType || '',
    servicesInterested: [...new Set(params.getAll('service').filter(Boolean))],
    message,
  };
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-rose-300">{error}</span>}
    </label>
  );
}
