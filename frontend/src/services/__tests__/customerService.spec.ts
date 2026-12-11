import { afterEach, describe, expect, it, vi } from 'vitest'
import { CustomerApiError, customerService } from '../customerService'
import type { CustomerInput } from '@/types/customer'

const customer: CustomerInput = {
  firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', phone: '', company: '', status: 'LEAD',
}

afterEach(() => vi.unstubAllGlobals())

describe('customer service', () => {
  it('posts a JSON customer and returns the saved record', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...customer, id: 1 })))
    vi.stubGlobal('fetch', fetchMock)
    expect((await customerService.create(customer)).id).toBe(1)
    expect(fetchMock).toHaveBeenCalledWith('/api/customers', expect.objectContaining({
      method: 'POST', body: JSON.stringify(customer),
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    }))
  })

  it('uses the requested customer ID for updates', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...customer, id: 7 })))
    vi.stubGlobal('fetch', fetchMock)
    await customerService.update(7, customer)
    expect(fetchMock).toHaveBeenCalledWith('/api/customers/7', expect.objectContaining({ method: 'PUT' }))
  })

  it('accepts an empty 204 response when deleting', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(customerService.remove(7)).resolves.toBeUndefined()
    expect(fetchMock).toHaveBeenCalledWith('/api/customers/7', expect.objectContaining({ method: 'DELETE' }))
  })

  it('preserves server field errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      message: 'Email exists', fieldErrors: { email: 'Already used' },
    }), { status: 409 })))
    await expect(customerService.create(customer)).rejects.toMatchObject({ message: 'Email exists', fieldErrors: { email: 'Already used' } })
  })

  it('handles non-JSON server failures and network failures', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('Unavailable', { status: 502 }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch')))
    await expect(customerService.list()).rejects.toBeInstanceOf(CustomerApiError)
    await expect(customerService.list()).rejects.toThrow('Unable to reach the server')
  })
})
