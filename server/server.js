require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const app = express();

// CORS: CLIENT_URL lists the website address(es) allowed to call this API, comma-separated,
// e.g. "https://autocon.vercel.app,https://www.autoconsolutions.in".
// When it is not set (local development) every origin is allowed.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      // No Origin header: same-origin, curl, health checks.
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Make sure the database is connected before any API route runs.
// Locally the connection is opened once at startup; on Vercel it is opened by the first request.
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('[db] failed to connect:', err.message);
    res.status(503).json({ message: 'Database is not reachable. Please try again shortly.' });
  }
});

// Root: quick check that the API is up when the URL is opened in a browser.
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Autocon Solutions API is running', health: '/api/health' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Autocon Solutions API',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/services', require('./routes/services'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/industries', require('./routes/industries'));
app.use('/api/inquiries', require('./routes/inquiries'));
app.use('/api/settings', require('./routes/settings'));

// Image uploads: saved to server/uploads/ and served at /uploads/<file>,
// or to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (see routes/uploads.js)
const uploads = require('./routes/uploads');
app.use('/api/uploads', uploads.router);
app.use(
  '/uploads',
  express.static(uploads.UPLOAD_DIR, {
    maxAge: '30d',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  })
);

// 404 for unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler (Express 5 forwards rejected async handlers here)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  if (err && err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value', fields: err.keyValue });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON body' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// Started directly (`npm run dev` / `npm start`): connect and listen on a port.
// Imported by api/index.js on Vercel: just export the app; Vercel handles the requests.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`[api] Autocon Solutions API on http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error('[db] failed to connect:', err.message);
      process.exit(1);
    });
}

module.exports = app;
