import { http } from '../http'
import type { UrlRequest, UrlResponse } from '../dto/url.dto'

const PATH = '/api/v1/urls'
const json = (body: UrlRequest) => JSON.stringify(body)

export const urlService = {
  list: () => http<UrlResponse[]>(PATH),
  get: (code: string) => http<UrlResponse>(`${PATH}/${code}`),
  create: (req: UrlRequest) => http<UrlResponse>(PATH, { method: 'POST', body: json(req) }),
  // PUT replaces the whole link: always send both fields
  update: (code: string, req: UrlRequest) =>
    http<UrlResponse>(`${PATH}/${code}`, { method: 'PUT', body: json({ expires_at: null, ...req }) }),
  remove: (code: string) => http<void>(`${PATH}/${code}`, { method: 'DELETE' }),
}
