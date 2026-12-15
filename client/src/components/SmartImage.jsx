import { useEffect, useState } from 'react';
import { FALLBACK_IMAGE } from '../config/images';

/*
 * Image with a rounded container, optional dark gradient overlay, zoom on hover and a safe fallback.
 *
 *  - Zoom: put `group` on any parent (e.g. a card link); the image scales to 105% when that parent is hovered.
 *  - onError: swaps to /images/fallback.svg; if even that fails, shows a plain dark gradient.
 *    Either way the browser's broken-image icon never appears.
 *  - Lazy by default. Pass priority for above-the-fold images (hero) so they load immediately.
 *  - Children are rendered on top of the overlay (labels, badges, text), filling the container.
 */
const OVERLAYS = {
  none: '',
  bottom: 'bg-gradient-to-t from-ink-950/90 via-ink-950/35 to-transparent',
  full: 'bg-gradient-to-t from-ink-950/95 via-ink-950/60 to-ink-950/30',
};

export default function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  overlay = 'bottom',
  priority = false,
  rounded = 'rounded-xl',
  children,
}) {
  const [current, setCurrent] = useState(src || FALLBACK_IMAGE);
  const [failed, setFailed] = useState(false);

  // Reset when a different image is passed in (e.g. list re-filtered).
  useEffect(() => {
    setCurrent(src || FALLBACK_IMAGE);
    setFailed(false);
  }, [src]);

  function handleError() {
    if (current !== FALLBACK_IMAGE) setCurrent(FALLBACK_IMAGE);
    else setFailed(true);
  }

  return (
    <div className={`relative overflow-hidden bg-ink-850 ${rounded} ${className}`}>
      {failed ? (
        <div className="absolute inset-0 bg-gradient-to-br from-ink-800 via-ink-900 to-brand-700/30" aria-hidden="true" />
      ) : (
        <img
          src={current}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={handleError}
          draggable="false"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${imgClassName}`}
        />
      )}
      {OVERLAYS[overlay] && <div className={`pointer-events-none absolute inset-0 ${OVERLAYS[overlay]}`} aria-hidden="true" />}
      {/* The container must have a size (aspect-ratio, height or min-height); content fills it. */}
      {children && <div className="absolute inset-0">{children}</div>}
    </div>
  );
}
