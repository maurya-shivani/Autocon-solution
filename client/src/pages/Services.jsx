import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ServiceCard from '../components/ServiceCard';
import ServiceIcon from '../components/ServiceIcon';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import { useIndustries } from '../context/Industries';
import useFetch from '../lib/useFetch';

const TABS = ['All', 'Home', 'Commercial'];

export default function Services() {
  const { data: services, loading, error, reload } = useFetch('/services', []);
  const { industries } = useIndustries(); // Admin > Find Your Space
  const [tab, setTab] = useState('All');
  const shown = tab === 'All' ? services : services.filter((s) => s.category === tab);
  const countFor = (t) => (t === 'All' ? services.length : services.filter((s) => s.category === t).length);

  return (
    <>
      <PageHeader eyebrow="Our Services" title="Intelligent systems, engineered as one.">
        Every service below can stand alone or integrate with the rest. Lighting, climate, shading, security and AV all
        respond to the same scenes, schedules and app.
      </PageHeader>

      <section className="section pt-12">
        <div className="container-x">
          <div className="mb-10 inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-ink-950/60 p-1" role="tablist">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`shrink-0 rounded-full px-5 py-2 text-sm transition ${
                  tab === t ? 'bg-brand-500 font-semibold text-ink-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {t === 'All' ? 'All Services' : t}
                {!loading && !error && <span className={`ml-1.5 ${tab === t ? 'text-ink-950/70' : 'text-slate-500'}`}>{countFor(t)}</span>}
              </button>
            ))}
          </div>

          {loading ? (
            <Spinner label="Loading services…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : shown.length === 0 ? (
            <EmptyState>No services in this category yet.</EmptyState>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((s, i) => (
                <ServiceCard key={s._id} service={s} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Find Your Space: the same services, grouped by the kind of property */}
      {industries.length > 0 && (
        <section className="section border-t border-white/5 bg-ink-950/40">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="eyebrow">Find Your Space</span>
                <h2 className="heading mt-4">Not sure what you need? Start with your space.</h2>
                <p className="lead mt-4">See what we provide for your kind of property, with client projects and the solutions we delivered.</p>
              </div>
              <Link to="/contact" className="btn-brand self-start md:self-auto">
                <CalendarCheck className="h-4 w-4" /> Book Site Visit
              </Link>
            </div>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {industries.map((ind) => (
                <li key={ind.slug}>
                  <Link
                    to={`/industries/${ind.slug}`}
                    className="card group flex h-full items-center gap-4 p-5 transition duration-500 hover:-translate-y-1 hover:border-led-400/40"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-brand-500/30 bg-brand-500/5 text-brand-300 transition group-hover:text-led-300">
                      <ServiceIcon name={ind.iconName} className="h-6 w-6" strokeWidth={1.5} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-white">{ind.name}</span>
                      {ind.tagline && <span className="mt-0.5 line-clamp-1 block text-[13px] text-slate-400">{ind.tagline}</span>}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-led-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
