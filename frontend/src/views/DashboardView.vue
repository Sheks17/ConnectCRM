<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import ConnectionStatus from '@/components/ConnectionStatus.vue'
import { useConnectionStore } from '@/stores/connection'

const connection = useConnectionStore()
onMounted(() => connection.checkConnection())
</script>

<template>
  <p class="eyebrow">YOUR WORKSPACE</p>
  <h1>A place for better customer relationships.</h1>
  <p class="intro">Welcome to ConnectCRM. Your customer workspace starts here.</p>
  <ConnectionStatus />
  <section class="card empty-state" aria-labelledby="customers-title">
    <span class="empty-icon" aria-hidden="true">C</span>
    <h2 id="customers-title">Your customer relationships</h2>
    <p class="muted">
      Create customer records, keep contact details current, and track each customer's status.
    </p>
    <RouterLink to="/customers">Manage customers →</RouterLink>
  </section>
</template>
