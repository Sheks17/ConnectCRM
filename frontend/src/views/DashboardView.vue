<script setup lang="ts">
import { onMounted } from 'vue'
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
    <h2 id="customers-title">Ready for your first customer feature</h2>
    <p class="muted">
      This initial version sets up the workspace. Customer management will be added next.
    </p>
  </section>
</template>
