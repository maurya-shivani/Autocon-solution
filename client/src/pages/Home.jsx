import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  ClipboardList,
  Gem,
  Hotel,
  Landmark,
  PencilRuler,
  Store,
  Warehouse,
  Wrench,
} from 'lucide-react';
import FindYourSpace from '../components/FindYourSpace';
import SceneSimulator from '../components/SceneSimulator';
import SmartImage from '../components/SmartImage';
import Headline from '../components/Headline';
import { getServiceImage } from '../config/images';
import { ErrorState, Spinner } from '../components/Status';
import useFetch from '../lib/useFetch';
import { useSite } from '../context/SiteSettings';

const PARTNERS = [
  { name: 'KNX', note: 'Open building standard' },
  { name: 'Control4', note: 'Smart home platform' },
  { name: 'DALI', note: 'Digital lighting control' },
  { name: 'Yamaha', note: 'Audio & AV' },
];

const SEGMENTS = [
  { icon: Gem, title: 'Luxury Villas & Bungalows', text: 'Whole-home KNX and Control4 automation with theatre, climate and security.' },
  { icon: Building2, title: 'Premium Apartments', text: 'Retrofit-friendly wireless and wired solutions for apartments and penthouses.' },
  { icon: Landmark, title: 'Corporate Offices', text: 'DALI lighting, HVAC scheduling and conference AV that cut energy and friction.' },
  { icon: Hotel, title: 'Hotels & Hospitality', text: 'Guest-room management, scene lighting and background music for every zone.' },
  { icon: Store, title: 'Retail & Showrooms', text: 'Architectural lighting scenes and AV that make products look their best.' },
  { icon: Warehouse, title: 'Industrial & Institutional', text: 'CCTV, access control and centralised building monitoring at scale.' },
];

const PROCESS = [
  { icon: CalendarCheck, title: 'Site Visit', text: 'We walk the property, understand how you live or work and review drawings.' },
  { icon: PencilRuler, title: 'Design & BOQ', text: 'A detailed system design and itemised Bill of Quantities, no surprises.' },
  { icon: Wrench, title: 'Install & Program', text: 'Certified engineers install, program and commission every device.' },
  { icon: ClipboardList, title: 'Handover & Support', text: 'Training, documentation and responsive local after-sales support.' },
];

// The homepage shows up to two rows of services; the Services page shows them all.
const HOME_SERVICES = 8;

