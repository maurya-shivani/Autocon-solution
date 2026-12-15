const mongoose = require('mongoose');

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
    highlights: { type: [String], default: [] },
    // Optional project photo (full URL or a path like /images/...). Empty = a labelled representative image.
    imageUrl: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
