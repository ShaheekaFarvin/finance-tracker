const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const passwordStamp = require('../services/passwordStamp');
const { passwordLimit, registerLimit } = require('../middleware/rateLimit');

const router = express.Router();

const signToken = (userId, passwordHash) =>
  jwt.sign({ user_id: userId, stamp: passwordStamp(passwordHash) }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Every new user gets these starter categories
const DEFAULT_CATEGORIES = [
  ['Salary', 'income'],
  ['Freelance', 'income'],
  ['Other Income', 'income'],
  ['Food', 'expense'],
  ['Transport', 'expense'],
  ['Bills', 'expense'],
  ['Shopping', 'expense'],
  ['Health', 'expense'],
  ['Entertainment', 'expense'],
];

// Sanitization: remove < and > so no HTML/script tags can be stored
const stripTags = (v) => String(v).replace(/[<>]/g, '');

const registerRules = [
  body('name')
    .trim()
    .customSanitizer(stripTags)
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Enter a valid email'),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters'),
];

const loginRules = [
  body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const sendValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(400).json({ errors: errors.array().map((e) => e.msg) });
  return true;
};

// POST /api/auth/register
router.post('/register', registerLimit, registerRules, async (req, res) => {
  if (sendValidationErrors(req, res)) return;

  const { name, email, password } = req.body;
  let conn;

  try {
    conn = await pool.getConnection();
    // Parameterized query (?) -> prevents SQL injection
    const [existing] = await conn.execute(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ errors: ['Email already registered'] });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Transaction: user + default categories saved together, or not at all
    await conn.beginTransaction();

    const [result] = await conn.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
    const userId = result.insertId;

    const rows = DEFAULT_CATEGORIES.map(([n, t]) => [userId, n, t]);
    await conn.query(
      'INSERT INTO categories (user_id, name, type) VALUES ?',
      [rows]
    );

    await conn.commit();

    res.status(201).json({
      token: signToken(userId, passwordHash),
      user: { user_id: userId, name, email },
    });
  } catch (err) {
    if (conn) await conn.rollback();
    // two sign-ups with the same email at the same moment
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ errors: ['Email already registered'] });
    }
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  } finally {
    if (conn) conn.release();
  }
});

