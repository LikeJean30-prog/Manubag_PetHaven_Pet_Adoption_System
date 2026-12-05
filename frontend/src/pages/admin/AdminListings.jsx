import { useEffect, useState } from 'react'
import { getModerationLog, listAdminPets, listShelters, reinstatePet, suspendPet } from '../../api/adminApi'
import Pager from '../../components/Pager'
import { readApiError } from '../../utils/errors'
import { formatDateTime } from '../../utils/dates'
import { SPECIES, PET_STATUS, MODERATION_STATUS, labelOf } from '../../utils/petLabels'
import '../../styles/Pets.css'
import '../../styles/Admin.css'

// FR-056 (list and filter), FR-057 (suspend), FR-059 (reinstate), FR-062 (moderation log)
export default function AdminListings() {
  const [filters, setFilters] = useState({ shelterId: '', status: '', moderationStatus: '' })
  const [shelters, setShelters] = useState([])
  const [data, setData] = useState(null)
  const [page, setPage] = useState(0)
  const pets = data ? data.items : null
  const [log, setLog] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [suspendingId, setSuspendingId] = useState(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    listShelters('VERIFIED', 0, 100).then((data) => setShelters(data.items)).catch(() => {})
  }, [])

  useEffect(() => {
    let ignore = false
    const params = {}
    Object.entries(filters).forEach(([key, value]) => { if (value) params[key] = value })
    setData(null)
    listAdminPets(params, page)
      .then((result) => { if (!ignore) setData(result) })
      .catch((err) => { if (!ignore) setMessage(readApiError(err).message) })
    getModerationLog()
      .then((data) => { if (!ignore) setLog(data) })
      .catch(() => {})
    return () => { ignore = true }
  }, [filters, page, reloadKey])

  function handleFilter(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value })
    setPage(0)
  }

  function startSuspend(pet) {
    setSuspendingId(pet.petId)
    setReason('')
    setReasonError('')
    setNotice('')
  }

  async function handleSuspend(pet) {
    setBusyId(pet.petId)
    setReasonError('')
    try {
      await suspendPet(pet.petId, reason)
      setSuspendingId(null)
      setNotice(`${pet.name} was suspended and is now hidden from the public catalog.`)
      setReloadKey((k) => k + 1)
    } catch (err) {
      const { message: msg, errors } = readApiError(err)
      setReasonError(errors.reason ?? msg)
    } finally {
      setBusyId(null)
    }
  }

  async function handleReinstate(pet) {
    if (!window.confirm(`Reinstate ${pet.name}? It will be visible in the catalog again if it is available.`)) return
    setBusyId(pet.petId)
    setMessage('')
    setNotice('')
    try {
      await reinstatePet(pet.petId)
      setNotice(`${pet.name} was reinstated.`)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setMessage(readApiError(err).message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-wide">
      <h1>Pet listings</h1>
      <p>All listings from every shelter. Suspend a listing to hide it from the public catalog.</p>

      <div className="admin-filters">
        <label>
          Shelter
          <select name="shelterId" value={filters.shelterId} onChange={handleFilter}>
            <option value="">All shelters</option>
            {shelters.map((s) => <option key={s.shelterId} value={s.shelterId}>{s.organizationName}</option>)}
          </select>
        </label>
        <label>
          Pet status
          <select name="status" value={filters.status} onChange={handleFilter}>
            <option value="">Any status</option>
            {PET_STATUS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <label>
          Moderation
          <select name="moderationStatus" value={filters.moderationStatus} onChange={handleFilter}>
            <option value="">Any</option>
            {MODERATION_STATUS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>

      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {message && <div className="alert alert-error" role="alert">{message}</div>}

      {pets === null && !message && <p>Loading…</p>}
      {pets && pets.length === 0 && <div className="empty-state"><p>No listings match these filters.</p></div>}

      {pets && pets.length > 0 && (
        <div className="table-wrap">
          <table className="pet-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Shelter</th>
                <th>Status</th>
                <th>Moderation</th>
                <th>Created</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {pets.map((pet) => (
                <tr key={pet.petId}>
                  <td data-label="Photo">
                    {pet.primaryPhotoUrl
                      ? <img className="pet-thumb" src={pet.primaryPhotoUrl} alt={pet.name} />
                      : <span className="pet-thumb pet-thumb-empty">No photo</span>}
                  </td>
                  <td data-label="Name" className="pet-name">
                    {pet.name}
                    <div className="admin-sub">{labelOf(SPECIES, pet.species)} · {pet.breed}</div>
                  </td>
                  <td data-label="Shelter">{pet.shelterName}</td>
                  <td data-label="Status">
                    <span className={`pet-status pet-status-${pet.status.toLowerCase()}`}>
                      {labelOf(PET_STATUS, pet.status)}
                    </span>
                  </td>
                  <td data-label="Moderation">
                    <span className={`mod-status mod-status-${pet.moderationStatus.toLowerCase()}`}>
                      {labelOf(MODERATION_STATUS, pet.moderationStatus)}
                    </span>
                    {pet.suspensionReason && <div className="admin-sub">{pet.suspensionReason}</div>}
                  </td>
                  <td data-label="Created">{formatDateTime(pet.createdAt)}</td>
                  <td data-label="Actions" className="admin-actions">
                    {pet.moderationStatus === 'ACTIVE' && suspendingId !== pet.petId && (
                      <button type="button" className="btn btn-danger btn-small" onClick={() => startSuspend(pet)}>
                        Suspend
                      </button>
                    )}
                    {pet.moderationStatus === 'SUSPENDED' && (
                      <button type="button" className="btn btn-secondary btn-small"
                        onClick={() => handleReinstate(pet)} disabled={busyId === pet.petId}>
                        Reinstate
                      </button>
                    )}
                    {suspendingId === pet.petId && (
                      <div className="suspend-form">
                        <label htmlFor={`reason-${pet.petId}`}>Reason for suspension</label>
                        <textarea id={`reason-${pet.petId}`} rows={2} maxLength={500}
                          value={reason} onChange={(e) => setReason(e.target.value)}
                          className={reasonError ? 'input-error' : ''} />
                        {reasonError && <span className="field-error">{reasonError}</span>}
                        <div className="suspend-buttons">
                          <button type="button" className="btn btn-danger btn-small"
                            onClick={() => handleSuspend(pet)} disabled={busyId === pet.petId}>
                            Confirm
                          </button>
                          <button type="button" className="btn btn-secondary btn-small"
                            onClick={() => setSuspendingId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager data={data} onPage={setPage} />

      <h2 className="admin-section-title">Moderation log</h2>
      {log.length === 0 ? (
        <p className="hint">No moderation actions yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="pet-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Administrator</th>
                <th>Listing</th>
                <th>Action</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {log.map((a) => (
                <tr key={a.actionId}>
                  <td data-label="When">{formatDateTime(a.createdAt)}</td>
                  <td data-label="Administrator">{a.adminName}</td>
                  <td data-label="Listing">{a.petName} <div className="admin-sub">{a.shelterName}</div></td>
                  <td data-label="Action">
                    <span className={`mod-status mod-status-${a.action === 'SUSPEND' ? 'suspended' : 'active'}`}>
                      {a.action === 'SUSPEND' ? 'Suspended' : 'Reinstated'}
                    </span>
                  </td>
                  <td data-label="Reason">{a.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}