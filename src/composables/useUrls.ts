import { ref } from 'vue'
import { urlService, type UrlRequest, type UrlResponse } from '@/network'
import { useRequest } from './useRequest'

/**
 * Owns the links list. load/remove report through `error` (page banner);
 * create/update throw ApiError so the form can show field errors.
 */
export function useUrls() {
  const urls = ref<UrlResponse[]>([])
  const listReq = useRequest(urlService.list)
  const removeReq = useRequest(urlService.remove)

  async function load() {
    const list = await listReq.run()
    if (list) urls.value = list
  }

  async function create(req: UrlRequest) {
    const created = await urlService.create(req)
    urls.value.unshift(created)
    return created
  }

  async function update(code: string, req: UrlRequest) {
    const updated = await urlService.update(code, req)
    urls.value = urls.value.map((u) => (u.short_code === code ? updated : u))
    return updated
  }

  async function remove(code: string) {
    removeReq.error.value = null
    await removeReq.run(code)
    if (!removeReq.error.value) urls.value = urls.value.filter((u) => u.short_code !== code)
  }

  return {
    urls,
    loading: listReq.loading,
    listError: listReq.error,
    removeError: removeReq.error,
    load,
    create,
    update,
    remove,
  }
}
