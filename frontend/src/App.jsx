
import { useCallback, useEffect, useState } from 'react'
import { Check, CircleAlert, Plus, X, Home } from 'lucide-react'

import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import MobileNav from './components/layout/MobileNav'
import Dashboard from './components/dashboard/Dashboard'
import ExpensesPage from './components/expenses/ExpensesPage'
import MembersPage from './components/members/MembersPage'
import BalancesPage from './components/balances/BalancesPage'
import SettlementsPage from './components/settlements/SettlementsPage'
import Button from './components/ui/Button'
import Modal from './components/ui/Modal'
import {
  ExpenseForm,
  MemberForm,
  SettlementForm,
  HouseholdForm,
} from './components/ui/ModalForms'

import AuthPage from './components/auth/AuthPage'
import { getCurrentUser } from './api/api'
import {
  addMember,
  createExpense,
  createHousehold,
  createSettlement,
  deleteExpense,
  getApiError,
  getBalances,
  getDashboard,
  getExpenses,
  getHouseholds,
  getMembers,
  getSettlements,
  updateExpense,
  inviteHouseholdMember,
  acceptInvitation,
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  sendHouseholdNotification,
} from './api/api'

const titles = {
  dashboard: 'Dashboard',
  expenses: 'Expenses',
  members: 'Members',
  balances: 'Balances',
  settlements: 'Settlements',
}

const today = () => new Date().toISOString().slice(0, 10)

const blankExpense = members => ({
  description: '',
  amount: '',
  paidByMemberId: members[0] ? String(members[0].id) : '',
  category: 'Groceries',
  expenseDate: today(),
  splitType: 'EQUAL',
  shares: [],
})

