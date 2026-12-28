// Built-in site images live in public/images/ (served locally: fast and never a broken external link).
// Photos are from Unsplash (free licence), see public/images/CREDITS.md.
// Images uploaded from the admin panel are stored by the API server under /uploads/.
import { API_URL } from '../lib/api';

export const FALLBACK_IMAGE = '/images/fallback.svg';

// "http://localhost:5000/api" -> "http://localhost:5000"
const API_ORIGIN = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return '';
  }
})();

/** Turns a stored image value into a URL the browser can load (uploads are served by the API server). */
export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`;
  return url;
}

export const HERO_IMAGE = '/images/hero/smart-living-room.jpg';

// Cover image per service slug (slugs come from server/seed.js).
const SERVICE_IMAGES = {
  // Core offerings
  'home-automation': '/images/services/home-automation.jpg',
  'audio-video-solutions': '/images/services/audio-video.jpg',
  'home-theater-systems': '/images/services/home-theater.jpg',
  'conference-room-solutions': '/images/services/conference-room.jpg',
  'amphitheater-solutions': '/images/services/amphitheater.jpg',
  // Supporting services
  'control4-smart-home': '/images/services/smart-home-control.jpg',
  'dali-and-smart-lighting-control': '/images/services/smart-lighting.jpg',
  'hvac-and-climate-automation': '/images/services/climate-control.jpg',
  'motorized-blinds-and-curtains': '/images/services/motorized-curtains.jpg',
  'security-cctv-and-access-control': '/images/services/security-cctv.jpg',
  // Services as named in the live database
  'conference-room-av': '/images/services/conference-room.jpg',
  'home-theatre-and-multi-room-audio': '/images/services/home-theater.jpg',
  'knx-home-automation': '/images/services/home-automation.jpg',
};

// Used for services added later through the admin panel without their own image.
const CATEGORY_IMAGES = {
  Home: '/images/services/smart-home-control.jpg',
  Commercial: '/images/services/conference-room.jpg',
};

export function getServiceImage(service) {
  return (
    resolveMediaUrl(service?.imageUrl) ||
    SERVICE_IMAGES[service?.slug] ||
    CATEGORY_IMAGES[service?.category] ||
    FALLBACK_IMAGE
  );
}

// Projects show their own photo when one is set in the admin panel; otherwise a representative image.
export const DEFAULT_PROJECT_IMAGE = '/images/projects/villa-dusk.jpg';

export function getProjectImage(project) {
  return project?.imageUrl
    ? { src: resolveMediaUrl(project.imageUrl), representative: false }
    : { src: DEFAULT_PROJECT_IMAGE, representative: true };
}
