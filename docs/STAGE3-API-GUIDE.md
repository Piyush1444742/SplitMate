# REST API guide

Base URL: `http://localhost:8080/api`. Protected endpoints require `Authorization: Bearer <token>`.

## Authentication
- `POST /auth/register` `{name,email,password}` — sends six-digit OTP by email.
- `POST /auth/verify-otp` `{email,otp}` — verifies OTP and returns `{token,user}`.
- `POST /auth/login` `{email,password}` — returns `{token,user}`.
- `GET /auth/me` — current user.

## Households
- `GET /households`, `POST /households` `{name}`
- `GET /households/:id`, `GET /households/:id/members`
- `POST /households/:id/members` `{name,email}` (owner only)
- `GET /households/:id/dashboard`, `GET /households/:id/balances`
- `POST /households/:id/claim-legacy` (only when no account memberships exist and the user's email is already a member)

## Expenses
- `GET /expenses/household/:id`
- `POST /expenses`, `PUT /expenses/:id`, `DELETE /expenses/:id`
- Body: `{description,amount,paidByMemberId,householdId,category?,expenseDate?,splitType?,shares?}`.
- `splitType`: `EQUAL` (default), `UNEQUAL`, or `PERCENTAGE`.
- Equal shares can omit `shares` to include all members; optional `shares:[{memberId}]` selects participants.
- Unequal shares: `shares:[{memberId,amount}]`; amounts must sum to the expense total.
- Percentage shares: `shares:[{memberId,percentage}]`; percentages must sum to 100.

## Settlements
- `GET /settlements/household/:id`
- `POST /settlements` `{householdId,fromMemberId,toMemberId,amount,note?}`

## Invitations
- `POST /invitations/households/:householdId` `{email}` (owner only)
- `GET /invitations/mine`
- `POST /invitations/accept` or `/invitations/reject` `{token}`

## Notifications
- `POST /households/:id/notifications` `{title,message}` (owner only)
- `GET /notifications`, `GET /notifications/unread-count`
- `PATCH /notifications/:id/read`
