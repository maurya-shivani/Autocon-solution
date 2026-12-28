const express = require('express');
const Project = require('../models/Project');
const { protect, optionalAdmin } = require('../middleware/auth');

const router = express.Router();

// Fields of each linked service sent with a project ("Services provided").
const SERVICE_FIELDS = 'title slug iconName category shortDesc imageUrl';

// Older projects have no isPublished field: they count as published.
const PUBLISHED = { isPublished: { $ne: false } };

// GET /api/projects?propertyType=Villa&industry=corporate-offices
// Hidden projects are left out, except for a logged-in admin asking with ?all=1 (the admin panel).
router.get('/', optionalAdmin, async (req, res) => {
  const filter = {};
  if (req.query.propertyType) filter.propertyType = req.query.propertyType;
  if (req.query.industry) filter.industry = String(req.query.industry);
  if (!(req.admin && req.query.all === '1')) Object.assign(filter, PUBLISHED);
  const projects = await Project.find(filter)
    .sort({ completionYear: -1, createdAt: -1 })
    .populate('services', SERVICE_FIELDS);
  res.json(projects);
});

// GET /api/projects/:id (hidden projects only for a logged-in admin)
router.get('/:id', optionalAdmin, async (req, res) => {
  const project = await Project.findById(req.params.id).populate('services', SERVICE_FIELDS);
  if (!project || (project.isPublished === false && !req.admin)) {
    return res.status(404).json({ message: 'Project not found' });
  }
  res.json(project);
});

// POST /api/projects (admin)
router.post('/', protect, async (req, res) => {
  const project = await Project.create(req.body);
  res.status(201).json(project);
});

// PUT /api/projects/:id (admin)
router.put('/:id', protect, async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
});

// DELETE /api/projects/:id (admin)
router.delete('/:id', protect, async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json({ message: 'Project deleted', id: project._id });
});

module.exports = router;
