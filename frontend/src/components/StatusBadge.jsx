import '../styles/StatusBadge.css'

// Sentence-case labels for display; the status values from the API are unchanged
const LABELS = { PENDING: 'Pending', VERIFIED: 'Verified', REJECTED: 'Rejected' }

export default function StatusBadge({ status }) {
  const label = LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase()
  return <span className={`badge badge-${status.toLowerCase()}`}>{label}</span>
}