import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ServiceIcon from '../components/ServiceIcon';
import ProductSlides from '../components/ProductSlides';
import { EmptyState } from '../components/Status';
import { getProductSlides } from '../config/images';
import { useIndustries } from '../context/Industries';

// The actual products we provide for one space, in photo cards (Admin > Find Your Space > groups).
function ProductGroups({ groups }) {
  return (
    <div className={`grid gap-5 sm:grid-cols-2 ${groups.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {groups.map(({ title, iconName, items, image }, k) => {
        const slides = getProductSlides(items, image);
        return (
          <div key={`${k}-${title}`} className="card overflow-hidden p-2">
            {slides.length > 0 && (
              // Keyed by its photos, so it starts from the first one when the tab or content changes.
              <ProductSlides key={slides.map((s) => s.image).join()} slides={slides} title={title} iconName={iconName} index={k} />
            )}
            <div className="px-4 pt-5 pb-4">
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <ul className="mt-3 space-y-2">
                {items.map((item, j) => (
                  <li key={`${j}-${item}`} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-led-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/*
 * "All Services": every device / product from all spaces (Admin > Find Your Space), without duplicates,
 * sorted into categories a visitor recognises. The first category whose pattern matches a product wins;
 * anything new that matches none goes under "More Solutions", so nothing added in the admin is lost.
 */
const CATEGORIES = [
  { title: 'Signature Mechanisms', iconName: 'Sparkles', image: '/images/industries/luxury-residences/signature-features.jpg', match: /mechanism|fibre optic/i },
  { title: 'Security & Access', iconName: 'ShieldCheck', image: '/images/services/security-cctv.jpg', match: /secur|surveil|cctv|door phone|lock|access|entry/i },
  { title: 'Meeting Rooms & Classrooms', iconName: 'Presentation', image: '/images/services/conference-room.jpg', match: /conference|board room|meeting|classroom|interactive panel|podium/i },
  { title: 'Auditoriums & PA', iconName: 'Theater', image: '/images/services/amphitheater.jpg', match: /auditor|amphithe|professional audio|\bpa\b|paging/i },
  { title: 'Displays & Signage', iconName: 'MonitorSmartphone', image: '/images/industries/hospitals/reception-signage.jpg', match: /signage|token|queue|display/i },
  { title: 'Home Theatre & Music', iconName: 'Clapperboard', image: '/images/industries/luxury-residences/home-theatre.jpg', match: /theatre|theater|music|audio|tv/i },
  { title: 'Curtains, Climate & Glass', iconName: 'Blinds', image: '/images/services/motorized-curtains.jpg', match: /curtain|blind|climate|hvac|glass/i },
  { title: 'Automation & Control', iconName: 'SlidersHorizontal', image: '/images/industries/luxury-residences/one-touch-control.jpg', match: /knx|automation|controller|iot|timer|sensor|scent|wi-?fi|network|energy|software/i },
];
// Order the categories are shown in (matching above runs in a different order, most specific first).
const DISPLAY_ORDER = [
  'Automation & Control',
  'Home Theatre & Music',
  'Security & Access',
  'Curtains, Climate & Glass',
  'Meeting Rooms & Classrooms',
  'Auditoriums & PA',
  'Displays & Signage',
  'Signature Mechanisms',
];
const MORE = { title: 'More Solutions', iconName: 'Cpu', image: '/images/hero/smart-living-room.jpg' };

function AllProducts({ industries }) {
  const groups = useMemo(() => {
    const seen = new Set();
    const ordered = [...CATEGORIES].sort((x, y) => DISPLAY_ORDER.indexOf(x.title) - DISPLAY_ORDER.indexOf(y.title));
    const buckets = new Map([...ordered, MORE].map((c) => [c.title, { ...c, items: [] }]));
    industries.forEach((ind) =>
      ind.groups.forEach((g) =>
        g.items.forEach((raw) => {
          const item = raw.trim();
          const key = item.toLowerCase();
          if (!item || seen.has(key)) return;
          seen.add(key);
          const cat = CATEGORIES.find((c) => c.match.test(item)) || MORE;
          buckets.get(cat.title).items.push(item);
        })
      )
    );
    return [...buckets.values()].filter((c) => c.items.length);
  }, [industries]);

  if (!groups.length) return <EmptyState>No products listed yet.</EmptyState>;
  return <ProductGroups groups={groups} />;
}

// Heading for one space: icon, name, description and a link to its page.
function SpaceHeading({ space }) {
  return (
    <div className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-brand-500/30 bg-brand-500/5 text-brand-300">
          <ServiceIcon name={space.iconName} className="h-6 w-6" strokeWidth={1.5} />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-white">{space.name}</h2>
          {(space.description || space.tagline) && <p className="mt-0.5 text-sm text-slate-400">{space.description || space.tagline}</p>}
        </div>
      </div>
      <Link to={`/industries/${space.slug}`} className="btn-ghost btn-sm shrink-0 self-start sm:self-auto">
        View {space.name} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function Services() {
  const { industries } = useIndustries(); // Admin > Find Your Space
  const [params, setParams] = useSearchParams();

  // Tabs follow Find Your Space: All, then one per space.
  const active = industries.find((ind) => ind.slug === params.get('space')); // undefined = All

  // Keep the selected tab in view when the row scrolls sideways (mobile).
  const tabsRef = useRef(null);
  useEffect(() => {
    const row = tabsRef.current;
    const tab = row?.querySelector('[aria-selected="true"]');
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [active?.slug, industries.length]);

  const pick = (slug) => setParams(slug ? { space: slug } : {}, { replace: true, preventScrollReset: true });
  const tabClass = (on) =>
    `shrink-0 rounded-full px-5 py-2 text-sm transition ${on ? 'bg-brand-500 font-semibold text-ink-950' : 'text-slate-400 hover:text-slate-100'}`;

  return (
    <>
      <PageHeader eyebrow="Our Services" title="Intelligent systems, engineered as one.">
        Every service below can stand alone or integrate with the rest. Lighting, climate, shading, security and AV all
        respond to the same scenes, schedules and app.
      </PageHeader>

      <section className="section pt-12">
        <div className="container-x">
          <p className="label">Find your space</p>
          <div ref={tabsRef} className="relative mb-10 inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-ink-950/60 p-1 [scrollbar-width:none]" role="tablist">
            <button type="button" role="tab" aria-selected={!active} onClick={() => pick()} className={tabClass(!active)}>
              All Services
            </button>
            {industries.map((ind) => {
              const on = active?.slug === ind.slug;
              return (
                <button key={ind.slug} type="button" role="tab" aria-selected={on} onClick={() => pick(ind.slug)} className={tabClass(on)}>
                  {ind.name}
                </button>
              );
            })}
          </div>

          {!active ? (
            <>
              <div className="mb-8 max-w-2xl">
                <h2 className="text-2xl font-semibold text-white sm:text-3xl">Everything we install</h2>
                <p className="mt-2 text-slate-400">
                  Every system we design, install and service, by category. Pick your space above to see what fits your property.
                </p>
              </div>
              <AllProducts industries={industries} />
            </>
          ) : (
            <>
              <SpaceHeading space={active} />
              {active.groups.length ? <ProductGroups groups={active.groups} /> : <EmptyState>No products listed for this space yet.</EmptyState>}
            </>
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
