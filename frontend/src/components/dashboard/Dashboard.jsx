import {
  Plus, ArrowRight, Wallet, Users, TrendingUp, ArrowDownRight,
  ArrowUpRight, Activity, Receipt, ShoppingBasket, Zap, Utensils,
  Home, Sparkles, Scale, CalendarDays, BarChart3,
} from 'lucide-react'
import Button from '../ui/Button'

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(n || 0))

const dateText = value =>
  value
    ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short'
      })
    : '—'

const categoryIcons = {
  groceries: ShoppingBasket,
  grocery: ShoppingBasket,
  utilities: Zap,
  electricity: Zap,
  dining: Utensils,
  food: Utensils,
  household: Home
}

const palette = ['#8739c5', '#f59e0b', '#16a36a', '#ec6b9a', '#3994e8', '#8b91a5']

function MetricCard({ label, value, note, icon: Icon, tone, trend }) {
  return (
    <article className="overview-card">
      <div className={`overview-card__icon overview-card__icon--${tone}`}>
        <Icon size={19} />
      </div>

      <div className="overview-card__body">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>

      <div className={`overview-card__trend overview-card__trend--${tone}`}>
        {trend}
      </div>

      <div className={`overview-card__progress overview-card__progress--${tone}`} />
    </article>
  )
}

