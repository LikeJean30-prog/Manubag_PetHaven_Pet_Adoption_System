import { Link, useLocation } from 'react-router-dom'
import { dashboardPath, isLoggedIn } from '../utils/auth'
import '../styles/NotFound.css'

// Hardening: unknown routes show a clear page instead of silently redirecting
export default function NotFound() {
  const location = useLocation()
  const home = isLoggedIn() ? dashboardPath() : '/'

  return (
    <div className="not-found">
      <p className="not-found-code">404</p>
      <h1>Page not found</h1>
      <p>
        We couldn't find <code>{location.pathname}</code>. The link may be broken, or the page may have been moved.
      </p>
      <div className="not-found-actions">
        <Link to={home} className="btn">Go to home</Link>
        <Link to="/pets" className="btn btn-secondary">Find a pet</Link>
      </div>
    </div>
  )
}
