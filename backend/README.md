# Backend — SplitMate Living API

## Architecture

- `src/server.js`: starts the HTTP server and handles graceful shutdown.
- `src/app.js`: configures Express middleware, mounts feature routes, and handles errors.
- `src/config/database.js`: MySQL pool, parameterized query helper, and transaction helper.
- `src/routes/`: feature-based endpoints. Route handlers are grouped by domain so the API contract remains easy to trace.
- `src/middleware/auth.middleware.js`: verifies JWTs and attaches the authenticated user.
- `src/services/`: shared access-control and email services.
- `src/utils/asyncHandler.js`: forwards async errors to Express error handling.

## Setup

```powershell
npm install
Copy-Item .env.example .env
# Update backend/.env with your local MySQL/JWT/SMTP settings
npm run db:init
npm run dev
```

API health check: `GET http://localhost:8080/api/health`.

Never commit `.env` or real credentials. SQL values must continue to use placeholders (`?`) rather than string concatenation.
