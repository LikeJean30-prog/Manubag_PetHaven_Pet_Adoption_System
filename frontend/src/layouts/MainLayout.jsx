import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { isLoggedIn, clearSession, getRole, dashboardPath } from '../utils/auth'
import { getMe } from '../api/authApi'
import Logo from '../components/brand/Logo'
import NotificationBell from '../components/NotificationBell'
import '../styles/Notifications.css'
import githubIcon from '../images/github.png'
import '../styles/MainLayout.css'

/* ---- Small outline icons (24x24, stroke uses currentColor) ---- */
const ICON_PATHS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-6h4v6" /></>,
  map: <><path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z" /><path d="M9 4v13" /><path d="M15 6.5v13" /></>,
  paw: (
    <>
      <circle cx="6.5" cy="10" r="1.8" />
      <circle cx="10" cy="5.8" r="1.8" />
      <circle cx="14.5" cy="5.8" r="1.8" />
      <circle cx="18" cy="10" r="1.8" />
      <path d="M12.2 11.5c-2.6 0-5.2 3.2-5.2 5.7 0 1.7 1.3 2.8 2.9 2.8 1 0 1.6-.6 2.3-.6s1.3.6 2.3.6c1.6 0 2.9-1.1 2.9-2.8 0-2.5-2.6-5.7-5.2-5.7z" />
    </>
  ),
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h4" /></>,
  heart: <path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 4.8C19 15.6 12 20 12 20z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1" /><path d="M10 21v-3h4v3" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></>,
}

function NavIcon({ name }) {
  return (
    <svg className="nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICON_PATHS[name]}
    </svg>
  )
}

const MENU = {
  ADOPTER: [
    { to: '/adopter', label: 'Home', icon: 'home' },
    { to: '/pets', label: 'Find a pet', icon: 'paw', end: false },
    { to: '/shelters', label: 'Shelter map', icon: 'map' },
    { to: '/adopter/applications', label: 'My applications', icon: 'file', end: false },
    { to: '/adopter/favorites', label: 'Favorites', icon: 'heart', end: false },
    { to: '/account', label: 'Profile', icon: 'user' },
  ],
  SHELTER: [
    { to: '/shelter', label: 'Home', icon: 'home' },
    { to: '/shelter/pets', label: 'My pets', icon: 'paw', end: false },
    { to: '/shelter/applications', label: 'Applications', icon: 'file', end: false },
    { to: '/account', label: 'Profile', icon: 'user' },
  ],
  ADMIN: [
    { to: '/admin', label: 'Home', icon: 'grid' },
    { to: '/admin/shelters', label: 'Shelters', icon: 'building' },
    { to: '/admin/listings', label: 'Listings', icon: 'list', end: false },
    { to: '/account', label: 'Profile', icon: 'user' },
  ],
}

