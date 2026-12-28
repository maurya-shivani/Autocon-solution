/*
 * Seeds the 5 core offerings, the supporting automation services and the flagship case study.
 * Safe to re-run: records are upserted (services by slug, projects by title),
 * so anything added through the admin panel is left alone. Inquiries are never touched.
 * Services with `renamedFrom` take over the record that had the old slug (same id, no duplicate).
 *
 *   npm run seed
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Service = require('./models/Service');
const Project = require('./models/Project');

const services = [
  // ── Core offerings (order 1-5) ────────────────────────────────────────────
  {
    title: 'Home Automation',
    renamedFrom: 'knx-home-automation',
    order: 1,
    category: 'Home',
    iconName: 'Cpu',
    shortDesc:
      'Lighting, climate, curtains, security and entertainment working together as one smart home, controlled from keypads, app or voice.',
    fullDesc:
      'We design, program and commission whole-home automation on reliable wired backbones such as KNX, with premium user interfaces such as Control4 on top. Every switch, sensor and actuator talks to the others without depending on Wi-Fi, so the system lasts the life of the building and can be extended room by room. Personalised scenes and schedules are built around how your family actually lives.',
    features: [
      'Designer keypads and touch panels in every room',
      'One-touch scenes: Welcome, Away, Movie, Good Night',
      'Lighting, HVAC, curtains and security in one system',
      'Presence and daylight sensors for automatic lighting',
      'Remote access, app and voice control from anywhere',
      'Full programming documentation at handover',
    ],
    technologies: ['KNX', 'Control4', 'DALI-2', 'KNX IP Router', 'Alexa / Google Assistant'],
  },
  {
    title: 'Audio-Video Solutions',
    order: 2,
    category: 'Home',
    iconName: 'MonitorSpeaker',
    shortDesc:
      'Multi-room audio and whole-property video distribution with discreet speakers and one remote for everything.',
    fullDesc:
      'Bring music and video to every space, from the living room and master suite to the terrace and pool deck. We design distributed audio-video systems with in-ceiling and in-wall speakers, centralised AV racks and video distribution, so any source can play in any room. Everything is tied into your automation, so a single scene can set the lights, the music and the screen together.',
    features: [
      'Multi-room streaming audio across indoor and outdoor zones',
      'Architectural in-ceiling, in-wall and landscape speakers',
      'Centralised AV rack with video distribution to every TV',
      'Large-format displays and video walls',
      'Single remote, app or keypad control for all AV',
      'Integration with lighting and automation scenes',
    ],
    technologies: ['Multi-room streaming', 'HDBaseT', 'HDMI over IP', 'Network AV', 'Control4 audio'],
  },
  {
    title: 'Home Theater Systems',
    renamedFrom: 'home-theatre-and-multi-room-audio',
    order: 3,
    category: 'Home',
    iconName: 'Clapperboard',
    shortDesc:
      'Dedicated Dolby Atmos home theaters, designed, acoustically treated, calibrated and controlled with one touch.',
    fullDesc:
      'From a dedicated cinema room to a living-room media setup, we handle acoustic design, seating layout, projector or large-format display, Dolby Atmos speaker placement and professional calibration. The result is a true cinema experience at home, started with a single "Movie" scene that dims the lights, closes the curtains and powers up the system.',
    features: [
      'Dolby Atmos / DTS:X speaker design and calibration',
      '4K laser projectors and acoustically transparent screens',
      'Acoustic treatment and sound isolation',
      'Recliner seating and theater lighting scenes',
      'Motorised screens and TV lifts',
      'One-touch "Movie" scene: lights dim, screen drops, AV powers up',
    ],
    technologies: ['Dolby Atmos', 'DTS:X', 'AV receivers & processors', '4K laser projection', 'Acoustic panels'],
  },
  {
    title: 'Conference Room Solutions',
    renamedFrom: 'conference-room-av',
    order: 4,
    category: 'Commercial',
    iconName: 'Presentation',
    shortDesc:
      'Meeting and boardroom AV with wireless presentation, video conferencing and one-touch room control.',
    fullDesc:
      'We build meeting spaces that simply work: large-format displays or LED walls, wireless screen sharing, ceiling microphones and PTZ cameras for Teams and Zoom, and a single touch panel that powers the room, sets the lights and lowers the blinds. From huddle rooms to boardrooms and training halls, every room is standardised so staff can walk in and start.',
    features: [
      'Wireless BYOD presentation (click-and-share)',
      'Microsoft Teams / Zoom Rooms video conferencing',
      'Beamforming ceiling microphones and DSP audio',
      'PTZ and auto-framing cameras',
      'Touch-panel room control: display, lights, blinds, HVAC',
      'Room booking panels and usage analytics',
    ],
    technologies: ['Microsoft Teams Rooms', 'Zoom Rooms', 'DSP audio', 'HDBaseT', 'Room control panels'],
  },
  {
    title: 'Amphitheater Solutions',
    order: 5,
    category: 'Commercial',
    iconName: 'Theater',
    shortDesc:
      'Professional sound, stage lighting and show control for amphitheaters, auditoriums and event venues.',
    fullDesc:
      'Large venues need clear, even sound for every seat and lighting that makes every performance look its best. We design and integrate professional line-array sound reinforcement, stage and architectural lighting, projection and LED screens, and centralised show control for open-air amphitheaters, auditoriums, clubhouses and institutional venues.',
    features: [
      'Line-array and distributed sound reinforcement',
      'Acoustic modelling for even coverage across seating',
      'Stage, architectural and effects lighting with DMX control',
      'LED walls and large-venue projection',
      'Wireless microphones and stage monitoring',
      'Centralised show control and simple operator panels',
    ],
    technologies: ['Line arrays', 'DSP', 'DMX512', 'LED video walls', 'Show control'],
  },

  // ── Supporting automation services (order 10+) ────────────────────────────
  {
    title: 'Control4 Smart Home',
    order: 10,
    category: 'Home',
    iconName: 'Smartphone',
    shortDesc:
      'A single, intuitive Control4 interface for lights, music, video, climate and security across the whole home.',
    fullDesc:
      'Control4 brings every system in your home together under one easy interface: touch screens, the Control4 app, the handheld remote or your voice. As a Control4 integrator we handle design, programming and after-sales support, building personalised scenes and schedules around how your family actually lives. Control4 also sits happily on top of a KNX backbone, giving you the reliability of wired control with a premium user experience.',
    features: [
      'Wall-mounted and tabletop touch screens',
      'Control4 app for iOS and Android with remote access',
      'Voice control via Alexa and Google Assistant',
      'Custom scenes, schedules and "when-then" automations',
      'Integration with KNX, HVAC, CCTV, door phones and AV',
      '4Sight remote monitoring and over-the-air updates',
    ],
    technologies: ['Control4 OS 3', 'Control4 EA/CORE controllers', 'Zigbee', 'Wi-Fi', 'KNX gateway'],
  },
  {
    title: 'DALI & Smart Lighting Control',
    order: 11,
    category: 'Commercial',
    iconName: 'Lightbulb',
    shortDesc:
      'Addressable DALI and DALI-2 lighting control with tunable white, scene setting and daylight harvesting.',
    fullDesc:
      'Lighting is the single biggest lever for comfort and energy savings in any space. We deliver DALI / DALI-2 and phase-cut dimming solutions for offices, hotels, retail and luxury residences: every fitting is individually addressable, so zones can be regrouped in software without rewiring. Tunable-white circadian schedules, daylight harvesting and occupancy control cut energy use while making spaces feel better.',
    features: [
      'Individually addressable DALI / DALI-2 drivers',
      'Tunable white and RGBW architectural scenes',
      'Daylight harvesting and occupancy-based dimming',
      'Emergency lighting monitoring and test reports',
      'Zone regrouping in software with no rewiring',
      'Integration with KNX, BMS and Control4',
    ],
    technologies: ['DALI-2', 'DALI DT8', 'KNX-DALI gateway', 'Phase-cut dimming', '0-10V'],
  },
  {
    title: 'HVAC & Climate Automation',
    order: 12,
    category: 'Commercial',
    iconName: 'Thermometer',
    shortDesc:
      'Integrated control of VRF/VRV, AC, underfloor heating and ventilation for comfort and lower energy bills.',
    fullDesc:
      'We integrate VRF/VRV systems, split ACs, fresh-air units and underfloor heating into your automation platform, so temperature is managed intelligently rather than by a drawer full of remotes. Occupancy-based setback, window contacts and schedules keep rooms comfortable when they are in use and efficient when they are not, across homes, offices and hospitality projects.',
    features: [
      'Room-by-room temperature control from keypads and app',
      'VRF/VRV integration via KNX, Modbus and BACnet gateways',
      'Occupancy- and schedule-based energy saving',
      'Window and door contacts that pause cooling automatically',
      'Fresh-air and air-quality (CO2) based ventilation',
      'Central dashboard for facility managers',
    ],
    technologies: ['KNX', 'Modbus', 'BACnet', 'Daikin / Mitsubishi / LG VRF gateways', 'Intesis'],
  },
  {
    title: 'Motorized Blinds & Curtains',
    order: 13,
    category: 'Home',
    iconName: 'Blinds',
    shortDesc:
      'Silent motorised curtains, blinds and shades that open with the sunrise and close at a touch.',
    fullDesc:
      'Motorised window treatments add comfort, privacy and protection for your interiors. We supply and install quiet tubular and track motors for curtains, roller, Roman, Venetian and Zebra blinds, then link them to scenes and the sun: shades lower automatically on the hot west façade in the afternoon and open gently in the morning.',
    features: [
      'Whisper-quiet curtain track and roller motors',
      'Scene integration: Movie, Morning, Privacy',
      'Sun-tracking and time-based schedules',
      'Wired (KNX / dry-contact) and wireless options',
      'Manual override and obstacle detection',
      'Large-span and curved track solutions',
    ],
    technologies: ['Somfy', 'KNX blind actuators', 'Dry contact', 'RS-485', 'Zigbee'],
  },
  {
    title: 'Security, CCTV & Access Control',
    order: 14,
    category: 'Commercial',
    iconName: 'ShieldCheck',
    shortDesc:
      'IP CCTV, video door phones, intrusion alarms and access control, all visible from one app.',
    fullDesc:
      'We design end-to-end security systems for villas, apartments, offices and industrial sites: high-resolution IP cameras with analytics, NVR recording, video door phones, intrusion and fire alarms, and biometric / RFID access control. Everything is integrated with your automation, so an alarm can switch on the lights, close blinds and push a live camera view to your phone.',
    features: [
      '4K IP cameras with AI person and vehicle detection',
      'NVR recording with remote playback',
      'Video door phones with mobile call forwarding',
      'Intrusion alarm with zone arming from keypads',
      'Biometric, RFID and smart-lock access control',
      'Automation triggers: lights on, sirens, notifications',
    ],
    technologies: ['Hikvision', 'Dahua', 'ONVIF', 'PoE networking', 'Control4 / KNX integration'],
  },
];

const projects = [
  {
    title: 'Rajubhai Shah Residence, Surat',
    clientName: 'Rajubhai Shah',
    location: 'Vesu, Surat, Gujarat',
    propertyType: 'Luxury Villa',
    industry: 'luxury-residences',
    // Services provided to this client, by service slug (turned into references below).
    serviceSlugs: [
      'home-automation',
      'control4-smart-home',
      'home-theater-systems',
      'audio-video-solutions',
      'dali-and-smart-lighting-control',
      'hvac-and-climate-automation',
      'motorized-blinds-and-curtains',
      'security-cctv-and-access-control',
    ],
    deviceCount: 320,
    completionYear: 2025,
    technologiesUsed: [
      'KNX',
      'Control4',
      'DALI-2',
      'VRF HVAC Integration',
      'Motorized Curtains',
      'IP CCTV',
      'Video Door Phone',
      'Dolby Atmos Home Theatre',
      'Multi-Room Audio',
    ],
    summary:
      'A 4-storey, 8,500 sq. ft. luxury villa automated end to end on a KNX backbone with a Control4 user interface. Every light, curtain, AC unit, camera and speaker in the home is controlled from designer keypads, touch screens, the Control4 app or voice, with personalised scenes for each family member and a dedicated 9-seat Dolby Atmos cinema.',
    highlights: [
      'KNX wired backbone across 4 floors with 320+ connected devices',
      'Control4 touch screens on every floor plus app and voice control',
      'DALI-2 tunable-white lighting in living, dining and master suite',
      'Motorized curtains on 38 windows with sun-tracking schedules',
      'VRF air-conditioning integrated room by room with occupancy setback',
      '16-camera IP CCTV and video door phone, viewable on mobile',
      '9-seat Dolby Atmos 7.2.4 home theatre with one-touch "Movie" scene',
      'Multi-room audio across 12 zones including terrace and pool deck',
    ],
  },
];

async function seed() {
  await connectDB();

  for (const { renamedFrom, ...data } of services) {
    const slug = Service.slugify(data.title);

    // Renamed service: move the old record to the new slug instead of creating a duplicate.
    if (renamedFrom && !(await Service.exists({ slug }))) {
      const moved = await Service.updateOne({ slug: renamedFrom }, { $set: { slug } });
      if (moved.modifiedCount) console.log(`  ↻ renamed  ${renamedFrom} → ${slug}`);
    }

    await Service.findOneAndUpdate(
      { slug },
      { ...data, slug },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    console.log(`  ✓ service  ${data.category.padEnd(10)} ${data.title}`);
  }

  // Services added earlier through the admin panel have no `order` yet: list them after the seeded ones.
  await Service.updateMany({ order: { $exists: false } }, { $set: { order: 100 } });

  for (const { serviceSlugs = [], ...data } of projects) {
    const linked = await Service.find({ slug: { $in: serviceSlugs } }, '_id');
    data.services = linked.map((s) => s._id);
    await Project.findOneAndUpdate({ title: data.title }, data, {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    console.log(`  ✓ project  ${data.title}`);
  }

  const [s, p] = await Promise.all([Service.countDocuments(), Project.countDocuments()]);
  console.log(`\nSeed complete: ${s} services, ${p} projects in database.`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
