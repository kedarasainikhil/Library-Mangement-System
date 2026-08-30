# Database Setup – Library Management System

This directory contains the database definition, seed data, and automated initialization script for the Library Management System.

## Database Name
`library_management`

## Tables
1. **admins**: Stores administrative staff accounts with secure bcrypt hashed passwords.
2. **categories**: Stores book genre and domain categories.
3. **members**: Stores registered library members with unique Member Codes (e.g. `LIB-2024-001`), contact details, and account status.
4. **books**: Stores book catalog with ISBN, Title, Author, Category, Quantity, Available Quantity, and Shelf Location.
5. **book_issues**: Tracks book borrowing transactions, issue dates, due dates, return dates, overdue status, and fine calculations.

## Quick Initialization

To automatically create the database, tables, and seed realistic data:

```bash
# From the root or backend directory:
npm run db:init
```

Or directly using Node:
```bash
node database/init-db.js
```

## Manual Import (MySQL CLI or Workbench)

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

## Default Test Credentials
- **Admin**: `admin@library.com` / `Admin@123`
- **Members**: `aarav.sharma@example.com` / `Member@123` (and any other member in `seed.sql`)
