import { customerStatuses, type CustomerFieldErrors, type CustomerInput } from '@/types/customer'

export function normalizeCustomer(input: CustomerInput): CustomerInput {
  return {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    company: input.company.trim(),
    status: input.status,
  }
}

export function validateCustomer(input: CustomerInput): CustomerFieldErrors {
  const customer = normalizeCustomer(input)
  const errors: CustomerFieldErrors = {}

  if (!customer.firstName) errors.firstName = 'First name is required.'
  else if (customer.firstName.length > 100) errors.firstName = 'First name must be 100 characters or fewer.'
  if (!customer.lastName) errors.lastName = 'Last name is required.'
  else if (customer.lastName.length > 100) errors.lastName = 'Last name must be 100 characters or fewer.'
  if (!customer.email) errors.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+$/.test(customer.email)) errors.email = 'Enter a valid email address.'
  else if (customer.email.length > 254) errors.email = 'Email must be 254 characters or fewer.'
  if (customer.phone.length > 40) errors.phone = 'Phone must be 40 characters or fewer.'
  if (customer.company.length > 200) errors.company = 'Company must be 200 characters or fewer.'
  if (!customerStatuses.includes(customer.status)) errors.status = 'Select a valid status.'

  return errors
}
