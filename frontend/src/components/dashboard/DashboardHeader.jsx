import { greeting, todayLabel } from './dashboardUtils'

/**
 * Eyebrow ("Adopter dashboard"), time-based greeting, subtitle, and today's date.
 * tone: 'adopter' | 'shelter' | 'admin' (sets the eyebrow color).
 * badge: optional element shown next to the greeting (e.g. a Verified pill).
 */
export default function DashboardHeader({ tone, eyebrow, name, subtitle, badge }) {
  const now = new Date()
  return (
    <header className="dash-header">
      <div className="dash-header-text">
        <p className={`dash-eyebrow tone-${tone}`}>{eyebrow}</p>
        <div className="dash-greeting-row">
          <h1 className="dash-greeting">{greeting(now)}{name ? `, ${name}` : ''}</h1>
          {badge}
        </div>
        <p className="dash-subtitle">{subtitle}</p>
      </div>
      <p className="dash-date">{todayLabel(now)}</p>
    </header>
  )
}
