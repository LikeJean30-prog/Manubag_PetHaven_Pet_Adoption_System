import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPetDetail } from '../../api/catalogApi'
import { getRole, isLoggedIn } from '../../utils/auth'
import { SPECIES, SEX, SIZE, VACCINATION, RECORD_TYPE, labelOf, formatAge, formatDate } from '../../utils/petLabels'
import FavoriteButton from '../../components/FavoriteButton'
import BackButton from '../../components/BackButton'
import { getFavoriteIds } from '../../api/favoriteApi'
import '../../styles/Catalog.css'
import '../../styles/Favorites.css'

export default function PetDetail() {
const { petId } = useParams()
const [detail, setDetail] = useState(null)
const [error, setError] = useState('')
const [active, setActive] = useState(0)
const loggedIn = isLoggedIn()
const role = getRole()

const [saved, setSaved] = useState(false)

useEffect(() => {
    setSaved(false)
    if (role !== 'ADOPTER') return
    let ignore = false
    getFavoriteIds()
    .then((ids) => { if (!ignore) setSaved(ids.includes(Number(petId))) })
    .catch(() => {})
    return () => { ignore = true }
}, [petId, role])

useEffect(() => {
    setDetail(null)
    setError('')
    setActive(0)
    getPetDetail(petId)
    .then(setDetail)
    .catch((err) => setError(err.response?.data?.message || 'Could not load this pet.'))
}, [petId])

if (error) {
    return (
    <div className="card">
        <div className="alert alert-error" role="alert">{error}</div>
        <p><Link to="/pets">Back to Find a pet</Link></p>
    </div>
    )
}

if (!detail) return <div className="card"><p>Loading…</p></div>

const { pet } = detail
const photos = pet.photos
const current = photos[active] || photos[0]

return (
    <div className="page-wide pet-detail">
    <BackButton fallback="/pets" label="Back to Find a pet" />

    <div className="pet-detail-grid">
        <section className="pet-gallery" aria-label="Photos">
        <img className="pet-gallery-main" src={current.url}
            alt={`${pet.name}, photo ${active + 1} of ${photos.length}`} />
        {photos.length > 1 && (
            <div className="pet-gallery-thumbs">
            {photos.map((photo, i) => (
                <button key={photo.photoId} type="button"
                className={`thumb${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`} aria-pressed={i === active}>
                <img src={photo.url} alt="" />
                </button>
            ))}
            </div>
        )}
        </section>

        <section className="pet-info">
        {pet.status === 'AVAILABLE' && <p className="eyebrow eyebrow-green">Available for adoption</p>}
        <h1>{pet.name}</h1>
        <p className="pet-info-sub">{labelOf(SPECIES, pet.species)} · {pet.breed}</p>

        <dl className="details">
            <dt>Age</dt><dd>{formatAge(pet.ageMonths)}</dd>
            <dt>Sex</dt><dd>{labelOf(SEX, pet.sex)}</dd>
            <dt>Size</dt><dd>{labelOf(SIZE, pet.size)}</dd>
            <dt>Vaccination</dt><dd>{labelOf(VACCINATION, pet.vaccinationStatus)}</dd>
        </dl>
                {role === 'ADOPTER' && (
            <Link to={`/pets/${pet.petId}/apply`} className="btn btn-full">Apply to adopt {pet.name}</Link>
        )}
                {role === 'ADOPTER' && (
            <FavoriteButton variant="full" petId={pet.petId} petName={pet.name}
            saved={saved} onChange={(_, isSaved) => setSaved(isSaved)} />
        )}
        {!loggedIn && (
            <div className="apply-login">
            <Link to="/login" className="btn btn-full">Log in to apply</Link>
            <p className="hint">New here? <Link to="/register">Create an adopter account</Link></p>
            </div>
        )}

        {pet.description && (
            <>
            <h2>About {pet.name}</h2>
            <p className="pet-description">{pet.description}</p>
                      <h2 className="detail-subtitle">Health and vaccination records</h2>
          {pet.healthRecords.length === 0 ? (
            <p className="hint">No health records yet.</p>
          ) : (
            <ul className="health-list">
              {pet.healthRecords.map((r) => (
                <li key={r.recordId}>
                  <div className="health-head">
                    <span className="record-type">{labelOf(RECORD_TYPE, r.recordType)}</span>
                    <strong>{r.title}</strong>
                  </div>
                  <p className="health-meta">
                    Given {formatDate(r.dateAdministered)}
                    {r.nextDueDate && ` · Next due ${formatDate(r.nextDueDate)}`}
                  </p>
                  {r.notes && <p className="health-notes">{r.notes}</p>}
                </li>
              ))}
            </ul>
          )}
            </>
        )}

        <div className="shelter-box">
            <h2>Shelter</h2>
            <p className="shelter-name">
            {detail.shelterName}
            <span className="shelter-type">{detail.organizationType === 'RESCUER' ? 'Rescuer' : 'Shelter'}</span>
            </p>
            <p>{detail.shelterAddress}</p>
            {detail.shelterContactNumber && (
            <p><a href={`tel:${detail.shelterContactNumber}`}>{detail.shelterContactNumber}</a></p>
            )}
        </div>
        </section>
    </div>
    </div>
)
}