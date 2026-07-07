import { useEffect, useMemo, useRef, useState } from 'react'
import { getIngredients } from '../api/recipes'
import { useApi } from '../hooks/useApi'

interface IngredientMultiSelectProps {
  selected: string[]
  onChange: (ingredients: string[]) => void
}

export function IngredientMultiSelect({ selected, onChange }: IngredientMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const { data: ingredients } = useApi((signal) => getIngredients(signal), [])

  useEffect(() => {
    if (!open) return
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [open])

  const visible = useMemo(() => {
    const all = ingredients ?? []
    const needle = filter.trim().toLowerCase()
    return needle ? all.filter((name) => name.toLowerCase().includes(needle)) : all
  }, [ingredients, filter])

  const toggle = (name: string) => {
    onChange(
      selected.includes(name) ? selected.filter((s) => s !== name) : [...selected, name],
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50"
      >
        {selected.length > 0 ? `${selected.length} ingredient${selected.length > 1 ? 's' : ''} selected` : 'Any ingredient'}
        <span className="float-right text-gray-400">▾</span>
      </button>

      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
            >
              {name}
              <button
                type="button"
                onClick={() => toggle(name)}
                className="text-amber-600 hover:text-amber-900"
                aria-label={`Remove ${name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter ingredients…"
            className="w-full border-b border-gray-100 px-3 py-2 text-sm outline-none"
            autoFocus
          />
          <ul className="max-h-56 overflow-y-auto py-1">
            {visible.length === 0 && (
              <li className="px-3 py-2 text-sm text-gray-400">No ingredients found</li>
            )}
            {visible.map((name) => (
              <li key={name}>
                <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-amber-50">
                  <input
                    type="checkbox"
                    checked={selected.includes(name)}
                    onChange={() => toggle(name)}
                    className="accent-amber-600"
                  />
                  {name}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
