import { Link } from 'react-router-dom'

/**
 * White content card with a title and an optional "View all" link.
 * viewAllLabel is the link's accessible name (e.g. "View all applications");
 * the visible text is always "View all".
 */
export function SectionCard({ title, aside, viewAllTo, viewAllLabel, children }) {
  return (
    <section className="dash-card">
      <div className="dash-card-head">
        <h2>{title}</h2>
        {aside && <span className="dash-card-aside">{aside}</span>}
        {viewAllTo && (
          <Link to={viewAllTo} className="view-all-link" aria-label={viewAllLabel ?? `View all: ${title}`}>
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

/** 40px rounded photo, or the first letter of the title when there is no photo. */
function Thumb({ src, title }) {
  if (src) return <img className="dash-thumb" src={src} alt="" loading="lazy" />
  return <span className="dash-thumb dash-thumb-empty" aria-hidden="true">{(title || '?').charAt(0)}</span>
}

/** One list row: thumbnail, title + meta, and an optional pill on the right. */
export function ListRow({ to, photo, showThumb = true, title, meta, pill }) {
  const content = (
    <>
      {showThumb && <Thumb src={photo} title={title} />}
      <span className="dash-row-text">
        <span className="dash-row-title">{title}</span>
        {meta && <span className="dash-row-meta">{meta}</span>}
      </span>
      {pill && <span className="dash-row-pill">{pill}</span>}
    </>
  )
  return (
    <li>
      {to ? <Link to={to} className="dash-row">{content}</Link> : <div className="dash-row">{content}</div>}
    </li>
  )
}

/** Wraps rows; shows "…" while loading and "—" when the request failed. */
export function RowList({ data, children }) {
  if (data === undefined) return <p className="dash-empty">…</p>
  if (data === null) return <p className="dash-empty">—</p>
  return <ul className="dash-list">{children}</ul>
}

/** Friendly one-liner with a single action link. */
export function EmptyState({ text, linkTo, linkText }) {
  return (
    <p className="dash-empty">
      {text}
      {linkTo && <> <Link to={linkTo}>{linkText} <span aria-hidden="true">→</span></Link></>}
    </p>
  )
}
