const express = require('express');
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');

const router = express.Router();

const EDITABLE = [
  'heroHeadline',
  'heroHighlight',
  'heroImage',
  'offices',
  'phones',
  'email',
  'hours',
  'whatsappNumber',
  'whatsappMessage',
  'isWhatsappEnabled',
  'notifyEmail',
  'notifySmsPhone',
  'isEmailAlertEnabled',
  'isSmsAlertEnabled',
];

const strip = (doc) => {
  const { _id, __v, key, ...rest } = doc;
  return rest;
};

// All settings, merged over the defaults.
const full = (doc) => (doc ? { ...Settings.DEFAULTS, ...strip(doc) } : { ...Settings.DEFAULTS });

// Public view: without the admin-only alert settings (notification email / SMS number).
const publicView = (doc) => {
  const all = full(doc);
  for (const k of Settings.PRIVATE_FIELDS) delete all[k];
  return all;
};

// GET /api/settings (public): live website settings, or the defaults if none saved yet
router.get('/', async (req, res) => {
  res.json(publicView(await Settings.findOne({ key: 'site' }).lean()));
});

// GET /api/settings/admin (admin): everything, including the new-inquiry alert settings
router.get('/admin', protect, async (req, res) => {
  res.json(full(await Settings.findOne({ key: 'site' }).lean()));
});

// PUT /api/settings (admin): save any of the editable fields
router.put('/', protect, async (req, res) => {
  const body = req.body || {};
  const update = {};
  for (const k of EDITABLE) if (body[k] !== undefined) update[k] = body[k];

  // Phone numbers stored as digits only ("+91 90990 00575" -> "919099000575"); toggles must be real booleans.
  if (update.whatsappNumber !== undefined) update.whatsappNumber = String(update.whatsappNumber).replace(/\D/g, '');
  if (update.notifySmsPhone !== undefined) update.notifySmsPhone = String(update.notifySmsPhone).replace(/\D/g, '');
  for (const k of ['isWhatsappEnabled', 'isEmailAlertEnabled', 'isSmsAlertEnabled']) {
    if (update[k] !== undefined) update[k] = update[k] === true;
  }

  // Tidy lists: drop empty rows so a blank input never reaches the live site.
  if (Array.isArray(update.phones)) update.phones = update.phones.map((p) => String(p).trim()).filter(Boolean);
  if (Array.isArray(update.offices)) {
    update.offices = update.offices
      .map((o) => ({ label: String(o?.label || '').trim(), address: String(o?.address || '').trim() }))
      .filter((o) => o.address);
  }

  const doc = await Settings.findOneAndUpdate(
    { key: 'site' },
    { $set: update },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  res.json(full(doc));
});

module.exports = router;
