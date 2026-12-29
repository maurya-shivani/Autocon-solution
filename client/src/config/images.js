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

// Photo per product listed on the Services page cards. Keys are the product names in lower case, as
// written in Admin > Find Your Space. Products without a photo here are listed but get no slide.
const PRODUCT_IMAGES = {
  'knx automation': '/images/industries/luxury-residences/one-touch-control.jpg',
  'wi-fi & networking': '/images/industries/hospitality/network-safety.jpg',
  'energy monitoring system': '/images/industries/enterprises/entry-facility.jpg',
  'smart guest room controller': '/images/industries/hospitality/guest-rooms.jpg',
  'app-based intelligent scenting': '/images/industries/enterprises/experience-services.jpg',
  'lighting automation': '/images/services/smart-lighting.jpg',
  'bedside room controller': '/images/industries/hospitals/patient-rooms.jpg',
  'home theatre & lounge': '/images/industries/luxury-residences/home-theatre.jpg',
  'music solutions': '/images/services/audio-video.jpg',
  'security & surveillance': '/images/services/security-cctv.jpg',
  'cctv & surveillance': '/images/products/cctv-camera.jpg',
  'ip video door phone': '/images/industries/luxury-residences/security-access.jpg',
  'digital locks': '/images/services/home-automation.jpg',
  'access control': '/images/industries/corporate-offices/access-security.jpg',
  'access control for icu, ot & pharmacy': '/images/industries/hospitals/safety-network.jpg',
  'curtain motors': '/images/services/motorized-curtains.jpg',
  'motorized blinds & curtains': '/images/industries/luxury-residences/comfort-control.jpg',
  'climate & hvac control': '/images/services/climate-control.jpg',
  'conference rooms': '/images/services/conference-room.jpg',
  'board rooms': '/images/industries/corporate-offices/meeting-room.jpg',
  'meeting rooms': '/images/industries/corporate-offices/meeting-spaces.jpg',
  'smart virtual classrooms': '/images/industries/education/smart-classrooms.jpg',
  'interactive panels': '/images/industries/education/campus-management.jpg',
  'interactive & large display': '/images/industries/corporate-offices/communication-control.jpg',
  'token & queue displays': '/images/industries/hospitals/reception-signage.jpg',
  auditoriums: '/images/industries/education/halls-events.jpg',
  amphitheatres: '/images/industries/enterprises/venues-audio.jpg',
  'professional audio solutions': '/images/services/amphitheater.jpg',
  'multi-room music control': '/images/services/smart-home-control.jpg',
  'gate automation': '/images/products/gate-automation.jpg',
  'iot timers & sensors': '/images/products/iot-timer-sensor.svg',
  'custom pantry management software': '/images/products/pantry-software.svg',
  'designer outdoor audio': '/images/products/outdoor-audio.svg',
  'mirror tv': '/images/products/mirror-tv.svg',
  'smart entry & parking management': '/images/products/parking-barrier.svg',
  'smart glass': '/images/products/smart-glass.svg',
  'digital signage displays': '/images/products/digital-signage.svg',
  'e-podium': '/images/products/e-podium.svg',
  'pa solutions': '/images/products/pa-speaker.jpg',
  'pa & paging system': '/images/products/paging-system.svg',
  'tv mechanism': '/images/products/tv-mechanism.svg',
  'bar mechanism': '/images/products/bar-mechanism.svg',
  'kitchen mechanism': '/images/products/kitchen-mechanism.svg',
  'custom architectural mechanisms': '/images/products/architectural-mechanism.svg',
  'fibre optic ceiling': '/images/industries/luxury-residences/signature-features.jpg',
};

/**
 * Slides for a product card: one per listed product, in list order. A cover uploaded in the admin panel
 * comes first; a built-in cover is only used when no listed product has a photo.
 */
export function getProductSlides(items, cover) {
  const slides = [];
  items.forEach((label) => {
    const image = PRODUCT_IMAGES[label.trim().toLowerCase()];
    if (image && !slides.some((s) => s.image === image)) slides.push({ image, label });
  });
  const uploaded = cover && !cover.startsWith('/images/');
  if (cover && (uploaded || !slides.length)) slides.unshift({ image: cover, label: '' });
  return slides;
}

// Projects show their own photo when one is set in the admin panel; otherwise a representative image.
export const DEFAULT_PROJECT_IMAGE = '/images/projects/villa-dusk.jpg';

export function getProjectImage(project) {
  return project?.imageUrl
    ? { src: resolveMediaUrl(project.imageUrl), representative: false }
    : { src: DEFAULT_PROJECT_IMAGE, representative: true };
}
