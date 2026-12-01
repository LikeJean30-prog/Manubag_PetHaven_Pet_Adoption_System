import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getMyApplications, withdrawApplication } from '../../api/applicationApi'
import { APP_STATUS, labelOf } from '../../utils/petLabels'
import { formatDateTime } from '../../utils/dates'
import '../../styles/Applications.css'

export default function MyApplications() {
const location = useLocation()
const [apps, setApps] = useState(null)
const [error, setError] = useState('')
const [notice, setNotice] = useState(
    location.state?.submitted ? `Your application for ${location.state.submitted} was submitted.` : ''
)
const [busyId, setBusyId] = useState(null)

useEffect(() => {
    getMyApplications()
    .then(setApps)
    .catch((err) => setError(err.response?.data?.message || 'Could not load your applications.'))
}, [])

async function handleWithdraw(app) {
    if (!window.confirm(`Withdraw your application for ${app.petName}?`)) return
    setBusyId(app.applicationId)
    setError('')
    setNotice('')
    try {
    const updated = await withdrawApplication(app.applicationId)
    setApps(apps.map((a) => (a.applicationId === updated.applicationId ? updated : a)))
    setNotice('Application withdrawn.')
    } catch (err) {
    setError(err.response?.data?.message || 'Could not withdraw this application.')
    } finally {
    setBusyId(null)
    }
}

return (
    <div className="page-wide">
    <div className="page-header">
        <div>
        <h1>My applications</h1>
        <p>Track the status of your adoption applications.</p>
        </div>
        <Link to="/pets" className="btn">Find a pet</Link>
    </div>

    {notice && <div className="alert alert-success" role="status">{notice}</div>}
    {error && <div className="alert alert-error" role="alert">{error}</div>}

    {apps === null && !error && <p>Loading…</p>}

    {apps && apps.length === 0 && (
        <div className="empty-state">
        <p>You have not applied for any pet yet.</p>
        <Link to="/pets" className="btn">Browse pets</Link>
        </div>
    )}

    {apps && apps.length > 0 && (
        <div className="app-list">
        {apps.map((app) => (
            <article key={app.applicationId} className="app-item">
            {app.petPhotoUrl
                ? <img className="app-photo" src={app.petPhotoUrl} alt={app.petName} />
                : <span className="app-photo" />}
            <div className="app-main">
                <h2>{app.petName}</h2>
                <p className="app-meta">{app.shelterName} · Submitted {formatDateTime(app.createdAt)}</p>
                {app.remarks && (
                <p className="app-remarks"><strong>Shelter remarks:</strong> {app.remarks}</p>
                )}
            </div>
            <div className="app-side">
                <span className={`app-status app-status-${app.status.toLowerCase()}`}>
                {labelOf(APP_STATUS, app.status)}
                </span>
                {(app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW') && (
                <button type="button" className="btn btn-secondary btn-small"
                    onClick={() => handleWithdraw(app)} disabled={busyId === app.applicationId}>
                    Withdraw
                </button>
                )}
            </div>
            </article>
        ))}
        </div>
    )}
    </div>
)
}