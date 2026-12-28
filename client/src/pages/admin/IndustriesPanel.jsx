import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ExternalLink, EyeOff, ImagePlus, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import ServiceIcon, { ICONS } from '../../components/ServiceIcon';
import SmartImage from '../../components/SmartImage';
import ChipChecklist from '../../components/admin/ChipChecklist';
import ImagePicker from '../../components/admin/ImagePicker';
import { EmptyState, ErrorState, Spinner } from '../../components/Status';
import { resolveMediaUrl } from '../../config/images';
import { PROPERTY_TYPES } from '../../config/site';
import { useIndustries } from '../../context/Industries';
import { useConfirm, useToast } from '../../context/UiFeedback';
import api, { errorMessage } from '../../lib/api';
import useFetch from '../../lib/useFetch';

/*
 * Admin > Find Your Space: the industry cards on the homepage and their pages at /industries/:slug.
 *   Card: name, icon, tagline, rotating photos with captions, key services.
 *   Page: cover photo, introduction, "What We Provide" groups, default services, contact form preset.
 */

const EMPTY = {
  name: '',
  iconName: 'Building2',
  order: 100,
  isPublished: true,
  image: '',
  slides: [],
  tagline: '',
  description: '',
  intro: '',
  cardServices: [],
  groups: [],
  defaultServices: [],
  contactPropertyType: '',
};

// Group items are edited as text, one per line, and turned back into a list on save.
const toForm = (i) => ({
  name: i.name || '',
  iconName: i.iconName || 'Building2',
  order: i.order ?? 100,
  isPublished: i.isPublished !== false,
  image: i.image || '',
  slides: (i.slides || []).map((s) => ({ image: s.image || '', label: s.label || '' })),
  tagline: i.tagline || '',
  description: i.description || '',
  intro: i.intro || '',
  cardServices: i.cardServices || [],
  groups: (i.groups || []).map((g) => ({
    title: g.title || '',
    iconName: g.iconName || 'Cpu',
    image: g.image || '',
    itemsText: (g.items || []).join('\n'),
  })),
  defaultServices: i.defaultServices || [],
  contactPropertyType: i.contactPropertyType || '',
});

const lines = (text) => [...new Set(text.split('\n').map((s) => s.trim()).filter(Boolean))];

const ICON_NAMES = Object.keys(ICONS);

