export interface HealthResponse {
  status: string
}

export type ConnectionStatus = 'idle' | 'checking' | 'connected' | 'unavailable'
