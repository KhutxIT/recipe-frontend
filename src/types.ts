// API DTOs mirroring backend/internal/delivery/http/dto.go (snake_case JSON).

export interface RecipeSummary {
  id: number
  title: string
  description: string
  cuisine: string
  photo_url: string
  created_at: string
  updated_at: string
}

export interface Ingredient {
  name: string
  quantity: string
}

export interface Step {
  step_no: number
  instruction: string
}

export interface RecipeDetail extends RecipeSummary {
  ingredients: Ingredient[]
  steps: Step[]
}

// Create/update request body. Steps are plain strings; the server assigns step_no.
export interface RecipeInput {
  title: string
  description: string
  cuisine: string
  photo_url: string
  ingredients: Ingredient[]
  steps: string[]
}

export interface ListMeta {
  page: number
  limit: number
  total: number
}

export interface ListResponse<T> {
  data: T[]
  meta: ListMeta
}

export interface LoginResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface RecipeQuery {
  q?: string
  cuisine?: string
  ingredients?: string[]
  page?: number
  limit?: number
}
