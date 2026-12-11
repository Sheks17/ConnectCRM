import type { Customer, CustomerFieldErrors, CustomerInput } from '@/types/customer'

export class CustomerApiError extends Error {
  constructor(message: string, public fieldErrors: CustomerFieldErrors = {}) {
    super(message)
  }
}

async function request<T>(path = '', options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/customers${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
      signal: AbortSignal.timeout(10000),
    })
  } catch {
    throw new CustomerApiError('Unable to reach the server. Check your connection and try again.')
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new CustomerApiError(
      body?.message ?? 'The request failed. Please try again.', body?.fieldErrors ?? {},
    )
  }

  if (response.status === 204) return undefined as T
  return response.json()
}

export const customerService = {
  list: () => request<Customer[]>(),
  get: (id: number) => request<Customer>(`/${id}`),
  create: (customer: CustomerInput) => request<Customer>('', { method: 'POST', body: JSON.stringify(customer) }),
  update: (id: number, customer: CustomerInput) => request<Customer>(`/${id}`, { method: 'PUT', body: JSON.stringify(customer) }),
  remove: (id: number) => request<void>(`/${id}`, { method: 'DELETE' }),
}
