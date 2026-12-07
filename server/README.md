# Database setup

The API uses MySQL and supports MariaDB. Create a database and give the application user access to it. The API creates its tables on startup using [schema.sql](schema.sql).

```sql
CREATE DATABASE IF NOT EXISTS shrikamal CHARACTER SET utf8mb4;
CREATE USER 'shrikamal'@'127.0.0.1' IDENTIFIED BY 'replace-with-a-strong-password';
GRANT SELECT, INSERT, UPDATE, CREATE, ALTER ON shrikamal.* TO 'shrikamal'@'127.0.0.1';
```

Copy `.env.example` to `.env` in this directory, fill in the database connection details, then run `npm ci` and `npm run dev`. On the first start, an existing `admin-profile.json` is imported if the database has no admin profile.

The local project uses XAMPP's MySQL service on port `3306`. Start **MySQL** from the XAMPP Control Panel when the database is stopped. The project database is `shrikamal`.
