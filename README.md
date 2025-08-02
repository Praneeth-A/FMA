# Personal Finance App

This is a monorepo for a full-stack personal finance management application, featuring a Node.js/Express backend and a React frontend. The app helps users track transactions, manage receipts, analyze spending, and generate reports.

---

## Table of Contents
- [Features](#features)
- [Project Structure](#project-structure)
- [Backend](#backend)
- [Frontend](#frontend)
- [Database](#database)
- [Setup & Installation](#setup--installation)
- [Usage](#usage)
- [License](#license)

---

## Features
- User authentication (JWT-based)
- Transaction management (CRUD)
- Category management
- Receipt upload (image/PDF) and OCR extraction
- PDF statement upload and parsing
- Analytics and charts (spending trends, category breakdowns)
- Pagination and search
- Modern, responsive UI

---

## Project Structure

```
personal-finance-app/
├── backend/      # Node.js/Express API
│   ├── src/
│   │   ├── controllers/   # Route controllers (auth, analytics, receipts, etc.)
│   │   ├── middleware/    # Auth, upload, etc.
│   │   ├── models/        # Data models (user, transaction, etc.)
│   │   ├── routes/        # API route definitions
│   │   ├── services/      # Business logic, OCR, PDF, AI, etc.
│   │   └── utils/         # Utilities (DB, pagination, etc.)
│   ├── scripts/           # DB init scripts
│   ├── uploads/           # Uploaded files (receipts, PDFs)
│   ├── package.json       # Backend dependencies
│   └── schema.sql         # Database schema
├── frontend/     # React app
│   ├── src/
│   │   ├── components/    # UI components (charts, forms, tables, etc.)
│   │   ├── contexts/      # React context providers
│   │   ├── hooks/         # Custom hooks
│   │   ├── pages/         # App pages (dashboard, analytics, etc.)
│   │   ├── services/      # API service wrappers
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Helpers, formatters, validators
│   ├── public/            # Static assets
│   ├── package.json       # Frontend dependencies
│   └── README.md          # Frontend-specific docs
└── README.md    # Project overview
```

---

## Backend
- **Framework:** PostgreSQL, Node.js, Express, TypeScript
- **Key Features:**
  - RESTful API for transactions, categories, receipts, analytics
  - JWT authentication middleware
  - File upload (images, PDFs)
  - OCR and PDF parsing services
  - AI integration (Gemini)
- **Entry Points:**
  - `src/app.ts` (Express app)
  - `src/server.ts` (Server startup)
- **Database:** See [Database](#database)

### Running Backend
```sh
cd backend
npm install
npm run dev
```

---

## Frontend
- **Framework:** React, TypeScript
- **Key Features:**
  - Authentication (login/register)
  - Dashboard with analytics and charts
  - Transaction and receipt management
  - File upload UI
  - Responsive design
- **Entry Point:** `src/index.tsx`

### Running Frontend
```sh
cd frontend
npm install
npm start
```

---

## Database
- **Type:** SQL (see `backend/schema.sql`)
- **Setup:**
  - Use the schema in `backend/schema.sql` to initialize your database.
  - Run the script in `backend/scripts/init-db.ts` if needed.

---

## Setup & Installation
1. **Clone the repository:**
   ```sh
   git clone <repo-url>
   cd personal-finance-app
   ```
2. **Install dependencies:**
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
3. **Configure environment variables:**
   - Create `.env` files in `backend/` and `frontend/` as needed (see sample or documentation).
4. **Initialize the database:**
   - Use the provided SQL schema and scripts.
5. **Run the apps:**
   - Backend: `npm run dev` (from `backend/`)
   - Frontend: `npm start` (from `frontend/`)

---

## Usage
- Access the frontend at `http://localhost:3000` (default)
- Backend API runs at `http://localhost:5000` (default)
- Register/login, add transactions, upload receipts, view analytics, and more.

---

## License
MIT
