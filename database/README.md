# MySQL schema for XAMPP

Use **`mysql_schema.sql`** in phpMyAdmin or MySQL CLI.

## phpMyAdmin (XAMPP)

1. Start **Apache** and **MySQL** in XAMPP.
2. Open **http://localhost/phpmyadmin**.
3. Click the **SQL** tab.
4. Copy the entire contents of `mysql_schema.sql` and paste into the editor.
5. Click **Go**.

This creates the database `personal_finance_pro` and all tables.

## Use an existing database

If you prefer to use another database name:

1. Create the database in phpMyAdmin (or use an existing one).
2. Open `mysql_schema.sql`, **delete** the lines:
   - `CREATE DATABASE IF NOT EXISTS ...`
   - `USE \`personal_finance_pro\`;`
3. Run the rest of the script **after** selecting your database in phpMyAdmin.

## MySQL CLI

```bash
mysql -u root -p < mysql_schema.sql
```

Or, if MySQL is in your PATH from XAMPP:

```bash
c:\xampp\mysql\bin\mysql -u root -p < database\mysql_schema.sql
```
