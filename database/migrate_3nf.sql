-- Moves an EXISTING finance_tracker database to the 3NF schema. Run ONCE.
-- Back up first (phpMyAdmin > Export). No rows are deleted.
-- transactions and budgets no longer store user_id: the owner comes from the category.
USE finance_tracker;

ALTER TABLE transactions DROP FOREIGN KEY fk_transactions_user;
ALTER TABLE transactions ADD INDEX idx_transactions_category_date (category_id, transaction_date);
ALTER TABLE transactions DROP INDEX idx_transactions_user_date, DROP COLUMN user_id;

ALTER TABLE budgets DROP FOREIGN KEY fk_budgets_user;
ALTER TABLE budgets ADD CONSTRAINT uq_budget_month UNIQUE (category_id, month, year);
ALTER TABLE budgets DROP INDEX uq_budget;
ALTER TABLE budgets DROP COLUMN user_id;
