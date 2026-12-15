const mongoose = require('mongoose');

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
  },
  { timestamps: true }
);

// Derive slug from title when not supplied.
serviceSchema.pre('validate', function () {
  if (!this.slug && this.title) this.slug = slugify(this.title);
});

serviceSchema.statics.slugify = slugify;

module.exports = mongoose.model('Service', serviceSchema);
