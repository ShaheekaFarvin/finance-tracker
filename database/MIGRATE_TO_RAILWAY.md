# Move the local MySQL database to Railway MySQL

Your local database is only read, never changed. Replace `HOST`, `PORT` with the Railway public host and port.
Enter the password when prompted (`-p` with no value); never paste it into files or chat.

## 1. Export the local database (schema, data, keys, indexes)
```
mysqldump -u root -p --single-transaction --routines --triggers \
  --no-tablespaces --set-gtid-purged=OFF --databases finance_tracker > finora_export.sql
```
(`--databases` is used so the dump has CREATE DATABASE/USE lines; the next step removes them.)
The `login_otps` table is created by `add_login_otp.sql`; if it exists locally it is already in the dump.

## 2. Point the dump at Railway's `railway` database
```
sed -e '/^CREATE DATABASE/d' -e '/^USE `finance_tracker`/d' finora_export.sql > finora_railway.sql
```

## 3. Import
```
mysql -h HOST -P PORT -u root -p --ssl-mode=REQUIRED railway < finora_railway.sql
```
If `login_otps` was not in your local database, also run:
```
sed '/^USE /d' database/add_login_otp.sql | mysql -h HOST -P PORT -u root -p --ssl-mode=REQUIRED railway
```
Do NOT import `database/finance_tracker.sql` into a database that has data: it starts with DROP TABLE.

## 4. Verify
```
mysql -h HOST -P PORT -u root -p --ssl-mode=REQUIRED railway -e "SHOW TABLES; SELECT COUNT(*) FROM users; SELECT COUNT(*) FROM transactions;"
```
Expected tables: users, categories, transactions, budgets, goals, login_otps.
Compare the row counts with the same queries on the local database.
