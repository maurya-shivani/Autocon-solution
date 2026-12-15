const mongoose = require('mongoose');

const INQUIRY_STATUSES = ['New', 'Site Visit', 'BOQ Sent', 'Completed'];

// Project execution checklist steps (keys must match client/src/config/adminOptions.js).
const CHECKLIST_KEYS = [
  'initialCall',
  'siteVisitScheduled',
  'floorPlanReceived',
  'boqSent',
  'advancePayment',
  'installationComplete',
];

const inquirySchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  city: { type: String, trim: true, default: '' },
  propertyType: { type: String, trim: true, default: '' },
  servicesInterested: { type: [String], default: [] },
  estimatedBudget: { type: String, trim: true, default: '' },
  message: { type: String, trim: true, default: '' },
  status: { type: String, enum: INQUIRY_STATUSES, default: 'New' },
  // Completed checklist steps: step key -> date it was ticked. Unticked steps are absent.
  checklist: { type: Map, of: Date, default: {} },
  createdAt: { type: Date, default: Date.now },
}, {
  // Send the checklist Map as a plain object in API responses.
  toJSON: { flattenMaps: true },
});

inquirySchema.statics.STATUSES = INQUIRY_STATUSES;
inquirySchema.statics.CHECKLIST_KEYS = CHECKLIST_KEYS;

module.exports = mongoose.model('Inquiry', inquirySchema);