export default function IndustriesPanel() {
  const { data: industries, loading, error, reload } = useFetch('/industries?all=1', []);
  const { reload: reloadSite } = useIndustries();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const formRef = useRef(null);
  const toast = useToast();
  const confirm = useConfirm();

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setValue = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  // Every service listed in the groups, offered as one-click choices for the card.
  const groupItems = [...new Set(form.groups.flatMap((g) => lines(g.itemsText)))];

  function startEdit(i) {
    setEditing(i);
    setForm(toForm(i));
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
      order: form.order === '' ? 100 : Number(form.order),
      slides: form.slides.filter((s) => s.image).map((s) => ({ image: s.image, label: s.label.trim() })),
      groups: form.groups
        .filter((g) => g.title.trim())
        .map(({ itemsText, ...g }) => ({ ...g, title: g.title.trim(), items: lines(itemsText) })),
    };
    try {
      if (editing) await api.put(`/industries/${editing._id}`, payload);
      else await api.post('/industries', payload);
      toast.success(editing ? `"${form.name}" updated. Saved to Live Website!` : `"${form.name}" added. Saved to Live Website!`);
      resetForm();
      reload();
      reloadSite();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(i) {
    const ok = await confirm({
      title: `Delete "${i.name}"?`,
      message: 'The card and its page will disappear from the live website immediately. This cannot be undone. To take it off the website for now, untick "Show on website" instead.',
    });
    if (!ok) return;
    setDeleting(i._id);
    try {
      await api.delete(`/industries/${i._id}`);
      if (editing?._id === i._id) resetForm();
      toast.success(`"${i.name}" deleted.`);
      reload();
      reloadSite();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[560px_1fr]">
      <form ref={formRef} onSubmit={onSubmit} className="card h-fit scroll-mt-24 space-y-6 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">{editing ? 'Edit industry' : 'Add industry'}</h2>
          {editing && (
            <button type="button" onClick={resetForm} className="btn-ghost btn-sm">
              <X className="h-3.5 w-3.5" /> Cancel edit
            </button>
          )}
        </div>
        {editing && <p className="-mt-4 text-xs text-slate-500">Page address stays /industries/{editing.slug}</p>}

        {/* HOMEPAGE CARD */}
        <Section title="Homepage card" note="What visitors see in the Find Your Space section.">
          <In label="Name *"><input className="input" value={form.name} onChange={set('name')} required placeholder="Luxury Residences" /></In>
          <div className="grid grid-cols-[1fr_90px] gap-3">
            <In label="Icon">
              <IconSelect value={form.iconName} onChange={setValue('iconName')} />
            </In>
            <In label="Order">
              <input className="input" type="number" min="0" value={form.order} onChange={set('order')} title="Lower numbers appear first" />
            </In>
          </div>
          <In label="Tagline"><input className="input" value={form.tagline} onChange={set('tagline')} placeholder="What we do inside your home." /></In>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 select-none">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-500"
              checked={form.isPublished}
              onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            />
            Show on website
          </label>

          <SlidesEditor value={form.slides} onChange={setValue('slides')} />

          <ChipChecklist
            label="Key services on the card"
            options={groupItems}
            value={form.cardServices}
            onChange={setValue('cardServices')}
            customPlaceholder="+ Add a service"
            hint="Pick 3–4. The choices come from the service groups below."
          />
        </Section>

        {/* INDUSTRY PAGE */}
        <Section title="Industry page" note={editing ? `Shown at /industries/${editing.slug}` : 'The page that opens when the card is clicked.'}>
          <ImagePicker label="Cover photo (page banner)" value={form.image} onChange={setValue('image')} hint="Leave empty to use the first card photo." />
          <In label="Introduction"><textarea className="input min-h-28" value={form.intro} onChange={set('intro')} /></In>
          <In label="Search engine summary">
            <textarea className="input min-h-16" value={form.description} onChange={set('description')} placeholder="One sentence shown in Google results." />
          </In>
          <GroupsEditor value={form.groups} onChange={setValue('groups')} />
          <p className="rounded-xl border border-white/5 bg-ink-950/30 px-4 py-3 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Client projects</span> on this page come from Admin &gt; Projects: set a project's
            industry to this one and fill in its “Client requirement” and “Our solution”.
          </p>
          <In label="Contact form: property type">
            <select className="input" value={form.contactPropertyType} onChange={set('contactPropertyType')}>
              <option value="">—</option>
              {PROPERTY_TYPES.map((p) => <option key={p}>{p}</option>)}
            </select>
            <span className="mt-1.5 block text-xs text-slate-500">Pre-selected when a visitor clicks “Enquire Now” on this page.</span>
          </In>
        </Section>

        <button type="submit" className="btn-brand w-full" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add industry'}
        </button>
      </form>

      {/* LIST */}
      <div>
        {loading && industries.length === 0 ? (
          <Spinner label="Loading industries…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : industries.length === 0 ? (
          <EmptyState>No industries yet. Add the first one.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {industries.map((i) => (
              <li
                key={i._id}
                className={`card group flex flex-col overflow-hidden transition ${editing?._id === i._id ? 'border-brand-400/60 shadow-[0_0_30px_-12px_rgba(0,160,227,0.7)]' : ''}`}
              >
                <SmartImage src={resolveMediaUrl(i.slides?.[0]?.image || i.image)} alt={i.name} rounded="rounded-none" className="aspect-[16/8]">
                  <div className="flex h-full items-start justify-between p-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-ink-950/60 text-led-300 backdrop-blur-sm">
                      <ServiceIcon name={i.iconName} className="h-4 w-4" />
                    </span>
                    <span className="rounded-md bg-ink-950/70 px-2 py-0.5 text-[10px] text-slate-300 backdrop-blur-sm">#{i.order ?? 100}</span>
                  </div>
                </SmartImage>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg leading-tight font-semibold">{i.name}</h3>
                    {i.isPublished === false && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">/industries/{i.slug}</p>
                  {i.tagline && <p className="mt-2 line-clamp-2 text-xs text-slate-400">{i.tagline}</p>}
                  <p className="mt-2 flex-1 text-xs text-slate-500">
                    {i.slides?.length || 0} card photos · {i.groups?.length || 0} groups · {(i.groups || []).reduce((n, g) => n + (g.items?.length || 0), 0)} services
                  </p>
                  <div className="mt-4 flex items-center gap-2 border-t border-white/5 pt-4">
                    <button type="button" onClick={() => startEdit(i)} className="btn-ghost btn-sm flex-1">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <Link to={`/industries/${i.slug}`} target="_blank" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200" aria-label={`Open ${i.name} on the website`} title="View on website">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => remove(i)} disabled={deleting === i._id} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300" aria-label={`Delete ${i.name}`} title="Delete">
                      {deleting === i._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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

// Photos the homepage card rotates through, each with the name of the service it shows.
function SlidesEditor({ value, onChange }) {
  const update = (k, patch) => onChange(value.map((s, j) => (j === k ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="label mb-0">Card photos ({value.length})</span>
        <button type="button" onClick={() => onChange([...value, { image: '', label: '' }])} className="btn-ghost btn-sm">
          <ImagePlus className="h-3.5 w-3.5" /> Add photo
        </button>
      </div>
      {value.length === 0 && <p className="text-xs text-slate-500">Add photos of the services you provide. They rotate on the card, each with its caption.</p>}
      {value.map((s, k) => (
        <div key={k} className="rounded-xl border border-white/5 bg-ink-950/30 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Photo {k + 1}</span>
            <RowActions index={k} list={value} onChange={onChange} />
          </div>
          <ImagePicker label="Photo" value={s.image} onChange={(image) => update(k, { image })} />
          <input
            className="input mt-3"
            value={s.label}
            onChange={(e) => update(k, { label: e.target.value })}
            placeholder="Caption: the service in the photo, e.g. Home Theatre"
          />
        </div>
      ))}
    </div>
  );
}

// "What We Provide" on the industry page: groups of services, each with an icon and photo.
function GroupsEditor({ value, onChange }) {
  const update = (k, patch) => onChange(value.map((g, j) => (j === k ? { ...g, ...patch } : g)));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="label mb-0">What we provide: groups ({value.length})</span>
        <button type="button" onClick={() => onChange([...value, { title: '', iconName: 'Cpu', image: '', itemsText: '' }])} className="btn-ghost btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add group
        </button>
      </div>
      {value.length === 0 && <p className="text-xs text-slate-500">Group the services you provide, e.g. “Comfort & Control”, “Security & Access”.</p>}
      {value.map((g, k) => (
        <div key={k} className="space-y-3 rounded-xl border border-white/5 bg-ink-950/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Group {k + 1}</span>
            <RowActions index={k} list={value} onChange={onChange} />
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
            <input className="input" value={g.title} onChange={(e) => update(k, { title: e.target.value })} placeholder="Group title, e.g. Comfort & Control" />
            <IconSelect value={g.iconName} onChange={(iconName) => update(k, { iconName })} />
          </div>
          <div>
            <span className="label">Services in this group (one per line)</span>
            <textarea
              className="input min-h-28"
              value={g.itemsText}
              onChange={(e) => update(k, { itemsText: e.target.value })}
              placeholder={'KNX automation\nCurtain motors\nGate automation'}
            />
          </div>
          <ImagePicker label="Group photo" value={g.image} onChange={(image) => update(k, { image })} />
        </div>
      ))}
    </div>
  );
}

// Move up / move down / remove for a row of a list.
function RowActions({ index, list, onChange }) {
  const move = (to) => {
    const next = [...list];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  };
  const btn = 'rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-slate-200 disabled:opacity-30 disabled:hover:bg-transparent';
  return (
    <span className="flex items-center gap-0.5">
      <button type="button" className={btn} onClick={() => move(index - 1)} disabled={index === 0} aria-label="Move up" title="Move up">
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={btn} onClick={() => move(index + 1)} disabled={index === list.length - 1} aria-label="Move down" title="Move down">
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={`${btn} hover:bg-rose-500/10 hover:text-rose-300`} onClick={() => onChange(list.filter((_, j) => j !== index))} aria-label="Remove" title="Remove">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

function IconSelect({ value, onChange }) {
  return (
    <div className="flex gap-2">
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {!ICON_NAMES.includes(value) && <option value={value}>{value}</option>}
        {ICON_NAMES.map((k) => <option key={k}>{k}</option>)}
      </select>
      <span className="grid w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-led-300">
        <ServiceIcon name={value} className="h-5 w-5" />
      </span>
    </div>
  );
}

function Section({ title, note, children }) {
  return (
    <fieldset className="space-y-5 rounded-2xl border border-white/5 p-4">
      <legend className="px-2">
        <span className="font-display text-base font-semibold text-slate-100">{title}</span>
        {note && <span className="ml-2 text-xs text-slate-500">{note}</span>}
      </legend>
      {children}
    </fieldset>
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
