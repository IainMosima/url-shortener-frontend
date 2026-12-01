import type { ApiError } from './dto/common.dto'

const BASE_URL = import.meta.env.VITE_API_URL

/** fetch wrapper: JSON in/out, 204 → undefined, non-2xx or network failure → throws ApiError. */
export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(BASE_URL + path, {
      ...init,
      headers: init.body ? { 'Content-Type': 'application/json', ...init.headers } : init.headers,
    })
  } catch {
    throw { status: 0, title: 'Network error', detail: 'Cannot reach the server. Is the backend running?' } satisfies ApiError
  }

  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw (body ?? { status: res.status, title: res.statusText, detail: `Request failed (${res.status})` }) as ApiError
  }
  return body as T
}
