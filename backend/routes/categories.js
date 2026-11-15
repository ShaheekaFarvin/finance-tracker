const express = require('express');
const { body, param } = require('express-validator');
const pool = require('../config/db');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(auth); // every route in this file needs a logged-in user

const idRule = param('id').isInt({ min: 1 }).withMessage('Invalid id');

const nameRule = body('name')
  .trim()
  .customSanitizer(validate.stripTags)
  .isLength({ min: 1, max: 60 })
  .withMessage('Name must be 1-60 characters');

const typeRule = body('type')
  .isIn(['income', 'expense'])
  .withMessage('Type must be income or expense');

// READ: GET /api/categories?type=expense
// Also returns how many transactions each category has and their total (LEFT JOIN + GROUP BY)
router.get('/', async (req, res) => {
  try {
    let sql = `
      SELECT c.category_id, c.name, c.type,
             COUNT(t.transaction_id) AS tx_count,
             COALESCE(SUM(t.amount), 0) AS total
      FROM categories c
      LEFT JOIN transactions t
             ON t.category_id = c.category_id AND t.user_id = c.user_id
      WHERE c.user_id = ?`;
    const params = [req.user.user_id];

    if (req.query.type === 'income' || req.query.type === 'expense') {
      sql += ' AND c.type = ?';
      params.push(req.query.type);
    }
    sql += ' GROUP BY c.category_id, c.name, c.type ORDER BY c.type, c.name';

    const [rows] = await pool.execute(sql, params);
    res.json(rows.map((r) => ({ ...r, tx_count: Number(r.tx_count), total: Number(r.total) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// CREATE: POST /api/categories
router.post('/', [nameRule, typeRule], validate, async (req, res) => {
  const { name, type } = req.body;
  try {
    const [result] = await pool.execute(
      'INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)',
      [req.user.user_id, name, type]
    );
    res.status(201).json({ category_id: result.insertId, name, type });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ errors: ['Category already exists'] });
    }
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// UPDATE: PUT /api/categories/:id  (name only, so old transactions keep their meaning)
router.put('/:id', [idRule, nameRule], validate, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'UPDATE categories SET name = ? WHERE category_id = ? AND user_id = ?',
      [req.body.name, req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ errors: ['Category not found'] });
    }
    res.json({ message: 'Category updated' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ errors: ['Category already exists'] });
    }
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

// DELETE: DELETE /api/categories/:id
router.delete('/:id', [idRule], validate, async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM categories WHERE category_id = ? AND user_id = ?',
      [req.params.id, req.user.user_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ errors: ['Category not found'] });
    }
    res.json({ message: 'Category deleted' });
  } catch (err) {
    // FK RESTRICT: category still has transactions
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        errors: ['This category has transactions. Delete them first.'],
      });
    }
    console.error(err);
    res.status(500).json({ errors: ['Server error'] });
  }
});

module.exports = router;