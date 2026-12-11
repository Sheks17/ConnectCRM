<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import CustomerForm from '@/components/CustomerForm.vue'
import { useCustomerStore } from '@/stores/customers'
import type { CustomerInput } from '@/types/customer'

const route = useRoute()
const router = useRouter()
const store = useCustomerStore()
const isEditing = computed(() => route.name === 'customer-edit')
const returnPath = computed(() => isEditing.value ? `/customers/${route.params.id}` : '/customers')

function loadForm() {
  if (isEditing.value) void store.loadCustomer(Number(route.params.id))
  else store.prepareNewCustomer()
}
watch(() => route.fullPath, loadForm, { immediate: true })

async function save(customer: CustomerInput) {
  const result = await store.saveCustomer(customer, isEditing.value ? Number(route.params.id) : undefined)
  if (result) await router.push(`/customers/${result.id}`)
}
</script>

<template>
  <RouterLink :to="returnPath">← {{ isEditing ? 'Customer details' : 'All customers' }}</RouterLink>
  <h1 class="detail-heading">{{ isEditing ? 'Edit customer' : 'Add customer' }}</h1>
  <p v-if="store.loading" class="card" role="status">Loading customer…</p>
  <div v-if="store.error" class="card error-banner" role="alert">
    <p>{{ store.error }}</p>
    <button v-if="isEditing && !store.selectedCustomer" class="secondary" @click="loadForm">Try again</button>
  </div>
  <CustomerForm
    v-if="!store.loading && (!isEditing || store.selectedCustomer)"
    :key="route.fullPath"
    :initial-customer="isEditing ? store.selectedCustomer ?? undefined : undefined"
    :saving="store.saving"
    :field-errors="store.fieldErrors"
    @save="save"
    @cancel="router.push(returnPath)"
  />
</template>
