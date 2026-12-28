import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Building2, CalendarCheck, CalendarDays, Check, ChevronRight, ClipboardList, Cpu, Home, Lightbulb, MapPin, User } from 'lucide-react';
import ClientProjectCard from '../components/ClientProjectCard';
import SampleBadge from '../components/SampleBadge';
import ServiceIcon from '../components/ServiceIcon';
import SmartImage from '../components/SmartImage';
import { ErrorState, Spinner } from '../components/Status';
import { getProjectImage, resolveMediaUrl } from '../config/images';
import { useIndustries } from '../context/Industries';
import { useSite } from '../context/SiteSettings';
import useFetch from '../lib/useFetch';
import usePageMeta from '../lib/usePageMeta';

export default function ProjectDetail() {
  const { id } = useParams();
  const { data: project, loading, error, reload } = useFetch(`/projects/${encodeURIComponent(id)}`);

  if (loading) return <div className="pt-40"><Spinner label="Loading project…" /></div>;
  if (error || !project) {
    return (
      <div className="container-x pt-40 pb-24">
        <ErrorState message={error || 'Project not found.'} onRetry={reload} />
        <div className="mt-6 text-center">
          <Link to="/projects" className="btn-ghost btn-sm"><ArrowLeft className="h-4 w-4" /> All case studies</Link>
        </div>
      </div>
    );
  }
  return <ProjectPage key={project._id} project={project} />;
}

