# Finance Tracker

Track income, expenses and monthly budgets in Sri Lankan rupees.

**Stack:** React 19 + Vite (frontend), Express 5 (API), MySQL / MariaDB (database).

## Features

- Sign up, log in, change password, profile photo, delete account
- Add, edit, delete, search and filter transactions
- Your own income and expense categories
- Monthly budgets with "close to limit" and "over budget" warnings
- Overview with balance, 6-month cash flow, spending by category and the last 7 days
- dark and light theme, 3D animations, works on phones

## Run it locally

You need Node.js 22 or newer and MySQL or MariaDB (WAMP works).

1. **Database:** import `database/finance_tracker.sql` (phpMyAdmin > Import).
   Warning: this script drops and recreates the tables. Do not run it on a database whose data you want to keep.
2. **Backend**
   ```bash
   cd backend
   cp .env.example .env      # Windows: copy .env.example .env
   npm install
   npm run dev               # http://localhost:5000
   ```
   In `.env`, set your database password and a long random `JWT_SECRET`.
3. **Frontend** (in a second terminal)
   ```bash
   cd frontend
   npm install
   npm run dev               # http://localhost:5173
   ```

### Demo data

```bash
cd backend
node seed.js demo@example.com --reset
```

A new demo user is created with password `demo12345`. `--reset` deletes that user's existing transactions first.
Use this for local demos only.

## Deploy (Vercel)

`vercel.json` deploys `frontend` and `backend` together. Set these environment variables in the project:
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true` (if your database needs TLS),
`JWT_SECRET` and `CLIENT_URL` (your site's address).

## Security notes

- Passwords are hashed with bcrypt; queries are parameterised.
- Repeated wrong passwords are rate limited. Counts are per server instance, so on serverless hosting
  also consider a firewall rule.
- Changing the password signs out all other devices.
