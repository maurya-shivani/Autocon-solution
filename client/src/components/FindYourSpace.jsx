import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, CircleCheck } from 'lucide-react';
import { useIndustries } from '../context/Industries';

const AUTOPLAY_MS = 4500;

/*
 * Industry carousel: 4 cards visible on desktop, 2 on tablet, 1 (and a peek) on mobile.
 * Arrows, dots, swipe/drag (native scroll-snap), and auto-play that loops. It pauses only while the
 * mouse is on the cards, on keyboard focus or after a touch, and is off for visitors who prefer reduced motion.
 */
export default function FindYourSpace() {
  const { industries } = useIndustries(); // Admin > Find Your Space
  const count = industries.length;
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [positions, setPositions] = useState(1); // how many distinct slide positions there are
  const [paused, setPaused] = useState(false);
  const resumeTimer = useRef(null);
  const target = useRef({ index: 0, until: 0 }); // where a scroll in progress is heading

  // Width of one card plus the gap between cards.
  const step = useCallback(() => {
    const el = trackRef.current;
    const first = el?.firstElementChild;
    if (!first) return 1;
    return first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || '0');
  }, []);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const s = step();
    const visible = Math.max(1, Math.round(el.clientWidth / s));
    const total = Math.max(1, count - visible + 1);
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    setPositions(total);
    setActive(atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / s)));
  }, [step, count]);

  const goTo = useCallback(
    (i) => {
      const el = trackRef.current;
      if (!el) return;
      target.current = { index: i, until: Date.now() + 700 };
      const max = el.scrollWidth - el.clientWidth;
      el.scrollTo({ left: Math.min(max, Math.max(0, i * step())), behavior: 'smooth' });
    },
    [step]
  );

  // One card on or back, looping at the ends. Counts from where the cards are heading, so quick clicks all count.
  const move = useCallback(
    (by) => {
      const from = Date.now() < target.current.until ? target.current.index : active;
      goTo((from + by + positions) % positions);
    },
    [active, positions, goTo]
  );

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  // Auto-play, looping back to the first card after the last.
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduce || positions < 2) return undefined;
    const id = setInterval(() => move(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [positions, paused, move]);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  // Touch has no "mouse leave": resume a few seconds after the last touch.
  function pauseForTouch() {
    setPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), 8000);
  }

  // Every industry hidden in the admin panel: leave the section out.
  if (count === 0) return null;

  const arrow =
    'grid h-11 w-11 place-items-center rounded-full border border-white/15 text-slate-200 transition hover:border-brand-400/60 hover:bg-brand-500/10 hover:text-brand-300 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:bg-transparent disabled:hover:text-slate-200';

  return (
    <section
      id="find-your-space"
      className="section scroll-mt-24"
      aria-roledescription="carousel"
      aria-label="Find Your Space: industries"
      // Keyboard focus only: a mouse click on an arrow must not leave auto-play switched off.
      onFocusCapture={(e) => e.target.matches(':focus-visible') && setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={pauseForTouch}
    >
      <div className="container-x">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">Industries</span>
            <h2 className="heading mt-4">Find Your Space</h2>
            <p className="lead mt-4">Discover intelligent solutions designed around your space.</p>
          </div>
          <div className="flex shrink-0 gap-3">
            <button type="button" className={arrow} onClick={() => move(-1)} disabled={positions < 2} aria-label="Previous industries">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className={arrow} onClick={() => move(1)} disabled={positions < 2} aria-label="Next industries">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* pt/pb leave room for the hover lift and glow inside the scroll area */}
        <ul
          ref={trackRef}
          onScroll={measure}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pt-2 pb-6 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-5 lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {industries.map((industry, i) => (
            <li
              key={industry.slug}
              className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3.75rem)/4)]"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${industry.name}`}
            >
              <IndustryCard industry={industry} index={i} />
            </li>
          ))}
        </ul>

        {/* Dots: one per slide position */}
        {positions > 1 && (
          <div className="mt-2 flex justify-center gap-2" role="group" aria-label="Choose slide">
            {Array.from({ length: positions }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === active}
                className={`h-2 rounded-full transition-all duration-500 ${
                  i === active
                    ? 'w-8 bg-gradient-to-r from-led-400 to-brand-500 shadow-[0_0_12px_rgba(62,227,245,0.6)]'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const SLIDE_MS = 2800;

/*
 * The card photo shows the actual services: it rotates through brochure photos of this industry's
 * services (home theatre, curtain motors, video door phone…), each captioned with the service shown.
 * Cards start at different moments so they don't all change together. No rotation for reduced motion.
 * Photos load one after another and are only shown once loaded, so a slow connection never shows a blank card.
 */
function ServiceSlides({ industry, index }) {
  // Card photos from the admin panel; without any, the industry's cover photo.
  const slides = industry.slides?.length ? industry.slides : industry.image ? [{ image: industry.image, label: '' }] : [];
  const [shown, setShown] = useState(0);
  const [status, setStatus] = useState({}); // photo address -> 'loaded' or 'failed'
  const mark = (image, result) => setStatus((s) => (s[image] ? s : { ...s, [image]: result }));
  const isLoaded = (k) => status[slides[k]?.image] === 'loaded';
  // Stays valid when the admin changes the photos, and skips a first photo that fails to load.
  const current = isLoaded(shown) ? shown : Math.max(0, slides.findIndex((_, k) => isLoaded(k)));
  const waitingFor = slides.findIndex((s) => !status[s.image]); // the photo loading now, -1 when all are done
  const ready = slides.map((_, k) => k).filter(isLoaded).join(); // e.g. "0,1,3"

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const list = ready ? ready.split(',').map(Number) : [];
    if (reduce || list.length < 2) return undefined;
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => setShown((k) => list.find((n) => n > k) ?? list[0]), SLIDE_MS);
    }, index * 550);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [ready, index]);

  return (
    <div className="relative h-60 shrink-0 overflow-hidden rounded-[0.85rem] bg-ink-850">
      {slides.map((s, k) => (waitingFor === -1 || k <= waitingFor) && (
        <img
          key={`${k}-${s.image}`}
          src={s.image}
          alt={k === current ? [industry.name, s.label].filter(Boolean).join(': ') : ''}
          loading="lazy"
          decoding="async"
          draggable="false"
          onLoad={() => mark(s.image, 'loaded')}
          onError={() => mark(s.image, 'failed')}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 ${
            k === current && status[s.image] !== 'failed' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-ink-950/30" />

      {/* Open arrow */}
      <span className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-ink-950/60 text-white backdrop-blur-md transition duration-500 group-hover:-rotate-45 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-led-400 group-hover:to-brand-500 group-hover:text-ink-950">
        <ArrowRight className="h-4 w-4" />
      </span>

      {/* Caption: which service this photo shows */}
      {slides[current]?.label && (
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span
            key={current}
            className="inline-flex max-w-[80%] animate-fade-up items-center gap-1.5 truncate rounded-full border border-led-400/40 bg-ink-950/75 px-3 py-1 text-[11px] font-semibold text-led-300 backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse-led rounded-full bg-led-400" />
            <span className="truncate">{slides[current].label}</span>
          </span>
        </div>
      )}
    </div>
  );
}

// Photos of the services on top, the list of what we provide below.
function IndustryCard({ industry, index }) {
  return (
    <Link
      to={`/industries/${industry.slug}`}
      className="card group relative flex h-full flex-col overflow-hidden p-1.5 transition duration-500 hover:-translate-y-1.5 hover:border-led-400/40 hover:shadow-[0_24px_60px_-20px_rgba(62,227,245,0.35)]"
      aria-label={industry.cardServices.length ? `${industry.name}: ${industry.cardServices.join(', ')} and more` : industry.name}
    >
      <ServiceSlides industry={industry} index={index} />

      <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
        <h3 className="text-[1.3rem] leading-tight font-semibold text-white">{industry.name}</h3>
        {industry.tagline && <p className="mt-1 line-clamp-1 text-[13px] text-slate-400" title={industry.tagline}>{industry.tagline}</p>}

        {/* What we provide here */}
        <ul className="mt-4 space-y-2">
          {industry.cardServices.map((s, k) => (
            <li key={`${k}-${s}`} className="flex items-start gap-2 text-[13px] leading-5 text-slate-200">
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-led-400" strokeWidth={1.8} />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

