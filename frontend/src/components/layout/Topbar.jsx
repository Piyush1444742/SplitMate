import { useState } from 'react'
import './Topbar.css'
import { Menu, RefreshCw, Bell, Check, Send, X } from 'lucide-react'

export default function Topbar({
  pageTitle,
  households,
  householdId,
  onHouseholdChange,
  onRefresh,
  refreshing,
  onMenu,
  notifications = [],
  unreadCount = 0,
  onRefreshNotifications,
  onMarkNotificationRead,
  onSendAnnouncement,
}) {
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [composeOpen, setComposeOpen] = useState(false)
  const [title, setTitle] = useState('Settlement announcement')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const toggleNotifications = () => {
    const nextOpen = !notificationOpen
    setNotificationOpen(nextOpen)
    if (nextOpen && onRefreshNotifications) onRefreshNotifications()
  }

  const submitAnnouncement = async event => {
    event.preventDefault()
    if (!title.trim() || !message.trim() || sending) return

    setSending(true)
    try {
      const sent = await onSendAnnouncement(title.trim(), message.trim())
      if (sent) {
        setMessage('')
        setComposeOpen(false)
      }
    } finally {
      setSending(false)
    }
  }

  const formatDate = value => {
    if (!value) return ''
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? ''
      : date.toLocaleString([], {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
  }

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          className="icon-button mobile-menu"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
        <div>
          <p className="topbar__crumb">
            SPLITMATE LIVING / {pageTitle.toUpperCase()}
          </p>
          <h1>{pageTitle}</h1>
        </div>
      </div>

      <div className="topbar__actions">
        <select
          className="select-compact"
          aria-label="Select household"
          value={householdId}
          onChange={event => onHouseholdChange(event.target.value)}
        >
          {households.map(household => (
            <option key={household.id} value={household.id}>
              {household.name}
            </option>
          ))}
        </select>

        <button
          className="icon-button"
          onClick={onRefresh}
          title="Refresh data"
          aria-label="Refresh data"
        >
          <RefreshCw
            size={17}
            className={refreshing ? 'spin' : ''}
          />
        </button>

        <div className="notification-menu">
          <button
            className="icon-button notification-button"
            aria-label="Notifications"
            aria-expanded={notificationOpen}
            onClick={toggleNotifications}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
            {unreadCount === 0 && <i />}
          </button>

          {notificationOpen && (
            <section className="notification-dropdown">
              <div className="notification-dropdown__header">
                <div>
                  <h2>Notifications</h2>
                  <p>
                    {unreadCount > 0
                      ? `${unreadCount} unread`
                      : 'You are all caught up'}
                  </p>
                </div>
                <button
                  className="notification-close"
                  onClick={() => setNotificationOpen(false)}
                  aria-label="Close notifications"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="notification-dropdown__actions">
                <button
                  type="button"
                  className="notification-compose-toggle"
                  onClick={() => setComposeOpen(open => !open)}
                >
                  <Send size={14} />
                  {composeOpen ? 'Cancel announcement' : 'Send announcement'}
                </button>
              </div>

              {composeOpen && (
                <form
                  className="notification-compose"
                  onSubmit={submitAnnouncement}
                >
                  <p className="notification-compose__hint">
                    Household owners can send an announcement to all other
                    registered household members.
                  </p>
                  <label>
                    <span>Title</span>
                    <input
                      value={title}
                      onChange={event => setTitle(event.target.value)}
                      maxLength={150}
                      required
                    />
                  </label>
                  <label>
                    <span>Message</span>
                    <textarea
                      value={message}
                      onChange={event => setMessage(event.target.value)}
                      maxLength={1000}
                      rows={3}
                      placeholder="Write your settlement announcement..."
                      required
                    />
                  </label>
                  <button
                    className="notification-send-button"
                    type="submit"
                    disabled={sending || !title.trim() || !message.trim()}
                  >
                    <Send size={14} />
                    {sending ? 'Sending...' : 'Send to household'}
                  </button>
                </form>
              )}

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <Bell size={22} />
                    <p>No notifications yet.</p>
                  </div>
                ) : (
                  notifications.map(notification => (
                    <article
                      className={`notification-item ${
                        notification.readAt ? '' : 'notification-item--unread'
                      }`}
                      key={notification.id}
                    >
                      <div className="notification-item__top">
                        <strong>{notification.title}</strong>
                        {!notification.readAt && (
                          <span className="notification-unread-dot" />
                        )}
                      </div>
                      <p>{notification.message}</p>
                      <div className="notification-item__meta">
                        <span>
                          From {notification.senderName || 'Household owner'}
                          {notification.createdAt
                            ? ` · ${formatDate(notification.createdAt)}`
                            : ''}
                        </span>
                        {!notification.readAt && (
                          <button
                            type="button"
                            onClick={() =>
                              onMarkNotificationRead?.(notification.id)
                            }
                          >
                            <Check size={13} />
                            Mark read
                          </button>
                        )}
                        {notification.readAt && (
                          <span className="notification-read-label">Read</span>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          )}
        </div>

        <div className="avatar avatar--yellow topbar__avatar">
          {(households.find(
            household => String(household.id) === String(householdId)
          )?.name || 'S')
            .charAt(0)
            .toUpperCase()}
        </div>
      </div>
    </header>
  )
}
