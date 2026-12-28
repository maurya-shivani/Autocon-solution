// "Find Your Space" industries.
// Industries are stored in the database and edited in Admin > Find Your Space.
// DEFAULT_INDUSTRIES is the starting content: it is copied into the database the first time the
// industries collection is empty (see routes/industries.js). The website keeps the same content
// in client/src/config/industries.js as an offline fallback.
//
// Icons are lucide icon names; the website maps them in client/src/components/ServiceIcon.jsx.
// Images are paths under client/public/images/industries/ (see CREDITS.md) or uploaded images.

const img = (path) => `/images/industries/${path}.jpg`;

const DEFAULT_INDUSTRIES = [
  {
    slug: 'luxury-residences',
    name: 'Luxury Residences',
    iconName: 'House',
    order: 1,
    image: img('luxury-residences/home-theatre'),
    slides: [
      { image: img('luxury-residences/home-theatre'), label: 'Home Theatre' },
      { image: img('luxury-residences/one-touch-control'), label: 'One-Touch Control' },
      { image: img('luxury-residences/comfort-control'), label: 'Curtain Motors' },
      { image: img('luxury-residences/security-access'), label: 'Video Door Phone' },
      { image: img('luxury-residences/signature-features'), label: 'Fibre Optic Ceiling' },
    ],
    tagline: 'What we do inside your home.',
    description: 'Home automation, home theatre, multi-room music, security and signature mechanisms for luxury homes.',
    intro:
      'From KNX automation and motorised curtains to private home theatres, designer outdoor audio and hidden TV mechanisms, we design, install and service every smart system inside your home, all working together from one touch.',
    cardServices: ['KNX automation', 'Home theatre & lounge', 'Curtain motors', 'Security & surveillance'],
    groups: [
      {
        title: 'Comfort & Control',
        iconName: 'SlidersHorizontal',
        image: img('luxury-residences/comfort-control'),
        items: ['KNX automation', 'Curtain motors', 'Gate automation', 'Smart glass', 'Wi-Fi & networking'],
      },
      {
        title: 'Security & Access',
        iconName: 'ShieldCheck',
        image: img('luxury-residences/security-access'),
        items: ['Security & surveillance', 'IP video door phone', 'Digital locks'],
      },
      {
        title: 'Entertainment',
        iconName: 'Clapperboard',
        image: img('luxury-residences/home-theatre'),
        items: ['Home theatre & lounge', 'Music solutions', 'Multi-room music control', 'Designer outdoor audio', 'Interactive & large display', 'Mirror TV'],
      },
      {
        title: 'Signature Features',
        iconName: 'Sparkles',
        image: img('luxury-residences/signature-features'),
        items: ['TV mechanism', 'Bar mechanism', 'Kitchen mechanism', 'Custom architectural mechanisms', 'Fibre optic ceiling'],
      },
    ],
    defaultServices: [
      'home-automation',
      'control4-smart-home',
      'home-theater-systems',
      'audio-video-solutions',
      'dali-and-smart-lighting-control',
      'motorized-blinds-and-curtains',
      'hvac-and-climate-automation',
      'security-cctv-and-access-control',
    ],
    contactPropertyType: 'Villa / Bungalow',
  },
  {
    slug: 'corporate-offices',
    name: 'Corporate Offices',
    iconName: 'BriefcaseBusiness',
    order: 2,
    image: img('corporate-offices/meeting-room'),
    slides: [
      { image: img('corporate-offices/meeting-room'), label: 'Board Rooms' },
      { image: img('corporate-offices/meeting-spaces'), label: 'Conference Rooms' },
      { image: img('corporate-offices/access-security'), label: 'Face-Recognition Access' },
      { image: img('corporate-offices/communication-control'), label: 'Interactive Displays' },
    ],
    tagline: 'Meetings, access and communication for your workplace.',
    description: 'Conference and board rooms, access control, digital signage, PA and KNX automation for offices.',
    intro:
      'Conference, board and meeting rooms that are ready to use, access control and surveillance that keep your workplace secure, and digital signage, PA, networking and KNX automation that keep everyone informed and in control.',
    cardServices: ['Conference & board rooms', 'Access control', 'Digital signage displays', 'PA solutions'],
    groups: [
      { title: 'Meeting Spaces', iconName: 'Presentation', image: img('corporate-offices/meeting-spaces'), items: ['Conference rooms', 'Board rooms', 'Meeting rooms'] },
      { title: 'Access & Security', iconName: 'ScanFace', image: img('corporate-offices/access-security'), items: ['Access control', 'Security & surveillance'] },
      {
        title: 'Communication & Control',
        iconName: 'Megaphone',
        image: img('corporate-offices/communication-control'),
        items: ['Digital signage displays', 'PA solutions', 'Wi-Fi & networking', 'KNX automation'],
      },
    ],
    defaultServices: [
      'conference-room-solutions',
      'dali-and-smart-lighting-control',
      'hvac-and-climate-automation',
      'audio-video-solutions',
      'motorized-blinds-and-curtains',
      'security-cctv-and-access-control',
    ],
    contactPropertyType: 'Office',
  },
  {
    slug: 'enterprises',
    name: 'Enterprises',
    iconName: 'Building2',
    order: 3,
    image: img('enterprises/venues-audio'),
    slides: [
      { image: img('enterprises/venues-audio'), label: 'Amphitheatres & Events' },
      { image: img('enterprises/entry-facility'), label: 'Energy Monitoring' },
      { image: img('enterprises/experience-services'), label: 'Intelligent Scenting' },
    ],
    tagline: 'Large venues and facilities, managed smartly.',
    description: 'Auditoriums, amphitheatres, professional audio, smart entry and parking, and energy monitoring for large facilities.',
    intro:
      'Auditoriums, amphitheatres and professional audio for large venues, smart entry, parking and energy monitoring for facilities, and guest-room control, intelligent scenting and custom software that make every space run smarter.',
    cardServices: ['Auditoriums & amphitheatres', 'Professional audio solutions', 'Smart entry & parking', 'Energy monitoring system'],
    groups: [
      { title: 'Venues & Audio', iconName: 'Theater', image: img('enterprises/venues-audio'), items: ['Auditoriums', 'Amphitheatres', 'Professional audio solutions'] },
      {
        title: 'Entry & Facility',
        iconName: 'Gauge',
        image: img('enterprises/entry-facility'),
        items: ['Smart entry & parking management', 'Energy monitoring system', 'IoT timers & sensors'],
      },
      {
        title: 'Experience & Services',
        iconName: 'ConciergeBell',
        image: img('enterprises/experience-services'),
        items: ['Smart guest room controller', 'App-based intelligent scenting', 'Custom pantry management software'],
      },
    ],
    defaultServices: [
      'security-cctv-and-access-control',
      'hvac-and-climate-automation',
      'dali-and-smart-lighting-control',
      'conference-room-solutions',
      'audio-video-solutions',
      'amphitheater-solutions',
    ],
    contactPropertyType: 'Other',
  },
  {
    slug: 'education',
    name: 'Education',
    iconName: 'GraduationCap',
    order: 4,
    image: img('education/smart-classrooms'),
    slides: [
      { image: img('education/smart-classrooms'), label: 'Smart Virtual Classrooms' },
      { image: img('education/halls-events'), label: 'Auditoriums' },
      { image: img('education/campus-management'), label: 'Interactive Panels' },
    ],
    tagline: 'Classrooms, halls and campuses that engage.',
    description: 'Smart virtual classrooms, interactive panels, auditoriums, PA and campus energy management for schools and colleges.',
    intro:
      'Smart virtual classrooms with interactive panels and e-podiums, auditoriums, amphitheatres and PA for halls and events, and digital signage, IoT sensors and energy monitoring that make campus management simple.',
    cardServices: ['Smart virtual classrooms', 'Interactive panels', 'Auditoriums & amphitheatres', 'Digital signage displays'],
    groups: [
      { title: 'Smart Classrooms', iconName: 'MonitorSmartphone', image: img('education/smart-classrooms'), items: ['Smart virtual classrooms', 'Interactive panels', 'E-podium'] },
      { title: 'Halls & Events', iconName: 'Speaker', image: img('education/halls-events'), items: ['Auditoriums', 'Amphitheatres', 'PA solutions'] },
      {
        title: 'Campus Management',
        iconName: 'Gauge',
        image: img('education/campus-management'),
        items: ['Digital signage displays', 'IoT timers & sensors', 'Energy monitoring system'],
      },
    ],
    defaultServices: [
      'audio-video-solutions',
      'conference-room-solutions',
      'amphitheater-solutions',
      'dali-and-smart-lighting-control',
      'hvac-and-climate-automation',
      'security-cctv-and-access-control',
    ],
    contactPropertyType: 'Other',
  },
  {
    slug: 'hospitals',
    name: 'Hospitals & Healthcare',
    iconName: 'Hospital',
    order: 5,
    image: img('hospitals/patient-rooms'),
    slides: [
      { image: img('hospitals/patient-rooms'), label: 'Smart Patient Rooms' },
      { image: img('hospitals/safety-network'), label: 'Security & Access Control' },
      { image: img('hospitals/reception-signage'), label: 'Token Displays & PA' },
    ],
    tagline: 'Comfortable patient rooms and a safer, smoother hospital.',
    description: 'Patient-room lighting and climate control, CCTV and access control, Wi-Fi, token displays, PA and energy monitoring for hospitals and clinics.',
    intro:
      'Lighting, climate and curtain control that keep patient rooms calm and comfortable, CCTV and access control for ICUs, pharmacies and entrances with reliable Wi-Fi throughout, and token displays, PA and energy monitoring that keep reception, OPD and operations running smoothly.',
    cardServices: ['Patient room lighting & climate', 'CCTV & access control', 'Token & queue displays', 'Hospital-wide PA'],
    groups: [
      {
        title: 'Patient Rooms & Wards',
        iconName: 'BedDouble',
        image: img('hospitals/patient-rooms'),
        items: ['Lighting automation', 'Climate & HVAC control', 'Motorized blinds & curtains', 'Bedside room controller'],
      },
      {
        title: 'Safety & Security',
        iconName: 'ShieldCheck',
        image: img('hospitals/safety-network'),
        items: ['CCTV & surveillance', 'Access control for ICU, OT & pharmacy', 'Wi-Fi & networking'],
      },
      {
        title: 'Reception & Operations',
        iconName: 'Megaphone',
        image: img('hospitals/reception-signage'),
        items: ['Token & queue displays', 'PA & paging system', 'IoT timers & sensors', 'Energy monitoring system'],
      },
    ],
    defaultServices: [
      'dali-and-smart-lighting-control',
      'hvac-and-climate-automation',
      'motorized-blinds-and-curtains',
      'security-cctv-and-access-control',
      'conference-room-av',
    ],
    contactPropertyType: 'Hospital / Healthcare',
  },
];

// Slugs of the built-in industries (kept for reference; models accept any industry slug).
const INDUSTRY_SLUGS = DEFAULT_INDUSTRIES.map((i) => i.slug);

// Industry slugs are lowercase words joined by hyphens, e.g. "corporate-offices".
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

module.exports = { DEFAULT_INDUSTRIES, INDUSTRY_SLUGS, SLUG_PATTERN };
