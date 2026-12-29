import { useEffect, useState } from 'react';
import ServiceIcon from './ServiceIcon';
import { FALLBACK_IMAGE } from '../config/images';

const SLIDE_MS = 3200;

/*
 * Card photo that slides through the products listed on the card, each captioned with its name.
 * Cards start at different moments so they don't all move together. Pauses while hovered;
 * no auto-play for visitors who prefer reduced motion. A single photo simply stays still.
 *
 *   slides  [{ image, label }], label may be empty
 */
export default function ProductSlides({ slides, title, iconName, index = 0 }) {
  const count = slides.length;
  const [{ current, previous }, setPosition] = useState({ current: 0, previous: null });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduce || count < 2) return undefined;
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => setPosition((p) => ({ current: (p.current + 1) % count, previous: p.current })), SLIDE_MS);
    }, (index % 4) * 500);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [count, index, paused]);

  const label = slides[current]?.label;

  function slideClass(k) {
    if (k === current) return previous === null ? '' : 'animate-slide-in';
    return k === previous ? 'animate-slide-out' : 'invisible';
  }

  return (
    <div
      className="relative aspect-[16/10] overflow-hidden rounded-xl bg-ink-850"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, k) => (
        <img
          key={s.image}
          src={s.image}
          alt={k === current ? [title, s.label].filter(Boolean).join(': ') : ''}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className={`absolute inset-0 h-full w-full object-cover ${slideClass(k)}`}
        />
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/35 to-transparent" aria-hidden="true" />

      <div className="absolute inset-x-3 bottom-3 flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-ink-950/70 text-led-300 backdrop-blur-md">
          <ServiceIcon name={iconName} className="h-5 w-5" strokeWidth={1.7} />
        </span>
        {label && (
          <span key={current} className="line-clamp-2 min-w-0 animate-fade-up text-sm leading-tight font-medium text-white">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
