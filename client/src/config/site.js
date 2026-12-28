// Company details shown in the navbar, footer and contact page.
const PHONES = [
  { label: '+91 90990 00575', href: 'tel:+919099000575' },
  { label: '+91 96876 66807', href: 'tel:+919687666807' },
];

export const SITE = {
  name: 'Autocon Solutions',
  tagline: 'Your Automation Integration Partners',
  subTagline: 'Smart Home, Audio-Video & Building Automation Solutions',
  city: 'Surat, Gujarat',
  address:
    'Anuvrat Dwar, Block no.3, A13 Chandramani society, Next to Dharti Namkeen, in-between Breadline circle, to, Udhana - Magdalla Rd, Surat, Gujarat 395017',
  // WhatsApp chat number: digits only, with country code.
  whatsappNumber: '919824777939',
  phones: PHONES,
  // Primary number, kept for places that show a single phone.
  phone: PHONES[0].label,
  phoneHref: PHONES[0].href,
  email: 'sales@autoconsolutions.in',
  hours: 'Mon to Sat, 10:00 AM to 7:00 PM',
  serviceArea: 'Surat, Ahmedabad, Vadodara, Mumbai & across Gujarat',
};

// Core offerings. Slugs must match the services seeded in server/seed.js.
export const CORE_SERVICES = [
  { label: 'Home Automation', slug: 'home-automation' },
  { label: 'Audio-Video Solutions', slug: 'audio-video-solutions' },
  { label: 'Home Theater Systems', slug: 'home-theater-systems' },
  { label: 'Conference Room Solutions', slug: 'conference-room-solutions' },
  { label: 'Amphitheater Solutions', slug: 'amphitheater-solutions' },
];

export const PROPERTY_TYPES = [
  'Villa / Bungalow',
  'Apartment',
  'Penthouse',
  'Office',
  'Hotel / Hospitality',
  'Hospital / Healthcare',
  'Retail / Showroom',
  'Other',
];

export const BUDGETS = [
  'Under ₹5 Lakh',
  '₹5 to 10 Lakh',
  '₹10 to 25 Lakh',
  '₹25 to 50 Lakh',
  '₹50 Lakh+',
  'Not sure yet',
];

export const INQUIRY_STATUSES = ['New', 'Site Visit', 'BOQ Sent', 'Completed'];
