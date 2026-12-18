const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n || 0))

export function BalanceCard({ balance, detailed = false }) {
  const amount = Number(balance.netBalance || 0)

  return (
    <article className="balance-card">
      <div className="balance-card__top">
        <div className="avatar">
          {(balance.name || '?').trim().charAt(0).toUpperCase()}
        </div>

        <div className="balance-card__identity">
          <strong>{balance.name}</strong>
          <span>
            {amount > 0
              ? 'Should receive'
              : amount < 0
                ? 'Owes overall'
                : 'Balanced'}
          </span>
        </div>

        <strong
          className={`balance-amount ${amount > 0 ? 'positive' : amount < 0 ? 'negative' : ''}`}
        >
          {amount > 0 ? '+' : ''}
          {money(amount)}
        </strong>
      </div>

      {detailed && (
        <div className="balance-details">
          <div>
            <span>Total paid</span>
            <strong>{money(balance.paid)}</strong>
          </div>

          <div>
            <span>Expense share</span>
            <strong>{money(balance.share)}</strong>
          </div>

          <div>
            <span>Settlements paid</span>
            <strong>{money(balance.settledOut)}</strong>
          </div>

          <div>
            <span>Settlements received</span>
            <strong>{money(balance.settledIn)}</strong>
          </div>
        </div>
      )}
    </article>
  )
}