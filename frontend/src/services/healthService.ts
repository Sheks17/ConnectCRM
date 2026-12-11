import type { HealthResponse } from '@/types/health'

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch('/api/health', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error('The backend is unavailable.')
  }

  const health: HealthResponse = await response.json()
  if (health.status !== 'UP') {
    throw new Error('The backend is not ready.')
  }

  return health
}
