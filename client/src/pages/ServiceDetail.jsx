import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Check, Cpu } from 'lucide-react';
import ServiceIcon from '../components/ServiceIcon';
import ServiceCard from '../components/ServiceCard';
import SmartImage from '../components/SmartImage';
import { getServiceImage } from '../config/images';
import { ErrorState, Spinner } from '../components/Status';
import useFetch from '../lib/useFetch';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: service, loading, error, reload } = useFetch(`/services/${encodeURIComponent(slug)}`);
  const { data: all } = useFetch('/services', []);

  if (loading) return <div className="pt-40"><Spinner label="Loading service…" /></div>;
  if (error || !service) {
    return (
      <div className="container-x pt-40 pb-24">
        <ErrorState message={error || 'Service not found.'} onRetry={reload} />
        <div className="mt-6 text-center">
          <Link to="/services" className="btn-ghost btn-sm"><ArrowLeft className="h-4 w-4" /> All services</Link>
        </div>
      </div>
    );
  }

  const related = all.filter((s) => s.category === service.category && s._id !== service._id).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/5 pt-36 pb-16 sm:pt-44">
        <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-led-500/10 blur-3xl" />
        <div className="pointer-events-none absolute top-10 -left-24 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="container-x relative animate-fade-up">
          <Link to="/services" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-brand-300">
            <ArrowLeft className="h-4 w-4" /> All services
          </Link>
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-brand-500/30 bg-brand-500/5 text-brand-400 shadow-[0_0_40px_-10px_rgba(0,160,227,0.6)]">
              <ServiceIcon name={service.iconName} className="h-10 w-10" strokeWidth={1.3} />
            </span>
            <div>
              <span className="eyebrow">{service.category} Automation</span>
              <h1 className="heading mt-3 sm:text-6xl">{service.title}</h1>
              <p className="lead mt-4 max-w-2xl">{service.shortDesc}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_360px]">
          <div>
            <SmartImage
              src={getServiceImage(service)}
              alt={service.title}
              className="group mb-12 aspect-[16/9] shadow-[0_30px_80px_-40px_rgba(0,160,227,0.45)]"
              priority
            />
            <h2 className="text-3xl font-semibold">Overview</h2>
            <p className="mt-5 text-base leading-loose whitespace-pre-line text-slate-300">
              {service.fullDesc || service.shortDesc}
            </p>

            {service.features?.length > 0 && (
              <>
                <h2 className="mt-14 text-3xl font-semibold">What's included</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {service.features.map((f) => (
                    <li key={f} className="card flex gap-3 p-5 text-sm text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-led-400" />
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            {service.technologies?.length > 0 && (
              <div className="card p-6">
                <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">
                  <Cpu className="h-4 w-4" /> Technologies
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {service.technologies.map((t) => (
                    <span key={t} className="chip">{t}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="card relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-brand-500/20 blur-2xl" />
              <h3 className="relative text-2xl font-semibold">Planning your project?</h3>
              <p className="relative mt-2 text-sm text-slate-400">
                Get a site visit and a detailed BOQ for {service.title} in your property.
              </p>
              <Link
                to={`/contact?service=${encodeURIComponent(service.title)}`}
                className="btn-brand relative mt-5 w-full"
              >
                <CalendarCheck className="h-4 w-4" /> Request Site Visit
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section border-t border-white/5 bg-ink-950/40">
          <div className="container-x">
            <h2 className="heading mb-10 text-3xl sm:text-4xl">Related {service.category.toLowerCase()} services</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((s) => (
                <ServiceCard key={s._id} service={s} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
