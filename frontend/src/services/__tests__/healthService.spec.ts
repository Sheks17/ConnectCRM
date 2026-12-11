import { afterEach, describe, expect, it, vi } from 'vitest'
import { getHealth } from '../healthService'

afterEach(() => vi.unstubAllGlobals())

describe('getHealth', () => {
  it('requests the health endpoint and returns a healthy response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'UP' })))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getHealth()).resolves.toEqual({ status: 'UP' })
    expect(fetchMock).toHaveBeenCalledWith('/api/health', expect.objectContaining({
      headers: { Accept: 'application/json' },
      signal: expect.any(AbortSignal),
    }))
  })

  it('rejects a failed HTTP response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })))
    await expect(getHealth()).rejects.toThrow('The backend is unavailable.')
  })

  it('rejects a response that is not healthy', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'DOWN' }))))
    await expect(getHealth()).rejects.toThrow('The backend is not ready.')
  })

  it('propagates a network failure for the store to handle', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(getHealth()).rejects.toThrow('Failed to fetch')
  })
})
