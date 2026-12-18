# Quick start

Follow the setup instructions in the project-root `README.md`.

1. Start MySQL.
2. In `backend`, copy `.env.example` to `.env`, set MySQL/JWT/SMTP values, run `npm install`, `npm run db:init`, then `npm run dev`.
3. In `frontend`, run `npm install` then `npm run dev`.
4. Visit `http://localhost:5173`; API health check: `http://localhost:8080/api/health`.

Email OTP registration and email invitations require valid SMTP credentials. No fixed or bypass OTP is provided.
