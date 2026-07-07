import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { createRecipe, getCuisines, getRecipe, updateRecipe } from '../api/recipes'
import { useAuth } from '../auth/AuthContext'
import { ErrorMessage, Spinner } from '../components/Feedback'
import { useApi } from '../hooks/useApi'
import type { Ingredient, RecipeInput } from '../types'

interface FormState {
  title: string
  description: string
  cuisine: string
  photo_url: string
  ingredients: Ingredient[]
  steps: string[]
}

const emptyForm: FormState = {
  title: '',
  description: '',
  cuisine: '',
  photo_url: '',
  ingredients: [{ name: '', quantity: '' }],
  steps: [''],
}

const inputClass =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-amber-500 focus:ring-1 focus:ring-amber-500'

export function RecipeFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [form, setForm] = useState<FormState>(emptyForm)
  const [pending, setPending] = useState(false)
  const [submitError, setSubmitError] = useState<string>()

  const { data: cuisines } = useApi((signal) => getCuisines(signal), [])
  const {
    data: existing,
    loading: loadingExisting,
    error: loadError,
  } = useApi(
    (signal) => (isEdit ? getRecipe(id, signal) : Promise.resolve(undefined)),
    [id],
  )

  useEffect(() => {
    if (!existing) return
    setForm({
      title: existing.title,
      description: existing.description,
      cuisine: existing.cuisine,
      photo_url: existing.photo_url,
      ingredients: existing.ingredients.length
        ? existing.ingredients.map(({ name, quantity }) => ({ name, quantity }))
        : [{ name: '', quantity: '' }],
      steps: existing.steps.length
        ? [...existing.steps].sort((a, b) => a.step_no - b.step_no).map((s) => s.instruction)
        : [''],
    })
  }, [existing])

  const patch = (changes: Partial<FormState>) => setForm((f) => ({ ...f, ...changes }))

  const patchIngredient = (index: number, changes: Partial<Ingredient>) => {
    patch({
      ingredients: form.ingredients.map((ing, i) => (i === index ? { ...ing, ...changes } : ing)),
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(undefined)

    // Mirror server validation; drop fully-empty rows before checking.
    const ingredients = form.ingredients
      .map(({ name, quantity }) => ({ name: name.trim(), quantity: quantity.trim() }))
      .filter((ing) => ing.name !== '')
    const steps = form.steps.map((s) => s.trim()).filter((s) => s !== '')

    if (!form.title.trim()) return setSubmitError('Title is required.')
    if (!form.cuisine.trim()) return setSubmitError('Cuisine is required.')
    if (ingredients.length === 0) return setSubmitError('Add at least one ingredient with a name.')
    if (steps.length === 0) return setSubmitError('Add at least one instruction step.')

    const input: RecipeInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      cuisine: form.cuisine.trim(),
      photo_url: form.photo_url.trim(),
      ingredients,
      steps,
    }

    setPending(true)
    try {
      const saved = isEdit ? await updateRecipe(id, input) : await createRecipe(input)
      navigate(`/recipes/${saved.id}`)
    } catch (err) {
      setPending(false)
      if (err instanceof ApiError && err.status === 401) {
        logout()
        navigate('/admin/login', { state: { from: location.pathname } })
        return
      }
      setSubmitError(err instanceof Error ? err.message : 'Failed to save recipe.')
    }
  }

  if (isEdit && loadingExisting) return <Spinner />
  if (isEdit && loadError) return <ErrorMessage message={loadError.message} />

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={isEdit ? `/recipes/${id}` : '/'} className="text-sm text-amber-700 hover:underline">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{isEdit ? 'Edit Recipe' : 'New Recipe'}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-xl border border-amber-100 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium">
            Title *
          </label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={(e) => patch({ title: e.target.value })}
            className={inputClass}
            placeholder="e.g. Spaghetti Carbonara"
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            value={form.description}
            onChange={(e) => patch({ description: e.target.value })}
            className={inputClass}
            rows={3}
            placeholder="A short summary of the dish"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cuisine" className="mb-1 block text-sm font-medium">
              Cuisine *
            </label>
            <input
              id="cuisine"
              type="text"
              list="cuisine-options"
              value={form.cuisine}
              onChange={(e) => patch({ cuisine: e.target.value })}
              className={inputClass}
              placeholder="e.g. Italian"
            />
            <datalist id="cuisine-options">
              {(cuisines ?? []).map((cuisine) => (
                <option key={cuisine} value={cuisine} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="photo_url" className="mb-1 block text-sm font-medium">
              Photo URL
            </label>
            <input
              id="photo_url"
              type="url"
              value={form.photo_url}
              onChange={(e) => patch({ photo_url: e.target.value })}
              className={inputClass}
              placeholder="https://…"
            />
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Ingredients *</legend>
          <div className="space-y-2">
            {form.ingredients.map((ingredient, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={ingredient.name}
                  onChange={(e) => patchIngredient(index, { name: e.target.value })}
                  className={inputClass}
                  placeholder="Name (e.g. Garlic)"
                  aria-label={`Ingredient ${index + 1} name`}
                />
                <input
                  type="text"
                  value={ingredient.quantity}
                  onChange={(e) => patchIngredient(index, { quantity: e.target.value })}
                  className={inputClass}
                  placeholder="Quantity (e.g. 2 cloves)"
                  aria-label={`Ingredient ${index + 1} quantity`}
                />
                <button
                  type="button"
                  onClick={() => patch({ ingredients: form.ingredients.filter((_, i) => i !== index) })}
                  disabled={form.ingredients.length === 1}
                  className="shrink-0 rounded-md border border-gray-200 px-2.5 text-gray-400 transition hover:border-red-200 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Remove ingredient ${index + 1}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => patch({ ingredients: [...form.ingredients, { name: '', quantity: '' }] })}
            className="mt-2 text-sm font-medium text-amber-700 hover:underline"
          >
            + Add ingredient
          </button>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Steps *</legend>
          <div className="space-y-2">
            {form.steps.map((step, index) => (
              <div key={index} className="flex gap-2">
                <span className="flex h-9 w-7 shrink-0 items-center justify-center text-sm font-semibold text-amber-700">
                  {index + 1}.
                </span>
                <textarea
                  value={step}
                  onChange={(e) =>
                    patch({ steps: form.steps.map((s, i) => (i === index ? e.target.value : s)) })
                  }
                  className={inputClass}
                  rows={2}
                  placeholder={`Describe step ${index + 1}`}
                  aria-label={`Step ${index + 1}`}
                />
                <button
                  type="button"
                  onClick={() => patch({ steps: form.steps.filter((_, i) => i !== index) })}
                  disabled={form.steps.length === 1}
                  className="shrink-0 rounded-md border border-gray-200 px-2.5 text-gray-400 transition hover:border-red-200 hover:text-red-600 disabled:opacity-30"
                  aria-label={`Remove step ${index + 1}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => patch({ steps: [...form.steps, ''] })}
            className="mt-2 text-sm font-medium text-amber-700 hover:underline"
          >
            + Add step
          </button>
        </fieldset>

        {submitError && <ErrorMessage message={submitError} />}

        <div className="flex justify-end gap-3">
          <Link
            to={isEdit ? `/recipes/${id}` : '/'}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            {pending ? 'Saving…' : isEdit ? 'Save changes' : 'Create recipe'}
          </button>
        </div>
      </form>
    </div>
  )
}
