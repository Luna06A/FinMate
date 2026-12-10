# FinMate — Full-stack Personal Finance Manager

A React + Express + MongoDB project for a college full-stack lab.

## Features
- JWT registration/login and protected routes
- Dashboard with balance, income, expenses and savings summary
- Income/expense CRUD, search and category filters
- Monthly category budgets with 80% and exceeded-budget alerts
- Savings goals and progress tracking
- Rule-based financial insights
- Month-end spending estimate using a simple least-squares trend model when enough monthly data exists
- CSV export and printable report
- Responsive light UI

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
copy .env.example .env
# Edit .env and set MONGO_URI and a long JWT_SECRET
npm install
npm run dev
```
Backend runs at http://localhost:5000.

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown (normally http://localhost:5173).

The Vite dev server proxies `/api` to the backend.

## First use
Register a user, add some income and expenses, set budgets and savings goals. Insights and predictions become more useful as transaction history grows.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/:id`
- `GET/POST /api/budgets`, `PUT/DELETE /api/budgets/:id`
- `GET/POST /api/goals`, `PUT/DELETE /api/goals/:id`
- `GET /api/dashboard`, `GET /api/insights`, `GET /api/reports/monthly`

## ML note
The prediction module uses ordinary least-squares regression over monthly expense totals when at least three months are available. With fewer months it uses a transparent average-based estimate. This is a lightweight baseline suitable for a lab demonstration, not financial advice or a production-grade forecasting model.

## Important
- Never commit `.env`.
- This is an educational project. Before real-world deployment, add rate limiting, email verification, password reset delivery, audit logging, stronger validation, automated tests and a security review.
