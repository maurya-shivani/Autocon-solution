const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/auth');

const router = express.Router();

/*
 * Where uploaded images are stored:
 *   - BLOB_READ_WRITE_TOKEN set (Vercel, after connecting a Blob store): Vercel Blob.
 *     The saved value is the full https:// URL of the image.
 *   - Otherwise (your own computer or a server with a disk): server/uploads/,
 *     served by server.js at /uploads/<file>.
 * Vercel's own disk is read-only, so on Vercel the Blob store is required.
 */
const USE_BLOB = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const ON_VERCEL = Boolean(process.env.VERCEL);
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
// Never touch the disk on Vercel: it is read-only there, and a failed mkdir at startup
// would crash the whole API (FUNCTION_INVOCATION_FAILED).
if (!USE_BLOB && !ON_VERCEL) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only real image types. The saved extension comes from this map, never from the user's file name.
const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
// Vercel rejects request bodies over 4.5 MB, so 4 MB keeps uploads working there too.
const MAX_SIZE_MB = 4;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    const err = new Error('Only JPG, PNG or WebP images are allowed.');
    err.status = 400;
    cb(err);
  },
});

async function saveImage(file) {
  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`;
  if (USE_BLOB) {
    const { put } = require('@vercel/blob');
    const blob = await put(`uploads/${name}`, file.buffer, { access: 'public', contentType: file.mimetype });
    return blob.url;
  }
  await fs.promises.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}

// POST /api/uploads (admin), multipart field "image" -> { url: "/uploads/<file>" or "https://…" }
router.post('/', protect, (req, res, next) => {
  if (ON_VERCEL && !USE_BLOB) {
    return res.status(503).json({
      message: 'Image upload is not set up yet: connect a Vercel Blob store to the API project and redeploy.',
    });
  }
  upload.single('image')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? `Image is too large (max ${MAX_SIZE_MB} MB).` : `Upload failed: ${err.message}`;
      return res.status(400).json({ message });
    }
    if (err) return next(err);
    if (!req.file) return res.status(400).json({ message: 'No image received. Use the field name "image".' });
    try {
      res.status(201).json({ url: await saveImage(req.file) });
    } catch (saveErr) {
      next(saveErr);
    }
  });
});

module.exports = { router, UPLOAD_DIR };
