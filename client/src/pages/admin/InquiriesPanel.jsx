import { Fragment, useEffect, useState } from 'react';
import { Check, ChevronDown, Loader2, Mail, Phone, RefreshCw, Search, Trash2 } from 'lucide-react';
import { Alert, EmptyState, ErrorState, Spinner } from '../../components/Status';
import api, { errorMessage } from '../../lib/api';
import useFetch from '../../lib/useFetch';
import { INQUIRY_STATUSES } from '../../config/site';
import { INQUIRY_CHECKLIST } from '../../config/adminOptions';
import { useConfirm, useToast } from '../../context/UiFeedback';

const fmtShortDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const doneCount = (inq) => INQUIRY_CHECKLIST.filter((s) => inq.checklist?.[s.key]).length;

const STATUS_STYLES = {
  New: 'border-led-400/40 bg-led-400/10 text-led-300',
  'Site Visit': 'border-brand-400/40 bg-brand-400/10 text-brand-300',
  'BOQ Sent': 'border-violet-400/40 bg-violet-400/10 text-violet-300',
  Completed: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
};

const fmtDate = (d) =>
  new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function InquiriesPanel() {
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(null);
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  const qs = new URLSearchParams();
  if (statusFilter) qs.set('status', statusFilter);
  if (debounced) qs.set('q', debounced);
  const list = useFetch(`/inquiries?${qs}`, []);
  const stats = useFetch('/inquiries/stats', null);
  const [rows, setRows] = useState([]);
  useEffect(() => {
    setRows(list.data);
  }, [list.data]);

  const refresh = () => {
    list.reload();
    stats.reload();
  };

  async function updateStatus(id, status) {
    setActionError('');
    const prev = rows;
    setRows((r) => r.map((x) => (x._id === id ? { ...x, status } : x)));
    try {
      await api.patch(`/inquiries/${id}/status`, { status });
      stats.reload();
      if (statusFilter && status !== statusFilter) list.reload();
    } catch (err) {
      setRows(prev);
      setActionError(errorMessage(err));
    }
  }

  async function remove(inq) {
    const ok = await confirm({
      title: `Delete the inquiry from ${inq.fullName}?`,
      message: 'Their details and progress checklist will be removed. This cannot be undone.',
    });
    if (!ok) return;
    setActionError('');
    try {
      await api.delete(`/inquiries/${inq._id}`);
      setRows((r) => r.filter((x) => x._id !== inq._id));
      stats.reload();
      toast.success(`Inquiry from ${inq.fullName} deleted.`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  // Tick / untick one execution step. Updates instantly, rolls back if the server refuses.
  async function toggleStep(inq, step) {
    const done = !inq.checklist?.[step.key];
    const key = `${inq._id}:${step.key}`;
    setSaving(key);
    const prev = rows;
    setRows((r) =>
      r.map((x) => {
        if (x._id !== inq._id) return x;
        const checklist = { ...(x.checklist || {}) };
        if (done) checklist[step.key] = new Date().toISOString();
        else delete checklist[step.key];
        return { ...x, checklist };
      })
    );
    try {
      const { data } = await api.patch(`/inquiries/${inq._id}/checklist`, { step: step.key, done });
      setRows((r) => r.map((x) => (x._id === inq._id ? data : x)));
      toast.success(`${inq.fullName}: "${step.label}" ${done ? 'done' : 'unticked'}.`);
    } catch (err) {
      setRows(prev);
      toast.error(errorMessage(err));
    } finally {
      setSaving('');
    }
  }

  return (
    <div className="space-y-6">
      {/* stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total" value={stats.data?.total} active={!statusFilter} onClick={() => setStatusFilter('')} />
        {INQUIRY_STATUSES.map((s) => (
          <StatCard key={s} label={s} value={stats.data?.[s]} active={statusFilter === s} onClick={() => setStatusFilter(s)} />
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input className="input pl-11" placeholder="Search name, phone, email or city" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="btn-ghost" onClick={refresh}><RefreshCw className="h-4 w-4" /> Refresh</button>
      </div>

      {actionError && <Alert>{actionError}</Alert>}

      {list.loading && rows.length === 0 ? (
        <Spinner label="Loading inquiries…" />
      ) : list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : rows.length === 0 ? (
        <EmptyState>No inquiries {statusFilter ? `with status "${statusFilter}"` : 'yet'}.</EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-white/5 text-xs tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-4 font-medium">Client</th>
                <th className="px-5 py-4 font-medium">Property</th>
                <th className="px-5 py-4 font-medium">Services</th>
                <th className="px-5 py-4 font-medium">Received</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((inq) => (
                <Fragment key={inq._id}>
                  <tr className="align-top transition hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <button type="button" className="flex items-start gap-2 text-left" onClick={() => setOpen(open === inq._id ? null : inq._id)} aria-expanded={open === inq._id}>
                        <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 text-slate-500 transition ${open === inq._id ? 'rotate-180' : ''}`} />
                        <span>
                          <span className="block font-medium text-slate-100">{inq.fullName}</span>
                          <span className="block text-xs text-slate-500">{inq.phone}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      <span className="block">{inq.propertyType || '—'}</span>
                      <span className="block text-xs text-slate-500">{[inq.city, inq.estimatedBudget].filter(Boolean).join(' · ')}</span>
                    </td>
                    <td className="max-w-[240px] px-5 py-4 text-xs text-slate-400">{inq.servicesInterested?.join(', ') || '—'}</td>
                    <td className="px-5 py-4 text-xs whitespace-nowrap text-slate-500">{fmtDate(inq.createdAt)}</td>
                    <td className="px-5 py-4">
                      <select
                        value={inq.status}
                        onChange={(e) => updateStatus(inq._id, e.target.value)}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium outline-none ${STATUS_STYLES[inq.status] || ''}`}
                        aria-label={`Status for ${inq.fullName}`}
                      >
                        {INQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-ink-900 text-slate-200">{s}</option>
                        ))}
                      </select>
                      <ProgressBar done={doneCount(inq)} total={INQUIRY_CHECKLIST.length} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button type="button" onClick={() => remove(inq)} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300" aria-label={`Delete inquiry from ${inq.fullName}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                  {open === inq._id && (
                    <tr className="bg-ink-950/40">
                      <td colSpan={6} className="px-11 py-5">
                        <div className="flex flex-wrap gap-6 text-sm">
                          <a href={`tel:${inq.phone}`} className="flex items-center gap-2 text-brand-300 hover:underline"><Phone className="h-4 w-4" /> {inq.phone}</a>
                          {inq.email && <a href={`mailto:${inq.email}`} className="flex items-center gap-2 text-brand-300 hover:underline"><Mail className="h-4 w-4" /> {inq.email}</a>}
                        </div>
                        <p className="mt-3 max-w-3xl text-sm leading-relaxed whitespace-pre-line text-slate-300">{inq.message || <span className="text-slate-500">No message.</span>}</p>

                        {/* Project execution checklist */}
                        <div className="mt-6 max-w-4xl rounded-xl border border-white/10 bg-ink-900/60 p-4">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <h4 className="font-sans text-xs font-semibold tracking-[0.2em] text-brand-400 uppercase">Project Execution Checklist</h4>
                            <span className="text-xs text-slate-400">{doneCount(inq)} of {INQUIRY_CHECKLIST.length} done</span>
                          </div>
                          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {INQUIRY_CHECKLIST.map((step) => {
                              const doneAt = inq.checklist?.[step.key];
                              const busy = saving === `${inq._id}:${step.key}`;
                              return (
                                <li key={step.key}>
                                  <button
                                    type="button"
                                    role="checkbox"
                                    aria-checked={Boolean(doneAt)}
                                    disabled={busy}
                                    onClick={() => toggleStep(inq, step)}
                                    className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                                      doneAt
                                        ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                                        : 'border-white/10 text-slate-300 hover:border-white/25 hover:bg-white/[0.03]'
                                    }`}
                                  >
                                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${doneAt ? 'border-emerald-400 bg-emerald-500 text-ink-950' : 'border-white/25'}`}>
                                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : doneAt && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block">{step.label}</span>
                                      {doneAt && <span className="block text-[11px] text-emerald-300/80">Done {fmtShortDate(doneAt)}</span>}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProgressBar({ done, total }) {
  const pct = Math.round((done / total) * 100);
  return (
    <div className="mt-2 w-32" title={`${done} of ${total} checklist steps done`}>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-emerald-400' : 'bg-brand-500'}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="mt-1 block text-[10px] text-slate-500">{done}/{total} steps</span>
    </div>
  );
}

function StatCard({ label, value, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`card p-5 text-left transition ${active ? 'border-brand-500/50 shadow-[0_0_30px_-12px_rgba(0,160,227,0.6)]' : 'hover:border-white/15'}`}
    >
      <span className="block text-xs tracking-wider text-slate-500 uppercase">{label}</span>
      <span className="mt-2 block font-display text-4xl font-semibold text-slate-50">{value ?? '–'}</span>
    </button>
  );
}
