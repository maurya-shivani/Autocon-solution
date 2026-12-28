import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarDays, Check, Cpu, Home, MapPin } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';
import SmartImage from '../components/SmartImage';
import { getProjectImage } from '../config/images';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import useFetch from '../lib/useFetch';

export default function Projects() {
  const { data: projects, loading, error, reload } = useFetch('/projects', []);
  const [tech, setTech] = useState('All');

  const technologies = useMemo(() => {
    const counts = new Map();
    projects.forEach((p) => p.technologiesUsed?.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b));
  }, [projects]);

  const [showAllTech, setShowAllTech] = useState(false);
  const TECH_LIMIT = 8;
  const visibleTech = useMemo(() => {
    if (showAllTech || technologies.length <= TECH_LIMIT) return technologies;
    const top = technologies.slice(0, TECH_LIMIT);
    // Keep the active filter visible even if it isn't in the top list
    if (tech !== 'All' && !top.includes(tech)) top.push(tech);
    return top;
  }, [technologies, showAllTech, tech]);
  const hiddenCount = technologies.length - visibleTech.length;

  const shown = tech === 'All' ? projects : projects.filter((p) => p.technologiesUsed?.includes(tech));

  // Case studies are shown a few at a time, with a "Load more" button for the rest.
  const PAGE_SIZE = 3;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const pickTech = (t) => {
    setTech(t);
    setVisibleCount(PAGE_SIZE);
  };
  const visibleProjects = shown.slice(0, visibleCount);
  const remaining = shown.length - visibleProjects.length;

  return (
    <>
      <PageHeader eyebrow="Case Studies" title="Homes and spaces we've brought to life.">
        A look at recent installations across Surat and Gujarat, from whole-villa KNX and Control4 automation to
        commercial lighting and AV.
      </PageHeader>

      <section className="section pt-12">
        <div className="container-x">
          {technologies.length > 0 && (
            <div className="mb-10">
              <p className="label">Filter by technology</p>
              <div className="flex flex-wrap gap-2">
                {['All', ...visibleTech].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pickTech(t)}
                    aria-pressed={tech === t}
                    className={`rounded-full border px-4 py-1.5 text-xs transition ${
                      tech === t
                        ? 'border-led-400/60 bg-led-400/10 text-led-300 shadow-[0_0_16px_-4px_rgba(62,227,245,0.6)]'
                        : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
                {technologies.length > TECH_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllTech((v) => !v)}
                    aria-expanded={showAllTech}
                    className="rounded-full border border-dashed border-white/15 px-4 py-1.5 text-xs text-brand-300 transition hover:border-white/30 hover:text-brand-200"
                  >
                    {showAllTech ? 'Show less' : `+${hiddenCount} more`}
                  </button>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <Spinner label="Loading case studies…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : shown.length === 0 ? (
            <EmptyState>No projects match this technology yet.</EmptyState>
          ) : (
            <>
              <div className="space-y-8">
                {visibleProjects.map((p) => (
                  <ProjectCard key={p._id} project={p} activeTech={tech} />
                ))}
              </div>

              {remaining > 0 && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="btn-ghost"
                  >
                    Load more case studies ({remaining} more)
                  </button>
                </div>
              )}
            </>
          )}

          <div className="mt-16 text-center">
            <Link to="/contact" className="btn-brand">
              <CalendarCheck className="h-4 w-4" /> Start your project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function ProjectCard({ project: p, activeTech }) {
  const meta = [
    p.location && { icon: MapPin, text: p.location },
    p.propertyType && { icon: Home, text: p.propertyType },
    p.deviceCount > 0 && { icon: Cpu, text: `${p.deviceCount}+ devices` },
    p.completionYear && { icon: CalendarDays, text: `Completed ${p.completionYear}` },
  ].filter(Boolean);

  const image = getProjectImage(p);

  return (
    <article className="card group relative grid overflow-hidden lg:grid-cols-[1fr_1.1fr]">
      {/* Project thumbnail: zooms on hover, strong gradient keeps the text readable */}
      <div className="p-3 lg:pr-0">
        <SmartImage
          src={image.src}
          alt={image.representative ? `Representative image for ${p.title}` : p.title}
          overlay="full"
          className="h-full min-h-72"
        >
          <div className="flex h-full flex-col justify-between gap-10 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <span className="eyebrow">{p.propertyType || 'Case Study'}</span>
              {p.isSample ? (
                <SampleBadge />
              ) : image.representative && (
                <span className="rounded-md border border-white/10 bg-ink-950/70 px-2 py-1 text-[10px] tracking-wide text-slate-300 backdrop-blur-sm">
                  Representative image
                </span>
              )}
            </div>
            {p.deviceCount > 0 && (
              <div>
                <p className="font-display text-7xl leading-none font-semibold text-gradient-brand">{p.deviceCount}+</p>
                <p className="mt-2 text-xs tracking-[0.25em] text-slate-300 uppercase">Connected devices</p>
              </div>
            )}
          </div>
        </SmartImage>
      </div>

      <div className="p-8 sm:p-10">
        <h2 className="text-3xl font-semibold sm:text-4xl">{p.title}</h2>
        {p.clientName && <p className="mt-1 text-sm text-slate-500">Client: {p.clientName}</p>}
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
          {meta.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-brand-400" /> {text}
            </li>
          ))}
        </ul>
        {p.summary && <p className="mt-6 leading-relaxed text-slate-300">{p.summary}</p>}

        {p.highlights?.length > 0 && (
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-2.5 text-sm text-slate-400">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-led-400" /> {h}
              </li>
            ))}
          </ul>
        )}

        {p.technologiesUsed?.length > 0 && (
          <div className="mt-7 flex flex-wrap gap-2 border-t border-white/5 pt-6">
            {p.technologiesUsed.map((t) => (
              <span
                key={t}
                className={`chip ${t === activeTech ? 'border-led-400/50 text-led-300' : ''}`}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