function WorkspaceApp({ user, onLogout }) {
  const [page, setPage] = useState('dashboard')
  const [households, setHouseholds] = useState([])
  const [householdId, setHouseholdId] = useState('')
  const [dashboard, setDashboard] = useState(null)
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [balances, setBalances] = useState([])
  const [settlements, setSettlements] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState('')
  const [editingExpense, setEditingExpense] = useState(null)
  const [search, setSearch] = useState('')
  const [expenseForm, setExpenseForm] = useState(blankExpense([]))
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
  })
  const [settlementForm, setSettlementForm] = useState({
    fromMemberId: '',
    toMemberId: '',
    amount: '',
    note: '',
  })
  const [householdForm, setHouseholdForm] = useState({
    name: '',
  })
  const [invitationEmail, setInvitationEmail] = useState('')
  const [invitationToken, setInvitationToken] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = useCallback(async () => {
    const [items, unread] = await Promise.all([
      getMyNotifications(),
      getUnreadNotificationCount(),
    ])
    setNotifications(items)
    setUnreadCount(Number(unread?.count ?? 0))
    return items
  }, [])

  const handleMarkNotificationRead = async notificationId => {
    try {
      await markNotificationAsRead(notificationId)
      await loadNotifications()
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const handleSendAnnouncement = async (title, message) => {
    try {
      await sendHouseholdNotification(householdId, { title, message })
      setNotice('Announcement sent successfully to household members.')
      return true
    } catch (err) {
      setError(getApiError(err))
      return false
    }
  }

  const loadHouseholds = useCallback(async () => {
    const list = await getHouseholds()
    setHouseholds(list)

    setHouseholdId(current =>
      current && list.some(h => String(h.id) === String(current))
        ? current
        : list[0]
          ? String(list[0].id)
          : ''
    )

    return list
  }, [])

  const loadData = useCallback(async (id, showRefresh = false) => {
    if (!id) {
      setDashboard(null)
      setMembers([])
      setExpenses([])
      setBalances([])
      setSettlements([])
      setLoading(false)
      return
    }

    if (showRefresh) setRefreshing(true)

    setError('')

    try {
      const [d, m, e, b, s] = await Promise.all([
        getDashboard(id),
        getMembers(id),
        getExpenses(id),
        getBalances(id),
        getSettlements(id),
      ])

      setDashboard(d)
      setMembers(m)
      setExpenses(e)
      setBalances(b)
      setSettlements(s)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadNotifications().catch(err => setError(getApiError(err)))
  }, [loadNotifications])

  useEffect(() => {
    let alive = true

    getHouseholds()
      .then(list => {
        if (!alive) return

        setHouseholds(list)

        if (list.length) {
          setHouseholdId(String(list[0].id))
        } else {
          setLoading(false)
        }
      })
      .catch(err => {
        if (alive) {
          setError(getApiError(err))
          setLoading(false)
        }
      })

    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (householdId) loadData(householdId)
  }, [householdId, loadData])

  const runAction = async (action, success) => {
    setError('')
    setNotice('')

    try {
      await action()
      await loadData(householdId)
      setNotice(success)
      setModal('')
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const refresh = async () => {
    setNotice('')

    try {
      await loadHouseholds()

      if (householdId) {
        await loadData(householdId, true)
      }
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const navigate = id => {
    setPage(id)
    setSearch('')
    setMobileMenu(false)
  }

  const openExpense = expense => {
    setEditingExpense(expense || null)

    setExpenseForm(
      expense
        ? {
            description: expense.description,
            amount: String(expense.amount),
            paidByMemberId: String(expense.paidByMemberId),
            category: expense.category || 'Other',
            expenseDate: expense.expenseDate || today(),
            splitType: expense.splitType || 'EQUAL',
            shares: (expense.shares || []).map(share => ({
              memberId: String(share.memberId),
              amount: share.amount == null ? '' : String(share.amount),
              percentage: share.percentage == null ? '' : String(share.percentage),
            })),
          }
        : blankExpense(members)
    )

    setModal('expense')
  }

  const submitExpense = e => {
    e.preventDefault()

    const body = {
      ...expenseForm,
      amount: Number(expenseForm.amount),
      paidByMemberId: Number(expenseForm.paidByMemberId),
      householdId: Number(householdId),
      splitType: expenseForm.splitType || 'EQUAL',
      shares: (expenseForm.shares || []).map(s => ({
        memberId: Number(s.memberId),
        ...(expenseForm.splitType === 'UNEQUAL'
          ? { amount: Number(s.amount) }
          : expenseForm.splitType === 'PERCENTAGE'
            ? { percentage: Number(s.percentage) }
            : {})
      }))
    }

    runAction(
      () =>
        editingExpense
          ? updateExpense(editingExpense.id, body)
          : createExpense(body),
      editingExpense
        ? 'Expense updated successfully.'
        : 'Expense added and split equally.'
    )
  }

  const submitMember = e => {
    e.preventDefault()

    runAction(
      () => addMember(householdId, memberForm),
      'Member added successfully.'
    ).then(() => setMemberForm({ name: '', email: '' }))
  }

  const submitSettlement = e => {
    e.preventDefault()

    const body = {
      householdId: Number(householdId),
      fromMemberId: Number(settlementForm.fromMemberId),
      toMemberId: Number(settlementForm.toMemberId),
      amount: Number(settlementForm.amount),
      note: settlementForm.note,
    }

    runAction(
      () => createSettlement(body),
      'Settlement recorded successfully.'
    ).then(() =>
      setSettlementForm({
        fromMemberId: '',
        toMemberId: '',
        amount: '',
        note: '',
      })
    )
  }

  const submitInvitation = e => {
    e.preventDefault()
    runAction(
      () => inviteHouseholdMember(householdId, invitationEmail),
      'Invitation email sent successfully.'
    ).then(() => setInvitationEmail(''))
  }

  const submitAcceptInvitation = e => {
    e.preventDefault()
    runAction(
      () => acceptInvitation(invitationToken),
      'Invitation accepted. The household is now available in your account.'
    ).then(async () => {
      setInvitationToken('')
      await loadHouseholds()
    })
  }

  const submitHousehold = async e => {
    e.preventDefault()
    setError('')
    setNotice('')

    try {
      const created = await createHousehold(householdForm)
      const list = await getHouseholds()

      setHouseholds(list)
      setHouseholdId(String(created.id))
      setHouseholdForm({ name: '' })
      setModal('')
      setNotice('Household created successfully.')
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const removeExpense = expense => {
    if (
      window.confirm(
        `Delete "${expense.description}"? This action cannot be undone.`
      )
    ) {
      runAction(
        () => deleteExpense(expense.id),
        'Expense deleted.'
      )
    }
  }

  const household = households.find(
    h => String(h.id) === String(householdId)
  )

  const content = () => {
    if (loading) {
      return (
        <div className="panel loading-panel">
          <div className="loader" />
          <p>Loading your household...</p>
        </div>
      )
    }

    if (page === 'dashboard') {
      return (
        <Dashboard
          dashboard={dashboard}
          members={members}
          expenses={expenses}
          balances={balances}
          settlements={settlements}
          household={household}
          onAddExpense={() => openExpense(null)}
          onGo={navigate}
        />
      )
    }

    if (page === 'expenses') {
      return (
        <ExpensesPage
          expenses={expenses}
          search={search}
          setSearch={setSearch}
          onAdd={() => openExpense(null)}
          onEdit={openExpense}
          onDelete={removeExpense}
        />
      )
    }

    if (page === 'members') {
      return (
        <MembersPage
          members={members}
          balances={balances}
          onAdd={() => setModal('member')}
          onInvite={() => setModal('invite')}
          onAcceptInvite={() => setModal('accept-invite')}
        />
      )
    }

    if (page === 'balances') {
      return <BalancesPage balances={balances} />
    }

    return (
      <SettlementsPage
        settlements={settlements}
        onAdd={() => {
          setSettlementForm({
            fromMemberId: members[0]
              ? String(members[0].id)
              : '',
            toMemberId: members[1]
              ? String(members[1].id)
              : '',
            amount: '',
            note: '',
          })
          setModal('settlement')
        }}
        disabled={members.length < 2}
      />
    )
  }

  const sidebarProps = {
    page,
    onNavigate: navigate,
    household,
    user,
    onLogout,
  }

  return (
    <div className="app-shell">
      <div
        className={
          mobileMenu
            ? 'mobile-drawer mobile-drawer--open'
            : 'mobile-drawer'
        }
      >
        <button
          className="mobile-drawer__scrim"
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />

        <div className="mobile-drawer__panel">
          <Sidebar {...sidebarProps} />
        </div>
      </div>

      <div className="desktop-sidebar">
        <Sidebar {...sidebarProps} />
      </div>

      <div className="app-main">
        <Topbar
          pageTitle={titles[page]}
          households={households}
          householdId={householdId}
          onHouseholdChange={setHouseholdId}
          onRefresh={refresh}
          refreshing={refreshing}
          onMenu={() => setMobileMenu(true)}
          notifications={notifications}
          unreadCount={unreadCount}
          onRefreshNotifications={() =>
            loadNotifications().catch(err => setError(getApiError(err)))
          }
          onMarkNotificationRead={handleMarkNotificationRead}
          onSendAnnouncement={handleSendAnnouncement}
        />

        <main className="main-content">
          {error && (
            <div className="alert alert--error">
              <CircleAlert size={18} />
              <div>
                <strong>Something needs attention</strong>
                <p>{error}</p>
              </div>
              <button
                onClick={() => setError('')}
                aria-label="Dismiss"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {notice && (
            <div className="alert alert--success">
              <Check size={18} />
              <p>{notice}</p>
              <button
                onClick={() => setNotice('')}
                aria-label="Dismiss"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {!loading && !households.length && page !== 'members' ? (
  <section className="panel empty-home">
    <div className="empty-home__icon">
      <Home size={28} />
    </div>

    <h2>Welcome to SplitMate Living!</h2>
    <p>
      You haven't joined any household yet.
      You can accept an invitation or create your own household.
    </p>

    <div className="form-actions">
      <Button onClick={() => navigate('members')}>
        Accept invitation
      </Button>

      <Button
        variant="secondary"
        onClick={() => setModal('household')}
      >
        <Plus size={16} /> Create household
      </Button>
    </div>
  </section>
) : (
  content()
)}

          <footer className="app-footer">
            <span>
              © {new Date().getFullYear()} SplitMate Living
            </span>

            <span>
              <i
                className={`connection-dot ${
                  error ? 'connection-dot--error' : ''
                }`}
              />
              {error
                ? 'Backend connection needs attention'
                : 'Connected to workspace'}
            </span>
          </footer>
        </main>
      </div>

      <MobileNav page={page} onNavigate={navigate} />

      {modal === 'expense' && (
        <Modal
          title={editingExpense ? 'Edit expense' : 'Add an expense'}
          subtitle="Choose equal, unequal or percentage-based shares for household members."
          onClose={() => setModal('')}
        >
          <ExpenseForm
            value={expenseForm}
            onChange={setExpenseForm}
            onSubmit={submitExpense}
            onClose={() => setModal('')}
            members={members}
            editing={!!editingExpense}
          />
        </Modal>
      )}

      {modal === 'member' && (
        <Modal
          title="Add a member"
          subtitle="Add the name and email of a roommate."
          onClose={() => setModal('')}
        >
          <MemberForm
            value={memberForm}
            onChange={setMemberForm}
            onSubmit={submitMember}
            onClose={() => setModal('')}
          />
        </Modal>
      )}

      {modal === 'settlement' && (
        <Modal
          title="Record a settlement"
          subtitle="Record money paid from one roommate to another."
          onClose={() => setModal('')}
        >
          <SettlementForm
            value={settlementForm}
            onChange={setSettlementForm}
            onSubmit={submitSettlement}
            onClose={() => setModal('')}
            members={members}
          />
        </Modal>
      )}

      {modal === 'invite' && (
        <Modal
          title="Invite a roommate"
          subtitle="Send a secure invitation to join this household."
          onClose={() => setModal('')}
        >
          <form className="form-stack" onSubmit={submitInvitation}>
            <label className="form-field">
              <span>Email address</span>
              <input
                className="form-control"
                type="email"
                required
                value={invitationEmail}
                onChange={e => setInvitationEmail(e.target.value)}
                placeholder="roommate@example.com"
              />
            </label>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setModal('')}>Cancel</Button>
              <Button type="submit">Send invitation</Button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'accept-invite' && (
        <Modal title="Accept household invitation" subtitle="Paste the invitation token from the email sent to your registered address." onClose={() => setModal('')}>
          <form className="form-stack" onSubmit={submitAcceptInvitation}>
            <label className="form-field">
              <span>Invitation token</span>
              <input className="form-control" required value={invitationToken}
                onChange={e => setInvitationToken(e.target.value)} placeholder="Paste invitation token" />
            </label>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setModal('')}>Cancel</Button>
              <Button type="submit">Accept invitation</Button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'household' && (
        <Modal
          title="Create a household"
          subtitle="Start a new shared living space."
          onClose={() => setModal('')}
        >
          <HouseholdForm
            value={householdForm}
            onChange={setHouseholdForm}
            onSubmit={submitHousehold}
            onClose={() => setModal('')}
          />
        </Modal>
      )}
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true

    const onUnauthorized = () => {
      localStorage.removeItem('splitmate_token')
      setUser(null)
    }

    window.addEventListener(
      'splitmate:unauthorized',
      onUnauthorized
    )

    const token = localStorage.getItem('splitmate_token')

    if (!token) {
      setChecking(false)

      return () => {
        active = false
        window.removeEventListener(
          'splitmate:unauthorized',
          onUnauthorized
        )
      }
    }

    getCurrentUser()
      .then(current => {
        if (active) setUser(current)
      })
      .catch(() => {
        localStorage.removeItem('splitmate_token')
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
      window.removeEventListener(
        'splitmate:unauthorized',
        onUnauthorized
      )
    }
  }, [])

  const logout = () => {
    localStorage.removeItem('splitmate_token')
    setUser(null)
  }

  if (checking) {
    return <div className="auth-loading">Loading SplitMate…</div>
  }

  if (!user) {
    return <AuthPage onAuthenticated={setUser} />
  }

  return <WorkspaceApp user={user} onLogout={logout} />
}
