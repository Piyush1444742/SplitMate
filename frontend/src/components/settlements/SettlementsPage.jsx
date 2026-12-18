import { ArrowLeftRight, Plus, HandCoins } from 'lucide-react'
import Button from '../ui/Button'
import SectionTitle from '../ui/SectionTitle'

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n || 0))

export default function SettlementsPage({ settlements, onAdd, disabled }) {
  return (
    <section className="panel panel--flush">
      <div className="panel-heading">
        <SectionTitle
          title="Settlements"
          subtitle="Record and review payments between roommates"
        />

        <Button onClick={onAdd} disabled={disabled}>
          <Plus size={16} /> Record settlement
        </Button>
      </div>

      {settlements.length ? (
        <div className="settlement-list">
          {settlements.map(s => (
            <article className="settlement-row" key={s.id}>
              <div className="settlement-icon">
                <ArrowLeftRight size={18} />
              </div>

              <div className="settlement-row__main">
                <strong>
                  {s.fromMemberName} <span>paid</span> {s.toMemberName}
                </strong>

                <p>
                  {s.note || 'Settlement'} ·{' '}
                  {s.settledAt
                    ? new Date(s.settledAt).toLocaleDateString('en-IN')
                    : '—'}
                </p>
              </div>

              <div className="settlement-row__right">
                <strong>{money(s.amount)}</strong>
                <span className="status-pill">Recorded</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-inline">
          <HandCoins size={25} />
          <strong>No settlements recorded</strong>
          <p>Record a repayment to update member balances.</p>

          <Button onClick={onAdd} disabled={disabled}>
            <Plus size={15} /> Record settlement
          </Button>
        </div>
      )}
    </section>
  )
}