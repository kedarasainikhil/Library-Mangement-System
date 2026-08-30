# 📚 Athena – Full-Stack Library Management System

A complete, production-quality, responsive **Full-Stack Library Management System** built with **React.js**, **Node.js**, **Express.js**, and **MySQL**.

---

## 🌟 Key Highlights & Features

- **🎨 Modern Emerald & Amber UI System**: Distinctive, elegant design avoiding generic blue palettes. Packed with responsive cards, micro-interactions, dark-mode sidebars, status pills, and celebratory animations (`canvas-confetti`).
- **🔐 Unified Authentication & Role-Based Access Control**:
  - Secure switchable Login portal for **Administrators** and **Library Members**.
  - 1-Click quick test login buttons for immediate testing.
  - Member self-registration with auto-generated unique Member Code (e.g. `LIB-2024-023`) and password matching validation.
  - JWT tokens and bcrypt password hashing.
- **📖 Comprehensive Book Catalog & Inventory Management**:
  - Pre-seeded with **55+ realistic books** across 10 specialized categories (Computer Science, Classics, Physics, Psychology, Economics, Math, History, Art & Design, Fantasy, Ethics).
  - Search by Title, Author, ISBN, or Publisher.
  - Real-time Genre & Availability filters.
  - Table & Grid card layout toggle.
  - Add, Edit, Delete (with active issue safeguards), and detailed modal view.
- **👥 Member Management**:
  - 22+ realistic members with full contact info and assigned Member IDs.
  - Active/Inactive account toggle, add/edit member, deletion safeguards.
  - Detailed Member modal displaying active loans, returned books, and outstanding fine balances.
- **🔄 Book Issue & Return Circulation Engine**:
  - **Issue Book**: Interactive member and book selectors, stock decrement in MySQL transaction, default 14-day loan window (+7d, +14d, +28d quick presets).
  - **Return Book**: Real-time overdue fine calculator (Overdue Days × ₹5.00/day rate), return date selector, fine collection status (`PAID`, `UNPAID`, `WAIVED`), and automatic stock restoration.
- **📜 Issue & Return Transaction Logs**:
  - Full audit trail with status filters (`ISSUED`, `RETURNED`, `OVERDUE`).
  - Search by member or book.
  - **CSV Export** and **Print Preview** support.
- **📊 Business Intelligence & Reports**:
  - Real-time KPIs: Total Books, Available Inventory, Circulating Copies, Members, Overdue Loans, Fine Revenue.
  - Most Borrowed Volumes Top 10.
  - Category demand distribution.
  - Monthly issue trends and fine collection efficiency.
  - Downloadable CSV reports.
- **🧑‍🎓 Member Self-Service Portal**:
  - Personal Dashboard with active loans countdown ("5 days remaining" or "3 days overdue").
  - Digital catalog browser.
  - Borrowing history timeline.
  - Fines ledger with transparent ₹5/day policy breakdown.
  - Editable profile and password update.

---

## 🧱 Architecture & Project Structure

```text
library-management-system/
│
├── database/
│   ├── schema.sql              # Complete MySQL DDL with constraints, foreign keys, and indexes
│   ├── seed.sql                # 1 Admin, 22 Members, 55 Books, 10 Categories, Realistic Transactions
│   ├── init-db.js              # Automated Node.js runner to create database, tables & seed data
│   └── README.md               # Database setup and documentation
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # MySQL2 connection pool with fallback query engine
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT verification & role authorization (Admin vs Member)
│   │   │   └── errorHandler.js # Centralized error handler
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── bookController.js
│   │   │   ├── memberController.js
│   │   │   ├── issueController.js
│   │   │   ├── returnController.js
│   │   │   └── reportController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── bookRoutes.js
│   │   │   ├── memberRoutes.js
│   │   │   ├── issueRoutes.js
│   │   │   ├── returnRoutes.js
│   │   │   └── reportRoutes.js
│   │   └── server.js           # Main Express application & API entry
│   ├── .env.example
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Badge, Modal, ConfirmDialog, StatCard, Pagination, LoadingSpinner, EmptyState
│   │   │   └── layout/         # AdminLayout, MemberLayout
│   │   ├── pages/
│   │   │   ├── auth/           # LoginPage, RegisterPage
│   │   │   ├── admin/          # AdminDashboard, BookManagement, MemberManagement, IssueBook, ReturnBook, Transactions, Reports, AdminProfile
│   │   │   └── member/         # MemberDashboard, BookCatalog, MyIssuedBooks, MyHistory, MyFines, MemberProfile
│   │   ├── services/           # Axios API client (auth, books, members, transactions, reports)
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── App.jsx             # React Router with role guards
│   │   ├── main.jsx
│   │   └── index.css           # Tailwind design system
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── package.json                # Root package.json with scripts
└── README.md
```

---

## 🔑 Default Test Credentials

