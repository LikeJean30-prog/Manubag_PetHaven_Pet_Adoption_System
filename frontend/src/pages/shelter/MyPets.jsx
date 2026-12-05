import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { archivePet, getMyPets, restorePet } from '../../api/petApi'
import { getMyShelter } from '../../api/shelterApi'
import { readApiError } from '../../utils/errors'
import { formatDateTime } from '../../utils/dates'
import { SPECIES, PET_STATUS, labelOf, formatAge } from '../../utils/petLabels'
import '../../styles/Pets.css'
import '../../styles/Applications.css'

const TABS = [{ value: '', label: 'All' }, ...PET_STATUS]

export default function MyPets() {
  const location = useLocation()
  const [pets, setPets] = useState(null)
  const [shelter, setShelter] = useState(null)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getMyShelter().then(setShelter).catch((err) => setMessage(readApiError(err).message))
    getMyPets().then(setPets).catch((err) => setMessage(readApiError(err).message))
  }, [])

  const verified = shelter?.verificationStatus === 'VERIFIED'
  const saved = location.state?.saved
  const missingPhotos = pets ? pets.filter((p) => p.photos.length === 0 && p.status === 'AVAILABLE').length : 0
  const shown = pets ? pets.filter((p) => !tab || p.status === tab) : []

  async function changeStatus(pet, action) {
    const question = action === 'archive'
      ? `Archive ${pet.name}? It will be hidden from the public catalog. Its data and applications are kept.`
      : `Restore ${pet.name}? It will be shown in the public catalog again.`
    if (!window.confirm(question)) return

    setBusyId(pet.petId)
    setMessage('')
    setNotice('')
    try {
      const updated = action === 'archive' ? await archivePet(pet.petId) : await restorePet(pet.petId)
      setPets(pets.map((p) => (p.petId === updated.petId ? updated : p)))
      setNotice(action === 'archive' ? `${pet.name} was archived.` : `${pet.name} was restored.`)
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not change the listing status.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-wide">
      <div className="page-header">
        <div>
          <h1>My pets</h1>
          <p>Pet listings from {shelter?.organizationName || 'your shelter'}</p>
        </div>
        {verified && <Link to="/shelter/pets/new" className="btn">+ Add pet</Link>}
      </div>

      {saved && (
        <div className="alert alert-success" role="status">
          {saved === 'created' ? 'Pet listing created.' : 'Pet listing updated.'}
        </div>
      )}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      {shelter && !verified && (
        <div className="alert alert-info" role="status">
          {shelter.verificationStatus === 'REJECTED'
            ? 'Your shelter registration was not approved, so you cannot create pet listings.'
            : 'Your shelter is waiting for administrator verification. You can create pet listings once it is verified.'}
        </div>
      )}

      {missingPhotos > 0 && (
        <div className="alert alert-info" role="status">
          {missingPhotos === 1 ? '1 pet has' : `${missingPhotos} pets have`} no photo yet and will not appear in the public catalog. Use the Photos button to add one.
        </div>
      )}

      {message && <div className="alert alert-error" role="alert">{message}</div>}

      {pets === null && !message && <p>Loading…</p>}

      {pets && pets.length === 0 && (
        <div className="empty-state">
          <p>No pet listings yet.</p>
          {verified && <Link to="/shelter/pets/new" className="btn">Add your first pet</Link>}
        </div>
      )}

      {pets && pets.length > 0 && (
        <>
          <div className="tabs" role="tablist" aria-label="Filter by status">
            {TABS.map((t) => (
              <button key={t.value || 'all'} type="button" role="tab"
                className={`tab${tab === t.value ? ' is-active' : ''}`}
                aria-selected={tab === t.value} onClick={() => setTab(t.value)}>
                {t.label} ({t.value ? pets.filter((p) => p.status === t.value).length : pets.length})
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="empty-state"><p>No pets with this status.</p></div>
          ) : (
            <div className="table-wrap">
              <table className="pet-table">
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Name</th>
                    <th>Species</th>
                    <th>Breed</th>
                    <th>Age</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th aria-label="Actions"></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((pet) => (
                    <tr key={pet.petId}>
                      <td data-label="Photo">
                        {pet.primaryPhotoUrl ? (
                          <img className="pet-thumb" src={pet.primaryPhotoUrl} alt={pet.name} />
                        ) : (
                          <span className="pet-thumb pet-thumb-empty">No photo</span>
                        )}
                      </td>
                      <td data-label="Name" className="pet-name">{pet.name}</td>
                      <td data-label="Species">{labelOf(SPECIES, pet.species)}</td>
                      <td data-label="Breed">{pet.breed}</td>
                      <td data-label="Age">{formatAge(pet.ageMonths)}</td>
                      <td data-label="Status">
                        <span className={`pet-status pet-status-${pet.status.toLowerCase()}`}>
                          {labelOf(PET_STATUS, pet.status)}
                        </span>
                          {pet.moderationStatus === 'SUSPENDED' && (
                          <span className="pet-suspended">Suspended by admin</span>
                        )}
                      </td>
                      <td data-label="Created">{formatDateTime(pet.createdAt)}</td>
                      <td data-label="Actions" className="row-actions">
                        <Link to={`/shelter/pets/${pet.petId}/photos`} className="btn btn-secondary btn-small">
                          Photos ({pet.photos.length})
                        </Link>
                        <Link to={`/shelter/pets/${pet.petId}/health`} className="btn btn-secondary btn-small">
                          Health ({pet.healthRecords.length})
                        </Link>
                        <Link to={`/shelter/pets/${pet.petId}/edit`} className="btn btn-secondary btn-small">
                          Edit
                        </Link>
                        {pet.status === 'AVAILABLE' && (
                          <button type="button" className="btn btn-secondary btn-small"
                            onClick={() => changeStatus(pet, 'archive')} disabled={busyId === pet.petId}>
                            Archive
                          </button>
                        )}
                        {pet.status === 'ARCHIVED' && (
                          <button type="button" className="btn btn-secondary btn-small"
                            onClick={() => changeStatus(pet, 'restore')} disabled={busyId === pet.petId}>
                            Restore
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}