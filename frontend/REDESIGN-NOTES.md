# SplitMate Living frontend redesign

The dashboard has been refreshed with a light purple fintech-inspired visual system using the existing React components and plain CSS. No UI component library or new runtime dependency was added.

## What changed
- Reworked the dashboard into live-data metric cards, a seven-day expense activity chart, household highlight, recent expense table, group balances, and category breakdown.
- Added responsive layouts for desktop, tablet, and mobile.
- Updated the app shell, sidebar, topbar, buttons, forms, alerts, and notification dropdown to a consistent light theme.
- Preserved the existing API calls, page navigation, modal forms, authentication, and backend integration.

## Run
From `frontend/`:

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

The dashboard uses live values returned by the existing API. No sample transactions or member records are inserted by the redesign.
