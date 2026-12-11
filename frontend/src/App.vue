<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import '@/assets/main.css'
</script>

<template>
  <header class="app-header">
    <RouterLink class="brand" to="/">Connect<span>CRM</span></RouterLink>
    <nav aria-label="Main navigation">
      <RouterLink to="/">Dashboard</RouterLink>
    </nav>
  </header>
  <main class="page">
    <RouterView />
  </main>
</template>
