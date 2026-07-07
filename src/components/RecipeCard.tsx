import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { RecipeSummary } from '../types'

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="group overflow-hidden rounded-xl border border-amber-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-amber-100">
        {recipe.photo_url && !imgFailed ? (
          <img
            src={recipe.photo_url}
            alt={recipe.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            onError={() => setImgFailed(true)}
            loading="lazy"
          />
        ) : (
          <span className="text-5xl">🍲</span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold leading-snug group-hover:text-amber-700">{recipe.title}</h2>
          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
            {recipe.cuisine}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-gray-500">{recipe.description}</p>
      </div>
    </Link>
  )
}
