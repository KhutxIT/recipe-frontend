import type { ListMeta } from '../types'

interface PaginationProps {
  meta: ListMeta
  onPageChange: (page: number) => void
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit))
  if (totalPages <= 1) return null

  const buttonClass =
    'rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button
        type="button"
        className={buttonClass}
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
      >
        ← Prev
      </button>
      <span className="text-sm text-gray-600">
        Page {meta.page} of {totalPages} · {meta.total} recipes
      </span>
      <button
        type="button"
        className={buttonClass}
        disabled={meta.page >= totalPages}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Next →
      </button>
    </div>
  )
}
