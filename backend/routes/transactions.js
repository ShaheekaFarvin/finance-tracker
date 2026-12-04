const express = require('express');
const { body, param, query } = require('express-validator');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(auth); // every route in this file needs a logged-in user

const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid id');

const dateOpts = { format: 'YYYY-MM-DD', strictMode: true };

const txRules = [
  body('category_id').isInt({ min: 1 }).withMessage('Category is required').toInt(),
  body('amount')
    .isFloat({ gt: 0, max: 99999999.99 })
    .withMessage('Amount must be greater than 0')
    .toFloat(),
  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .customSanitizer(validate.stripTags)
    .isLength({ max: 255 })
    .withMessage('Description can be at most 255 characters'),
  body('transaction_date')
    .isDate(dateOpts)
    .withMessage('Date must be in YYYY-MM-DD format'),
];

const filterRules = [
  query('from').optional({ checkFalsy: true }).isDate(dateOpts).withMessage('Invalid from date'),
  query('to').optional({ checkFalsy: true }).isDate(dateOpts).withMessage('Invalid to date'),
  query('category_id').optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage('Invalid category'),
  query('type').optional({ checkFalsy: true }).isIn(['income', 'expense']).withMessage('Invalid type'),
  query('search')
    .optional({ checkFalsy: true })
    .custom((v) => typeof v === 'string' && v.length <= 255)
    .withMessage('Invalid search'),
];

// A user may only use their OWN categories
async function ownsCategory(categoryId, userId) {
  const [rows] = await pool.execute(
    'SELECT 1 FROM categories WHERE category_id = ? AND user_id = ?',
    [categoryId, userId]
  );
  return rows.length > 0;
}

// READ (list): GET /api/transactions?from=&to=&type=&category_id=&search=
router.get('/', filterRules, validate, async (req, res) => {
  try {
    let sql = `
      SELECT t.transaction_id, t.amount, t.description, t.transaction_date,
             c.category_id, c.name AS category, c.type
      FROM transactions t
      JOIN categories c ON c.category_id = t.category_id
      WHERE c.user_id = ?`;
    const params = [req.user.user_id];

    const { from, to, type, category_id, search } = req.query;
    if (from) { sql += ' AND t.transaction_date >= ?'; params.push(from); }
    if (to) { sql += ' AND t.transaction_date <= ?'; params.push(to); }
    if (type) { sql += ' AND c.type = ?'; params.push(type); }
    if (category_id) { sql += ' AND t.category_id = ?'; params.push(category_id); }
    if (search) { sql += ' AND t.description LIKE ?'; params.push(`%${search.replace(/[\\%_]/g, '\\$&')}%`); } // % and _ are searched literally

    sql += ' ORDER BY t.transaction_date DESC, t.transaction_id DESC LIMIT 500';

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// READ (one): GET /api/transactions/:id
router.get('/:id', [idRule], validate, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT t.transaction_id, t.amount, t.description, t.transaction_date,
              c.category_id, c.name AS category, c.type
       FROM transactions t
       JOIN categories c ON c.category_id = t.category_id
       WHERE t.transaction_id = ? AND c.user_id = ?`,
      [req.params.id, req.user.user_id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ errors: ['Transaction not found'] });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// CREATE: POST /api/transactions
router.post('/', txRules, validate, async (req, res) => {
  const { category_id, amount, description, transaction_date } = req.body;
  try {
    if (!(await ownsCategory(category_id, req.user.user_id))) {
      return res.status(400).json({ errors: ['Invalid category'] });
    }
    const [result] = await pool.execute(
      `INSERT INTO transactions (category_id, amount, description, transaction_date)
       VALUES (?, ?, ?, ?)`,
      [category_id, amount, description || null, transaction_date]
    );
    res.status(201).json({ transaction_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// UPDATE: PUT /api/transactions/:id
router.put('/:id', [idRule, ...txRules], validate, async (req, res) => {
  const { category_id, amount, description, transaction_date } = req.body;
  try {
    if (!(await ownsCategory(category_id, req.user.user_id))) {
      return res.status(400).json({ errors: ['Invalid category'] });
    }
    const [result] = await pool.execute(
      `UPDATE transactions t
       JOIN categories c ON c.category_id = t.category_id
       SET t.category_id = ?, t.amount = ?, t.description = ?, t.transaction_date = ?
       WHERE t.transaction_id = ? AND c.user_id = ?`,
      [category_id, amount, description || null, transaction_date,
       req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ errors: ['Transaction not found'] });
    }
    res.json({ message: 'Transaction updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// DELETE: DELETE /api/transactions/:id
router.delete('/:id', [idRule], validate, async (req, res) => {
  try {
    const [result] = await pool.execute(
      `DELETE t FROM transactions t
       JOIN categories c ON c.category_id = t.category_id
       WHERE t.transaction_id = ? AND c.user_id = ?`,
      [req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ errors: ['Transaction not found'] });
    }
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

module.exports = router;