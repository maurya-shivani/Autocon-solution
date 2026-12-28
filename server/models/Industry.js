const mongoose = require('mongoose');
const { SLUG_PATTERN } = require('../config/industries');

const slugify = (text) =>
  String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // "Cafés" -> "cafes"
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const trimmedList = { type: [{ type: String, trim: true }], default: [] };

// A photo on the homepage card, captioned with the service it shows.
const slideSchema = new mongoose.Schema(
  {
    image: { type: String, trim: true, required: true },
    label: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

// A group of services in the "What We Provide" section of the industry page.
const groupSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    iconName: { type: String, trim: true, default: 'Cpu' },
    image: { type: String, trim: true, default: '' },
    items: trimmedList,
  },
  { _id: false }
);

// "Find Your Space": an industry card on the homepage and its page at /industries/:slug.
const industrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // Page address /industries/<slug>. Projects store this slug in `industry`.
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      match: [SLUG_PATTERN, 'Use lowercase letters, numbers and hyphens only'],
    },
    iconName: { type: String, trim: true, default: 'Building2' },
    // Lower numbers appear first.
    order: { type: Number, default: 100 },
    // Hidden industries are only visible in the admin panel.
    isPublished: { type: Boolean, default: true },
    // Banner photo on the industry page.
    image: { type: String, trim: true, default: '' },
    slides: { type: [slideSchema], default: [] },
    tagline: { type: String, trim: true, default: '' },
    // Short summary used for search engines (meta description).
    description: { type: String, trim: true, default: '' },
    intro: { type: String, trim: true, default: '' },
    // Key services listed on the homepage card.
    cardServices: trimmedList,
    groups: { type: [groupSchema], default: [] },
    // Service slugs shown under "Our Solutions" when no service has this industry ticked.
    defaultServices: trimmedList,
    // Property type pre-selected on the contact form when the visitor comes from this industry.
    contactPropertyType: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// Derive slug from name when not supplied.
industrySchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = slugify(this.name);
});

industrySchema.statics.slugify = slugify;

module.exports = mongoose.model('Industry', industrySchema);
