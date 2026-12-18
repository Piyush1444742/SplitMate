# SplitMate Living

A group expense management application built with React, Node.js, Express and MySQL.

## Project layout
- `frontend/` — React + Vite application
- `backend/` — Express REST API
- `database/` — MySQL schema and migration scripts
- `docs/` — architecture, API and setup documentation

## Run locally
1. Create a MySQL database using `database/schema.sql` (or run `npm run db:init` from `backend/`).
2. Copy `backend/.env.example` to `backend/.env` and configure MySQL, JWT and SMTP values.
3. In `backend/`: `npm install`, then `npm run db:init`, then `npm run dev`.
4. In `frontend/`: `npm install`, then `npm run dev`.

See `docs/QUICK-START.md` and `docs/ARCHITECTURE.md`. Never commit `.env`.
