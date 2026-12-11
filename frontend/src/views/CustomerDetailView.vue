<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCustomerStore } from '@/stores/customers'
import { customerStatusLabels } from '@/types/customer'

const route = useRoute()
const router = useRouter()
const store = useCustomerStore()
const confirmingDelete = ref(false)

watch(() => route.params.id, () => {
  confirmingDelete.value = false
  void store.loadCustomer(Number(route.params.id))
}, { immediate: true })

async function deleteCustomer() {
  if (await store.deleteCustomer(Number(route.params.id))) await router.push('/customers')
}
</script>

<template>
  <RouterLink to="/customers">← All customers</RouterLink>
  <p v-if="store.loading" class="card" role="status">Loading customer…</p>
  <div v-if="store.error" class="card error-banner" role="alert">
    <p>{{ store.error }}</p>
    <button v-if="!store.selectedCustomer" class="secondary" @click="store.loadCustomer(Number(route.params.id))">Try again</button>
  </div>
  <template v-if="!store.loading && store.selectedCustomer">
    <div class="page-heading detail-heading">
      <div>
        <p class="eyebrow">CUSTOMER #{{ store.selectedCustomer.id }}</p>
        <h1>{{ store.selectedCustomer.firstName }} {{ store.selectedCustomer.lastName }}</h1>
        <span :class="['status-badge', store.selectedCustomer.status.toLowerCase()]">{{ customerStatusLabels[store.selectedCustomer.status] }}</span>
      </div>
      <RouterLink v-if="!store.saving" class="button" :to="`/customers/${store.selectedCustomer.id}/edit`">Edit customer</RouterLink>
    </div>
    <section class="card" aria-labelledby="details-title">
      <h2 id="details-title">Customer details</h2>
      <dl class="customer-details">
        <div><dt>Email</dt><dd>{{ store.selectedCustomer.email }}</dd></div>
        <div><dt>Phone</dt><dd>{{ store.selectedCustomer.phone || 'Not provided' }}</dd></div>
        <div><dt>Company</dt><dd>{{ store.selectedCustomer.company || 'Not provided' }}</dd></div>
        <div><dt>Created</dt><dd>{{ new Date(store.selectedCustomer.createdAt).toLocaleString() }}</dd></div>
      </dl>
    </section>
    <section v-if="confirmingDelete" class="card delete-confirmation" aria-labelledby="delete-title">
      <h2 id="delete-title">Delete {{ store.selectedCustomer.firstName }} {{ store.selectedCustomer.lastName }}?</h2>
      <p>This permanently removes the customer record. This action cannot be undone.</p>
      <div class="actions">
        <button class="danger" :disabled="store.saving" @click="deleteCustomer">{{ store.saving ? 'Deleting…' : 'Confirm delete' }}</button>
        <button class="secondary" :disabled="store.saving" @click="confirmingDelete = false">Keep customer</button>
      </div>
    </section>
    <button v-else class="danger delete-button" @click="confirmingDelete = true">Delete customer</button>
  </template>
</template>
