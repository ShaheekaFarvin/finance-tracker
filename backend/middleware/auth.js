const jwt = require('jsonwebtoken');

// Protects routes: request must send  Authorization: Bearer <token>
module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) return res.status(401).json({ errors: ['Not authorized'] });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { user_id: decoded.user_id };
    next();
  } catch (err) {
    res.status(401).json({ errors: ['Invalid or expired token'] });
  }
};