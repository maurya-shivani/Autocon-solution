import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import SmartImage from './SmartImage';
import ServiceIcon from './ServiceIcon';
import SampleBadge from './SampleBadge';
import { getProjectImage } from '../config/images';
import { useIndustries } from '../context/Industries';

/** Project card for "Related Client Projects": client, location, industry and the services provided. */
export default function ClientProjectCard({ project: p }) {
  const image = getProjectImage(p);
  const { getIndustry } = useIndustries();
  const industry = getIndustry(p.industry);
  const services = (p.services || []).filter((s) => s && s.title);
  const shown = services.slice(0, 5);

  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link to={`/projects/${p._id}`} className="block p-3 pb-0" tabIndex={-1} aria-hidden="true">
        <SmartImage
          src={image.src}
          alt={image.representative ? `Representative image for ${p.title}` : p.title}
          className="aspect-[16/10]"
        >
          <div className="flex h-full flex-col justify-between p-4">
            <div className="flex items-start justify-between gap-2">
              {industry && (
                <span className="rounded-full border border-white/15 bg-ink-950/60 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-white/90 uppercase backdrop-blur-sm">
                  {industry.name}
                </span>
              )}
              {p.isSample ? (
                <SampleBadge className="ml-auto" />
              ) : image.representative && (
                <span className="ml-auto rounded-md border border-white/10 bg-ink-950/70 px-2 py-1 text-[10px] text-slate-300 backdrop-blur-sm">
                  Representative image
                </span>
              )}
            </div>
            {p.location && (
              <span className="flex items-center gap-1.5 text-xs text-slate-200 drop-shadow">
                <MapPin className="h-3.5 w-3.5 text-led-300" /> {p.location}
              </span>
            )}
          </div>
        </SmartImage>
      </Link>

      <div className="flex flex-1 flex-col p-6 pt-5">
        <h3 className="text-2xl leading-tight font-semibold">
          <Link to={`/projects/${p._id}`} className="hover:text-brand-300">{p.clientName || p.title}</Link>
        </h3>
        {p.clientName && p.clientName !== p.title && <p className="mt-1 text-sm text-slate-500">{p.title}</p>}

        {services.length > 0 && (
          <div className="mt-5">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-400 uppercase">Services provided</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {shown.map((s) => (
                <li key={s._id} className="chip gap-1.5">
                  <ServiceIcon name={s.iconName} className="h-3.5 w-3.5 text-led-400" /> {s.title}
                </li>
              ))}
              {services.length > shown.length && <li className="chip">+{services.length - shown.length} more</li>}
            </ul>
          </div>
        )}

        <div className="mt-auto pt-6">
          <Link to={`/projects/${p._id}`} className="btn-ghost btn-sm">
            View Project Details <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
