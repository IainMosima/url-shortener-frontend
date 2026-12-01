import { afterEach, describe, expect, it, vi } from 'vitest'
import { http } from '../http'

const respond = (status: number, body?: unknown) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status })))

afterEach(() => vi.unstubAllGlobals())

describe('http', () => {
  it('returns parsed JSON on 2xx', async () => {
    respond(200, [{ short_code: 'abc1234' }])
    await expect(http('/x')).resolves.toEqual([{ short_code: 'abc1234' }])
  })

  it('returns undefined on 204', async () => {
    respond(204)
    await expect(http('/x', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('throws the ProblemDetail body on non-2xx', async () => {
    const problem = { status: 400, title: 'Bad Request', detail: 'Invalid', errors: { original_url: 'must be an http(s) URL' } }
    respond(400, problem)
    await expect(http('/x')).rejects.toEqual(problem)
  })

  it('throws status 0 when the backend is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(http('/x')).rejects.toMatchObject({ status: 0 })
  })
})
