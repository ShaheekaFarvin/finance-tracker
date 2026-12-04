# Finora – Personal Finance Tracker

**Track. Plan. Grow.**

Finora is a personal finance management application designed to help users track income and expenses, manage budgets, monitor savings goals, and understand their financial activities. The application uses Sri Lankan Rupees (LKR) as its currency.

## Technology Stack

**Frontend**
- React 19
- Vite

**Backend**
- Node.js
- Express 5

**Database**
- MySQL / MariaDB

**Authentication & Security**
- JWT
- bcrypt

## Key Features

### 1. User Authentication
- Welcome page
- User registration and login
- Secure password hashing
- JWT-based authentication

### 2. Dashboard
- Display total account balance with a hide/show option
- Quick access to common actions
- Monthly spending overview
- Budget notifications and alerts

### 3. Financial Analytics
- View financial summaries for the current month, last 3 months, or last 1 year.
- Understand income and expense patterns through visual reports.

### 4. Transaction Management
- Add, edit, and delete transactions
- Search transactions
- Filter transactions by relevant criteria
- Manage income and expenses

### 5. Savings Goals
- Create and manage personal savings goals
- Upload photos for individual goals
- Transfer money towards savings goals
- Track the amount saved for each goal

**Note:** Transferring money to a savings goal only updates the amount allocated to that goal. It does not deduct money from the account balance.

### 6. Budget Management
- Create and manage budgets
- Set spending limits
- Receive budget notifications
- Create custom transaction categories

### 7. User Interface
- Modern black and gold visual theme
- 3D effects and motion animations
- Responsive design
- Bottom navigation on mobile devices
- Sidebar navigation on desktop devices

## Database Setup and Upgrades

### Fresh Installation

Import the following SQL file into your `finance_tracker` database using phpMyAdmin:

`database/finance_tracker.sql`

**Warning:** This script drops and recreates existing tables. Do not import it into a database containing data you want to preserve.

### Adding Savings Goals to an Existing Database

If your existing database does not have the savings goals table:

1. Open phpMyAdmin.
2. Select the `finance_tracker` database.
3. Navigate to the **Import** tab.
4. Import `database/add_goals.sql`.

This script only adds the savings goals table.

**Important:** Do not re-import `finance_tracker.sql`, as it will erase existing data.

### Upgrading to the 3NF Database Schema

For databases created before the 3NF update:

1. Export your database as a backup using phpMyAdmin.
2. Open the `finance_tracker` database.
3. Import `database/migrate_3nf.sql`.
4. Run the migration only once.

Fresh installations already use the updated schema and do not require this migration.

## Running the Project Locally

### Requirements
- Node.js 22 or newer
- MySQL or MariaDB
- WAMP (optional, for local database management)

### Step 1: Database Configuration

1. Start your MySQL server.
2. Open phpMyAdmin.
3. Create a database named `finance_tracker`.
4. Import `database/finance_tracker.sql`.

### Step 2: Backend Setup

Open a terminal and execute:

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Windows users:**

```bash
copy .env.example .env
```

Configure the `.env` file with your database credentials and a strong, randomly generated `JWT_SECRET`.

Backend API:

`http://localhost:5000`

### Step 3: Frontend Setup

Open a second terminal and execute:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

`http://localhost:5173`

## Demo Account

To generate demo data for local testing, execute:

```bash
cd backend
node seed.js demo@example.com --reset
```

This creates a demo user with the following credentials:

- **Email:** demo@example.com
- **Password:** demo12345

**Note:** The `--reset` option deletes the selected demo user's existing transactions before generating new demo data. Use this command for local demonstrations and testing only.

## Security Measures

- Passwords are securely hashed using bcrypt.
- Database queries use parameterised statements to reduce SQL injection risks.
- Repeated incorrect login attempts are rate-limited.
- Login attempt counters are maintained per server instance. For serverless deployments, additional protection such as firewall rules should be considered.
- Changing an account password automatically signs out other devices.

## Project Overview

Finora provides a simple and organised way to manage personal finances. By combining transaction tracking, budgeting, savings goals, and financial analytics in one application, it helps users make better financial decisions and develop healthier money-management habits.