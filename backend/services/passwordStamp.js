const crypto = require('crypto');

// Short fingerprint of the stored password hash, keyed with the server secret
module.exports = (passwordHash) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(passwordHash).digest('hex').slice(0, 16);
