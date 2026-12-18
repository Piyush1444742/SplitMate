# SplitMate Living Frontend Theme Update

This update corrects the stylesheet loading order so the approved light purple theme is applied after the original dark theme styles. It also applies the same visual language to authentication, forms, modals, expenses, members, balances, settlements, and the no-household onboarding state.

## Stack
- React 18
- Vite
- Plain CSS
- Lucide React (already present in the project dependencies)
- Axios (already present in the project dependencies)

No new UI framework was added. The Express/MySQL backend and API client endpoints were not changed.

## Setup on Windows / PowerShell

From the `frontend` directory:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

The `.env` file should contain:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Keep the backend running separately on port 8080.

## Dashboard data

The dashboard uses live data from the existing API. If the signed-in account has not joined or created a household, the app correctly shows the create-household / accept-invitation onboarding screen instead of fabricated expense data. Create a household and add expenses/members to populate the dashboard cards, activity chart, balances, recent expenses, and category breakdown.

## Build

Run `npm run build` locally after installing dependencies. The uploaded archive contained Windows-installed `node_modules`; those platform-specific binaries were excluded from this source package so npm can install the correct dependencies for the user's machine.
