import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { deleteRecipe, getRecipe } from '../api/recipes'
import { useAuth } from '../auth/AuthContext'
import { EmptyState, ErrorMessage, Spinner } from '../components/Feedback'
import { useApi } from '../hooks/useApi'

export function RecipeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthed, logout } = useAuth()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string>()
  const [imgFailed, setImgFailed] = useState(false)

  const { data: recipe, loading, error } = useApi((signal) => getRecipe(id!, signal), [id])

  const handleDelete = async () => {
    if (!recipe || !window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) return
    setDeleting(true)
    setDeleteError(undefined)
    try {
      await deleteRecipe(recipe.id)
      navigate('/')
    } catch (err) {
      setDeleting(false)
      if (err instanceof ApiError && err.status === 401) {
        logout()
        navigate('/admin/login', { state: { from: location.pathname } })
        return
      }
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete recipe.')
    }
  }

  if (loading) return <Spinner />
  if (error?.code === 'not_found') {
    return <EmptyState message="Recipe not found. It may have been removed." />
  }
  if (error) return <ErrorMessage message={error.message} />
  if (!recipe) return null

  const steps = [...recipe.steps].sort((a, b) => a.step_no - b.step_no)

  return (
    <article className="mx-auto max-w-4xl">
      <Link to="/" className="text-sm text-amber-700 hover:underline">
        ← Back to recipes
      </Link>

      <div className="mt-4 overflow-hidden rounded-xl border border-amber-100 bg-white shadow-sm">
        <div className="flex aspect-[21/9] items-center justify-center overflow-hidden bg-amber-100">
          {recipe.photo_url && !imgFailed ? (
            <img
              src={recipe.photo_url}
              alt={recipe.title}
              className="h-full w-full object-cover"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span className="text-6xl">🍲</span>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                {recipe.cuisine}
              </span>
              <h1 className="mt-2 text-3xl font-bold">{recipe.title}</h1>
            </div>
            {isAuthed && (
              <div className="flex gap-2">
                <Link
                  to={`/admin/recipes/${recipe.id}/edit`}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium transition hover:bg-gray-50"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            )}
          </div>

          {deleteError && (
            <div className="mt-4">
              <ErrorMessage message={deleteError} />
            </div>
          )}

          {recipe.description && <p className="mt-4 text-gray-600">{recipe.description}</p>}

          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_2fr]">
            <section>
              <h2 className="text-lg font-semibold">Ingredients</h2>
              <ul className="mt-3 space-y-2">
                {recipe.ingredients.map((ingredient) => (
                  <li
                    key={ingredient.name}
                    className="flex items-baseline justify-between gap-2 border-b border-dashed border-amber-100 pb-2 text-sm"
                  >
                    <span className="font-medium">{ingredient.name}</span>
                    <span className="text-gray-500">{ingredient.quantity}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Instructions</h2>
              <ol className="mt-3 space-y-4">
                {steps.map((step) => (
                  <li key={step.step_no} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-600 text-sm font-semibold text-white">
                      {step.step_no}
                    </span>
                    <p className="pt-0.5 text-sm leading-relaxed text-gray-700">{step.instruction}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </article>
  )
}
