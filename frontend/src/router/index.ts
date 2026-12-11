import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import CustomersView from '@/views/CustomersView.vue'
import CustomerDetailView from '@/views/CustomerDetailView.vue'
import CustomerFormView from '@/views/CustomerFormView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/customers', name: 'customers', component: CustomersView },
    { path: '/customers/new', name: 'customer-create', component: CustomerFormView },
    { path: '/customers/:id(\\d+)', name: 'customer-detail', component: CustomerDetailView },
    { path: '/customers/:id(\\d+)/edit', name: 'customer-edit', component: CustomerFormView },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

export default router
