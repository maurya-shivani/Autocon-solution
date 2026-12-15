const express = require('express');
const mongoose = require('mongoose');
const Service = require('../models/Service');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Look up by Mongo id or by slug.
const findByIdOrSlug = (key) =>
  mongoose.isValidObjectId(key) ? Service.findById(key) : Service.findOne({ slug: key.toLowerCase() });

// GET /api/services?category=Home|Commercial
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  const services = await Service.find(filter).sort({ order: 1, category: 1, title: 1 });
  res.json(services);
});

// GET /api/services/:idOrSlug
router.get('/:idOrSlug', async (req, res) => {
  const service = await findByIdOrSlug(req.params.idOrSlug);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json(service);
});

// POST /api/services (admin)
router.post('/', protect, async (req, res) => {
  const service = await Service.create(req.body);
  res.status(201).json(service);
});

// PUT /api/services/:id (admin)
router.put('/:id', protect, async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json(service);
});

// DELETE /api/services/:id (admin)
router.delete('/:id', protect, async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json({ message: 'Service deleted', id: service._id });
});

module.exports = router;
