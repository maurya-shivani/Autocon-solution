const jwt = require('jsonwebtoken');

function verify(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// Requires a valid "Authorization: Bearer <token>" header issued by POST /api/auth/login.
function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Not authorized: token missing' });
  }
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Not authorized: token invalid or expired' });
  }
}

// Public route that shows extra data to a logged-in admin. Never rejects the request.
function optionalAdmin(req, res, next) {
  const admin = verify(req);
  if (admin) req.admin = admin;
  next();
}

module.exports = { protect, optionalAdmin };
