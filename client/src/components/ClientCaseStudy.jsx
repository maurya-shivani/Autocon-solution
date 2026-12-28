import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, ClipboardList, Lightbulb, MapPin } from 'lucide-react';
import SmartImage from './SmartImage';
import ServiceIcon from './ServiceIcon';
import SampleBadge from './SampleBadge';
import { getProjectImage } from '../config/images';

/*
 * A client project on the industry page: who the client is, what they needed (requirement),
 * what we delivered (solution) and the services provided. Edited in Admin > Projects.
 * Projects without a requirement/solution fall back to their description.
 * `reverse` puts the photo on the right (alternating rows on large screens).
 */
export default function ClientCaseStudy({ project: p, reverse = false }) {
  const image = getProjectImage(p);
  const services = (p.services || []).filter((s) => s && s.title);
  const solution = p.solution || (!p.requirement ? p.summary : '');
  const meta = [
    p.location && { icon: MapPin, text: p.location },
    p.completionYear && { icon: CalendarDays, text: `Completed ${p.completionYear}` },
  ].filter(Boolean);

  return (
    <article className="card group grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Link
        to={`/projects/${p._id}`}
        className={`relative block p-3 lg:pr-0 ${reverse ? 'lg:order-2 lg:pr-3 lg:pl-0' : ''}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <SmartImage
          src={image.src}
          alt={image.representative ? `Representative image for ${p.title}` : p.title}
          className="aspect-[16/10] h-full lg:aspect-auto lg:min-h-80"
        >
          {p.isSample ? (
            <SampleBadge className="absolute top-3 right-3" />
          ) : image.representative && (
            <span className="absolute top-3 right-3 rounded-md border border-white/10 bg-ink-950/70 px-2 py-1 text-[10px] text-slate-300 backdrop-blur-sm">
              Representative image
            </span>
          )}
        </SmartImage>
      </Link>

      <div className="flex flex-col p-6 sm:p-8">
        <span className="text-[10px] font-semibold tracking-[0.25em] text-brand-400 uppercase">
          {p.isSample ? 'Sample project' : 'Client project'}
        </span>
        <h3 className="mt-2 text-2xl leading-tight font-semibold sm:text-3xl">
          <Link to={`/projects/${p._id}`} className="hover:text-brand-300">{p.clientName || p.title}</Link>
        </h3>
        {p.clientName && p.clientName !== p.title && <p className="mt-1 text-sm text-slate-400">{p.title}</p>}
        {meta.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
            {meta.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-led-400" /> {text}
              </li>
            ))}
          </ul>
        )}

        {(p.requirement || solution) && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {p.requirement && (
              <Block icon={ClipboardList} title="Client requirement" tone="border-amber-400/20 bg-amber-400/[0.04] text-amber-300">
                {p.requirement}
              </Block>
            )}
            {solution && (
              <Block
                icon={Lightbulb}
                title="Our solution"
                tone="border-led-400/25 bg-led-400/[0.05] text-led-300"
                className={p.requirement ? '' : 'sm:col-span-2'}
              >
                {solution}
              </Block>
            )}
          </div>
        )}

        {services.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-400 uppercase">Services provided</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {services.map((s) => (
                <li key={s._id}>
                  <Link to={`/services/${s.slug}`} className="chip gap-1.5 transition hover:border-brand-400/50 hover:text-brand-200">
                    <ServiceIcon name={s.iconName} className="h-3.5 w-3.5 text-led-400" /> {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto pt-7">
          <Link to={`/projects/${p._id}`} className="btn-ghost btn-sm">
            View Project Details <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Block({ icon: Icon, title, tone, className = '', children }) {
  return (
    <div className={`rounded-2xl border p-4 ${tone} ${className}`}>
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
        <Icon className="h-4 w-4" /> {title}
      </p>
      <p className="mt-2.5 text-sm leading-relaxed whitespace-pre-line text-slate-300">{children}</p>
    </div>
  );
}
