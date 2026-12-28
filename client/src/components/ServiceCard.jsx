import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { getServiceImage } from '../config/images';

// How many "What's included" points the card lists; the service page shows them all.
const CARD_FEATURES = 3;

/*
 * Service card in the same style as the Find Your Space cards: a large photo with the open arrow
 * at the top right and the category at the bottom, then the name, a short description and the
 * main things included. `index` is accepted for older callers and no longer shown.
 */
// eslint-disable-next-line no-unused-vars
export default function ServiceCard({ service, index, showCategory = true }) {
  const features = (service.features || []).slice(0, CARD_FEATURES);

  return (
    <Link
      to={`/services/${service.slug}`}
      className="card group relative flex h-full flex-col overflow-hidden p-1.5 transition duration-500 hover:-translate-y-1.5 hover:border-led-400/40 hover:shadow-[0_24px_60px_-20px_rgba(62,227,245,0.35)]"
    >
      <div className="relative h-60 shrink-0 overflow-hidden rounded-[0.85rem] bg-ink-850">
        <img
          src={getServiceImage(service)}
          alt={service.title}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/30" />

        {/* Open arrow */}
        <span className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-ink-950/60 text-white backdrop-blur-md transition duration-500 group-hover:-rotate-45 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-led-400 group-hover:to-brand-500 group-hover:text-ink-950">
          <ArrowRight className="h-4 w-4" />
        </span>

        {/* Home or Commercial */}
        {showCategory && service.category && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-led-400/40 bg-ink-950/75 px-3 py-1 text-[11px] font-semibold text-led-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-led-400" />
            {service.category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
        <h3 className="text-[1.3rem] leading-tight font-semibold text-white">{service.title}</h3>
        {service.shortDesc && <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-slate-400">{service.shortDesc}</p>}

        {features.length > 0 && (
          <ul className="mt-4 space-y-2">
            {features.map((f, k) => (
              <li key={`${k}-${f}`} className="flex items-start gap-2 text-[13px] leading-5 text-slate-200">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-led-400" strokeWidth={1.8} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
