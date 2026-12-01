import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getPetDetail } from '../../api/catalogApi'
import { submitApplication } from '../../api/applicationApi'
import { HOUSING, SPECIES, labelOf, formatAge } from '../../utils/petLabels'
import '../../styles/Applications.css'

const EMPTY = {
reason: '',
housingType: '',
householdDetails: '',
otherPets: '',
priorExperience: '',
confirmed: false,
}

function TextArea({ id, label, value, onChange, error, max, placeholder, rows = 3 }) {
return (
    <div className="form-field">
    <label htmlFor={id}>{label}</label>
    <textarea id={id} name={id} rows={rows} maxLength={max} value={value}
        onChange={onChange} placeholder={placeholder} aria-invalid={!!error} />
    <small className="hint char-count">{value.length} / {max}</small>
    {error && <small className="field-error">{error}</small>}
    </div>
)
}

export default function ApplyForm() {
const { petId } = useParams()
const navigate = useNavigate()
const [pet, setPet] = useState(null)
const [shelterName, setShelterName] = useState('')
const [loadError, setLoadError] = useState('')
const [form, setForm] = useState(EMPTY)
const [errors, setErrors] = useState({})
const [message, setMessage] = useState('')
const [saving, setSaving] = useState(false)

useEffect(() => {
    getPetDetail(petId)
    .then((detail) => {
        setPet(detail.pet)
        setShelterName(detail.shelterName)
    })
    .catch((err) => setLoadError(err.response?.data?.message || 'Could not load this pet.'))
}, [petId])

function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    setErrors({ ...errors, [name]: undefined })
}

async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSaving(true)
    try {
    await submitApplication({ ...form, petId: Number(petId), housingType: form.housingType || null })
    navigate('/adopter/applications', { state: { submitted: pet?.name } })
    } catch (err) {
    const data = err.response?.data
    setErrors(data?.errors || {})
    setMessage(data?.errors?.petId || data?.message || 'Could not submit your application. Please try again.')
    } finally {
    setSaving(false)
    }
}

if (loadError) {
    return (
    <div className="card">
        <div className="alert alert-error" role="alert">{loadError}</div>
        <p><Link to="/pets">Back to Find a pet</Link></p>
    </div>
    )
}

if (!pet) return <div className="card"><p>Loading…</p></div>

return (
    <div className="card apply-card">
    <h1>Apply to adopt {pet.name}</h1>

    <div className="apply-pet">
        {pet.primaryPhotoUrl && <img src={pet.primaryPhotoUrl} alt={pet.name} />}
        <div>
        <strong>{pet.name}</strong>
        <span>{labelOf(SPECIES, pet.species)} · {pet.breed} · {formatAge(pet.ageMonths)}</span>
        <span>{shelterName}</span>
        </div>
    </div>

    {message && (
        <div className="alert alert-error" role="alert">
        {message} {errors.petId && <Link to="/adopter/applications">View my applications</Link>}
        </div>
    )}

    <form onSubmit={handleSubmit} noValidate>
        <TextArea id="reason" label="Why do you want to adopt this pet?" value={form.reason}
        onChange={handleChange} error={errors.reason} max={1000} rows={4} />

        <div className="form-field">
        <label htmlFor="housingType">Housing type</label>
        <select id="housingType" name="housingType" value={form.housingType}
            onChange={handleChange} aria-invalid={!!errors.housingType}>
            <option value="">Select…</option>
            {HOUSING.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {errors.housingType && <small className="field-error">{errors.housingType}</small>}
        </div>

        <TextArea id="householdDetails" label="Household details" value={form.householdDetails}
        onChange={handleChange} error={errors.householdDetails} max={1000}
        placeholder="Who lives with you? e.g. 2 adults and 1 child aged 8" />

        <TextArea id="otherPets" label="Other pets (optional)" value={form.otherPets}
        onChange={handleChange} error={errors.otherPets} max={500}
        placeholder="e.g. 1 neutered male cat, 3 years old" />

        <TextArea id="priorExperience" label="Prior pet experience (optional)" value={form.priorExperience}
        onChange={handleChange} error={errors.priorExperience} max={1000} />

        <div className="form-field checkbox-field">
        <label>
            <input type="checkbox" name="confirmed" checked={form.confirmed} onChange={handleChange} />
            I confirm that the information I provided is true.
        </label>
        {errors.confirmed && <small className="field-error">{errors.confirmed}</small>}
        </div>

        <div className="actions">
        <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Submitting…' : 'Submit application'}
        </button>
        <Link to={`/pets/${pet.petId}`} className="btn btn-secondary">Cancel</Link>
        </div>
    </form>
    </div>
)
}