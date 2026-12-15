const jwt = require('jsonwebtoken');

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

module.exports = { protect };
