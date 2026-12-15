const express = require('express');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects?propertyType=Villa
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.propertyType) filter.propertyType = req.query.propertyType;
  const projects = await Project.find(filter).sort({ completionYear: -1, createdAt: -1 });
  res.json(projects);
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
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
