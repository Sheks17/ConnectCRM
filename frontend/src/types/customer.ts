export const customerStatuses = ['LEAD', 'ACTIVE', 'INACTIVE'] as const
export type CustomerStatus = typeof customerStatuses[number]
export const customerStatusLabels: Record<CustomerStatus, string> = {
  LEAD: 'Lead', ACTIVE: 'Active', INACTIVE: 'Inactive',
}

export interface CustomerInput {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  status: CustomerStatus
}

export interface Customer extends CustomerInput {
  id: number
  createdAt: string
}

export type CustomerFieldErrors = Partial<Record<keyof CustomerInput, string>>
