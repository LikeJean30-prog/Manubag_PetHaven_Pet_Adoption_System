import { useNavigate } from 'react-router-dom'
import '../styles/BackButton.css'

/**
 * Icon-only back button. Goes back in history when the user arrived from inside
 * the app (keeps catalog filters/page); otherwise navigates to `fallback`.
 * `label` is the accessible name and tooltip, since there is no visible text.
 */
export default function BackButton({ fallback = '/', label = 'Back' }) {
  const navigate = useNavigate()

  function goBack() {
    // React Router stores the history index in history.state.idx (0 = first entry in this tab)
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
    else navigate(fallback)
  }

  return (
    <button type="button" className="back-btn" onClick={goBack} aria-label={label} title={label}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M19 12H5" />
        <path d="M12 19l-7-7 7-7" />
      </svg>
    </button>
  )
}
