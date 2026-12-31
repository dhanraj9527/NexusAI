import { getAccessToken, handleUnauthorized } from './authService'
import type { DashboardData } from '../types/dashboard'

const API_BASE_URL = 'https://nexusai-4qn8.onrender.com'

export async function getDashboard(): Promise<DashboardData> {
  const token = getAccessToken()

  const response = await fetch(`${API_BASE_URL}/api/dashboard`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 401) {
    handleUnauthorized()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error('Failed to load dashboard statistics.')
  }

  return response.json()
}