// POST /api/auth/login
router.post('/login', passwordLimit, loginRules, async (req, res) => {
  if (sendValidationErrors(req, res)) return;

  const { email, password } = req.body;

  try {
    const [rows] = await pool.execute(
      'SELECT user_id, name, email, password_hash, avatar FROM users WHERE email = ?',
      [email]
    );
    const user = rows[0];

    // Same message for wrong email or wrong password (don't reveal which)
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (!ok) {
      return res.status(401).json({ errors: ['Invalid email or password'] });
    }

    res.json({
      token: signToken(user.user_id, user.password_hash),
      user: { user_id: user.user_id, name: user.name, email: user.email, avatar: user.avatar },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// GET /api/auth/me  (protected: needs a valid token)
router.get('/me', auth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT user_id, name, email, avatar, created_at FROM users WHERE user_id = ?',
      [req.user.user_id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ errors: ['User not found'] });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});


// GET /api/auth/stats  (counts shown on the profile page)
router.get('/stats', auth, async (req, res) => {
  try {
    const id = req.user.user_id;
    const [rows] = await pool.execute(
      `SELECT
         (SELECT COUNT(*) FROM transactions t JOIN categories c ON c.category_id = t.category_id WHERE c.user_id = ?) AS transactions,
         (SELECT COUNT(*) FROM categories   WHERE user_id = ?) AS categories,
         (SELECT COUNT(*) FROM budgets b JOIN categories c ON c.category_id = b.category_id WHERE c.user_id = ?) AS budgets`,
      [id, id, id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// PUT /api/auth/profile  (change name)
router.put(
  '/profile',
  auth,
  [
    body('name')
      .trim()
      .customSanitizer(stripTags)
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be 2-100 characters'),
  ],
  async (req, res) => {
    if (sendValidationErrors(req, res)) return;
    try {
      await pool.execute('UPDATE users SET name = ? WHERE user_id = ?', [
        req.body.name,
        req.user.user_id,
      ]);
      const [rows] = await pool.execute(
        'SELECT user_id, name, email FROM users WHERE user_id = ?',
        [req.user.user_id]
      );
      res.json({ user: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ errors: ['Server error'] });
    }
  }
);

// PUT /api/auth/password  (change password)
// A wrong current password returns 400 (not 401), because the frontend
// treats 401 as "session expired" and logs the user out.
router.put(
  '/password',
  auth,
  passwordLimit,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8, max: 72 })
      .withMessage('New password must be 8-72 characters')
      .custom((value, { req }) => value !== req.body.currentPassword)
      .withMessage('New password must be different from the current one'),
  ],
  async (req, res) => {
    if (sendValidationErrors(req, res)) return;
    const { currentPassword, newPassword } = req.body;
    try {
      const [rows] = await pool.execute(
        'SELECT password_hash FROM users WHERE user_id = ?',
        [req.user.user_id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ errors: ['User not found'] });
      }
      const ok = await bcrypt.compare(currentPassword, rows[0].password_hash);
      if (!ok) {
        return res.status(400).json({ errors: ['Current password is incorrect'] });
      }
      const hash = await bcrypt.hash(newPassword, 10);
      await pool.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [
        hash,
        req.user.user_id,
      ]);
      // a fresh token keeps this device logged in; all older tokens stop working
      res.json({ message: 'Password updated', token: signToken(req.user.user_id, hash) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ errors: ['Server error'] });
    }
  }
);

// DELETE /api/auth/me  (delete account; needs the password)
// ON DELETE CASCADE removes the user's categories, transactions and budgets too.
router.delete(
  '/me',
  auth,
  passwordLimit,
  [body('password').notEmpty().withMessage('Password is required')],
  async (req, res) => {
    if (sendValidationErrors(req, res)) return;
    try {
      const [rows] = await pool.execute(
        'SELECT password_hash FROM users WHERE user_id = ?',
        [req.user.user_id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ errors: ['User not found'] });
      }
      const ok = await bcrypt.compare(req.body.password, rows[0].password_hash);
      if (!ok) {
        return res.status(400).json({ errors: ['Password is incorrect'] });
      }
      // Transactions go first: they block the deletion of their categories (ON DELETE RESTRICT)
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.execute('DELETE t FROM transactions t JOIN categories c ON c.category_id = t.category_id WHERE c.user_id = ?', [req.user.user_id]);
        await conn.execute('DELETE FROM users WHERE user_id = ?', [req.user.user_id]);
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
      res.json({ message: 'Account deleted' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ errors: ['Server error'] });
    }
  }
);


// Profile photo: the frontend shrinks the picture to a small JPEG and sends it
// as a data URL (data:image/jpeg;base64,...). Only real image data URLs are accepted.
const AVATAR_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

// PUT /api/auth/avatar
router.put(
  '/avatar',
  auth,
  [
    body('avatar')
      .isString()
      .withMessage('Photo is required')
      .bail()
      .isLength({ max: 80000 })
      .withMessage('Photo is too large')
      .bail()
      .matches(AVATAR_PATTERN)
      .withMessage('Photo must be a JPEG, PNG or WebP image'),
  ],
  async (req, res) => {
    if (sendValidationErrors(req, res)) return;
    try {
      await pool.execute('UPDATE users SET avatar = ? WHERE user_id = ?', [
        req.body.avatar,
        req.user.user_id,
      ]);
      res.json({ message: 'Photo updated' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ errors: ['Server error'] });
    }
  }
);

// DELETE /api/auth/avatar  (remove the photo)
router.delete('/avatar', auth, async (req, res) => {
  try {
    await pool.execute('UPDATE users SET avatar = NULL WHERE user_id = ?', [
      req.user.user_id,
    ]);
    res.json({ message: 'Photo removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

module.exports = router;