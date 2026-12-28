import { Star } from 'lucide-react';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/**
 * Simple testimonials: centered heading and equal cards.
 * `items`: [{ quote, name, role }]
 */
export default function Testimonials({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="section border-t border-white/5">
      <div className="container-x">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="eyebrow justify-center">Testimonials</span>
          <h2 className="heading mt-4">What our clients say</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <figure key={i} className="card flex flex-col p-7">
              <div className="flex gap-1 text-amber-300" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 leading-relaxed text-slate-300">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500/15 text-sm font-semibold text-brand-300">
                  {initials(t.name)}
                </span>
                <span>
                  <span className="block font-semibold text-white">{t.name}</span>
                  <span className="block text-sm text-slate-500">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
