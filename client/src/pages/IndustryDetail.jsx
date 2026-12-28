import { Link, Navigate, NavLink, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, CalendarCheck, Check, ChevronRight } from 'lucide-react';
import ServiceIcon from '../components/ServiceIcon';
import ClientCaseStudy from '../components/ClientCaseStudy';
import SmartImage from '../components/SmartImage';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { useIndustries } from '../context/Industries';
import { useSite } from '../context/SiteSettings';
import useFetch from '../lib/useFetch';
import usePageMeta from '../lib/usePageMeta';
import NotFound from './NotFound';

// Old industry page addresses -> their new address.
const RENAMED = { hospitality: 'hospitals' };

export default function IndustryDetail() {
  const { slug } = useParams();
  const { getIndustry, ready } = useIndustries(); // Admin > Find Your Space
  // Wait for the saved industries before showing a page: shows the latest content, and
  // industries added in the admin panel don't flash "not found".
  if (!ready) return <div className="pt-40"><Spinner label="Loading…" /></div>;
  const industry = getIndustry(slug);
  // The old "Hospitality" page became "Hospitals & Healthcare": send old links to the new page.
  if (!industry && RENAMED[slug] && getIndustry(RENAMED[slug])) return <Navigate to={`/industries/${RENAMED[slug]}`} replace />;
  if (!industry) return <NotFound />;
  // key: a fresh page (and fresh data) when switching between industries
  return <IndustryPage key={industry.slug} industry={industry} />;
}

