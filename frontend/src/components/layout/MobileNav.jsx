import { LayoutDashboard, Receipt, Users, ArrowLeftRight, HandCoins } from 'lucide-react'

const items = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'balances', label: 'Balances', icon: ArrowLeftRight },
  { id: 'settlements', label: 'Settle', icon: HandCoins },
]

export default function MobileNav({ page, onNavigate }) {
  return (
    <nav className="mobile-nav">
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onNavigate(id)}
          className={page === id ? 'mobile-nav__item is-active' : 'mobile-nav__item'}
        >
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}