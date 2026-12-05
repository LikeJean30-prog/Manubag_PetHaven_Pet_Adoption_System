// Helpers shared by the three role dashboards.

/** "Good morning" / "Good afternoon" / "Good evening" from the local hour. */
export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

/** e.g. "Friday, Dec 4" */
export function todayLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

/** Short Philippine-time date for list rows, e.g. "Nov 26, 2026" (NFR-034 time zone). */
export function shortDate(iso) {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date(iso))
}

/** Newest first by createdAt, without mutating the input. */
export function newestFirst(list) {
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

/**
 * Turns Promise.allSettled results into plain values: the data, or null when that
 * request failed. Each tile/card then shows "—" for its own failure only.
 */
export function settledValues(results) {
  return results.map((r) => (r.status === 'fulfilled' ? r.value : null))
}

/**
 * Tile number for a data source: "…" while loading (undefined), "—" if it
 * failed (null), otherwise compute(data).
 */
export function statValue(data, compute) {
  if (data === undefined) return '…'
  if (data === null) return '—'
  return compute(data)
}
