import { useSearchParams } from 'react-router-dom'
import { searchRecipes } from '../api/recipes'
import { FilterBar, type Filters } from '../components/FilterBar'
import { EmptyState, ErrorMessage, Spinner } from '../components/Feedback'
import { Pagination } from '../components/Pagination'
import { RecipeCard } from '../components/RecipeCard'
import { useApi } from '../hooks/useApi'

// 10 seeded recipes → 2 pages, so pagination is visible out of the box.
const PAGE_SIZE = 8

export function RecipeListPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters: Filters = {
    q: searchParams.get('q') ?? '',
    cuisine: searchParams.get('cuisine') ?? '',
    ingredients: (searchParams.get('ingredients') ?? '').split(',').filter(Boolean),
  }
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const { data, loading, error } = useApi(
    (signal) => searchRecipes({ ...filters, page, limit: PAGE_SIZE }, signal),
    [searchParams.toString()],
  )

  const applyFilters = (next: Filters) => {
    const params = new URLSearchParams()
    if (next.q) params.set('q', next.q)
    if (next.cuisine) params.set('cuisine', next.cuisine)
    if (next.ingredients.length) params.set('ingredients', next.ingredients.join(','))
    // Any filter change resets pagination.
    setSearchParams(params)
  }

  const goToPage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams)
    if (nextPage > 1) params.set('page', String(nextPage))
    else params.delete('page')
    setSearchParams(params)
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Browse Recipes</h1>
      <FilterBar filters={filters} onChange={applyFilters} />

      <div className="mt-6">
        {loading && <Spinner />}
        {error && <ErrorMessage message={error.message} />}
        {data && !loading && !error && (
          <>
            {data.data.length === 0 ? (
              <EmptyState message="No recipes match your search. Try different filters." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {data.data.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}
            <Pagination meta={data.meta} onPageChange={goToPage} />
          </>
        )}
      </div>
    </div>
  )
}