| Role | Email / Identifier | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@library.com` | `Admin@123` | Full administrative control (`/admin/*`) |
| **Librarian** | `eleanor.vance@library.com` | `Admin@123` | Full administrative control (`/admin/*`) |
| **Library Member** | `aarav.sharma@example.com` or `LIB-2024-001` | `Member@123` | Reader self-service portal (`/member/*`) |
| **Library Member** | `priya.iyer@example.com` or `LIB-2024-002` | `Member@123` | Reader self-service portal (`/member/*`) |
| **New Reader** | Self-register at `/register` | Custom password | Reader self-service portal (`/member/*`) |

> 💡 **Tip**: On the Login page, you can click the **"Fill Admin Demo"** or **"Fill Member Demo"** buttons to auto-populate credentials in 1 click!

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MySQL Server**: (Optional / Recommended) MySQL 8.0+

---

### 2. Configure Environment (`backend/.env`)

Ensure `backend/.env` is configured with your database settings:

```env
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=library_management

# JWT Authentication
JWT_SECRET=super_secret_library_jwt_key_2026_secure_token!@#
JWT_EXPIRES_IN=7d

# Library Circulation Policy
FINE_RATE_PER_DAY=5
DEFAULT_ISSUE_PERIOD_DAYS=14
```

---

### 3. Initialize MySQL Database

Run the automated initialization runner to create the `library_management` database, tables, and sample data:

```bash
# From project root:
npm run db:init
```

*Or manually in MySQL Workbench / CLI:*
```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

---

### 4. Run the Application

#### A. Run Backend API Server:
```bash
cd backend
npm run dev
# API Server starts at http://localhost:5000
# Health check: http://localhost:5000/api/health
```

#### B. Run Frontend React App:
```bash
cd frontend
npm run dev
# Frontend starts at http://localhost:5173
```

---

## 📡 REST API Overview

### Authentication (`/api/auth`)
- `POST /api/auth/admin/login` – Authenticate administrator
- `POST /api/auth/member/login` – Authenticate member by email or member code
- `POST /api/auth/register` – Self-register a new member
- `GET /api/auth/me` – Retrieve authenticated profile
- `PUT /api/auth/profile` – Update name/contact details
- `PUT /api/auth/change-password` – Change password

### Books (`/api/books`)
- `GET /api/books` – List books with search, category, availability filters, and pagination
- `GET /api/books/categories` – List all genres
- `GET /api/books/:id` – Single book details with circulation history
- `POST /api/books` – Add new book (Admin only)
- `PUT /api/books/:id` – Update book (Admin only)
- `DELETE /api/books/:id` – Delete book (Admin only)

### Members (`/api/members`)
- `GET /api/members` – List all members (Admin only)
- `GET /api/members/:id` – Member details with active loans & unpaid fines (Admin only)
- `POST /api/members` – Register member (Admin only)
- `PUT /api/members/:id` – Edit member (Admin only)
- `PUT /api/members/:id/toggle-status` – Toggle Active/Inactive (Admin only)
- `DELETE /api/members/:id` – Delete member (Admin only)
- `GET /api/members/me/books` – Current member's active loans
- `GET /api/members/me/history` – Current member's borrowing history
- `GET /api/members/me/fines` – Current member's fines ledger

### Circulation Issues (`/api/issues`)
- `POST /api/issues` – Issue book to member (decrements stock transactionally)
- `GET /api/issues` – List all transactions with filters
- `GET /api/issues/active` – List active/overdue loans for return desk

### Returns & Fines (`/api/returns`)
- `GET /api/returns/preview/:issue_id` – Preview calculated overdue fine
- `POST /api/returns/:issue_id` – Process return, calculate fine, and restore book stock
- `PUT /api/returns/:issue_id/fine-status` – Update fine collection status (`PAID`/`UNPAID`/`WAIVED`)

### Reports & Analytics (`/api/reports`)
- `GET /api/reports/dashboard` – High-level KPI summary cards & category distribution
- `GET /api/reports/detailed` – In-depth reports (Most borrowed, monthly trends, fines)
- `GET /api/reports/export/:type` – Download CSV (`books`, `members`, `transactions`)

---

## 💰 Overdue Fine Calculation Engine

- **Borrowing Cycle**: 14 Days
- **Fine Rate**: ₹5.00 / day
- **Rule**:
  $$\text{Fine} = \begin{cases} 0 & \text{if Return Date} \le \text{Due Date} \\ (\text{Return Date} - \text{Due Date}) \times ₹5 & \text{if Return Date} > \text{Due Date} \end{cases}$$
- Calculated on the server side to ensure transactional accuracy.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS 3, Lucide Icons, React Router v6, Axios, Canvas Confetti
- **Backend**: Node.js v18+, Express.js 4, MySQL2, JSON Web Tokens (JWT), Bcrypt.js, CORS, Dotenv
- **Database**: MySQL 8.0+ / MariaDB (relational schema with indexes, foreign keys, and constraints)
