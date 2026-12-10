# MarketLab — Stock Market Simulator

A small high-school-level practice project made with plain HTML, CSS, and JavaScript. It includes a portfolio, an expanded market list with simulated candlestick prices, a monthly budget and savings goal planner, live market headlines, and beginner financial literacy lessons. Money is displayed in Indian rupees (₹); the practice account starts with ₹10,00,000. All simulated share prices are fictional.

## Run it

Open `index.html` in a browser. No build step or package installation is needed. Account data is saved in the browser's `localStorage`, so practice trades remain after a refresh on the same browser. Use **Reset account** to start over. The News page loads recent Google News RSS headlines through public RSS proxies, with filters for markets, companies, and economy. If feeds are unavailable, it links to the live Google News search.

## SQL database

`schema.sql` defines a SQLite database with users, stocks, holdings, and trades tables, plus create/read/update/delete examples. The browser-only demo uses `localStorage` because a web page cannot safely connect directly to a SQL database without a server. To make the SQL database live, a small backend would need to run SQL queries and provide an API to the frontend.

All prices are fictional; this is an educational simulator and does not make real trades. Stock prices are sample rupee values for this project, not live exchange prices.
# Marketlab
