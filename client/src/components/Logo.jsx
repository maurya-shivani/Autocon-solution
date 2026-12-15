import { Link } from 'react-router-dom';
import { SITE } from '../config/site';

// Official Autocon Solutions logo (public/assets/img/logo.png, 250×60, transparent).
// The image already contains the company name and tagline, so no extra text is rendered.
// `size` picks a responsive height: "md" for the navbar, "lg" for the footer / login page.
const SIZES = {
  md: 'h-9 sm:h-10',
  lg: 'h-11 sm:h-12',
};

export default function Logo({ to = '/', size = 'md', className = '' }) {
  return (
    <Link
      to={to}
      className={`inline-flex shrink-0 items-center rounded-md py-1 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400 ${className}`}
      aria-label={`${SITE.name} home`}
    >
      <img
        src="/assets/img/logo.png"
        alt={SITE.name}
        width="250"
        height="60"
        className={`${SIZES[size] || SIZES.md} w-auto select-none`}
        draggable="false"
      />
    </Link>
  );
}
