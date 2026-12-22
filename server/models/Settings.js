const mongoose = require('mongoose');

// Live website settings, edited from the admin "Site Settings" tab.
// A single document (key: "site") holds everything.
const DEFAULT_SETTINGS = {
  heroHeadline: 'Spaces that respond\nto the way you live.',
  heroHighlight: 'respond',
  heroImage: '',
  offices: [
    {
      label: 'Head Office',
      address:
        'Anuvrat Dwar, Block no.3, A13 Chandramani society, Next to Dharti Namkeen, in-between Breadline circle, to, Udhana - Magdalla Rd, Surat, Gujarat 395017',
    },
  ],
  phones: ['+91 90990 00575', '+91 96876 66807'],
  email: 'sales@autoconsolutions.in',
  hours: 'Mon to Sat, 10:00 AM to 7:00 PM',
  whatsappNumber: '919824777939',
  whatsappMessage: 'Hello Autocon Solutions, I would like to inquire about Smart Home & AV Automation solutions.',
  isWhatsappEnabled: true,
  // New-inquiry alerts (admin only, never sent to the public site).
  notifyEmail: 'sales@autoconsolutions.in',
  notifySmsPhone: '919099000575',
  isEmailAlertEnabled: true,
  isSmsAlertEnabled: true,
};

// Fields only the admin may read: stripped from the public GET /api/settings.
const PRIVATE_FIELDS = ['notifyEmail', 'notifySmsPhone', 'isEmailAlertEnabled', 'isSmsAlertEnabled'];

const officeSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: '', maxlength: 80 },
    address: { type: String, trim: true, required: true, maxlength: 300 },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    heroHeadline: { type: String, trim: true, maxlength: 160, default: DEFAULT_SETTINGS.heroHeadline },
    heroHighlight: { type: String, trim: true, maxlength: 60, default: DEFAULT_SETTINGS.heroHighlight },
    heroImage: { type: String, trim: true, default: '' },
    offices: { type: [officeSchema], default: DEFAULT_SETTINGS.offices },
    phones: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      default: DEFAULT_SETTINGS.phones,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: DEFAULT_SETTINGS.email,
      match: [/^$|^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    hours: { type: String, trim: true, maxlength: 80, default: DEFAULT_SETTINGS.hours },
    // Floating WhatsApp button: digits only, with country code (e.g. 919099000575).
    whatsappNumber: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.whatsappNumber,
      match: [/^\d{8,15}$/, 'WhatsApp number must be 8-15 digits including the country code, e.g. 919099000575'],
    },
    whatsappMessage: { type: String, trim: true, maxlength: 500, default: DEFAULT_SETTINGS.whatsappMessage },
    isWhatsappEnabled: { type: Boolean, default: DEFAULT_SETTINGS.isWhatsappEnabled },
    notifyEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: DEFAULT_SETTINGS.notifyEmail,
      match: [/^\S+@\S+\.\S+$/, 'Admin notification email must be a valid email address'],
    },
    // Digits only, with country code (e.g. 919099000575).
    notifySmsPhone: {
      type: String,
      trim: true,
      default: DEFAULT_SETTINGS.notifySmsPhone,
      match: [/^$|^\d{10,15}$/, 'Admin SMS number must be 10-15 digits including the country code, e.g. 919099000575'],
    },
    isEmailAlertEnabled: { type: Boolean, default: DEFAULT_SETTINGS.isEmailAlertEnabled },
    isSmsAlertEnabled: { type: Boolean, default: DEFAULT_SETTINGS.isSmsAlertEnabled },
  },
  { timestamps: true }
);

settingsSchema.statics.DEFAULTS = DEFAULT_SETTINGS;
settingsSchema.statics.PRIVATE_FIELDS = PRIVATE_FIELDS;

module.exports = mongoose.model('Settings', settingsSchema);
