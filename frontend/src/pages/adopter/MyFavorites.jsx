import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyFavorites, removeFavorite } from '../../api/favoriteApi'
import { SPECIES, PET_STATUS, labelOf, formatAge } from '../../utils/petLabels'
import '../../styles/Pets.css'
import '../../styles/Favorites.css'

// FR-036, FR-037: adopter's saved pets with their current status
export default function MyFavorites() {
  const [favorites, setFavorites] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    getMyFavorites()
      .then(setFavorites)
      .catch((err) => setError(err.response?.data?.message || 'Could not load your favorites.'))
  }, [])

  async function handleRemove(fav) {
    setBusyId(fav.petId)
    setError('')
    setNotice('')
    try {
      await removeFavorite(fav.petId)
      setFavorites(favorites.filter((f) => f.petId !== fav.petId))
      setNotice(`${fav.name} was removed from your favorites.`)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove this pet.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page-wide">
      <div className="page-header">
        <div>
          <h1>My favorites</h1>
          <p>Pets you saved. Their status updates when the shelter changes it.</p>
        </div>
        <Link to="/pets" className="btn">Find a pet</Link>
      </div>

      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {favorites === null && !error && <p>Loading…</p>}

      {favorites && favorites.length === 0 && (
        <div className="empty-state">
          <p>You have no favorites yet. Tap the heart on a pet to save it here.</p>
          <Link to="/pets" className="btn">Browse pets</Link>
        </div>
      )}

      {favorites && favorites.length > 0 && (
        <div className="fav-list">
          {favorites.map((fav) => (
            <article key={fav.favoriteId} className={`fav-card${fav.viewable ? '' : ' is-unavailable'}`}>
              {fav.primaryPhotoUrl
                ? <img src={fav.primaryPhotoUrl} alt={fav.name} loading="lazy" />
                : <div className="fav-noimg" aria-hidden="true" />}
              <div className="fav-card-body">
                <h2>{fav.name}</h2>
                <p className="fav-card-meta">
                  {labelOf(SPECIES, fav.species)} · {fav.breed} · {formatAge(fav.ageMonths)}
                </p>
                <p className="fav-card-meta">{fav.shelterName}</p>
                <span className={`pet-status pet-status-${fav.status.toLowerCase()}`}>
                  {labelOf(PET_STATUS, fav.status)}
                </span>
                {!fav.viewable && (
                  <p className="fav-card-note">This pet is no longer open for adoption.</p>
                )}
                <div className="fav-card-actions">
                  {fav.viewable && (
                    <Link to={`/pets/${fav.petId}`} className="btn btn-small">View pet</Link>
                  )}
                  <button type="button" className="btn btn-secondary btn-small"
                    onClick={() => handleRemove(fav)} disabled={busyId === fav.petId}>
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}