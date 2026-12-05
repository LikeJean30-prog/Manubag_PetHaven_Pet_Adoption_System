import '../styles/Catalog.css'

// Hardening: Previous / Next for paginated lists ({ page, totalPages } from the API's PageResponse)
export default function Pager({ data, onPage }) {
  if (!data || data.totalPages <= 1) return null
  const { page, totalPages, totalItems } = data
  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" className="btn btn-secondary btn-small"
        disabled={page === 0} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span>Page {page + 1} of {totalPages} · {totalItems} total</span>
      <button type="button" className="btn btn-secondary btn-small"
        disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  )
}
