import { request } from './client'
import type { LoginResponse } from '../types'

// Login response is NOT wrapped in a {data} envelope, unlike other endpoints.
export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/api/v1/admin/login', {
    method: 'POST',
    body: { username, password },
  })
}
