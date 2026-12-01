-- Adds the Goals table to an EXISTING database. Safe to run: it does not delete anything.
-- phpMyAdmin: open the finance_tracker database, then Import this file.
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
