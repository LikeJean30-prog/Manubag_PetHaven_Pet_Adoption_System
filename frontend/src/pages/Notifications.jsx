import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notificationApi'
import { getRole } from '../utils/auth'
import { formatDateTime } from '../utils/dates'
import '../styles/Notifications.css'

// FR-050: view notifications, mark them as read, open the related application
export default function Notifications() {
  const navigate = useNavigate()
  const role = getRole()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getNotifications()
      .then(setItems)
      .catch((err) => setError(err.response?.data?.message || 'Could not load notifications.'))
  }, [])

  const unread = items ? items.filter((n) => !n.read).length : 0

  async function open(n) {
    if (!n.read) {
      setItems(items.map((x) => (x.notificationId === n.notificationId ? { ...x, read: true } : x)))
      markNotificationRead(n.notificationId).catch(() => {})
    }
    if (n.applicationId) {
      navigate(role === 'SHELTER'
        ? `/shelter/applications/${n.applicationId}`
        : '/adopter/applications')
    }
  }

  async function readAll() {
    try {
      await markAllNotificationsRead()
      setItems(items.map((n) => ({ ...n, read: true })))
    } catch {
      setError('Could not mark notifications as read.')
    }
  }

  return (
    <div className="page-wide">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>{unread > 0 ? `${unread} unread` : 'You are all caught up.'}</p>
        </div>
        {unread > 0 && (
          <button type="button" className="btn btn-secondary" onClick={readAll}>Mark all as read</button>
        )}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {items === null && !error && <p>Loading…</p>}
      {items && items.length === 0 && (
        <div className="empty-state"><p>No notifications yet.</p></div>
      )}

      {items && items.length > 0 && (
        <ul className="notif-list">
          {items.map((n) => (
            <li key={n.notificationId}>
              <button type="button" className={`notif-item${n.read ? '' : ' is-unread'}`} onClick={() => open(n)}>
                {!n.read && <span className="notif-dot" aria-label="Unread" />}
                <span className="notif-text">
                  <strong>{n.title}</strong>
                  <span>{n.message}</span>
                  <small>{formatDateTime(n.createdAt)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
