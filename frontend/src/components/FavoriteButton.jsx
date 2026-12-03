import { useState } from 'react'
import { addFavorite, removeFavorite } from '../api/favoriteApi'

function Heart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.9 4.5c2.1 0 3.6 1.1 4.6 2.6.9-1.5 2.5-2.6 4.6-2.6 3.9 0 6 3.9 4.5 7.3C19.5 16.4 12 21 12 21z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// FR-035, FR-036, FR-038: save or unsave a pet. variant "icon" for cards, "full" for the detail page.
export default function FavoriteButton({ petId, petName, saved, onChange, variant = 'icon' }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function toggle(e) {
    e.preventDefault()
    e.stopPropagation()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      if (saved) {
        await removeFavorite(petId)
      } else {
        await addFavorite(petId)
      }
      onChange?.(petId, !saved)
    } catch (err) {
      if (saved && err.response?.status === 404) {
        onChange?.(petId, false)   // already removed
      } else {
        setError(err.response?.data?.message || 'Could not update your favorites.')
      }
    } finally {
      setBusy(false)
    }
  }

  const label = saved ? `Remove ${petName} from favorites` : `Add ${petName} to favorites`

  return (
    <div className={`fav fav-${variant}`}>
      <button
        type="button"
        className={`fav-btn${saved ? ' is-saved' : ''}`}
        onClick={toggle}
        disabled={busy}
        aria-pressed={saved}
        aria-label={label}
        title={label}
      >
        <Heart filled={saved} />
        {variant === 'full' && <span>{saved ? 'Saved to favorites' : 'Add to favorites'}</span>}
      </button>
      {error && <p className="fav-error" role="alert">{error}</p>}
    </div>
  )
}