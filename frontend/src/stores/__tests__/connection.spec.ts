import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { getHealth } from '@/services/healthService'
import { useConnectionStore } from '../connection'

vi.mock('@/services/healthService', () => ({ getHealth: vi.fn() }))

beforeEach(() => {
  setActivePinia(createPinia())
  vi.resetAllMocks()
})

describe('connection store', () => {
  it('shows progress and prevents overlapping checks', async () => {
    vi.mocked(getHealth).mockResolvedValue({ status: 'UP' })
    const store = useConnectionStore()
    const pendingCheck = store.checkConnection()
    expect(store.status).toBe('checking')

    await store.checkConnection()
    await pendingCheck

    expect(getHealth).toHaveBeenCalledTimes(1)
    expect(store.status).toBe('connected')
  })

  it('clears a previous success when a later check fails', async () => {
    vi.mocked(getHealth).mockResolvedValueOnce({ status: 'UP' }).mockRejectedValueOnce(new Error('Offline'))
    const store = useConnectionStore()

    await store.checkConnection()
    expect(store.status).toBe('connected')
    await store.checkConnection()
    expect(store.status).toBe('unavailable')
  })

  it('allows retrying after a connection failure', async () => {
    vi.mocked(getHealth).mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce({ status: 'UP' })
    const store = useConnectionStore()

    await store.checkConnection()
    expect(store.status).toBe('unavailable')
    await store.checkConnection()
    expect(store.status).toBe('connected')
  })
})
