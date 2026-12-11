-- MarketLab practice simulator
-- SQLite schema for a simple SQL-backed version of the project.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT NOT NULL,
  cash_balance REAL NOT NULL DEFAULT 1000000 CHECK (cash_balance >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stocks (
  symbol TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  sector TEXT NOT NULL,
  current_price REAL NOT NULL CHECK (current_price > 0),
  daily_change REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS holdings (
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  shares INTEGER NOT NULL CHECK (shares > 0),
  PRIMARY KEY (user_id, symbol),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (symbol) REFERENCES stocks(symbol)
);

CREATE TABLE IF NOT EXISTS trades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
  shares INTEGER NOT NULL CHECK (shares > 0),
  price_per_share REAL NOT NULL CHECK (price_per_share > 0),
  traded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (symbol) REFERENCES stocks(symbol)
);

-- Personal income and expense journal (all money amounts are in INR).
CREATE TABLE IF NOT EXISTS money_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  entry_date TEXT NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('income', 'expense')),
  category TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recurring_bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  bill_name TEXT NOT NULL,
  category TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'yearly')),
  next_due_date TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- CRUD examples for stocks and a user's holdings.
INSERT INTO stocks (symbol, company_name, sector, current_price, daily_change)
VALUES ('AAPL', 'Apple Inc.', 'Technology', 15810, 178.26);
SELECT symbol, company_name, current_price FROM stocks;
UPDATE stocks SET current_price = 190.25 WHERE symbol = 'AAPL';
DELETE FROM stocks WHERE symbol = 'AAPL';

-- Typical holding create/read/update/delete operations.
INSERT INTO holdings (user_id, symbol, shares) VALUES (1, 'AAPL', 2);
SELECT symbol, shares FROM holdings WHERE user_id = 1;
UPDATE holdings SET shares = 3 WHERE user_id = 1 AND symbol = 'AAPL';
DELETE FROM holdings WHERE user_id = 1 AND symbol = 'AAPL';

-- Journal CRUD examples. Amounts use paise to avoid floating point rounding.
INSERT INTO money_entries (user_id, entry_date, entry_type, category, amount_paise, note)
VALUES (1, '2026-12-10', 'expense', 'Food', 12500, 'Lunch');
SELECT entry_date, entry_type, category, amount_paise, note
FROM money_entries WHERE user_id = 1 ORDER BY entry_date DESC;
UPDATE money_entries SET amount_paise = 14000, note = 'Lunch and snack'
WHERE id = 1 AND user_id = 1;
DELETE FROM money_entries WHERE id = 1 AND user_id = 1;

-- Recurring bill CRUD examples. Amounts use paise to avoid floating point rounding.
INSERT INTO recurring_bills (user_id, bill_name, category, amount_paise, frequency, next_due_date)
VALUES (1, 'Phone plan', 'Phone / Internet', 49900, 'monthly', '2026-12-25');
SELECT bill_name, amount_paise, frequency, next_due_date
FROM recurring_bills WHERE user_id = 1 AND active = 1 ORDER BY next_due_date;
UPDATE recurring_bills SET amount_paise = 59900, next_due_date = '2027-01-25'
WHERE id = 1 AND user_id = 1;
DELETE FROM recurring_bills WHERE id = 1 AND user_id = 1;
