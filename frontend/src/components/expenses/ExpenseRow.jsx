import { Receipt, Pencil, Trash2 } from 'lucide-react'

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n || 0))

const dateText = value =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      })
    : '—'

export function ExpenseRow({ expense }) {
  return (
    <div className="expense-row">
      <div className="expense-icon">
        <Receipt size={17} />
      </div>

      <div className="expense-row__main">
        <strong>{expense.description}</strong>
        <span>{expense.category} · Paid by {expense.paidByName}</span>
      </div>

      <div className="expense-row__amount">
        <strong>{money(expense.amount)}</strong>
        <span>{dateText(expense.expenseDate)}</span>
      </div>
    </div>
  )
}

export function ExpenseItem({ expense, onEdit, onDelete }) {
  return (
    <div className="expense-item">
      <div className="expense-icon">
        <Receipt size={17} />
      </div>

      <div className="expense-row__main">
        <strong>{expense.description}</strong>
        <span>
          {expense.category} · {dateText(expense.expenseDate)} · Paid by {expense.paidByName}
        </span>
      </div>

      <div className="expense-item__right">
        <strong>{money(expense.amount)}</strong>

        <div className="row-actions">
          <button
            className="icon-button"
            aria-label="Edit expense"
            onClick={() => onEdit(expense)}
          >
            <Pencil size={15} />
          </button>

          <button
            className="icon-button icon-button--danger"
            aria-label="Delete expense"
            onClick={() => onDelete(expense)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}