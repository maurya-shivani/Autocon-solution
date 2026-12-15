// One-click checklist options for the admin forms. Edit these lists to change the preset chips.

export const TECH_OPTIONS = [
  'KNX',
  'Control4',
  'Lutron',
  'Crestron',
  'DALI-2',
  'VRF HVAC Integration',
  'Motorized Curtains & Blinds',
  'IP CCTV & Surveillance',
  'Video Door Phone',
  'Biometric Access Control',
  'Dolby Atmos Home Theatre',
  'Multi-Room Audio',
  'Smart Lighting Control',
  'Gate Automation',
];

export const HIGHLIGHT_OPTIONS = [
  'Complete App & Voice Control',
  'Automated Daylight & Scene Presets',
  'Centralized Climate & Energy Saving',
  'Dedicated Acoustic Treated Cinema',
  '24/7 Remote Security Monitoring',
  'Zero-Clutter Wall Keypads',
];

export const SERVICE_FEATURE_OPTIONS = [
  'Site Survey & BOQ',
  'Custom System Design',
  'Wiring & Hardware Installation',
  'Programming & Scene Calibration',
  '24/7 AMC & Support',
];

// Project execution steps for each inquiry. Keys must match CHECKLIST_KEYS in server/models/Inquiry.js.
export const INQUIRY_CHECKLIST = [
  { key: 'initialCall', label: 'Initial Call Done' },
  { key: 'siteVisitScheduled', label: 'Site Visit Scheduled' },
  { key: 'floorPlanReceived', label: 'Floor Plan Received' },
  { key: 'boqSent', label: 'BOQ Sent' },
  { key: 'advancePayment', label: 'Advance Payment' },
  { key: 'installationComplete', label: 'Installation Complete' },
];
