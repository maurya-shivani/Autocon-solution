// "Find Your Space": industries shown on the homepage and at /industries/:slug.
// The live content comes from the database and is edited in Admin > Find Your Space
// (see context/Industries.jsx). The list below is the built-in content: the website shows it
// until the API answers, and keeps showing it if the API is offline. Keep it in step with
// DEFAULT_INDUSTRIES in server/config/industries.js.
//
//   iconName       lucide icon name, see components/ServiceIcon.jsx
//   image          cover photo (industry page banner), see public/images/CREDITS.md
//   slides         photos the homepage card rotates through, each captioned with the service it shows
//   tagline        one line under the name (card + page banner)
//   cardServices   the key services listed on the homepage card
//   groups         every service we provide, grouped ("What We Provide" section)
//   intro          introduction on the industry page
//
// The industry page also lists the client projects of that industry (Admin > Projects), each with
// the client's requirement and our solution. defaultServices is kept for compatibility; the page
// no longer shows a separate list of solutions.
export const FALLBACK_INDUSTRIES = [
  {
    slug: 'luxury-residences',
    name: 'Luxury Residences',
    iconName: 'House',
    image: '/images/industries/luxury-residences/home-theatre.jpg',
    slides: [
      { image: '/images/industries/luxury-residences/home-theatre.jpg', label: 'Home Theatre' },
      { image: '/images/industries/luxury-residences/one-touch-control.jpg', label: 'One-Touch Control' },
      { image: '/images/industries/luxury-residences/comfort-control.jpg', label: 'Curtain Motors' },
      { image: '/images/industries/luxury-residences/security-access.jpg', label: 'Video Door Phone' },
      { image: '/images/industries/luxury-residences/signature-features.jpg', label: 'Fibre Optic Ceiling' },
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
        image: '/images/industries/luxury-residences/comfort-control.jpg',
        items: ['KNX automation', 'Curtain motors', 'Gate automation', 'Smart glass', 'Wi-Fi & networking'],
      },
      {
        title: 'Security & Access',
        iconName: 'ShieldCheck',
        image: '/images/industries/luxury-residences/security-access.jpg',
        items: ['Security & surveillance', 'IP video door phone', 'Digital locks'],
      },
      {
        title: 'Entertainment',
        iconName: 'Clapperboard',
        image: '/images/industries/luxury-residences/home-theatre.jpg',
        items: [
          'Home theatre & lounge',
          'Music solutions',
          'Multi-room music control',
          'Designer outdoor audio',
          'Interactive & large display',
          'Mirror TV',
        ],
      },
      {
        title: 'Signature Features',
        iconName: 'Sparkles',
        image: '/images/industries/luxury-residences/signature-features.jpg',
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
    image: '/images/industries/corporate-offices/meeting-room.jpg',
    slides: [
      { image: '/images/industries/corporate-offices/meeting-room.jpg', label: 'Board Rooms' },
      { image: '/images/industries/corporate-offices/meeting-spaces.jpg', label: 'Conference Rooms' },
      { image: '/images/industries/corporate-offices/access-security.jpg', label: 'Face-Recognition Access' },
      { image: '/images/industries/corporate-offices/communication-control.jpg', label: 'Interactive Displays' },
    ],
    tagline: 'Meetings, access and communication for your workplace.',
    description: 'Conference and board rooms, access control, digital signage, PA and KNX automation for offices.',
    intro:
      'Conference, board and meeting rooms that are ready to use, access control and surveillance that keep your workplace secure, and digital signage, PA, networking and KNX automation that keep everyone informed and in control.',
    cardServices: ['Conference & board rooms', 'Access control', 'Digital signage displays', 'PA solutions'],
    groups: [
      {
        title: 'Meeting Spaces',
        iconName: 'Presentation',
        image: '/images/industries/corporate-offices/meeting-spaces.jpg',
        items: ['Conference rooms', 'Board rooms', 'Meeting rooms'],
      },
      {
        title: 'Access & Security',
        iconName: 'ScanFace',
        image: '/images/industries/corporate-offices/access-security.jpg',
        items: ['Access control', 'Security & surveillance'],
      },
      {
        title: 'Communication & Control',
        iconName: 'Megaphone',
        image: '/images/industries/corporate-offices/communication-control.jpg',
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
    image: '/images/industries/enterprises/venues-audio.jpg',
    slides: [
      { image: '/images/industries/enterprises/venues-audio.jpg', label: 'Amphitheatres & Events' },
      { image: '/images/industries/enterprises/entry-facility.jpg', label: 'Energy Monitoring' },
      { image: '/images/industries/enterprises/experience-services.jpg', label: 'Intelligent Scenting' },
    ],
    tagline: 'Large venues and facilities, managed smartly.',
    description: 'Auditoriums, amphitheatres, professional audio, smart entry and parking, and energy monitoring for large facilities.',
    intro:
      'Auditoriums, amphitheatres and professional audio for large venues, smart entry, parking and energy monitoring for facilities, and guest-room control, intelligent scenting and custom software that make every space run smarter.',
    cardServices: ['Auditoriums & amphitheatres', 'Professional audio solutions', 'Smart entry & parking', 'Energy monitoring system'],
    groups: [
      {
        title: 'Venues & Audio',
        iconName: 'Theater',
        image: '/images/industries/enterprises/venues-audio.jpg',
        items: ['Auditoriums', 'Amphitheatres', 'Professional audio solutions'],
      },
      {
        title: 'Entry & Facility',
        iconName: 'Gauge',
        image: '/images/industries/enterprises/entry-facility.jpg',
        items: ['Smart entry & parking management', 'Energy monitoring system', 'IoT timers & sensors'],
      },
      {
        title: 'Experience & Services',
        iconName: 'ConciergeBell',
        image: '/images/industries/enterprises/experience-services.jpg',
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
    image: '/images/industries/education/smart-classrooms.jpg',
    slides: [
      { image: '/images/industries/education/smart-classrooms.jpg', label: 'Smart Virtual Classrooms' },
      { image: '/images/industries/education/halls-events.jpg', label: 'Auditoriums' },
      { image: '/images/industries/education/campus-management.jpg', label: 'Interactive Panels' },
    ],
    tagline: 'Classrooms, halls and campuses that engage.',
    description: 'Smart virtual classrooms, interactive panels, auditoriums, PA and campus energy management for schools and colleges.',
    intro:
      'Smart virtual classrooms with interactive panels and e-podiums, auditoriums, amphitheatres and PA for halls and events, and digital signage, IoT sensors and energy monitoring that make campus management simple.',
    cardServices: ['Smart virtual classrooms', 'Interactive panels', 'Auditoriums & amphitheatres', 'Digital signage displays'],
    groups: [
      {
        title: 'Smart Classrooms',
        iconName: 'MonitorSmartphone',
        image: '/images/industries/education/smart-classrooms.jpg',
        items: ['Smart virtual classrooms', 'Interactive panels', 'E-podium'],
      },
      {
        title: 'Halls & Events',
        iconName: 'Speaker',
        image: '/images/industries/education/halls-events.jpg',
        items: ['Auditoriums', 'Amphitheatres', 'PA solutions'],
      },
      {
        title: 'Campus Management',
        iconName: 'Gauge',
        image: '/images/industries/education/campus-management.jpg',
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
    image: '/images/industries/hospitals/patient-rooms.jpg',
    slides: [
      { image: '/images/industries/hospitals/patient-rooms.jpg', label: 'Smart Patient Rooms' },
      { image: '/images/industries/hospitals/safety-network.jpg', label: 'Security & Access Control' },
      { image: '/images/industries/hospitals/reception-signage.jpg', label: 'Token Displays & PA' },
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
        image: '/images/industries/hospitals/patient-rooms.jpg',
        items: ['Lighting automation', 'Climate & HVAC control', 'Motorized blinds & curtains', 'Bedside room controller'],
      },
      {
        title: 'Safety & Security',
        iconName: 'ShieldCheck',
        image: '/images/industries/hospitals/safety-network.jpg',
        items: ['CCTV & surveillance', 'Access control for ICU, OT & pharmacy', 'Wi-Fi & networking'],
      },
      {
        title: 'Reception & Operations',
        iconName: 'Megaphone',
        image: '/images/industries/hospitals/reception-signage.jpg',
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

/** Total number of services we provide for an industry (all groups). */
export const serviceCount = (industry) => (industry.groups || []).reduce((n, g) => n + (g.items?.length || 0), 0);
