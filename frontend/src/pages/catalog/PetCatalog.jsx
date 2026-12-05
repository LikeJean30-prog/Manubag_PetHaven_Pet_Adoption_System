import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getCatalog } from '../../api/catalogApi'
import { SPECIES, SEX, SIZE, labelOf, formatAge } from '../../utils/petLabels'
import FavoriteButton from '../../components/FavoriteButton'
import { getFavoriteIds } from '../../api/favoriteApi'
import { getRole } from '../../utils/auth'
import '../../styles/Catalog.css'
import '../../styles/Favorites.css'

const AGE_RANGES = [
{ value: '', label: 'Any age' },
{ value: 'baby', label: 'Under 1 year', min: 0, max: 11 },
{ value: 'young', label: '1–3 years', min: 12, max: 47 },
{ value: 'adult', label: '4–7 years', min: 48, max: 95 },
{ value: 'senior', label: '8+ years', min: 96 },
]

const FILTER_KEYS = ['q', 'species', 'breed', 'age', 'size', 'location', 'shelterId', 'shelterName', 'sort']

function readFilters(params) {
const filters = {}
FILTER_KEYS.forEach((key) => { filters[key] = params.get(key) || '' })
if (!filters.sort) filters.sort = 'newest'
return filters
}

export default function PetCatalog() {
const [params, setParams] = useSearchParams()
const [form, setForm] = useState(() => readFilters(params))
const [data, setData] = useState(null)
const [error, setError] = useState('')
const [loading, setLoading] = useState(true)
const page = Math.max(0, Number(params.get('page') || 0))

const role = getRole()
const [savedIds, setSavedIds] = useState(() => new Set())

useEffect(() => {
    if (role !== 'ADOPTER') return
    getFavoriteIds()
    .then((ids) => setSavedIds(new Set(ids)))
    .catch(() => {})
}, [role])

function handleFavoriteChange(petId, isSaved) {
    setSavedIds((prev) => {
    const next = new Set(prev)
    if (isSaved) next.add(petId)
    else next.delete(petId)
    return next
    })
}

useEffect(() => {
    const filters = readFilters(params)
    setForm(filters)

    const range = AGE_RANGES.find((r) => r.value === filters.age)
    const query = { page: Math.max(0, Number(params.get('page') || 0)), sort: filters.sort }
    if (filters.q) query.q = filters.q
    if (filters.species) query.species = filters.species
    if (filters.breed) query.breed = filters.breed
    if (filters.size) query.size = filters.size
    if (filters.location) query.location = filters.location
    if (filters.shelterId) query.shelterId = filters.shelterId
    if (range && range.min !== undefined) query.minAge = range.min
    if (range && range.max !== undefined) query.maxAge = range.max

    let ignore = false
    setLoading(true)
    setError('')
    getCatalog(query)
    .then((result) => { if (!ignore) setData(result) })
    .catch((err) => { if (!ignore) setError(err.response?.data?.message || 'Could not load pets. Please try again.') })
    .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
}, [params])

function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
}

function applyFilters(next) {
    const p = {}
    FILTER_KEYS.forEach((key) => {
    const value = (next[key] || '').trim()
    if (value && !(key === 'sort' && value === 'newest')) p[key] = value
    })
    setParams(p)
}

function handleSubmit(e) {
    e.preventDefault()
    applyFilters(form)
}

function clearFilters() {
    setParams({})
}

function goToPage(n) {
    const p = Object.fromEntries(params.entries())
    if (n > 0) p.page = String(n)
    else delete p.page
    setParams(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

const hasFilters = FILTER_KEYS.some((key) => key !== 'sort' && params.get(key))

return (
    <div className="page-wide catalog">
    <div className="page-header">
        <div>
        <h1>Find a pet</h1>
        <p>Pets from verified shelters and rescuers, ready for a new home.</p>
        </div>
    </div>

    {params.get('shelterId') && (
        <div className="alert alert-info shelter-filter" role="status">
        Showing pets from <strong>{params.get('shelterName') || 'one shelter'}</strong>.{' '}
        <button type="button" className="link-button" onClick={() => {
            const p = Object.fromEntries(params.entries())
            delete p.shelterId
            delete p.shelterName
            delete p.page
            setParams(p)
        }}>Show all shelters</button>
        </div>
    )}

    <form className="catalog-filters" onSubmit={handleSubmit}>
        <input className="filter-keyword" name="q" value={form.q} onChange={handleChange}
        placeholder="Search name, breed or description" aria-label="Keyword" />
        <select name="species" value={form.species} onChange={handleChange} aria-label="Species">
        <option value="">Any species</option>
        {SPECIES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input name="breed" value={form.breed} onChange={handleChange} placeholder="Breed" aria-label="Breed" />
        <select name="age" value={form.age} onChange={handleChange} aria-label="Age">
        {AGE_RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <select name="size" value={form.size} onChange={handleChange} aria-label="Size">
        <option value="">Any size</option>
        {SIZE.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <input name="location" value={form.location} onChange={handleChange}
        placeholder="City or municipality" aria-label="Location" />
        <div className="filter-actions">
        <button type="submit" className="btn">Search</button>
        {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>
        )}
        </div>
    </form>

    <div className="catalog-toolbar">
        <span>{data ? `${data.totalItems} pet${data.totalItems === 1 ? '' : 's'} found` : ''}</span>
        <label className="sort-label">
        Sort by
        <select value={form.sort} onChange={(e) => applyFilters({ ...form, sort: e.target.value })}>
            <option value="newest">Newest first</option>
            <option value="youngest">Youngest first</option>
        </select>
        </label>
    </div>

    {error && <div className="alert alert-error" role="alert">{error}</div>}

    {loading && !data && <p>Loading pets…</p>}

    {data && !loading && data.items.length === 0 && (
        <div className="empty-state">
        <h2>No pets found</h2>
        <p>Try changing or clearing your filters.</p>
        {hasFilters && <button type="button" className="btn" onClick={clearFilters}>Clear filters</button>}
        </div>
    )}

    {data && data.items.length > 0 && (
        <div className={`pet-cards${loading ? ' is-loading' : ''}`}>
        {data.items.map((pet) => (
            <div key={pet.petId} className="pet-card-wrap">
            <Link to={`/pets/${pet.petId}`} className="pet-card">
            <img src={pet.primaryPhotoUrl} alt={`${pet.name}, ${labelOf(SPECIES, pet.species)}`} loading="lazy" />
            <div className="pet-card-body">
                <h2>{pet.name}</h2>
                <p className="pet-card-meta">{labelOf(SPECIES, pet.species)} · {pet.breed}</p>
                <p className="pet-card-meta">
                {formatAge(pet.ageMonths)} · {labelOf(SEX, pet.sex)} · {labelOf(SIZE, pet.size)}
                </p>
                <p className="pet-card-shelter">{pet.shelterName}</p>
            </div>
            </Link>
                {role === 'ADOPTER' && (
                <FavoriteButton petId={pet.petId} petName={pet.name}
                saved={savedIds.has(pet.petId)} onChange={handleFavoriteChange} />
            )}
            </div>
        ))}
        </div>
    )}

    {data && data.totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
        <button type="button" className="btn btn-secondary btn-small"
            disabled={page === 0} onClick={() => goToPage(page - 1)}>
            Previous
        </button>
        <span>Page {page + 1} of {data.totalPages}</span>
        <button type="button" className="btn btn-secondary btn-small"
            disabled={page + 1 >= data.totalPages} onClick={() => goToPage(page + 1)}>
            Next
        </button>
        </nav>
    )}
    </div>
)
}