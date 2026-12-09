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
