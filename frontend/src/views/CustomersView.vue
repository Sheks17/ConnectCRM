<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCustomerStore } from '@/stores/customers'
import { customerStatusLabels } from '@/types/customer'

const store = useCustomerStore()
onMounted(() => store.loadCustomers())
</script>

<template>
  <div class="page-heading">
    <div>
      <p class="eyebrow">YOUR RELATIONSHIPS</p>
      <h1>Customers</h1>
      <p class="muted">Keep your customer details in one place.</p>
    </div>
    <RouterLink class="button" to="/customers/new">Add customer</RouterLink>
  </div>
  <p v-if="store.loading" class="card" role="status">Loading customers…</p>
  <div v-else-if="store.error" class="card error-banner" role="alert">
    <p>{{ store.error }}</p>
    <button class="secondary" @click="store.loadCustomers">Try again</button>
  </div>
  <section v-else-if="!store.customers.length" class="card empty-state">
    <h2>No customers yet</h2>
    <p class="muted">Add your first customer to start building your workspace.</p>
    <RouterLink to="/customers/new">Add your first customer</RouterLink>
  </section>
  <div v-else class="card table-container">
    <table>
      <caption class="sr-only">Customers, newest first</caption>
      <thead><tr><th scope="col">Name</th><th scope="col">Company</th><th scope="col">Email</th><th scope="col">Status</th></tr></thead>
      <tbody>
        <tr v-for="customer in store.customers" :key="customer.id">
          <td><RouterLink :to="`/customers/${customer.id}`">{{ customer.firstName }} {{ customer.lastName }}</RouterLink></td>
          <td>{{ customer.company || '—' }}</td>
          <td>{{ customer.email }}</td>
          <td><span :class="['status-badge', customer.status.toLowerCase()]">{{ customerStatusLabels[customer.status] }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
