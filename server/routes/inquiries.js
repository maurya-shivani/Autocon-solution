const express = require('express');
const Inquiry = require('../models/Inquiry');
const { protect } = require('../middleware/auth');
const { notifyNewInquiry } = require('../services/notifications');

const router = express.Router();

const PUBLIC_FIELDS = [
  'fullName',
  'phone',
  'email',
  'city',
  'propertyType',
  'servicesInterested',
  'estimatedBudget',
  'message',
];

const pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

// POST /api/inquiries (public contact / quote form)
// Status and createdAt are server-controlled and ignored if sent.
router.post('/', async (req, res) => {
  const data = pick(req.body || {}, PUBLIC_FIELDS);
  if (typeof data.servicesInterested === 'string') data.servicesInterested = [data.servicesInterested];
  const inquiry = await Inquiry.create(data);
  const reply = { message: 'Thank you! Our team will contact you shortly.', id: inquiry._id };
  // notifyNewInquiry never throws; a missing key or provider error is only logged.
  const notify = () => notifyNewInquiry(inquiry).catch((err) => console.error('[notify] unexpected error:', err));

  if (process.env.VERCEL) {
    // Vercel stops the function as soon as the reply is sent, so send the alerts first.
    await notify();
    return res.status(201).json(reply);
  }
  // On a normal server the alerts run after the reply, so the visitor never waits on SMTP or SMS.
  res.status(201).json(reply);
  notify();
});

// GET /api/inquiries?status=New&q=surat (admin)
router.get('/', protect, async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    const rx = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: rx }, { phone: rx }, { email: rx }, { city: rx }];
  }
  const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 });
  res.json(inquiries);
});

// GET /api/inquiries/stats (admin): counts per status for the dashboard
router.get('/stats', protect, async (req, res) => {
  const rows = await Inquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(Inquiry.STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (stats[r._id] = r.count));
  stats.total = rows.reduce((n, r) => n + r.count, 0);
  res.json(stats);
});

// GET /api/inquiries/:id (admin)
router.get('/:id', protect, async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(inquiry);
});

// PATCH /api/inquiries/:id/status  { status } (admin)
router.patch('/:id/status', protect, async (req, res) => {
  const { status } = req.body || {};
  if (!Inquiry.STATUSES.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${Inquiry.STATUSES.join(', ')}` });
  }
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(inquiry);
});

// PATCH /api/inquiries/:id/checklist  { step, done } (admin): tick or untick one execution step
router.patch('/:id/checklist', protect, async (req, res) => {
  const { step, done } = req.body || {};
  if (!Inquiry.CHECKLIST_KEYS.includes(step)) {
    return res.status(400).json({ message: `Step must be one of: ${Inquiry.CHECKLIST_KEYS.join(', ')}` });
  }
  const update = done ? { $set: { [`checklist.${step}`]: new Date() } } : { $unset: { [`checklist.${step}`]: 1 } };
  const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after' });
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(inquiry);
});

// PUT /api/inquiries/:id (admin): full edit
router.put('/:id', protect, async (req, res) => {
  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    pick(req.body || {}, [...PUBLIC_FIELDS, 'status']),
    { returnDocument: 'after', runValidators: true }
  );
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(inquiry);
});

// DELETE /api/inquiries/:id (admin)
router.delete('/:id', protect, async (req, res) => {
  const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
  res.json({ message: 'Inquiry deleted', id: inquiry._id });
});

module.exports = router;
