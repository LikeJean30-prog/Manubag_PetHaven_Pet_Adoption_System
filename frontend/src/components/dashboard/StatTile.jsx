import { Link } from 'react-router-dom'

/**
 * Chalk stat tile: colored eyebrow, big number, short caption.
 * tone: 'green' | 'blue' | 'gold' | 'orange'. With `to`, the whole tile is a link.
 */
export default function StatTile({ label, value, caption, tone = 'blue', to }) {
  const body = (
    <>
      <span className={`dash-tile-label tone-${tone}`}>{label}</span>
      <span className="dash-tile-value">{value}</span>
      {caption && <span className="dash-tile-caption">{caption}</span>}
    </>
  )
  return to
    ? <Link to={to} className="dash-tile is-link">{body}</Link>
    : <div className="dash-tile">{body}</div>
}
