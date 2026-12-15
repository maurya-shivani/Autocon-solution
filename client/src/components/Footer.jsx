import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { CORE_SERVICES } from '../config/site';
import { useSite } from '../context/SiteSettings';

export default function Footer() {
  const SITE = useSite();
  return (
    <footer className="relative border-t border-white/5 bg-ink-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <Logo size="lg" />
          <p className="text-sm font-medium text-steel-300">{SITE.tagline}</p>
          <p className="text-sm leading-relaxed text-slate-400">
            {SITE.subTagline}. We design, install, program and support intelligent systems for homes, offices and
            venues from our base in {SITE.city}.
          </p>
          <Link to="/contact" className="btn-brand btn-sm">
            Book Site Visit <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div>
          <h3 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">Solutions</h3>
          <ul className="space-y-2.5 text-sm">
            {CORE_SERVICES.map(({ label, slug }) => (
              <li key={slug}>
                <Link to={`/services/${slug}`} className="text-slate-400 transition hover:text-brand-300">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/services" className="text-slate-400 transition hover:text-brand-300">
                All Services
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">Company</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/projects" className="text-slate-400 hover:text-brand-300">Case Studies</Link></li>
            <li><Link to="/services" className="text-slate-400 hover:text-brand-300">All Services</Link></li>
            <li><Link to="/contact" className="text-slate-400 hover:text-brand-300">Request a BOQ</Link></li>
            <li><Link to="/admin/login" className="text-slate-400 hover:text-brand-300">Admin</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-brand-400 uppercase">Contact</h3>
          <ul className="space-y-4 text-sm text-slate-400">
            {SITE.offices.map((o, i) => (
              <li key={i} className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <address className="not-italic">
                  {SITE.offices.length > 1 && o.label && <span className="block font-medium text-slate-300">{o.label}</span>}
                  {o.address}
                </address>
              </li>
            ))}
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span className="flex flex-col gap-1">
                {SITE.phones.map((p) => (
                  <a key={p.href} href={p.href} className="hover:text-brand-300">{p.label}</a>
                ))}
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a href={`mailto:${SITE.email}`} className="break-all hover:text-brand-300">{SITE.email}</a>
            </li>
            <li className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />{SITE.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} {SITE.name}, {SITE.city}. All rights reserved.</p>
          <p>Home Automation · Audio-Video · Home Theater · Conference Rooms · Amphitheaters</p>
        </div>
      </div>
    </footer>
  );
}
