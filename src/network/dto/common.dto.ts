/** Every non-2xx response with a body (Spring ProblemDetail). status 0 = backend unreachable. */
export interface ApiError {
  status: number
  title: string
  detail: string
  /** Only on validation failure, keyed by request field (snake_case). */
  errors?: Record<string, string>
}

export function isApiError(e: unknown): e is ApiError {
  return typeof e === 'object' && e !== null && 'status' in e && 'detail' in e
}
