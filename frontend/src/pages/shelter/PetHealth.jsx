import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addHealthRecord, deleteHealthRecord, getMyPet } from '../../api/petApi'
import { RECORD_TYPE, labelOf, formatDate } from '../../utils/petLabels'
import '../../styles/Register.css'
import '../../styles/Pets.css'

const EMPTY = { recordType: '', title: '', dateAdministered: '', nextDueDate: '', notes: '' }

export default function PetHealth() {
  const { petId } = useParams()
  const [pet, setPet] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const today = new Date().toLocaleDateString('en-CA')

  useEffect(() => {
    getMyPet(petId)
      .then(setPet)
      .catch((err) => setError(err.response?.data?.message || 'Could not load this pet.'))
  }, [petId])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: undefined })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const updated = await addHealthRecord(petId, {
        recordType: form.recordType || null,
        title: form.title,
        dateAdministered: form.dateAdministered || null,
        nextDueDate: form.nextDueDate || null,
        notes: form.notes,
      })
      setPet(updated)
      setForm(EMPTY)
      setErrors({})
      setNotice('Health record added.')
    } catch (err) {
      const data = err.response?.data
      setErrors(data?.errors || {})
      setError(data?.message || 'Could not add the record. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(record) {
    if (!window.confirm(`Delete the record "${record.title}"?`)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      setPet(await deleteHealthRecord(petId, record.recordId))
      setNotice('Health record deleted.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the record.')
    } finally {
      setBusy(false)
    }
  }

  if (!pet && !error) return <div className="card"><p>Loading…</p></div>

  if (!pet) {
    return (
      <div className="card">
        <div className="alert alert-error" role="alert">{error}</div>
        <p><Link to="/shelter/pets">Back to My pets</Link></p>
      </div>
    )
  }

  return (
    <div className="page-wide">
      <div className="page-header">
        <div>
          <h1>Health records of {pet.name}</h1>
          <p>Vaccinations, treatments and other health notes. They are shown on the pet's public page.</p>
        </div>
        <Link to="/shelter/pets" className="btn btn-secondary">Back to My pets</Link>
      </div>

      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {pet.healthRecords.length === 0 ? (
        <div className="empty-state"><p>No health records yet.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="pet-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Title</th>
                <th>Date administered</th>
                <th>Next due</th>
                <th>Notes</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {pet.healthRecords.map((record) => (
                <tr key={record.recordId}>
                  <td data-label="Type"><span className="record-type">{labelOf(RECORD_TYPE, record.recordType)}</span></td>
                  <td data-label="Title" className="pet-name">{record.title}</td>
                  <td data-label="Date administered">{formatDate(record.dateAdministered)}</td>
                  <td data-label="Next due">{formatDate(record.nextDueDate)}</td>
                  <td data-label="Notes" className="record-notes">{record.notes || '—'}</td>
                  <td data-label="Actions">
                    <button type="button" className="btn btn-danger btn-small"
                      onClick={() => handleDelete(record)} disabled={busy}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="upload-box">
        <h2>Add a record</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="recordType">Record type</label>
              <select id="recordType" name="recordType" value={form.recordType}
                onChange={handleChange} aria-invalid={!!errors.recordType}>
                <option value="">Select…</option>
                {RECORD_TYPE.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              {errors.recordType && <small className="field-error">{errors.recordType}</small>}
            </div>
            <div className="form-field">
              <label htmlFor="title">Title</label>
              <input id="title" name="title" value={form.title} onChange={handleChange}
                maxLength={150} placeholder="e.g. Anti-rabies vaccine" aria-invalid={!!errors.title} />
              {errors.title && <small className="field-error">{errors.title}</small>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="dateAdministered">Date administered</label>
              <input id="dateAdministered" name="dateAdministered" type="date" max={today}
                value={form.dateAdministered} onChange={handleChange} aria-invalid={!!errors.dateAdministered} />
              {errors.dateAdministered && <small className="field-error">{errors.dateAdministered}</small>}
            </div>
            <div className="form-field">
              <label htmlFor="nextDueDate">Next due date (optional)</label>
              <input id="nextDueDate" name="nextDueDate" type="date" min={form.dateAdministered || undefined}
                value={form.nextDueDate} onChange={handleChange} aria-invalid={!!errors.nextDueDate} />
              {errors.nextDueDate && <small className="field-error">{errors.nextDueDate}</small>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea id="notes" name="notes" rows="3" maxLength={1000}
              value={form.notes} onChange={handleChange} aria-invalid={!!errors.notes} />
            {errors.notes && <small className="field-error">{errors.notes}</small>}
          </div>

          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Saving…' : 'Add record'}
          </button>
        </form>
      </section>
    </div>
  )
}