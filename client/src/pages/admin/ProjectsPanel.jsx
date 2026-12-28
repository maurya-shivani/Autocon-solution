import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, EyeOff, ImagePlus, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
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
  requirement: '',
  solution: '',
  highlights: [],
  imageUrl: '',
  industry: '',
  services: [],
  gallery: [],
  isPublished: true,
  isSample: false,
};

const toForm = (p) => ({
  industry: p.industry || '',
  // The API sends linked services as objects; the form keeps their ids.
  services: (p.services || []).map((s) => s?._id || s).filter(Boolean),
  gallery: p.gallery || [],
  isPublished: p.isPublished !== false,
  isSample: p.isSample === true,
  title: p.title || '',
  clientName: p.clientName || '',
  location: p.location || '',
  propertyType: p.propertyType || '',
  deviceCount: p.deviceCount ? String(p.deviceCount) : '',
  completionYear: p.completionYear ? String(p.completionYear) : '',
  technologiesUsed: p.technologiesUsed || [],
  summary: p.summary || '',
  requirement: p.requirement || '',
  solution: p.solution || '',
  highlights: p.highlights || [],
  imageUrl: p.imageUrl || '',
});

const PROPERTY_OPTIONS = [...new Set([...PROPERTY_TYPES, 'Luxury Villa'])];

export default function ProjectsPanel() {
  // ?all=1: the admin also sees hidden (unpublished) projects.
  const { data: projects, loading, error, reload } = useFetch('/projects?all=1', []);
  const { data: allServices } = useFetch('/services', []);
  const serviceTitle = (id) => allServices.find((s) => s._id === id)?.title || 'Removed service';
  // Every industry from Admin > Find Your Space, hidden ones included.
  const { data: industries } = useFetch('/industries?all=1', []);
  const getIndustry = (slug) => industries.find((i) => i.slug === slug);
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
      // Drop links to services that have since been deleted.
      services: allServices.length ? form.services.filter((id) => allServices.some((s) => s._id === id)) : form.services,
      gallery: form.gallery.filter(Boolean),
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

        <In label="Project name *"><input className="input" value={form.title} onChange={set('title')} required placeholder="Shah Residence, Vesu" /></In>
        <div className="grid grid-cols-2 gap-3">
          <In label="Client name"><input className="input" value={form.clientName} onChange={set('clientName')} /></In>
          <In label="Location"><input className="input" value={form.location} onChange={set('location')} placeholder="Vesu, Surat" /></In>
        </div>
        <div className="grid grid-cols-[1fr_auto] items-end gap-3">
          <In label="Industry (Find Your Space)">
            <select className="input" value={form.industry} onChange={set('industry')}>
              <option value="">Not assigned</option>
              {industries.map((i) => (
                <option key={i.slug} value={i.slug}>{i.name}{i.isPublished === false ? ' (hidden)' : ''}</option>
              ))}
              {form.industry && industries.length > 0 && !getIndustry(form.industry) && (
                <option value={form.industry}>{form.industry} (deleted)</option>
              )}
            </select>
          </In>
          <label className="flex h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 px-4 text-sm text-slate-300 select-none">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-500"
              checked={form.isPublished}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            />
            Show on website
          </label>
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

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 select-none">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-amber-400"
            checked={form.isSample}
            onChange={(e) => setForm((f) => ({ ...f, isSample: e.target.checked }))}
          />
          <span>
            Sample project
            <span className="block text-xs text-slate-500">An example, not a real client. The website labels it “Sample project”. Untick once you enter a real client.</span>
          </span>
        </label>

        <ImagePicker
          label="Project photo"
          value={form.imageUrl}
          onChange={setValue('imageUrl')}
          hint='Without a photo the website shows a stock image labelled "Representative image".'
        />

        <GalleryEditor value={form.gallery} onChange={setValue('gallery')} />

        <In label="Description"><textarea className="input min-h-24" value={form.summary} onChange={set('summary')} /></In>

        <In label="Client requirement">
          <textarea
            className="input min-h-24"
            value={form.requirement}
            onChange={set('requirement')}
            placeholder="What the client needed, e.g. One app to control lights, curtains, AC and the home theatre in a 6-bedroom villa."
          />
        </In>
        <In label="Our solution">
          <textarea
            className="input min-h-24"
            value={form.solution}
            onChange={set('solution')}
            placeholder="What we delivered, e.g. KNX automation across all floors, a 7.2.4 Dolby Atmos theatre and motorised curtains, all on one app."
          />
          <span className="mt-1.5 block text-xs text-slate-500">Both are shown on the industry page and the project page.</span>
        </In>

        <ChipChecklist
          label="Services provided"
          options={allServices.map((s) => s._id)}
          value={form.services}
          onChange={setValue('services')}
          formatOption={serviceTitle}
          allowCustom={false}
          hint="Shown as “Services provided” on the project page and the industry page."
        />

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
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl leading-tight font-semibold">{p.title}</h3>
                      {p.isPublished === false && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">
                          <EyeOff className="h-3 w-3" /> Hidden
                        </span>
                      )}
                      {p.isSample && (
                        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">Sample</span>
                      )}
                      {getIndustry(p.industry) && (
                        <span className="rounded-full border border-led-400/40 bg-led-400/10 px-2 py-0.5 text-[10px] text-led-300">
                          {getIndustry(p.industry).name}
                        </span>
                      )}
                    </div>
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
                      <Link to={`/projects/${p._id}`} target="_blank" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200" aria-label={`Open ${p.title} on the website`} title="View on website">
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

// Extra project photos, shown as a gallery on the project page.
function GalleryEditor({ value, onChange }) {
  const update = (i) => (url) => onChange(value.map((v, j) => (j === i ? url : v)));
  const remove = (i) => onChange(value.filter((_, j) => j !== i));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">More photos ({value.length})</span>
        <button type="button" onClick={() => onChange([...value, ''])} className="btn-ghost btn-sm">
          <ImagePlus className="h-3.5 w-3.5" /> Add photo
        </button>
      </div>
      {value.map((url, i) => (
        <div key={i} className="rounded-xl border border-white/5 p-3">
          <ImagePicker label={`Photo ${i + 2}`} value={url} onChange={update(i)} />
          <button type="button" onClick={() => remove(i)} className="mt-2 text-xs text-slate-500 hover:text-rose-300">
            Remove this photo
          </button>
        </div>
      ))}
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
