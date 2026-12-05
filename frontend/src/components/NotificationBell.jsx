import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getUnreadCount } from '../api/notificationApi'

// FR-050: bell with unread count in the top bar; refreshes on page change and every 60 seconds
export default function NotificationBell() {
  const location = useLocation()
  const [count, setCount] = useState(0)

  useEffect(() => {
    let ignore = false
    const load = () => getUnreadCount().then((c) => { if (!ignore) setCount(c) }).catch(() => {})
    load()
    const timer = setInterval(load, 60000)
    return () => { ignore = true; clearInterval(timer) }
  }, [location.pathname])

  const label = count > 0 ? `Notifications, ${count} unread` : 'Notifications'

  return (
    <Link to="/notifications" className="bell-btn" aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {count > 0 && <span className="bell-count">{count > 99 ? '99+' : count}</span>}
    </Link>
  )
}
