export type ApiErrorBody = {
  code?: string
  message?: string
  details?: unknown
}

export class ApiError extends Error {
  status: number
  body: ApiErrorBody | null

  constructor(message: string, status: number, body: ApiErrorBody | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type ImportMetaEnvWithApi = ImportMetaEnv & { VITE_API_BASE_URL?: string }
type ImportMetaWithEnv = ImportMeta & { env: ImportMetaEnvWithApi }

export const API_BASE_URL =
  ((import.meta as ImportMetaWithEnv).env?.VITE_API_BASE_URL as string | undefined) ||
  'http://localhost:3333/api/v1'

export function getAccessToken() {
  return localStorage.getItem('access_token')
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`

  const headers = new Headers(init.headers)
  headers.set('accept', 'application/json')
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json')

  const token = getAccessToken()
  if (token) headers.set('authorization', `Bearer ${token}`)

  const res = await fetch(url, { ...init, headers })
  const text = await res.text()
  const body = text ? (JSON.parse(text) as unknown) : null

  if (!res.ok) {
    const errBody = (body && typeof body === 'object' ? (body as ApiErrorBody) : null) as ApiErrorBody | null
    throw new ApiError(errBody?.message || `Request failed (${res.status})`, res.status, errBody)
  }
  return body as T
}

