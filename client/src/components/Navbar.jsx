import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarCheck, Menu, Phone, X } from 'lucide-react';
import Logo from './Logo';
import { useSite } from '../context/SiteSettings';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Case Studies' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const SITE = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `relative py-2 text-sm tracking-wide transition hover:text-brand-300 ${
      isActive ? 'text-brand-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-brand-400' : 'text-slate-300'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${
        scrolled || open ? 'border-b border-white/5 bg-ink-950/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="hidden border-b border-white/5 bg-ink-950/60 text-xs text-slate-500 lg:block">
        <div className="container-x flex h-8 items-center justify-between">
          <span>
            <span className="text-steel-300">{SITE.tagline}</span> · {SITE.subTagline}
          </span>
          <span className="flex items-center gap-4">
            {SITE.phones.map((p) => (
              <a key={p.href} href={p.href} className="flex items-center gap-1.5 hover:text-brand-300">
                <Phone className="h-3 w-3" /> {p.label}
              </a>
            ))}
          </span>
        </div>
      </div>

      <nav className="container-x flex h-18 items-center justify-between gap-4 py-3" aria-label="Main">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link to="/contact" className="btn-brand btn-sm hidden sm:inline-flex">
            <CalendarCheck className="h-4 w-4" /> Book Site Visit
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-200 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/5 md:hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-sm ${isActive ? 'bg-white/5 text-brand-300' : 'text-slate-300'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link to="/contact" className="btn-brand mt-2">
              <CalendarCheck className="h-4 w-4" /> Book Site Visit
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
