const mongoose = require('mongoose');
const { SLUG_PATTERN } = require('../config/industries');

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: ['Home', 'Commercial'], required: true },
    shortDesc: { type: String, required: true, trim: true },
    fullDesc: { type: String, default: '' },
    features: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    iconName: { type: String, default: 'Cpu' },
    // Optional cover image (full URL or a path like /images/...). Empty = the website's built-in image.
    imageUrl: { type: String, trim: true, default: '' },
    // Display order: core offerings use 1-5, supporting services 10+, anything added later defaults to 100.
    order: { type: Number, default: 100 },
    // "Find Your Space": slugs of the industries this service is offered for (Admin > Find Your Space).
    // Empty = each industry's "default services" list decides.
    industries: {
      type: [String],
      default: [],
      validate: { validator: (list) => list.every((v) => SLUG_PATTERN.test(v)), message: 'Invalid industry' },
    },
  },
  { timestamps: true }
);

// Derive slug from title when not supplied.
serviceSchema.pre('validate', function () {
  if (!this.slug && this.title) this.slug = slugify(this.title);
});

serviceSchema.statics.slugify = slugify;

module.exports = mongoose.model('Service', serviceSchema);
