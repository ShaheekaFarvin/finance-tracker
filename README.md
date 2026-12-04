# Finora

Track. Plan. Grow. A personal finance app in Sri Lankan rupees.

**Stack:** React 19 + Vite (frontend), Express 5 (API), MySQL / MariaDB (database).

## Features

- Welcome, sign up and log in
- Home: total balance (can be hidden), quick actions, spending overview, budget notifications
- Analytics for this month, 3 months or 1 year
- Add, edit, delete, search and filter transactions
- Savings goals with photos and "transfer to goal" (tracks money set aside; it does not change your balance)
- Budgets and your own categories
- Black and gold theme with 3D motion; bottom tabs on phones, sidebar on laptops

## Upgrading an existing database

Import `database/add_goals.sql` into your `finance_tracker` database (phpMyAdmin > Import).
It only adds the goals table. **Do not** re-import `finance_tracker.sql`, which erases data.

## Upgrading to the 3NF schema

For a database created before this change, back it up (phpMyAdmin > Export), then import
`database/migrate_3nf.sql` **once**. Fresh installs do not need it.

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

## Security notes

- Passwords are hashed with bcrypt; queries are parameterised.
- Repeated wrong passwords are rate limited. Counts are per server instance, so on serverless hosting
  also consider a firewall rule.
- Changing the password signs out all other devices.
