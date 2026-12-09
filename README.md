# MarketLab — Stock Market Simulator

A small high-school-level practice project made with plain HTML, CSS, and JavaScript. It has a portfolio page and a markets page with fictional stock data, prices and account balances shown in Indian rupees (₹), a hand-drawn candlestick chart, practice buy and sell trades, and an activity list. Fictional prices move by a small random amount every 2.5 seconds while the page is open; the selected stock's candlesticks track those same prices, with one candle covering 15 seconds. The practice account starts with ₹10,00,000.

## Run it

Open `index.html` in a browser. No build step or package installation is needed. Account data is saved in the browser's `localStorage`, so practice trades remain after a refresh on the same browser. Use **Reset account** to start over.

## SQL database

`schema.sql` defines a SQLite database with users, stocks, holdings, and trades tables, plus create/read/update/delete examples. The browser-only demo uses `localStorage` because a web page cannot safely connect directly to a SQL database without a server. To make the SQL database live, a small backend would need to run SQL queries and provide an API to the frontend.

All prices are fictional; this is an educational simulator and does not make real trades. Stock prices are sample rupee values for this project, not live exchange prices.
# Marketlab
