import Button from './Button'
import Field from './Field'

const categories = [
  'Groceries',
  'Rent',
  'Utilities',
  'Food & Dining',
  'Transport',
  'Internet',
  'Household',
  'Other'
]

const input = 'form-control'

export function ExpenseForm({
  value,
  onChange,
  onSubmit,
  onClose,
  members,
  editing
}) {
  const set = (key, v) => onChange({ ...value, [key]: v })

  const splitType = value.splitType || 'EQUAL'

  const updateShare = (memberId, key, raw) => {
    const current = value.shares || members.map(m => ({
      memberId: m.id,
      amount: '',
      percentage: ''
    }))

    const next = current.some(s => Number(s.memberId) === Number(memberId))
      ? current.map(s =>
          Number(s.memberId) === Number(memberId)
            ? { ...s, [key]: raw }
            : s
        )
      : [
          ...current,
          {
            memberId: Number(memberId),
            amount: '',
            percentage: '',
            [key]: raw
          }
        ]

    set('shares', next)
  }

  return (
    <form onSubmit={onSubmit} className="form-stack">
      <Field label="Description">
        <input
          className={input}
          required
          maxLength={160}
          value={value.description}
          onChange={e => set('description', e.target.value)}
          placeholder="e.g. Weekly groceries"
        />
      </Field>

      <div className="form-grid">
        <Field label="Amount (₹)">
          <input
            className={input}
            required
            type="number"
            min="0.01"
            step="0.01"
            value={value.amount}
            onChange={e => set('amount', e.target.value)}
            placeholder="1200.00"
          />
        </Field>

        <Field label="Category">
          <select
            className={input}
            value={value.category}
            onChange={e => set('category', e.target.value)}
          >
            {categories.map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Paid by">
        <select
          className={input}
          required
          value={value.paidByMemberId}
          onChange={e => set('paidByMemberId', e.target.value)}
        >
          <option value="">Select a member</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Expense date">
        <input
          className={input}
          required
          type="date"
          value={value.expenseDate}
          onChange={e => set('expenseDate', e.target.value)}
        />
      </Field>

      <Field label="Split method">
        <select
          className={input}
          value={splitType}
          onChange={e => set('splitType', e.target.value)}
        >
          <option value="EQUAL">Equal split</option>
          <option value="UNEQUAL">Unequal amounts</option>
          <option value="PERCENTAGE">Percentage split</option>
        </select>
      </Field>

      {splitType !== 'EQUAL' && (
        <div className="form-stack">
          <strong>Member shares</strong>

          {members.map(m => {
            const share =
              (value.shares || []).find(
                s => Number(s.memberId) === Number(m.id)
              ) || {}

            return (
              <div className="form-grid" key={m.id}>
                <Field label={m.name}>
                  <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={
                      splitType === 'UNEQUAL'
                        ? share.amount || ''
                        : share.percentage || ''
                    }
                    onChange={e =>
                      updateShare(
                        m.id,
                        splitType === 'UNEQUAL' ? 'amount' : 'percentage',
                        e.target.value
                      )
                    }
                    placeholder={
                      splitType === 'UNEQUAL' ? 'Amount ₹' : 'Percent %'
                    }
                  />
                </Field>
              </div>
            )
          })}

          <small className="inline-hint">
            {splitType === 'UNEQUAL'
              ? 'All amounts must add up exactly to the expense total.'
              : 'All percentages must add up to 100%.'}
          </small>
        </div>
      )}

      {!members.length && (
        <p className="inline-warning">
          Add a member before creating an expense.
        </p>
      )}

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!members.length}>
          {editing ? 'Save changes' : 'Add expense'}
        </Button>
      </div>
    </form>
  )
}

export function MemberForm({ value, onChange, onSubmit, onClose }) {
  const set = (key, v) => onChange({ ...value, [key]: v })

  return (
    <form onSubmit={onSubmit} className="form-stack">
      <Field label="Full name">
        <input
          className={input}
          required
          maxLength={100}
          value={value.name}
          onChange={e => set('name', e.target.value)}
          placeholder="e.g. Priya Sharma"
        />
      </Field>

      <Field label="Email address">
        <input
          className={input}
          required
          type="email"
          maxLength={150}
          value={value.email}
          onChange={e => set('email', e.target.value)}
          placeholder="priya@example.com"
        />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Add member</Button>
      </div>
    </form>
  )
}

export function SettlementForm({
  value,
  onChange,
  onSubmit,
  onClose,
  members
}) {
  const set = (key, v) => onChange({ ...value, [key]: v })

  return (
    <form onSubmit={onSubmit} className="form-stack">
      <Field label="Paid by">
        <select
          className={input}
          required
          value={value.fromMemberId}
          onChange={e => set('fromMemberId', e.target.value)}
        >
          <option value="">Select payer</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Paid to">
        <select
          className={input}
          required
          value={value.toMemberId}
          onChange={e => set('toMemberId', e.target.value)}
        >
          <option value="">Select recipient</option>
          {members
            .filter(m => String(m.id) !== String(value.fromMemberId))
            .map(m => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
        </select>
      </Field>

      <Field label="Amount (₹)">
        <input
          className={input}
          required
          type="number"
          min="0.01"
          step="0.01"
          value={value.amount}
          onChange={e => set('amount', e.target.value)}
          placeholder="600.00"
        />
      </Field>

      <Field label="Note (optional)">
        <input
          className={input}
          maxLength={200}
          value={value.note}
          onChange={e => set('note', e.target.value)}
          placeholder="e.g. Grocery repayment"
        />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!members.length || value.fromMemberId === value.toMemberId}
        >
          Record payment
        </Button>
      </div>
    </form>
  )
}

export function HouseholdForm({ value, onChange, onSubmit, onClose }) {
  return (
    <form onSubmit={onSubmit} className="form-stack">
      <Field label="Household name">
        <input
          className={input}
          required
          maxLength={100}
          value={value.name}
          onChange={e => onChange({ name: e.target.value })}
          placeholder="e.g. Flat 12"
        />
      </Field>

      <div className="form-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Create household</Button>
      </div>
    </form>
  )
}