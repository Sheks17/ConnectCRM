<script setup lang="ts">
import { computed } from 'vue'
import { useConnectionStore } from '@/stores/connection'

const connection = useConnectionStore()
const message = computed(() => {
  switch (connection.status) {
    case 'connected': return 'Connected'
    case 'checking': return 'Checking connection…'
    case 'unavailable': return 'Connection unavailable'
    default: return 'Not checked yet'
  }
})
</script>

<template>
  <section class="card connection-card" aria-labelledby="connection-title">
    <div>
      <h2 id="connection-title">Workspace connection</h2>
      <p role="status" :class="['connection-status', connection.status]">{{ message }}</p>
      <p v-if="connection.status === 'unavailable'" class="muted">
        Start the database and backend using the README, then try again.
      </p>
    </div>
    <button :disabled="connection.status === 'checking'" @click="connection.checkConnection">
      {{ connection.status === 'checking' ? 'Checking…' : 'Check connection' }}
    </button>
  </section>
</template>
