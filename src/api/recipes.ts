import { request } from './client'
import type {
  ListResponse,
  RecipeDetail,
  RecipeInput,
  RecipeQuery,
  RecipeSummary,
} from '../types'

export function searchRecipes(
  query: RecipeQuery,
  signal?: AbortSignal,
): Promise<ListResponse<RecipeSummary>> {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.cuisine) params.set('cuisine', query.cuisine)
  if (query.ingredients?.length) params.set('ingredient', query.ingredients.join(','))
  if (query.page) params.set('page', String(query.page))
  if (query.limit) params.set('limit', String(query.limit))
  const qs = params.toString()
  return request<ListResponse<RecipeSummary>>(`/api/v1/recipes${qs ? `?${qs}` : ''}`, { signal })
}

export async function getRecipe(id: string | number, signal?: AbortSignal): Promise<RecipeDetail> {
  const res = await request<{ data: RecipeDetail }>(`/api/v1/recipes/${id}`, { signal })
  return res.data
}

export async function getCuisines(signal?: AbortSignal): Promise<string[]> {
  const res = await request<{ data: string[] }>('/api/v1/cuisines', { signal })
  return res.data ?? []
}

export async function getIngredients(signal?: AbortSignal): Promise<string[]> {
  const res = await request<{ data: string[] }>('/api/v1/ingredients', { signal })
  return res.data ?? []
}

export async function createRecipe(input: RecipeInput): Promise<RecipeDetail> {
  const res = await request<{ data: RecipeDetail }>('/api/v1/admin/recipes', {
    method: 'POST',
    body: input,
    auth: true,
  })
  return res.data
}

export async function updateRecipe(id: string | number, input: RecipeInput): Promise<RecipeDetail> {
  const res = await request<{ data: RecipeDetail }>(`/api/v1/admin/recipes/${id}`, {
    method: 'PUT',
    body: input,
    auth: true,
  })
  return res.data
}

export function deleteRecipe(id: string | number): Promise<void> {
  return request<void>(`/api/v1/admin/recipes/${id}`, { method: 'DELETE', auth: true })
}
