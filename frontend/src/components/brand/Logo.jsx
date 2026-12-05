import { Link } from 'react-router-dom'
import LogoMark from './LogoMark'
import '../../styles/Logo.css'

/**
 * PetHaven logo: mark + wordmark, linked.
 * compact = true shows only the mark (the link then gets an accessible name).
 * Extra props (e.g. tabIndex) are passed to the link.
 */
export default function Logo({ to, compact = false, ...linkProps }) {
  if (compact) {
    return (
      <Link to={to} className="logo-link" aria-label="PetHaven home" {...linkProps}>
        <LogoMark size={40} />
      </Link>
    )
  }

  return (
    <Link to={to} className="logo-link" {...linkProps}>
      <LogoMark size={40} />
      <span className="logo-text">
        <span className="logo-word"><span className="logo-pet">Pet</span><span className="logo-haven">Haven</span></span>
        <span className="logo-tagline">Adopt. Care. Connect.</span>
      </span>
    </Link>
  )
}
