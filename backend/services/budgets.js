const pool = require('../config/db');

// Budgets of one month, with how much is already spent in that category.
// Used by the budgets route and by the dashboard alerts.
async function getBudgets(userId, month, year) {
  const [rows] = await pool.execute(
    `SELECT b.budget_id, b.category_id, c.name AS category,
            b.monthly_limit, b.month, b.year,
            COALESCE((
              SELECT SUM(t.amount)
              FROM transactions t
              WHERE t.user_id = b.user_id
                AND t.category_id = b.category_id
                AND YEAR(t.transaction_date) = b.year
                AND MONTH(t.transaction_date) = b.month
            ), 0) AS spent
     FROM budgets b
     JOIN categories c ON c.category_id = b.category_id
     WHERE b.user_id = ? AND b.month = ? AND b.year = ?
     ORDER BY c.name`,
    [userId, month, year]
  );

  return rows.map((r) => {
    const spent = Number(r.spent);
    const limit = Number(r.monthly_limit);
    return {
      ...r,
      monthly_limit: limit,
      spent,
      remaining: Math.round((limit - spent) * 100) / 100,
      percent_used: Math.round((spent / limit) * 100),
      over_budget: spent > limit,
    };
  });
}

module.exports = { getBudgets };