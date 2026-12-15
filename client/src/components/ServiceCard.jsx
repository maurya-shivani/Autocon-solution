import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ServiceIcon from './ServiceIcon';
import SmartImage from './SmartImage';
import { getServiceImage } from '../config/images';

export default function ServiceCard({ service, index }) {
  return (
    <Link
      to={`/services/${service.slug}`}
      className="card card-hover group relative flex h-full flex-col overflow-hidden"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 z-10 h-40 w-40 rounded-full bg-brand-500/0 blur-3xl transition duration-700 group-hover:bg-brand-500/15" />

      {/* Cover image: zooms gently on hover; the gradient keeps the labels readable */}
      <div className="p-3 pb-0">
        <SmartImage src={getServiceImage(service)} alt={service.title} className="aspect-[16/10]">
          <div className="flex h-full flex-col justify-between p-4">
            <div className="flex items-start justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-ink-950/60 text-brand-300 backdrop-blur-sm transition group-hover:border-led-400/50 group-hover:text-led-300">
                <ServiceIcon name={service.iconName} className="h-5 w-5" strokeWidth={1.6} />
              </span>
              {index !== undefined && (
                <span className="font-display text-2xl font-semibold text-white/70 drop-shadow">
                  {String(index + 1).padStart(2, '0')}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold tracking-[0.25em] text-white/85 uppercase drop-shadow">
              {service.category}
            </span>
          </div>
        </SmartImage>
      </div>

      <div className="flex flex-1 flex-col p-7 pt-5">
        <h3 className="text-2xl font-semibold">{service.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{service.shortDesc}</p>
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-400 transition group-hover:gap-2.5">
          Explore <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
