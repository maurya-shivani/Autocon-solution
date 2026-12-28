const express = require('express');
const mongoose = require('mongoose');
const Industry = require('../models/Industry');
const Project = require('../models/Project');
const Service = require('../models/Service');
const { DEFAULT_INDUSTRIES } = require('../config/industries');
const { protect, optionalAdmin } = require('../middleware/auth');

const router = express.Router();

// Older records without isPublished count as published.
const PUBLISHED = { isPublished: { $ne: false } };
const SORT = { order: 1, name: 1 };

// The first time the collection is empty, copy in the built-in industries
// so the website keeps showing the same content until the admin edits it.
let seeded = null;
function ensureDefaults() {
  if (!seeded) {
    seeded = (async () => {
      if ((await Industry.estimatedDocumentCount()) > 0) return;
      try {
        await Industry.insertMany(DEFAULT_INDUSTRIES, { ordered: false });
        console.log('[industries] added the built-in Find Your Space industries');
      } catch (err) {
        if (err.code !== 11000) throw err; // another instance added them at the same moment
      }
    })().catch((err) => {
      seeded = null; // try again on the next request
      throw err;
    });
  }
  return seeded;
}

// Fields the admin may change. The slug is fixed after creation: projects and links use it.
const EDITABLE = [
  'name',
  'iconName',
  'order',
  'isPublished',
  'image',
  'slides',
  'tagline',
  'description',
  'intro',
  'cardServices',
  'groups',
  'defaultServices',
  'contactPropertyType',
];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => k in body).map((k) => [k, body[k]]));

const findByIdOrSlug = (key) =>
  mongoose.isValidObjectId(key) ? Industry.findById(key) : Industry.findOne({ slug: String(key).toLowerCase() });

// GET /api/industries: published industries in display order.
// A logged-in admin asking with ?all=1 (the admin panel) also gets hidden ones.
router.get('/', optionalAdmin, async (req, res) => {
  await ensureDefaults();
  const filter = req.admin && req.query.all === '1' ? {} : PUBLISHED;
  res.json(await Industry.find(filter).sort(SORT));
});

// GET /api/industries/:idOrSlug (hidden industries only for a logged-in admin)
router.get('/:idOrSlug', optionalAdmin, async (req, res) => {
  await ensureDefaults();
  const industry = await findByIdOrSlug(req.params.idOrSlug);
  if (!industry || (industry.isPublished === false && !req.admin)) {
    return res.status(404).json({ message: 'Industry not found' });
  }
  res.json(industry);
});

// POST /api/industries (admin). The page address is made from the name unless a slug is given.
router.post('/', protect, async (req, res) => {
  await ensureDefaults();
  const data = pick(req.body);
  const slug = Industry.slugify(req.body.slug || data.name || '');
  if (slug && (await Industry.exists({ slug }))) {
    return res.status(409).json({ message: `An industry with the address /industries/${slug} already exists. Choose another name.` });
  }
  const industry = await Industry.create({ ...data, slug });
  res.status(201).json(industry);
});

// PUT /api/industries/:id (admin)
router.put('/:id', protect, async (req, res) => {
  const industry = await Industry.findByIdAndUpdate(req.params.id, pick(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!industry) return res.status(404).json({ message: 'Industry not found' });
  res.json(industry);
});

// DELETE /api/industries/:id (admin)
// Refused while projects belong to the industry, and for the last remaining industry.
router.delete('/:id', protect, async (req, res) => {
  const industry = await Industry.findById(req.params.id);
  if (!industry) return res.status(404).json({ message: 'Industry not found' });

  const projects = await Project.countDocuments({ industry: industry.slug });
  if (projects > 0) {
    return res.status(409).json({
      message: `${projects} project${projects === 1 ? '' : 's'} belong${projects === 1 ? 's' : ''} to "${industry.name}". Move ${projects === 1 ? 'it' : 'them'} to another industry first, or hide this industry instead.`,
    });
  }
  if ((await Industry.countDocuments()) <= 1) {
    return res.status(409).json({ message: 'This is the last industry. Hide it instead of deleting it.' });
  }

  await industry.deleteOne();
  // Services no longer list the deleted industry.
  await Service.updateMany({ industries: industry.slug }, { $pull: { industries: industry.slug } });
  res.json({ message: 'Industry deleted', id: industry._id });
});

module.exports = router;
