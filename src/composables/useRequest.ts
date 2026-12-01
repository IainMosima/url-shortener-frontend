import { ref } from 'vue'
import { isApiError, type ApiError } from '@/network'

/** Wraps an async call with loading + ApiError state. run() resolves undefined on failure. */
export function useRequest<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  async function run(...args: A): Promise<R | undefined> {
    loading.value = true
    error.value = null
    try {
      return await fn(...args)
    } catch (e) {
      error.value = isApiError(e) ? e : { status: 0, title: 'Error', detail: String(e) }
      return undefined
    } finally {
      loading.value = false
    }
  }

  return { loading, error, run }
}
