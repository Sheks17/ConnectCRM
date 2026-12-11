import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getHealth } from '@/services/healthService'
import type { ConnectionStatus } from '@/types/health'

export const useConnectionStore = defineStore('connection', () => {
  const status = ref<ConnectionStatus>('idle')

  async function checkConnection() {
    if (status.value === 'checking') return

    status.value = 'checking'
    try {
      await getHealth()
      status.value = 'connected'
    } catch {
      status.value = 'unavailable'
    }
  }

  return { status, checkConnection }
})
