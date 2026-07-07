import { useEffect, useState } from 'react'
import { getCuisines } from '../api/recipes'
import { useApi } from '../hooks/useApi'
import { IngredientMultiSelect } from './IngredientMultiSelect'

export interface Filters {
  q: string
  cuisine: string
  ingredients: string[]
}

interface FilterBarProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const { data: cuisines } = useApi((signal) => getCuisines(signal), [])
  const [search, setSearch] = useState(filters.q)

  // Keep the input in sync when the URL changes externally (back/forward navigation).
  useEffect(() => {
    setSearch(filters.q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q])

  // Debounce free-text search before pushing it into the URL.
  useEffect(() => {
    if (search === filters.q) return
    const timer = setTimeout(() => onChange({ ...filters, q: search }), 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const hasActiveFilters = filters.q !== '' || filters.cuisine !== '' || filters.ingredients.length > 0

  return (
    <div className="rounded-xl border border-amber-100 bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recipes…"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
        />
        <select
          value={filters.cuisine}
          onChange={(e) => onChange({ ...filters, cuisine: e.target.value })}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
        >
          <option value="">All cuisines</option>
          {(cuisines ?? []).map((cuisine) => (
            <option key={cuisine} value={cuisine}>
              {cuisine}
            </option>
          ))}
        </select>
        <IngredientMultiSelect
          selected={filters.ingredients}
          onChange={(ingredients) => onChange({ ...filters, ingredients })}
        />
      </div>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={() => onChange({ q: '', cuisine: '', ingredients: [] })}
          className="mt-3 text-xs font-medium text-amber-700 hover:underline"
        >
          Clear all filters
        </button>
      )}
    </div>
  )
}
