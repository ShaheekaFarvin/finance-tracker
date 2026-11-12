const { validationResult } = require('express-validator');

// Put this after the validation rules in a route.
// If any rule failed, reply 400 with the error messages.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ errors: errors.array().map((e) => e.msg) });
};

// Sanitization: remove < and > so no HTML/script tags can be stored
validate.stripTags = (v) => String(v).replace(/[<>]/g, '');

module.exports = validate;