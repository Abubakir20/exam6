const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'
export const UNAUTHORIZED_EVENT = 'unauthorized'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const body = await res.json().catch(() => null)

  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    const message = body?.message ?? body?.error?.message ?? 'Something went wrong'
    throw new ApiError(res.status, message)
  }

  return body?.data as T
}
