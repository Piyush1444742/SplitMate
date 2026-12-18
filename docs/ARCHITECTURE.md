# SplitMate Living — Architecture Guide

## Stack
- React + Vite + Tailwind/CSS frontend
- Node.js + Express REST API
- MySQL with `mysql2` connection pooling and transactions
- JWT authentication, bcrypt password hashing, Nodemailer OTP/invitations

## Backend request flow
`Route -> Authentication middleware (where required) -> handler -> service/helper -> MySQL -> JSON response`

## Backend structure
- `src/app.js`: Express middleware and route mounting; no listening side effect.
- `src/server.js`: process entry point and graceful shutdown.
- `src/config/database.js`: MySQL pool, parameterized query helper, transaction helper.
- `src/routes/`: feature-based API modules (auth, households, expenses, settlements/balances, invitations, notifications).
- `src/middleware/`: request authentication.
- `src/services/`: shared business/access and email services.
- `src/utils/`: reusable async handler.

## Frontend structure
- `src/api/`: API client
- `src/components/<feature>/`: feature UI (auth, dashboard, expenses, balances, members, settlements, layout, UI)
- `src/styles/`: global and feature styling
- `src/App.jsx`, `src/main.jsx`: app composition and bootstrap

## Design notes
All SQL uses placeholders for user-supplied values. Transaction boundaries are retained for multi-table writes. Keep credentials in `backend/.env` only; commit `.env.example`, never `.env`.

The current feature route modules contain their HTTP handlers alongside route declarations. This keeps each feature self-contained and preserves the existing API behavior. A further production-hardening step would be to move the handlers into dedicated controller files and SQL operations into repositories, with integration tests guarding the existing API contract. Be prepared to explain this deliberate trade-off in an interview rather than claiming a strict controller-service-repository architecture.
