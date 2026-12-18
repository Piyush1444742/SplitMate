import { Plus, Search, Receipt } from 'lucide-react'
import Button from '../ui/Button'
import SectionTitle from '../ui/SectionTitle'
import { ExpenseItem } from './ExpenseRow'

export default function ExpensesPage({
  expenses,
  search,
  setSearch,
  onAdd,
  onEdit,
  onDelete
}) {
  const filtered = expenses.filter(e =>
    `${e.description} ${e.category} ${e.paidByName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <section className="panel panel--flush">
      <div className="panel-heading">
        <SectionTitle
          title="All expenses"
          subtitle={`${expenses.length} expenses recorded`}
        />

        <Button onClick={onAdd}>
          <Plus size={16} /> Add expense
        </Button>
      </div>

      <div className="search-wrap">
        <Search size={17} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search expenses, categories or payer..."
        />
      </div>

      {filtered.length ? (
        <div className="expense-items">
          {filtered.map(e => (
            <ExpenseItem
              key={e.id}
              expense={e}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="empty-inline">
          <Receipt size={25} />
          <strong>
            {search ? 'No matching expenses' : 'No expenses yet'}
          </strong>

          <p>
            {search
              ? 'Try a different search term.'
              : 'Record a shared purchase or bill.'}
          </p>

          {!search && (
            <Button onClick={onAdd}>
              <Plus size={15} /> Add expense
            </Button>
          )}
        </div>
      )}
    </section>
  )
}