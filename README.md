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

## Email OTP login setup

Login now verifies the email and password first, emails a 6-digit OTP, and only creates a login session after the OTP is verified. The OTP expires after 10 minutes and is limited to 5 attempts.

1. Run `database/add_login_otp.sql` once on the existing `finance_tracker` database (do not re-import the main SQL file because it drops existing tables).
2. Install backend dependencies again with `npm install` so Nodemailer is installed.
3. Set the SMTP variables in `backend/.env` locally or in your hosting provider: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM`. For Gmail, enable 2-Step Verification and create a Google App Password; use that app password as `SMTP_PASS`, not your normal Gmail password.
4. Keep SMTP credentials only in backend environment variables. Never add them to frontend code or commit `.env`.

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
