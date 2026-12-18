# Project Structure

```text
SplitMate-Living/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/ (auth, dashboard, expenses, balances, members, settlements, layout, ui)
│   │   ├── context/ hooks/ utils/ constants/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/ database.js
│   │   ├── middleware/ auth.middleware.js
│   │   ├── routes/ *.routes.js
│   │   ├── services/ access.service.js, email.service.js
│   │   ├── utils/ asyncHandler.js
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── database/ schema.sql
├── docs/
└── README.md
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for responsibilities and request flow.
