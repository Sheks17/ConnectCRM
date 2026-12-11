import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, type App } from 'vue'
import { createPinia } from 'pinia'
import { getHealth } from '@/services/healthService'
import ConnectionStatus from '../ConnectionStatus.vue'

vi.mock('@/services/healthService', () => ({ getHealth: vi.fn() }))
let app: App
let container: HTMLDivElement

beforeEach(() => {
  vi.resetAllMocks()
  container = document.createElement('div')
  document.body.appendChild(container)
  app = createApp(ConnectionStatus)
  app.use(createPinia())
  app.mount(container)
})

afterEach(() => {
  app.unmount()
  container.remove()
})

describe('ConnectionStatus', () => {
  it('checks the connection when the user clicks the button', async () => {
    vi.mocked(getHealth).mockResolvedValue({ status: 'UP' })
    container.querySelector('button')!.click()
    await vi.waitFor(() => {
      expect(container.querySelector('[role="status"]')!.textContent).toBe('Connected')
    })
  })

  it('shows recovery instructions after an error', async () => {
    vi.mocked(getHealth).mockRejectedValue(new Error('Offline'))
    container.querySelector('button')!.click()
    await vi.waitFor(() => {
      expect(container.querySelector('[role="status"]')!.textContent).toBe('Connection unavailable')
    })
    expect(container.textContent).toContain('Start the database and backend')
    expect(container.querySelector('button')!.disabled).toBe(false)
  })
})
