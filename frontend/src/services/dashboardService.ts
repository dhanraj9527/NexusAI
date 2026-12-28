
import type { DashboardData } from '../types/dashboard'

const API_BASE_URL = 'http://127.0.0.1:8000'

export async function getDashboard(): Promise<DashboardData> {
  const response = await fetch(`${API_BASE_URL}/api/dashboard`)

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data')
  }

  const data: DashboardData = await response.json()

  return data
}
