import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import ServiceIcon, { ICONS } from '../../components/ServiceIcon';
import SmartImage from '../../components/SmartImage';
import ChipChecklist from '../../components/admin/ChipChecklist';
import ImagePicker from '../../components/admin/ImagePicker';
import { EmptyState, ErrorState, Spinner } from '../../components/Status';
import { SERVICE_FEATURE_OPTIONS, TECH_OPTIONS } from '../../config/adminOptions';
import { getServiceImage } from '../../config/images';
import { useConfirm, useToast } from '../../context/UiFeedback';
import api, { errorMessage } from '../../lib/api';
import useFetch from '../../lib/useFetch';

const EMPTY = {
  title: '',
  category: 'Home',
  iconName: 'Cpu',
  order: 100,
  shortDesc: '',
  fullDesc: '',
  features: [],
  technologies: [],
  imageUrl: '',
  industries: [],
};

// Copies only the editable fields of a saved service into the form.
const toForm = (s) => ({
  title: s.title || '',
  category: s.category || 'Home',
  iconName: s.iconName || 'Cpu',
  order: s.order ?? 100,
  shortDesc: s.shortDesc || '',
  fullDesc: s.fullDesc || '',
  features: s.features || [],
  technologies: s.technologies || [],
  imageUrl: s.imageUrl || '',
  industries: s.industries || [],
});

export default function ServicesPanel() {
  const { data: services, loading, error, reload } = useFetch('/services', []);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // service being edited, or null when adding
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const formRef = useRef(null);
  const toast = useToast();
  const confirm = useConfirm();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setValue = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(s) {
    setEditing(s);
    setForm(toForm(s));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetForm() {
    setEditing(null);
    setForm(EMPTY);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, order: form.order === '' ? 100 : Number(form.order) };
    try {
      if (editing) await api.put(`/services/${editing._id}`, payload);
      else await api.post('/services', payload);
      toast.success(editing ? `"${form.title}" updated. Saved to Live Website!` : `"${form.title}" added. Saved to Live Website!`);
      resetForm();
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(s) {
    const ok = await confirm({
      title: `Delete "${s.title}"?`,
      message: 'It will be removed from the live website immediately. This cannot be undone.',
    });
    if (!ok) return;
    setDeleting(s._id);
    try {
      await api.delete(`/services/${s._id}`);
      if (editing?._id === s._id) resetForm();
      toast.success(`"${s.title}" deleted.`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[480px_1fr]">
      <form ref={formRef} onSubmit={onSubmit} className="card h-fit scroll-mt-24 space-y-5 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">{editing ? 'Edit service' : 'Add service'}</h2>
          {editing && (
            <button type="button" onClick={resetForm} className="btn-ghost btn-sm">
              <X className="h-3.5 w-3.5" /> Cancel edit
            </button>
          )}
        </div>
        {editing && <p className="-mt-2 text-xs text-slate-500">Page address stays /services/{editing.slug}</p>}

        <In label="Title *"><input className="input" value={form.title} onChange={set('title')} required /></In>
        <div className="grid grid-cols-[1fr_1fr_90px] gap-3">
          <In label="Category *">
            <select className="input" value={form.category} onChange={set('category')}>
              <option>Home</option>
              <option>Commercial</option>
            </select>
          </In>
          <In label="Icon">
            <div className="flex gap-2">
              <select className="input" value={form.iconName} onChange={set('iconName')}>
                {Object.keys(ICONS).map((k) => <option key={k}>{k}</option>)}
              </select>
              <span className="grid w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-brand-400">
                <ServiceIcon name={form.iconName} className="h-5 w-5" />
              </span>
            </div>
          </In>
          <In label="Order">
            <input className="input" type="number" min="0" value={form.order} onChange={set('order')} title="Lower numbers appear first" />
          </In>
        </div>

        <ImagePicker
          label="Cover image"
          value={form.imageUrl}
          onChange={setValue('imageUrl')}
          hint="Leave empty to use the website's built-in image for this service."
        />

        <In label="Short description *"><textarea className="input min-h-20" value={form.shortDesc} onChange={set('shortDesc')} required /></In>
        <In label="Full description"><textarea className="input min-h-28" value={form.fullDesc} onChange={set('fullDesc')} /></In>

        <ChipChecklist
          label="Features"
          options={SERVICE_FEATURE_OPTIONS}
          value={form.features}
          onChange={setValue('features')}
          customPlaceholder="+ Add custom feature"
        />
        <ChipChecklist
          label="Technologies"
          options={TECH_OPTIONS}
          value={form.technologies}
          onChange={setValue('technologies')}
          customPlaceholder="+ Add custom technology"
        />

        <button type="submit" className="btn-brand w-full" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add service'}
        </button>
      </form>

      <div>
        {loading && services.length === 0 ? (
          <Spinner label="Loading services…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : services.length === 0 ? (
          <EmptyState>No services yet. Run <code>npm run seed</code> in /server or add one here.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {services.map((s) => (
              <li
                key={s._id}
                className={`card group flex flex-col overflow-hidden transition ${editing?._id === s._id ? 'border-brand-400/60 shadow-[0_0_30px_-12px_rgba(0,160,227,0.7)]' : ''}`}
              >
                <SmartImage src={getServiceImage(s)} alt={s.title} rounded="rounded-none" className="aspect-[16/7]">
                  <div className="flex h-full items-start justify-between p-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-ink-950/60 text-brand-300 backdrop-blur-sm">
                      <ServiceIcon name={s.iconName} className="h-4 w-4" />
                    </span>
                    <span className="rounded-md bg-ink-950/70 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur-sm">#{s.order ?? 100}</span>
                  </div>
                </SmartImage>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg leading-tight font-semibold">{s.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{s.category} · /{s.slug}</p>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-slate-400">{s.shortDesc}</p>
                  <div className="mt-4 flex items-center gap-2 border-t border-white/5 pt-4">
                    <button type="button" onClick={() => startEdit(s)} className="btn-ghost btn-sm flex-1">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <Link to={`/services/${s.slug}`} target="_blank" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200" aria-label={`Open ${s.title} on the website`} title="View on website">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => remove(s)} disabled={deleting === s._id} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300" aria-label={`Delete ${s.title}`} title="Delete">
                      {deleting === s._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function In({ label, children }) {
  return (
    <div className="block">
      <span className="label">{label}</span>
      {children}
    </div>
  );
}
