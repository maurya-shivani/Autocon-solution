const mongoose = require('mongoose');
const { SLUG_PATTERN } = require('../config/industries');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    clientName: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    propertyType: { type: String, trim: true, default: '' },
    deviceCount: { type: Number, min: 0, default: 0 },
    completionYear: { type: Number, min: 1990, max: 2100 },
    technologiesUsed: { type: [String], default: [] },
    summary: { type: String, default: '' },
    // Case study shown on the industry page and the project page: what the client asked for,
    // and the solution we delivered. Optional; older projects simply don't show these.
    requirement: { type: String, trim: true, default: '' },
    solution: { type: String, trim: true, default: '' },
    highlights: { type: [String], default: [] },
    // Optional project photo (full URL or a path like /images/...). Empty = a labelled representative image.
    imageUrl: { type: String, trim: true, default: '' },

    // "Find Your Space": slug of the industry this project belongs to (Admin > Find Your Space).
    // Empty = not assigned (still shown on /projects).
    industry: {
      type: String,
      trim: true,
      default: '',
      validate: { validator: (v) => v === '' || SLUG_PATTERN.test(v), message: 'Invalid industry' },
    },
    // Services provided to this client (references to Service records).
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    // Extra project photos shown on the project detail page.
    gallery: { type: [String], default: [] },
    // Hidden projects are only visible in the admin panel. Older records without this field count as published.
    isPublished: { type: Boolean, default: true },
    // Example project (not a real client): the website labels it "Sample project".
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
