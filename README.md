# #057 Flight Club — Intermediate

A flight-deals club manager: members, deals, and price alerts with full CRUD. **All fares are simulated sample data** — nothing is bookable, no real prices are shown, and alert "notifications" appear inside the page only; no emails are ever sent.

## Features
- **Deals tab** — seeded simulated deals (₹ pricing, discount % badges, airline, departure date), live search, sorting by discount / price / date, add / edit / delete deals, and a "Watch price" shortcut that pre-fills an alert
- **Members tab** — add / edit / delete members with validation (name, email format, duplicate-email check, 3-letter home airport); deleting a member also removes their alerts
- **Price alerts tab** — create per-member route alerts with a target price in ₹; "Check alerts" matches them against current deals and produces clearly-labelled simulated notifications; alert status (Watching / Triggered) is computed live, so adding a cheaper deal can trigger an existing alert
- Dashboard stats: active deals, members, alerts, biggest saving
- Everything persists in `localStorage`; "Reset demo data" restores the seed
- Validation throughout: airport codes must be 3 letters, origin ≠ destination, deal price must be positive and below the usual price, target price positive, with specific error messages and empty states on every list

## How to run
Open `index.html` in any modern browser. Works from `file://`, no internet needed.

## Tech
Single self-contained HTML file: inline CSS, vanilla JavaScript, tabbed CRUD UI, `localStorage`. No CDN, no flight API, no network calls. Prices shown in INR with Indian digit grouping.

## Honest limits
- Simulated data only — fares, airlines ("Sample Airways", "Demo Air"), and availability are invented for the demo and must not be treated as real offers.
- No booking, payments, accounts, or email delivery; member details never leave this browser.
- Data is per-browser; clearing site data or pressing Reset removes it.

Built by MITHAIGHAR TOUFIQ
