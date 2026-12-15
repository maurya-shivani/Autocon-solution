const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

const router = express.Router();

// The admin password from .env is hashed once at startup so the plain value is
// never compared directly.
let adminHash;
const getAdminHash = () => {
  if (!adminHash) adminHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || '', 10);
  return adminHash;
};

// POST /api/auth/login  { email, password } -> { token, admin }
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const emailOk = String(email).trim().toLowerCase() === String(process.env.ADMIN_EMAIL).toLowerCase();
  const passwordOk = await bcrypt.compare(String(password), getAdminHash());
  if (!emailOk || !passwordOk) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const admin = { email: process.env.ADMIN_EMAIL, role: 'admin' };
  const token = jwt.sign(admin, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, admin });
});

// GET /api/auth/me -> verifies the token
router.get('/me', protect, (req, res) => {
  res.json({ admin: { email: req.admin.email, role: req.admin.role } });
});

module.exports = router;