function IndustryPage({ industry }) {
  const SITE = useSite();
  const { industries } = useIndustries();
  const projects = useFetch(`/projects?industry=${industry.slug}`, []);

  usePageMeta(
    `${industry.name} Automation Solutions | ${SITE.name}`,
    `${industry.name}: ${industry.description || industry.tagline || ''} Smart automation, AV and security by ${SITE.name}, ${SITE.city}.`
  );

  return (
    <>
      {/* A. INDUSTRY BANNER */}
      <section className="relative overflow-hidden border-b border-white/5 pt-28">
        <div className="absolute inset-0">
          <SmartImage src={industry.image || industry.slides[0]?.image} alt={industry.name} overlay="none" rounded="rounded-none" className="h-full" priority />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/30" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-ink-950/60" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-px w-2/5 bg-gradient-to-r from-brand-400/70 to-transparent shadow-[0_0_12px_rgba(31,176,236,0.8)]" />

        <div className="container-x relative animate-fade-up py-16 sm:py-24">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <Link to="/" className="hover:text-brand-300">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/#find-your-space" className="hover:text-brand-300">Find Your Space</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-200">{industry.name}</span>
          </nav>

          <span className="eyebrow mt-8">Find Your Space</span>
          <h1 className="heading mt-4 max-w-3xl sm:text-6xl lg:text-7xl">{industry.name}</h1>
          {industry.tagline && <p className="mt-3 text-lg font-medium text-led-300">{industry.tagline}</p>}
          {industry.intro && <p className="lead mt-4 max-w-2xl whitespace-pre-line text-slate-300">{industry.intro}</p>}

          {/* Service groups at a glance (jump to "What We Provide") */}
          <ul className="mt-8 flex max-w-3xl flex-wrap gap-2">
            {industry.groups.map(({ title, iconName, items }, k) => (
              <li key={`${k}-${title}`}>
                <a
                  href="#what-we-provide"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-950/60 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-sm transition hover:border-led-400/50 hover:text-led-300"
                >
                  <ServiceIcon name={iconName} className="h-3.5 w-3.5 text-led-400" /> {title}
                  <span className="text-slate-500">· {items.length}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-4">
            {industry.groups.length > 0 && (
              <a href="#what-we-provide" className="btn-brand">
                See What We Provide <ArrowDown className="h-4 w-4" />
              </a>
            )}
            <Link to={`/contact?industry=${industry.slug}`} className="btn-ghost">
              <CalendarCheck className="h-4 w-4" /> Enquire Now
            </Link>
          </div>
        </div>
      </section>

      {/* Switch industry without going back to the homepage */}
      <div className="sticky top-[4.5rem] z-30 border-b border-white/5 bg-ink-950/85 backdrop-blur-xl lg:top-[6.5rem]">
        <nav className="container-x flex gap-2 overflow-x-auto py-3" aria-label="Industries">
          {industries.map((i) => (
            <NavLink
              key={i.slug}
              to={`/industries/${i.slug}`}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs whitespace-nowrap transition ${
                  isActive
                    ? 'border-led-400/60 bg-led-400/10 text-led-300 shadow-[0_0_16px_-4px_rgba(62,227,245,0.6)]'
                    : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-100'
                }`
              }
            >
              <ServiceIcon name={i.iconName} className="h-3.5 w-3.5" strokeWidth={1.8} /> {i.name}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* B1. WHAT WE PROVIDE: every service for this industry, grouped (Admin > Find Your Space) */}
      {industry.groups.length > 0 && (
      <section id="what-we-provide" className="section scroll-mt-32">
        <div className="container-x">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">What We Provide</span>
              <h2 className="heading mt-4">Our services for {industry.name.toLowerCase()}.</h2>
              <p className="lead mt-4">We consult, install and service every system listed below.</p>
            </div>
            <Link to={`/contact?industry=${industry.slug}`} className="btn-ghost self-start md:self-auto">
              <CalendarCheck className="h-4 w-4" /> Ask about a service
            </Link>
          </div>
          <div className={`grid gap-5 sm:grid-cols-2 ${industry.groups.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {industry.groups.map(({ title, iconName, items, image }, k) => (
              <div key={`${k}-${title}`} className="card card-hover group relative overflow-hidden p-2">
                {/* Photo of this service group */}
                {image && (
                  <SmartImage src={image} alt={`${title}: ${items.slice(0, 3).join(', ')}`} rounded="rounded-xl" className="aspect-[16/10]">
                    <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-ink-950/70 text-led-300 shadow-[0_0_24px_-8px_rgba(62,227,245,0.6)] backdrop-blur-md">
                      <ServiceIcon name={iconName} className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                  </SmartImage>
                )}
                <div className="px-4 pt-5 pb-4">
                  {!image && (
                    <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-brand-500/30 bg-brand-500/5 text-led-300">
                      <ServiceIcon name={iconName} className="h-6 w-6" strokeWidth={1.6} />
                    </span>
                  )}
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {items.map((item, j) => (
                      <li key={`${j}-${item}`} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-led-400" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* C. CLIENT PROJECTS: what each client needed and the solution we provided (Admin > Projects) */}
      <section id="client-projects" className="section scroll-mt-32 border-t border-white/5 bg-ink-950/40">
        <div className="container-x">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">Client Projects</span>
              <h2 className="heading mt-4">What our clients needed, and what we delivered.</h2>
              <p className="lead mt-4">Each project shows the client's requirement, our solution and the services we provided.</p>
            </div>
            <Link to="/projects" className="btn-ghost self-start md:self-auto">All case studies</Link>
          </div>
          {projects.loading ? (
            <Spinner label="Loading projects…" />
          ) : projects.error ? (
            <ErrorState message={projects.error} onRetry={projects.reload} />
          ) : projects.data.length === 0 ? (
            <EmptyState>
              {industry.name} case studies are coming soon.{' '}
              <Link to="/projects" className="text-brand-300 hover:underline">Browse all our projects</Link>.
            </EmptyState>
          ) : (
            <div className="space-y-6">
              {projects.data.map((p, i) => (
                <ClientCaseStudy key={p._id} project={p} reverse={i % 2 === 1} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ENQUIRE */}
      <section className="section">
        <div className="container-x">
          <div className="card relative overflow-hidden px-8 py-14 text-center sm:px-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/15 blur-3xl" />
            <span className="eyebrow justify-center">{industry.name}</span>
            <h2 className="heading relative mx-auto mt-4 max-w-2xl">Planning a similar space?</h2>
            <p className="lead relative mx-auto mt-4 max-w-xl">
              Book a site visit and get a system design and itemised BOQ tailored to your {industry.name.toLowerCase()} project.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <Link to={`/contact?industry=${industry.slug}`} className="btn-brand">
                <CalendarCheck className="h-4 w-4" /> Enquire About Similar Solutions
              </Link>
              <Link to="/#find-your-space" className="btn-ghost">
                <ArrowLeft className="h-4 w-4" /> Other industries
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
