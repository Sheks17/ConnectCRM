import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import CustomerForm from '../CustomerForm.vue'
import type { CustomerFieldErrors, CustomerInput } from '@/types/customer'

let app: App | undefined
let container: HTMLDivElement
const input: CustomerInput = { firstName: ' Ada ', lastName: 'Lovelace', email: 'ADA@EXAMPLE.COM', phone: '', company: '', status: 'LEAD' }

function mountForm(options: { initialCustomer?: CustomerInput; saving?: boolean; fieldErrors?: CustomerFieldErrors } = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  const onSave = vi.fn()
  app = createApp(CustomerForm, { saving: false, fieldErrors: {}, ...options, onSave })
  app.mount(container)
  return onSave
}

afterEach(() => {
  app?.unmount()
  container?.remove()
})

describe('CustomerForm', () => {
  it('prevents invalid submissions and focuses the first error', async () => {
    const onSave = mountForm()
    container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()
    await nextTick()
    expect(onSave).not.toHaveBeenCalled()
    expect(container.textContent).toContain('First name is required.')
    expect(document.activeElement?.id).toBe('firstName')
  })

  it('emits normalized input without mutating the saved customer', async () => {
    const onSave = mountForm({ initialCustomer: input })
    container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await nextTick()
    expect(onSave).toHaveBeenCalledWith({ ...input, firstName: 'Ada', email: 'ada@example.com' })
    expect(input.firstName).toBe(' Ada ')
  })

  it('shows server validation errors while preserving field values', () => {
    mountForm({ initialCustomer: input, fieldErrors: { email: 'Already used' } })
    expect(container.textContent).toContain('Already used')
    expect(container.querySelector<HTMLInputElement>('#email')!.value).toBe(input.email)
    expect(container.querySelector('#email')!.getAttribute('aria-invalid')).toBe('true')
  })

  it('disables submissions while saving', () => {
    const onSave = mountForm({ initialCustomer: input, saving: true })
    container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(onSave).not.toHaveBeenCalled()
    expect(container.querySelector('fieldset')!.disabled).toBe(true)
    expect(container.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true)
  })
})
