import SectionTitle from '../ui/SectionTitle'
import { BalanceCard } from './BalanceCard'

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n || 0))

export default function BalancesPage({ balances }) {
  const positive = balances
    .filter(b => Number(b.netBalance) > 0)
    .reduce((sum, b) => sum + Number(b.netBalance), 0)

  return (
    <div className="page-stack">
      <section className="balance-hero">
        <span>HOUSEHOLD BALANCES</span>
        <h2>{money(positive)}</h2>
        <p>Total positive net balances across members</p>
        <small>
          Positive means a member should receive money; negative means they owe money.
          This is a net position, not an optimized payment plan.
        </small>
      </section>

      <section className="panel">
        <SectionTitle
          title="Balances by member"
          subtitle="Based on expenses, equal shares and settlements"
        />

        <div className="balance-list">
          {balances.map(b => (
            <BalanceCard
              key={b.memberId}
              balance={b}
              detailed
            />
          ))}
        </div>
      </section>
    </div>
  )
}