import { query } from '../config/database.js';

export async function mustMember(householdId, userId) {
  const rows = await query('SELECT role FROM household_memberships WHERE household_id=? AND user_id=?', [householdId, userId]);
  if (!rows.length) throw Object.assign(new Error('Household not found or you do not have access.'), { status: 404 });
  return rows[0].role;
}

export async function mustOwner(householdId, userId) {
  const role = await mustMember(householdId, userId);
  if (role !== 'OWNER') throw Object.assign(new Error('Only a household owner can perform this action.'), { status: 403 });
}

export async function getHousehold(id, userId) {
  await mustMember(id, userId);
  const rows = await query('SELECT * FROM households WHERE id=?', [id]);
  if (!rows.length) throw Object.assign(new Error('Household not found.'), { status: 404 });
  return rows[0];
}

export async function memberInHousehold(id, householdId) {
  const rows = await query('SELECT * FROM members WHERE id=? AND household_id=?', [id, householdId]);
  if (!rows.length) throw Object.assign(new Error('Member does not belong to this household.'), { status: 400 });
  return rows[0];
}
