import { describe, expect, it } from 'vitest'
import { normalizeCustomer, validateCustomer } from '../customerValidation'
import type { CustomerInput } from '@/types/customer'

const customer: CustomerInput = {
  firstName: ' Ada ', lastName: ' Lovelace ', email: ' ADA@EXAMPLE.COM ',
  phone: ' +1 555 0100 ', company: ' Engines ', status: 'LEAD',
}

describe('customer validation', () => {
  it('normalizes input without changing the original form', () => {
    expect(normalizeCustomer(customer)).toEqual({
      firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com',
      phone: '+1 555 0100', company: 'Engines', status: 'LEAD',
    })
    expect(customer.firstName).toBe(' Ada ')
    expect(validateCustomer(customer)).toEqual({})
  })

  it('requires names and email after trimming whitespace', () => {
    const errors = validateCustomer({ ...customer, firstName: ' ', lastName: '', email: '' })
    expect(Object.keys(errors)).toEqual(['firstName', 'lastName', 'email'])
  })

  it('rejects malformed email and oversized fields', () => {
    const errors = validateCustomer({ ...customer, email: 'bad email', firstName: 'a'.repeat(101), phone: '1'.repeat(41), company: 'a'.repeat(201) })
    expect(Object.keys(errors)).toEqual(['firstName', 'email', 'phone', 'company'])
  })

  it('allows optional phone and company to be empty', () => {
    expect(validateCustomer({ ...customer, phone: '', company: '' })).toEqual({})
  })
})