// Compact service tile: photo with the open arrow and category, then the name and a short line.
function ServiceTile({ service }) {
  return (
    <Link
      to={`/services/${service.slug}`}
      className="card group flex h-full flex-col overflow-hidden p-1.5 transition duration-500 hover:-translate-y-1 hover:border-led-400/40 hover:shadow-[0_24px_60px_-20px_rgba(62,227,245,0.35)]"
    >
      <div className="relative h-32 shrink-0 overflow-hidden rounded-[0.85rem] bg-ink-850 sm:h-44">
        <img
          src={getServiceImage(service)}
          alt={service.title}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-ink-950/25" />
        <span className="absolute top-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-ink-950/60 text-white backdrop-blur-md transition duration-500 group-hover:-rotate-45 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-led-400 group-hover:to-brand-500 group-hover:text-ink-950 sm:h-9 sm:w-9">
          <ArrowRight className="h-4 w-4" />
        </span>
        {service.category && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full border border-led-400/40 bg-ink-950/75 px-2.5 py-0.5 text-[10px] font-semibold text-led-300 backdrop-blur-md sm:text-[11px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-led-400" />
            {service.category}
          </span>
        )}
      </div>
      <div className="px-2.5 pt-3 pb-3 sm:px-3.5 sm:pt-4 sm:pb-4">
        <h3 className="text-[15px] leading-snug font-semibold text-white sm:text-lg">{service.title}</h3>
        {service.shortDesc && (
          <div className="mt-1.5 hidden sm:block">
            <p className="line-clamp-2 text-[13px] leading-5 text-slate-400">{service.shortDesc}</p>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function Home() {
  const SITE = useSite();
  const { data: services, loading, error, reload } = useFetch('/services', []);

  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden pt-28">
        <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="pointer-events-none absolute top-1/4 -left-40 h-[32rem] w-[32rem] rounded-full bg-brand-500/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-led-500/15 blur-[120px]" />
        {/* architectural LED lines */}
        <div className="pointer-events-none absolute top-[30%] right-0 h-px w-1/2 bg-gradient-to-l from-led-400/70 to-transparent shadow-[0_0_12px_rgba(62,227,245,0.8)]" />
        <div className="pointer-events-none absolute bottom-[22%] left-0 h-px w-2/5 bg-gradient-to-r from-brand-400/70 to-transparent shadow-[0_0_12px_rgba(31,176,236,0.8)]" />

        <div className="container-x relative grid items-center gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="animate-fade-up">
            <span className="eyebrow">{SITE.tagline}</span>
            {/* Headline and highlighted word are edited in Admin > Site Settings */}
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold sm:text-7xl">
              <Headline text={SITE.heroHeadline} highlight={SITE.heroHighlight} />
            </h1>
            <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-steel-300 uppercase">{SITE.subTagline}</p>
            <p className="lead mt-4 max-w-xl">
              {SITE.name} designs and integrates home automation, audio-video, home theaters, conference rooms and
              amphitheaters, engineered as one seamless system for luxury homes, workplaces and venues.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/contact" className="btn-brand">
                <CalendarCheck className="h-4 w-4" /> Book a Site Visit
              </Link>
              <a href="#simulator" className="btn-ghost">
                Try the Scene Simulator <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="animate-fade-up hidden lg:block" style={{ animationDelay: '150ms' }}>
            <div className="card group relative border-brand-500/20 p-4 shadow-[0_30px_80px_-30px_rgba(0,160,227,0.35)]">
              <div className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-8 -bottom-px h-px bg-gradient-to-r from-transparent via-led-400/60 to-transparent" />

              {/* Smart living room preview (above the fold, so it loads immediately) */}
              <SmartImage
                src={SITE.heroImage}
                alt="Luxury living room with ambient accent lighting"
                className="aspect-[16/10] shadow-[0_0_40px_-12px_rgba(0,160,227,0.5)]"
                priority
              >
                <div className="flex h-full flex-col justify-between p-4">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-ink-950/60 px-3 py-1 text-[11px] font-medium text-slate-100 backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 animate-pulse-led rounded-full bg-led-400 shadow-[0_0_8px_rgba(62,227,245,0.9)]" />
                    Living Room · Evening Scene
                  </span>
                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-100">
                    {['Lights 40%', 'Curtains closed', 'AC 24°C', 'Music on'].map((t) => (
                      <span key={t} className="rounded-md border border-white/10 bg-ink-950/65 px-2 py-1 backdrop-blur-sm">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </SmartImage>

              <div className="px-4 pt-6 pb-3">
              <p className="text-xs tracking-[0.25em] text-slate-500 uppercase">One system. Every room.</p>
              <ul className="mt-5 space-y-4">
                {[
                  ['Home Automation', 'Lighting · Climate · Shading · Security'],
                  ['Audio-Video', 'Multi-room audio · Video distribution'],
                  ['Home Theater', 'Dolby Atmos · Acoustics · Calibration'],
                  ['Conference Rooms', 'Teams / Zoom rooms · Wireless sharing'],
                  ['Amphitheaters', 'Line arrays · Stage lighting · Show control'],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between gap-4 border-b border-white/5 pb-3.5 last:border-0 last:pb-0">
                    <span className="flex items-center gap-3 text-slate-100">
                      <span className="h-1.5 w-1.5 rounded-full bg-led-400 shadow-[0_0_8px_rgba(62,227,245,0.9)]" />
                      {k}
                    </span>
                    <span className="text-right text-xs text-slate-500">{v}</span>
                  </li>
                ))}
              </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FIND YOUR SPACE (industries) */}
      <FindYourSpace />

      {/* SIMULATOR */}
      <section id="simulator" className="section scroll-mt-24">
        <div className="container-x">
          <div className="mb-12 max-w-2xl">
            <span className="eyebrow">Live Smart Scene Simulator</span>
            <h2 className="heading mt-4">One touch. The whole room responds.</h2>
            <p className="lead mt-4">
              Pick a scene and watch lighting, climate, curtains and security change together, just as they would on a
              Control4 touch screen or KNX keypad in your home.
            </p>
          </div>
          <SceneSimulator />
        </div>
      </section>

      {/* SERVICES */}
      <section className="section relative border-t border-white/5 bg-ink-950/40">
        <div className="container-x">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">What We Integrate</span>
              <h2 className="heading mt-4">Every system your space needs, from one partner.</h2>
              <p className="lead mt-4">
                Automation, lighting, climate, curtains, security and AV, designed together so they work from the same
                scenes, schedules and app.
              </p>
            </div>
            <Link to="/services" className="btn-ghost self-start md:self-auto">
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <Spinner label="Loading services…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {/* Services from Admin > Services, in their saved order */}
              {services.slice(0, HOME_SERVICES).map((s) => (
                <ServiceTile key={s._id} service={s} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SEGMENTS */}
      <section className="section">
        <div className="container-x">
          <div className="mb-12 max-w-2xl">
            <span className="eyebrow">Who We Work With</span>
            <h2 className="heading mt-4">From private residences to corporate campuses.</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SEGMENTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card card-hover p-7">
                <Icon className="h-7 w-7 text-brand-400" strokeWidth={1.4} />
                <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section border-t border-white/5 bg-ink-950/40">
        <div className="container-x">
          <div className="mb-12 max-w-2xl">
            <span className="eyebrow">How We Work</span>
            <h2 className="heading mt-4">A clear path from site visit to handover.</h2>
          </div>
          <ol className="grid gap-5 md:grid-cols-4">
            {PROCESS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative pt-8">
                <span className="absolute top-0 left-0 font-display text-5xl text-white/[0.06]">0{i + 1}</span>
                <Icon className="relative h-6 w-6 text-led-400" strokeWidth={1.5} />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-x">
          <div className="card relative overflow-hidden px-8 py-14 text-center sm:px-16">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/15 blur-3xl" />
            <span className="eyebrow justify-center">Free Consultation</span>
            <h2 className="heading relative mx-auto mt-4 max-w-2xl">
              Planning a new home, office or renovation?
            </h2>
            <p className="lead relative mx-auto mt-4 max-w-xl">
              Automation is easiest to plan before the walls close. Book a site visit and get a detailed design and BOQ
              for your property.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/contact" className="btn-brand">
                <CalendarCheck className="h-4 w-4" /> Request Site Visit / BOQ
              </Link>
              <Link to="/projects" className="btn-ghost">
                View Case Studies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PARTNERS (last section, just above the footer) */}
      <section className="border-y border-white/5 bg-ink-950/60">
        <div className="container-x flex flex-col items-center gap-8 py-10 md:flex-row md:justify-between">
          <p className="shrink-0 text-xs font-semibold tracking-[0.28em] text-slate-500 uppercase">Technology Partners</p>
          <ul className="grid w-full grid-cols-2 gap-6 sm:grid-cols-4 md:w-auto md:gap-14">
            {PARTNERS.map((p) => (
              <li key={p.name} className="group text-center">
                <span className="block font-display text-3xl font-semibold tracking-wide text-slate-400 transition group-hover:text-brand-300">
                  {p.name}
                </span>
                <span className="text-[10px] tracking-widest text-slate-600 uppercase">{p.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
