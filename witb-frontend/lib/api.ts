import { supabase } from './supabase'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

interface ApiResponse<T> {
  data?: T
  error?: string
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`
  }

  return headers
}

async function request<T>(
  method: HttpMethod,
  endpoint: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: await getAuthHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      const errorData = await response.json()
      return { error: errorData.detail || 'Request failed' }
    }

    // DELETE usually answers 204 No Content
    if (
      method === 'DELETE' &&
      (response.status === 204 || response.headers.get('content-length') === '0')
    ) {
      return { data: undefined as T }
    }

    return { data: await response.json() }
  } catch {
    return { error: 'Network error' }
  }
}

async function requestOrThrow<T>(
  method: HttpMethod,
  endpoint: string,
  body?: unknown,
): Promise<T | undefined> {
  const response = await request<T>(method, endpoint, body)
  if (response.error) {
    throw new Error(response.error)
  }
  return response.data
}

// SWR fetcher that sends the signed-in user's token
export const fetcher = async <T>(url: string): Promise<T> => {
  const response = await request<T>('GET', url)
  if (response.error || response.data === undefined) {
    throw new Error(response.error ?? 'Empty response')
  }
  return response.data
}

export const api = {
  get: (url: string) => requestOrThrow('GET', url),
  post: (url: string, data?: unknown) => requestOrThrow('POST', url, data),
  put: (url: string, data?: unknown) => requestOrThrow('PUT', url, data),
  delete: (url: string) => requestOrThrow('DELETE', url),
}

export const authApi = {
  getFavorites: () => request('GET', '/auth/me/favorites'),
  addFavorite: (playerId: string) =>
    request('POST', '/auth/me/favorites', { player_id: playerId }),
  removeFavorite: (playerId: string) =>
    request('DELETE', `/auth/me/favorites/${playerId}`),
}
