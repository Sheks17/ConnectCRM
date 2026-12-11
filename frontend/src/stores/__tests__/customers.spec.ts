import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { CustomerApiError, customerService } from '@/services/customerService'
import { useCustomerStore } from '../customers'
import type { Customer, CustomerInput } from '@/types/customer'

vi.mock('@/services/customerService', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/services/customerService')>()
  return { ...original, customerService: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() } }
})

const input: CustomerInput = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', phone: '', company: '', status: 'LEAD' }
const customer: Customer = { ...input, id: 1, createdAt: '2026-12-11T12:00:00Z' }

beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
})

describe('customer store', () => {
  it('loads customers and tracks progress', async () => {
    vi.mocked(customerService.list).mockResolvedValue([customer])
    const store = useCustomerStore()
    const pending = store.loadCustomers()
    expect(store.loading).toBe(true)
    await pending
    expect(store.customers).toEqual([customer])
    expect(store.loading).toBe(false)
  })

  it('recovers from a failed load on retry', async () => {
    vi.mocked(customerService.list).mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([customer])
    const store = useCustomerStore()
    await store.loadCustomers()
    expect(store.error).toBe('Offline')
    expect(store.loading).toBe(false)
    await store.loadCustomers()
    expect(store.error).toBe('')
    expect(store.customers).toEqual([customer])
  })

  it('adds a created record and prevents duplicate submissions', async () => {
    vi.mocked(customerService.create).mockResolvedValue(customer)
    const store = useCustomerStore()
    const pending = store.saveCustomer(input)
    expect(store.saving).toBe(true)
    expect(await store.saveCustomer(input)).toBeNull()
    expect(await pending).toEqual(customer)
    expect(customerService.create).toHaveBeenCalledTimes(1)
    expect(store.customers).toEqual([customer])
    expect(store.saving).toBe(false)
  })

  it('replaces an edited record instead of duplicating it', async () => {
    const updated: Customer = { ...customer, status: 'ACTIVE' }
    vi.mocked(customerService.update).mockResolvedValue(updated)
    const store = useCustomerStore()
    store.customers = [customer]
    await store.saveCustomer({ ...input, status: 'ACTIVE' }, 1)
    expect(store.customers).toEqual([updated])
    expect(store.selectedCustomer).toEqual(updated)
  })

  it('keeps data unchanged and exposes validation errors on failed save', async () => {
    vi.mocked(customerService.update).mockRejectedValue(new CustomerApiError('Conflict', { email: 'Already used' }))
    const store = useCustomerStore()
    store.customers = [customer]
    expect(await store.saveCustomer(input, 1)).toBeNull()
    expect(store.customers).toEqual([customer])
    expect(store.fieldErrors.email).toBe('Already used')
    expect(store.saving).toBe(false)
  })

  it('removes data only after a successful deletion', async () => {
    vi.mocked(customerService.remove).mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce()
    const store = useCustomerStore()
    store.customers = [customer]
    store.selectedCustomer = customer
    expect(await store.deleteCustomer(1)).toBe(false)
    expect(store.customers).toEqual([customer])
    expect(await store.deleteCustomer(1)).toBe(true)
    expect(store.customers).toEqual([])
    expect(store.selectedCustomer).toBeNull()
  })

  it('ignores stale responses when the selected route changes', async () => {
    let finishFirst!: (result: Customer) => void
    vi.mocked(customerService.get)
      .mockReturnValueOnce(new Promise(resolve => { finishFirst = resolve }))
      .mockResolvedValueOnce({ ...customer, id: 2 })
    const store = useCustomerStore()
    const first = store.loadCustomer(1)
    await store.loadCustomer(2)
    finishFirst(customer)
    await first
    expect(store.selectedCustomer?.id).toBe(2)
  })
})