function ProjectPage({ project: p }) {
  const SITE = useSite();
  const { getIndustry } = useIndustries();
  const industry = getIndustry(p.industry);
  const services = (p.services || []).filter((s) => s && s.title);
  const cover = getProjectImage(p);
  const photos = [cover.src, ...(p.gallery || []).filter(Boolean).map(resolveMediaUrl)];
  const [active, setActive] = useState(0);
  const { data: related } = useFetch(industry ? `/projects?industry=${industry.slug}` : null, []);
  const others = (related || []).filter((r) => r._id !== p._id).slice(0, 3);

  usePageMeta(
    `${p.title} | ${industry ? `${industry.name} ` : ''}Case Study | ${SITE.name}`,
    p.summary ? p.summary.slice(0, 160) : `${p.title}: a ${SITE.name} automation project${p.location ? ` in ${p.location}` : ''}.`
  );

  const back = industry
    ? { to: `/industries/${industry.slug}`, label: industry.name }
    : { to: '/projects', label: 'Case Studies' };

  const facts = [
    p.clientName && { icon: User, label: 'Client', value: p.clientName },
    industry && { icon: Building2, label: 'Industry', value: industry.name, to: `/industries/${industry.slug}` },
    p.location && { icon: MapPin, label: 'Location', value: p.location },
    p.propertyType && { icon: Home, label: 'Property', value: p.propertyType },
    p.completionYear && { icon: CalendarDays, label: 'Completed', value: p.completionYear },
    p.deviceCount > 0 && { icon: Cpu, label: 'Connected devices', value: `${p.deviceCount}+` },
  ].filter(Boolean);

  // "Enquire about a similar solution": pre-ticks the same services on the contact form.
  const enquiry = new URLSearchParams();
  if (industry) enquiry.set('industry', industry.slug);
  services.forEach((s) => enquiry.append('service', s.title));
  enquiry.set('project', p.title);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5 pt-36 pb-12 sm:pt-44">
        <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-led-500/10 blur-3xl" />
        <div className="container-x relative animate-fade-up">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <Link to="/" className="hover:text-brand-300">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to={back.to} className="hover:text-brand-300">{back.label}</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-200">{p.title}</span>
          </nav>
          <span className="eyebrow mt-8">{industry ? industry.name : p.propertyType || 'Case Study'}</span>
          <h1 className="heading mt-4 max-w-4xl sm:text-6xl">{p.title}</h1>
          {p.clientName && <p className="mt-3 text-slate-400">Client: <span className="text-slate-200">{p.clientName}</span></p>}
          {p.isSample && (
            <p className="mt-5 flex max-w-2xl flex-wrap items-center gap-3 text-sm text-slate-400">
              <SampleBadge /> An example of the kind of project we deliver, not a named client.
            </p>
          )}
        </div>
      </section>

      <section className="section pt-12">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            {/* Photos */}
            <SmartImage
              src={photos[active]}
              alt={cover.representative && active === 0 ? `Representative image for ${p.title}` : p.title}
              overlay="none"
              className="aspect-[16/10] shadow-[0_30px_80px_-40px_rgba(0,160,227,0.45)]"
              priority
            >
              {cover.representative && active === 0 && (
                <span className="absolute top-3 right-3 rounded-md border border-white/10 bg-ink-950/70 px-2 py-1 text-[10px] text-slate-300 backdrop-blur-sm">
                  Representative image
                </span>
              )}
            </SmartImage>
            {photos.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
                {photos.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-pressed={active === i}
                    className={`overflow-hidden rounded-lg border-2 transition ${active === i ? 'border-brand-400' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <SmartImage src={src} alt="" overlay="none" rounded="rounded-md" className="aspect-square" />
                  </button>
                ))}
              </div>
            )}

            {p.summary && (
              <>
                <h2 className="mt-12 text-3xl font-semibold">Overview</h2>
                <p className="mt-5 text-base leading-loose whitespace-pre-line text-slate-300">{p.summary}</p>
              </>
            )}

            {/* Case study: what the client needed and what we delivered */}
            {(p.requirement || p.solution) && (
              <div className="mt-12 grid gap-4 sm:grid-cols-2">
                {p.requirement && (
                  <div className={`rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-6 ${p.solution ? '' : 'sm:col-span-2'}`}>
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-amber-300">
                      <ClipboardList className="h-5 w-5" /> Client requirement
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-300">{p.requirement}</p>
                  </div>
                )}
                {p.solution && (
                  <div className={`rounded-2xl border border-led-400/25 bg-led-400/[0.05] p-6 ${p.requirement ? '' : 'sm:col-span-2'}`}>
                    <h2 className="flex items-center gap-2 text-xl font-semibold text-led-300">
                      <Lightbulb className="h-5 w-5" /> Our solution
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-slate-300">{p.solution}</p>
                  </div>
                )}
              </div>
            )}

            {/* Services provided to this client */}
            {services.length > 0 && (
              <>
                <h2 className="mt-14 text-3xl font-semibold">Services provided</h2>
                <p className="mt-2 text-sm text-slate-400">The solutions we designed, installed and programmed for this client.</p>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {services.map((s) => (
                    <li key={s._id}>
                      <Link to={`/services/${s.slug}`} className="card card-hover group flex h-full items-start gap-4 p-5">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-brand-500/30 bg-brand-500/5 text-brand-400 transition group-hover:text-led-300">
                          <ServiceIcon name={s.iconName} className="h-5 w-5" strokeWidth={1.6} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 font-semibold text-slate-100 group-hover:text-brand-300">
                            {s.title} <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                          </span>
                          {s.shortDesc && <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-400">{s.shortDesc}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {p.highlights?.length > 0 && (
              <>
                <h2 className="mt-14 text-3xl font-semibold">Highlights</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 text-sm text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-led-400" /> {h}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            {facts.length > 0 && (
              <div className="card p-6">
                <h3 className="font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">Project details</h3>
                <dl className="mt-4 divide-y divide-white/5 text-sm">
                  {facts.map(({ icon: Icon, label, value, to }) => (
                    <div key={label} className="flex items-start justify-between gap-4 py-3">
                      <dt className="flex items-center gap-2 text-slate-500"><Icon className="h-4 w-4 text-brand-400" /> {label}</dt>
                      <dd className="text-right text-slate-200">
                        {to ? <Link to={to} className="hover:text-brand-300">{value}</Link> : value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {p.technologiesUsed?.length > 0 && (
              <div className="card p-6">
                <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">
                  <Cpu className="h-4 w-4" /> Technologies
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.technologiesUsed.map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
              </div>
            )}

            <div className="card relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-brand-500/20 blur-2xl" />
              <h3 className="relative text-2xl font-semibold">Want something similar?</h3>
              <p className="relative mt-2 text-sm text-slate-400">
                Get a site visit and a detailed BOQ for the same solutions in your own space.
              </p>
              <Link to={`/contact?${enquiry.toString()}`} className="btn-brand relative mt-5 w-full">
                <CalendarCheck className="h-4 w-4" /> Enquire About Similar Solutions
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section border-t border-white/5 bg-ink-950/40">
          <div className="container-x">
            <h2 className="heading mb-10 text-3xl sm:text-4xl">More {industry.name.toLowerCase()} projects</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {others.map((r) => <ClientProjectCard key={r._id} project={r} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
