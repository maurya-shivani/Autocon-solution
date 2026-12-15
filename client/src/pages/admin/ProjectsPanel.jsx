import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import SmartImage from '../../components/SmartImage';
import ChipChecklist from '../../components/admin/ChipChecklist';
import ImagePicker from '../../components/admin/ImagePicker';
import { EmptyState, ErrorState, Spinner } from '../../components/Status';
import { HIGHLIGHT_OPTIONS, TECH_OPTIONS } from '../../config/adminOptions';
import { getProjectImage } from '../../config/images';
import { PROPERTY_TYPES } from '../../config/site';
import { useConfirm, useToast } from '../../context/UiFeedback';
import api, { errorMessage } from '../../lib/api';
import useFetch from '../../lib/useFetch';

const EMPTY = {
  title: '',
  clientName: '',
  location: '',
  propertyType: '',
  deviceCount: '',
  completionYear: String(new Date().getFullYear()),
  technologiesUsed: [],
  summary: '',
  highlights: [],
  imageUrl: '',
};

const toForm = (p) => ({
  title: p.title || '',
  clientName: p.clientName || '',
  location: p.location || '',
  propertyType: p.propertyType || '',
  deviceCount: p.deviceCount ? String(p.deviceCount) : '',
  completionYear: p.completionYear ? String(p.completionYear) : '',
  technologiesUsed: p.technologiesUsed || [],
  summary: p.summary || '',
  highlights: p.highlights || [],
  imageUrl: p.imageUrl || '',
});

const PROPERTY_OPTIONS = [...new Set([...PROPERTY_TYPES, 'Luxury Villa'])];

export default function ProjectsPanel() {
  const { data: projects, loading, error, reload } = useFetch('/projects', []);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const formRef = useRef(null);
  const toast = useToast();
  const confirm = useConfirm();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setValue = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(p) {
    setEditing(p);
    setForm(toForm(p));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetForm() {
    setEditing(null);
    setForm(EMPTY);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    const payload = {
      ...form,
      deviceCount: form.deviceCount === '' ? 0 : Number(form.deviceCount),
      completionYear: form.completionYear === '' ? null : Number(form.completionYear),
    };
    try {
      if (editing) await api.put(`/projects/${editing._id}`, payload);
      else await api.post('/projects', payload);
      toast.success(editing ? `"${form.title}" updated. Saved to Live Website!` : `"${form.title}" added. Saved to Live Website!`);
      resetForm();
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(p) {
    const ok = await confirm({
      title: `Delete "${p.title}"?`,
      message: 'This case study will disappear from the live website immediately. This cannot be undone.',
    });
    if (!ok) return;
    setDeleting(p._id);
    try {
      await api.delete(`/projects/${p._id}`);
      if (editing?._id === p._id) resetForm();
      toast.success(`"${p.title}" deleted.`);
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
          <h2 className="text-2xl font-semibold">{editing ? 'Edit project' : 'Add project'}</h2>
          {editing && (
            <button type="button" onClick={resetForm} className="btn-ghost btn-sm">
              <X className="h-3.5 w-3.5" /> Cancel edit
            </button>
          )}
        </div>

        <In label="Title *"><input className="input" value={form.title} onChange={set('title')} required placeholder="Shah Residence, Vesu" /></In>
        <div className="grid grid-cols-2 gap-3">
          <In label="Client name"><input className="input" value={form.clientName} onChange={set('clientName')} /></In>
          <In label="Location"><input className="input" value={form.location} onChange={set('location')} placeholder="Vesu, Surat" /></In>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <In label="Property">
            <select className="input" value={form.propertyType} onChange={set('propertyType')}>
              <option value="">—</option>
              {PROPERTY_OPTIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </In>
          <In label="Devices"><input className="input" type="number" min="0" value={form.deviceCount} onChange={set('deviceCount')} /></In>
          <In label="Year"><input className="input" type="number" min="1990" max="2100" value={form.completionYear} onChange={set('completionYear')} /></In>
        </div>

        <ImagePicker
          label="Project photo"
          value={form.imageUrl}
          onChange={setValue('imageUrl')}
          hint='Without a photo the website shows a stock image labelled "Representative image".'
        />

        <In label="Summary"><textarea className="input min-h-24" value={form.summary} onChange={set('summary')} /></In>

        <ChipChecklist
          label="Technologies"
          options={TECH_OPTIONS}
          value={form.technologiesUsed}
          onChange={setValue('technologiesUsed')}
          customPlaceholder="+ Add custom tag"
        />
        <ChipChecklist
          label="Highlights"
          options={HIGHLIGHT_OPTIONS}
          value={form.highlights}
          onChange={setValue('highlights')}
          customPlaceholder="+ Add custom highlight"
        />

        <button type="submit" className="btn-brand w-full" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add project'}
        </button>
      </form>

      <div>
        {loading && projects.length === 0 ? (
          <Spinner label="Loading projects…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : projects.length === 0 ? (
          <EmptyState>No projects yet. Add your first case study.</EmptyState>
        ) : (
          <ul className="space-y-4">
            {projects.map((p) => {
              const image = getProjectImage(p);
              return (
                <li
                  key={p._id}
                  className={`card group flex flex-col gap-4 p-4 sm:flex-row ${editing?._id === p._id ? 'border-brand-400/60 shadow-[0_0_30px_-12px_rgba(0,160,227,0.7)]' : ''}`}
                >
                  <SmartImage src={image.src} alt={p.title} overlay="none" className="aspect-[16/10] shrink-0 sm:aspect-auto sm:h-32 sm:w-48">
                    {image.representative && (
                      <span className="absolute bottom-2 left-2 rounded bg-ink-950/75 px-1.5 py-0.5 text-[10px] text-slate-300">No photo yet</span>
                    )}
                  </SmartImage>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xl leading-tight font-semibold">{p.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {[p.location, p.propertyType, p.deviceCount ? `${p.deviceCount} devices` : '', p.completionYear].filter(Boolean).join(' · ')}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.technologiesUsed?.slice(0, 6).map((t) => <span key={t} className="chip">{t}</span>)}
                      {p.technologiesUsed?.length > 6 && <span className="chip">+{p.technologiesUsed.length - 6}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-start gap-1 sm:flex-col">
                    <button type="button" onClick={() => startEdit(p)} className="btn-ghost btn-sm">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <div className="flex gap-1">
                      <Link to="/projects" target="_blank" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200" aria-label="View case studies on the website" title="View on website">
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button type="button" onClick={() => remove(p)} disabled={deleting === p._id} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300" aria-label={`Delete ${p.title}`} title="Delete">
                        {deleting === p._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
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
