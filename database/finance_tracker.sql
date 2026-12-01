-- Personal Finance Tracker | ICT 2308 Mini Project
-- Run in phpMyAdmin (WAMP) -> Import, or paste into the SQL tab.

CREATE DATABASE IF NOT EXISTS finance_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE finance_tracker;

-- Drop in reverse order of dependency (safe re-run while developing)
DROP TABLE IF EXISTS goals;
DROP TABLE IF EXISTS budgets;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- 1) USERS
CREATE TABLE users (
  user_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  avatar        MEDIUMTEXT    NULL,           -- small profile photo (image data URL)
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2) CATEGORIES (each user has their own income/expense categories)
CREATE TABLE categories (
  category_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(60)  NOT NULL,
  type        ENUM('income','expense') NOT NULL,
  CONSTRAINT fk_categories_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE,
  CONSTRAINT uq_category_per_user UNIQUE (user_id, name, type)
) ENGINE=InnoDB;

-- 3) TRANSACTIONS
CREATE TABLE transactions (
  transaction_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id          INT UNSIGNED  NOT NULL,
  category_id      INT UNSIGNED  NOT NULL,
  amount           DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  description      VARCHAR(255)  NULL,
  transaction_date DATE          NOT NULL,
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_transactions_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
    ON DELETE RESTRICT,
  INDEX idx_transactions_user_date (user_id, transaction_date)
) ENGINE=InnoDB;

-- 4) BUDGETS (monthly limit per expense category)
CREATE TABLE budgets (
  budget_id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED  NOT NULL,
  category_id   INT UNSIGNED  NOT NULL,
  monthly_limit DECIMAL(10,2) NOT NULL CHECK (monthly_limit > 0),
  month         TINYINT UNSIGNED  NOT NULL CHECK (month BETWEEN 1 AND 12),
  year          SMALLINT UNSIGNED NOT NULL,
  CONSTRAINT fk_budgets_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_budgets_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
    ON DELETE CASCADE,
  CONSTRAINT uq_budget UNIQUE (user_id, category_id, month, year)
) ENGINE=InnoDB;

-- 5) GOALS (savings targets)
CREATE TABLE IF NOT EXISTS goals (
  goal_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED  NOT NULL,
  name       VARCHAR(80)   NOT NULL,
  target     DECIMAL(10,2) NOT NULL CHECK (target > 0),
  saved      DECIMAL(10,2) NOT NULL DEFAULT 0,
  image      MEDIUMTEXT    NULL,
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_goals_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;
