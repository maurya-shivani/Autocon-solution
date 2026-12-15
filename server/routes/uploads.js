const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/auth');

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only real image types. The saved extension comes from this map, never from the user's file name.
const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
const MAX_SIZE_MB = 5;

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`;
      cb(null, name);
    },
  }),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPG, PNG or WebP images are allowed.');
    err.status = 400;
    cb(err);
  },
});

// POST /api/uploads (admin), multipart field "image" -> { url: "/uploads/<file>" }
router.post('/', protect, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? `Image is too large (max ${MAX_SIZE_MB} MB).` : `Upload failed: ${err.message}`;
      return res.status(400).json({ message });
    }
    if (err) return next(err);
    if (!req.file) return res.status(400).json({ message: 'No image received. Use the field name "image".' });
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

module.exports = { router, UPLOAD_DIR };