/* ---- Viewport size: "small" = 900px and below ---- */
const SMALL_QUERY = '(max-width: 900px)'
function subscribeSmall(onChange) {
  const mq = window.matchMedia(SMALL_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}
const getSmall = () => window.matchMedia(SMALL_QUERY).matches

/* ---- Desktop open/closed preference ---- */
const NAV_KEY = 'ph-nav-open'
function readDesktopPref() {
  try {
    return localStorage.getItem(NAV_KEY) !== 'false'   // default open
  } catch {
    return true
  }
}
function saveDesktopPref(open) {
  try {
    localStorage.setItem(NAV_KEY, String(open))
  } catch {
    /* storage unavailable: keep the choice for this visit only */
  }
}

export default function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const loggedIn = isLoggedIn()
  const role = getRole()

  const [me, setMe] = useState(null)
  const [open, setOpen] = useState(false)       // account dropdown
  const menuRef = useRef(null)

  // Sidebar: desktop remembers its state; small screens start closed every time
  const isSmall = useSyncExternalStore(subscribeSmall, getSmall, () => false)
  const [desktopOpen, setDesktopOpen] = useState(readDesktopPref)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navOpen = isSmall ? mobileOpen : desktopOpen

  // On route change: close the small-screen menu and the account dropdown
  const [lastPath, setLastPath] = useState(location.pathname)
  if (location.pathname !== lastPath) {
    setLastPath(location.pathname)
    setMobileOpen(false)
    setOpen(false)
  }

  useEffect(() => {
    if (!loggedIn) { setMe(null); return }
    getMe().then(setMe).catch(() => setMe(null))
  }, [loggedIn, location.pathname])

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  // Small screens: Esc closes the open menu
  useEffect(() => {
    if (!isSmall || !mobileOpen) return
    function onKey(e) { if (e.key === 'Escape') setMobileOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isSmall, mobileOpen])

  function toggleNav() {
    if (isSmall) {
      setMobileOpen(!mobileOpen)
    } else {
      setDesktopOpen(!desktopOpen)
      saveDesktopPref(!desktopOpen)
    }
  }

  function handleLogout() {
    clearSession()
    navigate('/login')
  }

  const initials = me
    ? `${me.firstName?.[0] || ''}${me.lastName?.[0] || ''}`.toUpperCase()
    : '?'

  const footer = (
    <footer className="site-footer">
      <p>© 2026 PetHaven</p>
      <div className="social">
        <span className="social-title">Social Media</span>
        <nav className="social-links" aria-label="Social media">
          <a href="https://github.com/LikeJean30-prog/Manubag_PetHaven_Pet_Adoption_System" target="_blank" rel="noopener noreferrer">
            <img src={githubIcon} alt="PetHaven on GitHub" />
          </a>
        </nav>
      </div>
    </footer>
  )

  if (!loggedIn) {
    return (
      <>
        <header className="navbar">
          <Logo to="/" />
          <nav className="nav-links" aria-label="Main">
            <Link to="/pets">Find a pet</Link>
            <Link to="/shelters">Shelter map</Link>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="btn">Register</Link>
          </nav>
        </header>
        <main className="container">
          <Outlet />
        </main>
        {footer}
      </>
    )
  }

  const hiddenTab = navOpen ? undefined : -1

  return (
    <>
      <div className={`app-shell ${navOpen ? 'nav-open' : 'nav-closed'}`}>
        <aside id="app-sidebar" className="sidebar" aria-label="Sidebar" aria-hidden={navOpen ? undefined : 'true'}>
          <div className="sidebar-brand">
            <Logo to={dashboardPath(role)} tabIndex={hiddenTab} />
          </div>
          <nav className="side-nav" aria-label="Main">
            {(MENU[role] || []).map((item) => (
              <NavLink key={item.label} to={item.to} end={item.end !== false} tabIndex={hiddenTab}>
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        {isSmall && navOpen && (
          <div className="nav-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />
        )}

        <div className="app-content">
          <header className="navbar topbar">
            <button
              type="button"
              className="menu-toggle"
              onClick={toggleNav}
              aria-label={navOpen ? 'Hide menu' : 'Show menu'}
              aria-expanded={navOpen}
              aria-controls="app-sidebar"
            >
              <span /><span /><span />
            </button>

            <div className="topbar-right">
            {(role === 'ADOPTER' || role === 'SHELTER') && <NotificationBell />}
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="avatar-btn"
                onClick={() => setOpen(!open)}
                aria-label="Open account menu"
                aria-expanded={open}
              >
                {initials}
              </button>

              {open && (
                <div className="dropdown">
                  {me && (
                    <div className="dropdown-header">
                      <strong>{me.firstName} {me.lastName}</strong>
                      <small>{me.email}</small>
                    </div>
                  )}
                  <Link to="/account">Profile</Link>
                  <Link to="/account/password">Settings</Link>
                  <button type="button" onClick={handleLogout}>Log out</button>
                </div>
              )}
            </div>
            </div>
          </header>

          <main className="app-main">
            <div className="container">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      {footer}
    </>
  )
}
