import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMe } from '../../api/authApi'
import { getStatistics } from '../../api/adminApi'
import { readApiError } from '../../utils/errors'
import { PET_STATUS, APP_STATUS, labelOf } from '../../utils/petLabels'
import '../../styles/Dashboard.css'
import '../../styles/Admin.css'

// FR-058: listings by status, applications by status, completed adoptions, verified shelters
export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    getMe().then(setUser).catch(() => {})
    getStatistics()
      .then(setStats)
      .catch((err) => setMessage(readApiError(err).message))
  }, [])

  const n = (value) => (stats ? value : '…')

  return (
    <div className="page-wide">
      <h1>Welcome{user ? `, ${user.firstName}` : ''}!</h1>
      <p>Dashboard</p>
      {message && <div className="alert alert-error" role="alert">{message}</div>}

      <div className="dash-grid">
        <div className="dash-tile">
          <h2>Completed adoptions</h2>
          <p className="dash-stat">{n(stats?.completedAdoptions)}</p>
          <p>Approved applications.</p>
        </div>
        <div className="dash-tile">
          <h2>Verified shelters</h2>
          <p className="dash-stat">{n(stats?.verifiedShelters)}</p>
        </div>
        <Link to="/admin/shelters" className="dash-tile">
          <h2>Pending shelters</h2>
          <p className="dash-stat">{n(stats?.pendingShelters)}</p>
          <p>Review and verify new registrations.</p>
        </Link>
        <Link to="/admin/listings" className="dash-tile">
          <h2>Suspended listings</h2>
          <p className="dash-stat">{n(stats?.suspendedListings)}</p>
          <p>Moderate pet listings.</p>
        </Link>
      </div>

      <div className="stat-panels">
        <section className="stat-panel">
          <h2>Listings by status <span>{n(stats?.totalListings)} total</span></h2>
          <ul className="stat-list">
            {PET_STATUS.map((s) => (
              <li key={s.value}><span>{s.label}</span><strong>{n(stats?.listingsByStatus?.[s.value] ?? 0)}</strong></li>
            ))}
          </ul>
        </section>
        <section className="stat-panel">
          <h2>Applications by status <span>{n(stats?.totalApplications)} total</span></h2>
          <ul className="stat-list">
            {APP_STATUS.map((s) => (
              <li key={s.value}>
                <span>{labelOf(APP_STATUS, s.value)}</span>
                <strong>{n(stats?.applicationsByStatus?.[s.value] ?? 0)}</strong>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}