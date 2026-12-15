import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import ServiceCard from '../components/ServiceCard';
import { EmptyState, ErrorState, Spinner } from '../components/Status';
import useFetch from '../lib/useFetch';

const TABS = ['All', 'Home', 'Commercial'];

export default function Services() {
  const { data: services, loading, error, reload } = useFetch('/services', []);
  const [tab, setTab] = useState('All');
  const shown = tab === 'All' ? services : services.filter((s) => s.category === tab);

  return (
    <>
      <PageHeader eyebrow="Our Services" title="Intelligent systems, engineered as one.">
        Every service below can stand alone or integrate with the rest. Lighting, climate, shading, security and AV all
        respond to the same scenes, schedules and app.
      </PageHeader>

      <section className="section pt-12">
        <div className="container-x">
          <div className="mb-10 inline-flex rounded-full border border-white/10 bg-ink-950/60 p-1" role="tablist">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-5 py-2 text-sm transition ${
                  tab === t ? 'bg-brand-500 font-semibold text-ink-950' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {t === 'All' ? 'All Services' : `${t}`}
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
    </>
  );
}
