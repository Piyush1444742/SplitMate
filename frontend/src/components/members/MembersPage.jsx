import { Plus, Users } from 'lucide-react'
import Button from '../ui/Button'
import SectionTitle from '../ui/SectionTitle'
import { BalanceCard } from '../balances/BalanceCard'

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(n || 0))

export default function MembersPage({
  members,
  balances,
  onAdd,
  onInvite,
  onAcceptInvite
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <SectionTitle
          title="Household members"
          subtitle={`${members.length} people sharing expenses`}
        />

        <div className="member-actions">
          <Button variant="secondary" onClick={onAcceptInvite}>
            Accept invitation
          </Button>

          <Button variant="secondary" onClick={onInvite}>
            Invite by email
          </Button>

          <Button onClick={onAdd}>
            <Plus size={16} /> Add member
          </Button>
        </div>
      </div>

      {members.length ? (
        <div className="members-grid">
          {members.map(m => {
            const b = balances.find(x => x.memberId === m.id)
            const net = Number(b?.netBalance || 0)

            return (
              <article className="member-card" key={m.id}>
                <div className="member-card__top">
                  <div className="avatar avatar--large">
                    {m.name.trim().charAt(0).toUpperCase()}
                  </div>

                  <div className="member-card__identity">
                    <strong>{m.name}</strong>
                    <span>{m.email}</span>
                  </div>
                </div>

                <div className="member-card__balance">
                  <span>NET BALANCE</span>

                  <strong className={net > 0 ? 'positive' : net < 0 ? 'negative' : ''}>
                    {net > 0 ? '+' : ''}
                    {money(net)}
                  </strong>

                  <small>
                    {net > 0
                      ? 'Should receive'
                      : net < 0
                        ? 'Owes overall'
                        : 'Balanced'}
                  </small>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-inline">
          <Users size={25} />
          <strong>No members yet</strong>
          <p>Add the people who share your household expenses.</p>

          <Button onClick={onAdd}>
            <Plus size={15} /> Add member
          </Button>
        </div>
      )}
    </section>
  )
}