export default function Dashboard({
  dashboard,
  members,
  expenses,
  balances,
  settlements,
  household,
  onAddExpense,
  onGo
}) {
  const total = Number(
    dashboard?.totalExpenses ??
    expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0)
  )

  const owedToYou = balances
    .filter(b => Number(b.netBalance) > 0)
    .reduce((sum, b) => sum + Number(b.netBalance), 0)

  const youOwe = Math.abs(
    balances
      .filter(b => Number(b.netBalance) < 0)
      .reduce((sum, b) => sum + Number(b.netBalance), 0)
  )

  const categoryTotals = expenses.reduce((acc, expense) => {
    const key = expense.category || 'Other'
    acc[key] = (acc[key] || 0) + Number(expense.amount || 0)
    return acc
  }, {})

  const categories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const categoryTotal = categories.reduce((sum, [, amount]) => sum + amount, 0) || 1

  let running = 0

  const donut = categories.length
    ? categories.map(([, amount], index) => {
        const start = running
        running += amount / categoryTotal * 100
        return `${palette[index % palette.length]} ${start}% ${running}%`
      }).join(', ')
    : '#eee9f5 0% 100%'

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const day = new Date()
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - (6 - index))

    const key = day.toISOString().slice(0, 10)

    const amount = expenses
      .filter(e => String(e.expenseDate || '').slice(0, 10) === key)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0)

    return {
      label: day.toLocaleDateString('en-IN', { weekday: 'short' }),
      amount
    }
  })

  const chartMax = Math.max(1, ...lastSevenDays.map(d => d.amount))

  const recent = [...expenses]
    .sort((a, b) => new Date(b.expenseDate) - new Date(a.expenseDate))
    .slice(0, 5)

  return (
    <div className="page-stack dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-kicker">
            <Sparkles size={14} /> YOUR HOUSEHOLD AT A GLANCE
          </span>

          <h2>Good to see you again!</h2>

          <p>
            Here's what's happening with <strong>{household?.name || 'your household'}</strong>.
          </p>
        </div>

        <Button onClick={onAddExpense}>
          <Plus size={17} /> Add expense
        </Button>
      </section>

      <section className="overview-grid">
        <MetricCard
          label="Total expenses"
          value={money(total)}
          note={`${dashboard?.expenseCount ?? expenses.length} recorded expenses`}
          icon={Wallet}
          tone="purple"
          trend={<ArrowUpRight size={16} />}
        />

        <MetricCard
          label="You owe"
          value={money(youOwe)}
          note="Your outstanding balance"
          icon={ArrowUpRight}
          tone="rose"
          trend={<ArrowDownRight size={16} />}
        />

        <MetricCard
          label="Owed to you"
          value={money(owedToYou)}
          note="Others owe you"
          icon={ArrowDownRight}
          tone="green"
          trend={<ArrowUpRight size={16} />}
        />

        <MetricCard
          label="Household members"
          value={dashboard?.memberCount ?? members.length}
          note="People sharing this home"
          icon={Users}
          tone="blue"
          trend={<Users size={16} />}
        />
      </section>

      <section className="dashboard-main-grid">
        <article className="surface-card activity-card">
          <div className="surface-card__heading">
            <div>
              <span className="surface-card__eyebrow">SPENDING OVERVIEW</span>
              <h3>
                <BarChart3 size={19} /> Expense activity
              </h3>
            </div>

            <span className="period-chip">
              <CalendarDays size={14} /> Last 7 days
            </span>
          </div>

          <div
            className="activity-chart"
            role="img"
            aria-label="Expense activity over the last seven days"
          >
            <div className="chart-y-labels">
              <span>{money(chartMax)}</span>
              <span>{money(chartMax * .66)}</span>
              <span>{money(chartMax * .33)}</span>
              <span>₹0</span>
            </div>

            <div className="chart-plot">
              <div className="chart-gridlines">
                <i />
                <i />
                <i />
                <i />
              </div>

              <div className="chart-bars">
                {lastSevenDays.map(day => (
                  <div className="chart-bar-column" key={day.label}>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar"
                        style={{
                          height: `${Math.max(day.amount ? 5 : 0, day.amount / chartMax * 100)}%`
                        }}
                        title={money(day.amount)}
                      />
                    </div>

                    <span>{day.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {!expenses.length && (
            <p className="chart-empty-note">
              Your expense activity will appear here once you add expenses.
            </p>
          )}
        </article>

        <article className="household-highlight">
          <div className="household-highlight__top">
            <span className="household-highlight__icon">
              <Home size={20} />
            </span>

            <span className="household-highlight__tag">YOUR SPACE</span>
          </div>

          <div className="household-art">
            <div className="household-art__sun" />
            <div className="household-art__building">
              <span />
              <span />
              <span />
              <i />
            </div>
          </div>

          <div className="household-highlight__content">
            <span>HOUSEHOLD</span>
            <h3>{household?.name || 'Your household'}</h3>

            <p>
              <Users size={15} /> {members.length} {members.length === 1 ? 'member' : 'members'} sharing expenses
            </p>

            <button onClick={() => onGo('members')}>
              View members <ArrowRight size={15} />
            </button>
          </div>
        </article>

        <article className="surface-card recent-card">
          <div className="surface-card__heading">
            <div>
              <span className="surface-card__eyebrow">THE LATEST</span>
              <h3>
                <Receipt size={19} /> Recent expenses
              </h3>
            </div>

            <button
              className="dashboard-text-link"
              onClick={() => onGo('expenses')}
            >
              View all <ArrowRight size={15} />
            </button>
          </div>

          {recent.length ? (
            <div className="recent-table-wrap">
              <table className="recent-table">
                <thead>
                  <tr>
                    <th>Expense</th>
                    <th>Paid by</th>
                    <th>Date</th>
                    <th className="align-right">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {recent.map((expense, index) => {
                    const Icon =
                      categoryIcons[String(expense.category || '').toLowerCase()] || Receipt

                    return (
                      <tr key={expense.id}>
                        <td>
                          <span className={`recent-expense-icon recent-expense-icon--${index % 4}`}>
                            <Icon size={16} />
                          </span>

                          <span className="recent-expense-name">
                            {expense.description}
                          </span>
                        </td>

                        <td>{expense.paidByName || '—'}</td>
                        <td>{dateText(expense.expenseDate)}</td>
                        <td className="align-right recent-amount">
                          {money(expense.amount)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="dashboard-empty">
              <Receipt size={25} />
              <strong>No expenses yet</strong>
              <span>Add your first shared expense to see it here.</span>

              <Button onClick={onAddExpense}>
                <Plus size={15} /> Add expense
              </Button>
            </div>
          )}
        </article>

        <article className="surface-card balances-card">
          <div className="surface-card__heading">
            <div>
              <span className="surface-card__eyebrow">SETTLE UP</span>
              <h3>
                <Scale size={19} /> Group balances
              </h3>
            </div>

            <button
              className="dashboard-text-link"
              onClick={() => onGo('balances')}
            >
              View all <ArrowRight size={15} />
            </button>
          </div>

          {balances.length ? (
            <div className="group-balance-list">
              {balances.slice(0, 5).map((balance, index) => {
                const amount = Number(balance.netBalance || 0)

                return (
                  <div className="group-balance-row" key={balance.memberId}>
                    <span className={`member-initial member-initial--${index % 5}`}>
                      {(balance.name || '?').trim().charAt(0).toUpperCase()}
                    </span>

                    <strong>{balance.name}</strong>

                    <span
                      className={
                        amount > 0
                          ? 'balance-status balance-status--positive'
                          : amount < 0
                            ? 'balance-status balance-status--negative'
                            : 'balance-status'
                      }
                    >
                      {amount > 0
                        ? `gets ${money(amount)}`
                        : amount < 0
                          ? `owes ${money(Math.abs(amount))}`
                          : 'settled'}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="dashboard-muted">
              Member balances will appear when expenses are shared.
            </p>
          )}
        </article>

        <article className="surface-card category-card">
          <div className="surface-card__heading">
            <div>
              <span className="surface-card__eyebrow">WHERE IT GOES</span>
              <h3>
                <Activity size={19} /> Spending by category
              </h3>
            </div>
          </div>

          {categories.length ? (
            <div className="category-visual">
              <div
                className="category-donut"
                style={{ background: `conic-gradient(${donut})` }}
              >
                <div>
                  <strong>{money(categoryTotal)}</strong>
                  <span>Total spend</span>
                </div>
              </div>

              <div className="category-legend">
                {categories.map(([name, amount], index) => (
                  <div key={name}>
                    <i style={{ background: palette[index % palette.length] }} />
                    <span>{name}</span>
                    <strong>{Math.round(amount / categoryTotal * 100)}%</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="category-empty">
              Category insights will appear after you add expenses.
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-bottom-note">
        <div>
          <span className="bottom-note-icon">
            <Activity size={17} />
          </span>

          <span>
            <strong>{settlements.length} settlements recorded</strong>
            <small>Keep your household balances up to date.</small>
          </span>
        </div>

        <button onClick={() => onGo('settlements')}>
          Manage settlements <ArrowRight size={15} />
        </button>
      </section>
    </div>
  )
}