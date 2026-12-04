const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ errors: errors.array().map((e) => e.msg) });
};

// Sanitization:
validate.stripTags = (v) => String(v).replace(/[<>]/g, '');

module.exports = validate;