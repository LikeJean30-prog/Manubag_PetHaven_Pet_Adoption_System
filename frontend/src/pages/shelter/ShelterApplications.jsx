import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getShelterApplications } from '../../api/applicationApi'
import Pager from '../../components/Pager'
import { APP_STATUS, labelOf } from '../../utils/petLabels'
import { formatDateTime } from '../../utils/dates'
import '../../styles/Pets.css'
import '../../styles/Applications.css'

const TABS = [{ value: '', label: 'All' }, ...APP_STATUS]

export default function ShelterApplications() {
const [params, setParams] = useSearchParams()
const status = params.get('status') || ''
const page = Math.max(Number(params.get('page')) || 0, 0)
const [data, setData] = useState(null)
const apps = data ? data.items : null
const [error, setError] = useState('')

useEffect(() => {
    let ignore = false
    setData(null)
    setError('')
    getShelterApplications(status, page)
    .then((result) => { if (!ignore) setData(result) })
    .catch((err) => { if (!ignore) setError(err.response?.data?.message || 'Could not load applications.') })
    return () => { ignore = true }
}, [status, page])

return (
    <div className="page-wide">
    <div className="page-header">
        <div>
        <h1>Applications</h1>
        <p>Adoption applications for your pets.</p>
        </div>
    </div>

    <div className="tabs" role="tablist" aria-label="Filter by status">
        {TABS.map((tab) => (
        <button key={tab.value || 'all'} type="button" role="tab"
            className={`tab${status === tab.value ? ' is-active' : ''}`}
            aria-selected={status === tab.value}
            onClick={() => setParams(tab.value ? { status: tab.value } : {})}>
            {tab.label}
        </button>
        ))}
    </div>

    {error && <div className="alert alert-error" role="alert">{error}</div>}
    {apps === null && !error && <p>Loading…</p>}

    {apps && apps.length === 0 && (
        <div className="empty-state"><p>No applications here yet.</p></div>
    )}

    {apps && apps.length > 0 && (
        <div className="table-wrap">
        <table className="pet-table">
            <thead>
            <tr>
                <th>Pet</th>
                <th>Adopter</th>
                <th>Submitted</th>
                <th>Status</th>
                <th aria-label="Actions"></th>
            </tr>
            </thead>
            <tbody>
            {apps.map((app) => (
                <tr key={app.applicationId}>
                <td data-label="Pet">
                    <span className="table-pet">
                    {app.petPhotoUrl && <img className="pet-thumb" src={app.petPhotoUrl} alt="" />}
                    <span className="pet-name">{app.petName}</span>
                    </span>
                </td>
                <td data-label="Adopter">{app.adopterName}</td>
                <td data-label="Submitted">{formatDateTime(app.createdAt)}</td>
                <td data-label="Status">
                    <span className={`app-status app-status-${app.status.toLowerCase()}`}>
                    {labelOf(APP_STATUS, app.status)}
                    </span>
                </td>
                <td data-label="Actions">
                    <Link to={`/shelter/applications/${app.applicationId}`} className="btn btn-secondary btn-small">
                    Open
                    </Link>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
    )}
    <Pager data={data} onPage={(next) => setParams(status ? { status, page: next } : { page: next })} />
    </div>
)
}