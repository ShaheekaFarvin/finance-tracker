const { rateLimit } = require('express-rate-limit');

// Slows down password guessing. Counts are kept in memory, per server instance.
const limiter = (limit, message, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { errors: [message] },
    ...extra,
  });

module.exports = {
  // only failed attempts count, so normal use is never blocked
  passwordLimit: limiter(10, 'Too many attempts. Try again in 15 minutes.', { skipSuccessfulRequests: true }),
  registerLimit: limiter(20, 'Too many sign-ups from this network. Try again later.'),
};
