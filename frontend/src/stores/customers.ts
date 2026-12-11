import { ref } from 'vue'
import { defineStore } from 'pinia'
import { CustomerApiError, customerService } from '@/services/customerService'
import type { Customer, CustomerFieldErrors, CustomerInput } from '@/types/customer'

export const useCustomerStore = defineStore('customers', () => {
  const customers = ref<Customer[]>([])
  const selectedCustomer = ref<Customer | null>(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const fieldErrors = ref<CustomerFieldErrors>({})
  let loadRequest = 0

  function clearError() {
    error.value = ''
    fieldErrors.value = {}
  }

  function setError(cause: unknown) {
    error.value = cause instanceof Error ? cause.message : 'Something went wrong. Please try again.'
    fieldErrors.value = cause instanceof CustomerApiError ? cause.fieldErrors : {}
  }

  async function loadCustomers() {
    const request = ++loadRequest
    loading.value = true
    clearError()
    try {
      const result = await customerService.list()
      if (request === loadRequest) customers.value = result
    } catch (cause) {
      if (request === loadRequest) setError(cause)
    } finally {
      if (request === loadRequest) loading.value = false
    }
  }

  async function loadCustomer(id: number) {
    const request = ++loadRequest
    selectedCustomer.value = null
    loading.value = true
    clearError()
    try {
      const result = await customerService.get(id)
      // A slower response from the previous route must not replace the current customer.
      if (request === loadRequest) selectedCustomer.value = result
    } catch (cause) {
      if (request === loadRequest) setError(cause)
    } finally {
      if (request === loadRequest) loading.value = false
    }
  }

  function prepareNewCustomer() {
    ++loadRequest
    loading.value = false
    selectedCustomer.value = null
    clearError()
  }

  async function saveCustomer(input: CustomerInput, id?: number): Promise<Customer | null> {
    if (saving.value) return null
    saving.value = true
    clearError()
    try {
      const customer = id === undefined
        ? await customerService.create(input)
        : await customerService.update(id, input)
      const index = customers.value.findIndex(item => item.id === customer.id)
      if (index === -1) customers.value.unshift(customer)
      else customers.value[index] = customer
      selectedCustomer.value = customer
      return customer
    } catch (cause) {
      setError(cause)
      return null
    } finally {
      saving.value = false
    }
  }

  async function deleteCustomer(id: number): Promise<boolean> {
    if (saving.value) return false
    saving.value = true
    clearError()
    try {
      await customerService.remove(id)
      customers.value = customers.value.filter(customer => customer.id !== id)
      if (selectedCustomer.value?.id === id) selectedCustomer.value = null
      return true
    } catch (cause) {
      setError(cause)
      return false
    } finally {
      saving.value = false
    }
  }

  return {
    customers, selectedCustomer, loading, saving, error, fieldErrors,
    loadCustomers, loadCustomer, prepareNewCustomer, saveCustomer, deleteCustomer, clearError,
  }
})
