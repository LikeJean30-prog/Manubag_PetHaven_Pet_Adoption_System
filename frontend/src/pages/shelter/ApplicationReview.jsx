import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { decideApplication, getShelterApplication } from '../../api/applicationApi'
import { APP_STATUS, HOUSING, PET_STATUS, labelOf } from '../../utils/petLabels'
import { formatDateTime } from '../../utils/dates'
import BackButton from '../../components/BackButton'
import '../../styles/Applications.css'

export default function ApplicationReview() {
const { applicationId } = useParams()
const [app, setApp] = useState(null)
const [loadError, setLoadError] = useState('')
const [remarks, setRemarks] = useState('')
const [errors, setErrors] = useState({})
const [message, setMessage] = useState('')
const [notice, setNotice] = useState('')
const [busy, setBusy] = useState(false)

useEffect(() => {
    getShelterApplication(applicationId)
    .then(setApp)
    .catch((err) => setLoadError(err.response?.data?.message || 'Could not load this application.'))
}, [applicationId])

async function decide(decision) {
    if (decision === 'APPROVED' && !window.confirm(
    `Approve this application? ${app.petName} will be marked Adopted and other open applications for this pet will be rejected.`
    )) return

    setBusy(true)
    setMessage('')
    setNotice('')
    setErrors({})
    try {
    const updated = await decideApplication(applicationId, { decision, remarks })
    setApp(updated)
    setRemarks('')
    setNotice(
        decision === 'APPROVED' ? `Application approved. ${updated.petName} is now marked Adopted.`
        : decision === 'REJECTED' ? 'Application rejected.'
            : 'Application marked as under review.'
    )
    } catch (err) {
    const data = err.response?.data
    setErrors(data?.errors || {})
    setMessage(data?.message || 'Could not save the decision. Please try again.')
    } finally {
    setBusy(false)
    }
}

if (loadError) {
    return (
    <div className="card">
        <div className="alert alert-error" role="alert">{loadError}</div>
        <p><Link to="/shelter/applications">Back to Applications</Link></p>
    </div>
    )
}

if (!app) return <div className="card"><p>Loading…</p></div>

const open = app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW'

return (
    <div className="page-wide">
    <BackButton fallback="/shelter/applications" label="Back to Applications" />

    <div className="page-header">
        <div>
        <h1>Application for {app.petName}</h1>
        <p>Submitted {formatDateTime(app.createdAt)}</p>
        </div>
        <span className={`app-status app-status-${app.status.toLowerCase()}`}>
        {labelOf(APP_STATUS, app.status)}
        </span>
    </div>

    {notice && <div className="alert alert-success" role="status">{notice}</div>}
    {message && <div className="alert alert-error" role="alert">{message}</div>}

    <div className="review-grid">
        <section className="review-box">
        <h2>Adopter</h2>
        <dl className="details">
            <dt>Name</dt><dd>{app.adopterName}</dd>
            <dt>Email</dt><dd><a href={`mailto:${app.adopterEmail}`}>{app.adopterEmail}</a></dd>
            <dt>Phone</dt><dd>{app.adopterPhone || '—'}</dd>
        </dl>

        <h2>Pet</h2>
        <div className="apply-pet">
            {app.petPhotoUrl && <img src={app.petPhotoUrl} alt={app.petName} />}
            <div>
            <strong>{app.petName}</strong>
            <span>Listing status: {labelOf(PET_STATUS, app.petStatus)}</span>
            </div>
        </div>
        </section>

        <section className="review-box">
        <h2>Answers</h2>
        <dl className="answers">
            <dt>Why they want to adopt</dt><dd>{app.reason}</dd>
            <dt>Housing type</dt><dd>{labelOf(HOUSING, app.housingType)}</dd>
            <dt>Household details</dt><dd>{app.householdDetails}</dd>
            <dt>Other pets</dt><dd>{app.otherPets || '—'}</dd>
            <dt>Prior pet experience</dt><dd>{app.priorExperience || '—'}</dd>
        </dl>
        </section>
    </div>

    <section className="review-box decision-box">
        <h2>Decision</h2>
        {open ? (
        <>
            <div className="form-field">
            <label htmlFor="remarks">Remarks (required when rejecting, at least 10 characters)</label>
            <textarea id="remarks" rows="3" maxLength={1000} value={remarks}
                onChange={(e) => { setRemarks(e.target.value); setErrors({}) }}
                aria-invalid={!!errors.remarks} />
            {errors.remarks && <small className="field-error">{errors.remarks}</small>}
            </div>
            <div className="actions">
            {app.status === 'SUBMITTED' && (
                <button type="button" className="btn btn-secondary" disabled={busy}
            onClick={() => decide('UNDER_REVIEW')}>
                Mark under review
                </button>
            )}
            <button type="button" className="btn" disabled={busy} onClick={() => decide('APPROVED')}>
                Approve
            </button>
            <button type="button" className="btn btn-danger" disabled={busy} onClick={() => decide('REJECTED')}>
                Reject
            </button>
            </div>
        </>
        ) : (
        <dl className="details">
            <dt>Result</dt><dd>{labelOf(APP_STATUS, app.status)}</dd>
            <dt>Decided</dt><dd>{app.decidedAt ? formatDateTime(app.decidedAt) : '—'}</dd>
            <dt>Remarks</dt><dd>{app.remarks || '—'}</dd>
        </dl>
        )}
    </section>
    </div>
)
}