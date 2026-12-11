# MarketLab — Share Market & Money Learning Simulator

A high-school-level project built with plain HTML, CSS and JavaScript. It displays all amounts in Indian rupees (₹) and includes:

- A practice portfolio and buy/sell simulator with fictional prices.
- Interactive simulated candlestick charts with 1D, 1W, 1M and 1Y views, zoom and OHLC readout.
- Indian companies such as Reliance Industries, TCS, HDFC Bank, Infosys, ICICI Bank, SBI, ITC, Bharti Airtel, L&T and Tata Motors, alongside international examples.
- A daily money journal for income and expenses with filters, totals, edit/delete, CSV export, and selectable pie/bar spending breakdown charts.
- A monthly savings summary that totals journal income and expenses, and marks month end automatically.
- A recurring bills and subscriptions tracker with weekly/monthly/yearly due dates and one-tap journal logging when paid.
- An editable profile name and birthday, persistent night mode, a share button, and a 40-color Paint-style palette that recolors the full interface and stays selected across pages.
- A financial planner with monthly budgeting, a savings goal, emergency-fund target, and debt payoff estimate, plus interactive financial literacy lessons.
- A dedicated Scam & Safety Centre with interactive scam scenarios, safety checklist, and trusted learning resources.
- A two-minute demo guide and JSON backup/restore page for all saved MarketLab browser data.

## Run it

Open `index.html` in a browser. No build step or package installation is needed. The practice account, profile, bills and journal entries are saved in that browser's `localStorage` on that device. Use **Demo guide & data backup** in the footer (or the dashboard shortcut) to follow the tour, download a JSON backup, or restore a backup. The journal can also export a CSV backup and shows monthly income, expenses, net savings, and savings rate. Marking a bill paid adds an expense entry and advances its next due date. The bill list does not send background reminders. The monthly summary updates while open or when reopened; it cannot run background tasks while the browser is closed. Use **Edit profile** in the header to set a name and birthday, the moon/sun button for night mode, the palette button to choose a full-app color theme from 40 colors, and the share arrow to share or copy the app link. Use **Reset account** to reset practice trades.

## SQL database

`schema.sql` defines SQLite tables for users, stocks, holdings, trades, money journal entries, and recurring bills, with CRUD examples. The front-end-only demo uses `localStorage`; browser JavaScript cannot safely connect directly to a SQL database. A backend API would be needed to run those SQL queries and synchronize data across devices.

All market prices and candlesticks are simulated examples, not live exchange data. The simulator does not place real trades and is for learning only.
