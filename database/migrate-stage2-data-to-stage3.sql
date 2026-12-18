-- Run this only after Stage 3 has started once and created its schema.
-- This copies data; it does not modify or delete anything in splitmate_live2.
-- Make a MySQL backup before running any migration.
-- Existing members remain unlinked to accounts until the matching user claims
-- the legacy household or accepts an invitation.

INSERT IGNORE INTO splitmate_stage3.app_users
    (id, name, email, password_hash, email_verified, created_at)
SELECT id, name, email, password_hash, email_verified, created_at
FROM splitmate_live2.app_users;

INSERT IGNORE INTO splitmate_stage3.households
    (id, name, created_at)
SELECT id, name, created_at
FROM splitmate_live2.households;

INSERT IGNORE INTO splitmate_stage3.members
    (id, name, email, household_id, app_user_id)
SELECT id, name, email, household_id, NULL
FROM splitmate_live2.members;

INSERT IGNORE INTO splitmate_stage3.expenses
    (id, description, amount, category, expense_date, household_id, paid_by_member_id, split_type)
SELECT id, description, amount, category, expense_date, household_id, paid_by_member_id, 'EQUAL'
FROM splitmate_live2.expenses;

INSERT IGNORE INTO splitmate_stage3.expense_shares
    (id, expense_id, member_id, amount_owed)
SELECT id, expense_id, member_id, amount_owed
FROM splitmate_live2.expense_shares;

INSERT IGNORE INTO splitmate_stage3.settlements
    (id, household_id, from_member_id, to_member_id, amount, settled_at, note)
SELECT id, household_id, from_member_id, to_member_id, amount, settled_at, note
FROM splitmate_live2.settlements;

-- Pending registrations are intentionally not copied; OTPs are short-lived.
