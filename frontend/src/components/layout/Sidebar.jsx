
import {
  Home,
  LayoutDashboard,
  Receipt,
  Users,
  ArrowLeftRight,
  HandCoins,
  LogOut,
} from 'lucide-react'

const links = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'balances', label: 'Balances', icon: ArrowLeftRight },
  { id: 'settlements', label: 'Settlements', icon: HandCoins },
]

export { links }

export default function Sidebar({
  page,
  onNavigate,
  household,
  onLogout,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand__mark">
          <Home size={21} />
        </div>

        <div>
          <strong>
            SplitMate<span>.</span>
          </strong>
          <small>LIVING MADE EASIER</small>
        </div>
      </div>

      <p className="sidebar__eyebrow">WORKSPACE</p>

      <nav className="sidebar__nav">
        {links.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`nav-link ${
              page === id ? 'nav-link--active' : ''
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <div className="current-home">
          <div className="avatar avatar--yellow">
            {(household?.name || 'S').charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{household?.name || 'No household'}</strong>
            <small>Current household</small>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={onLogout}
        >
          <LogOut size={16} />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  )
}
