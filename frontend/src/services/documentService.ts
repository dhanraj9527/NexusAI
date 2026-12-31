import { getAccessToken, handleUnauthorized  } from './authService'
import type { DocumentListResponse } from '../types/dashboard'

const API_BASE_URL = 'https://nexusai-4qn8.onrender.com'

export async function getDocuments(): Promise<DocumentListResponse> {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Authentication required. Please log in again.')
  }

  const response = await fetch(`${API_BASE_URL}/api/documents`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (response.status === 401) {
    handleUnauthorized()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch documents: ${response.status}`)
  }

  return response.json()
}

export async function deleteDocument(documentId: string): Promise<void> {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Authentication required. Please log in again.')
  }

  const response = await fetch(
    `${API_BASE_URL}/api/documents/${documentId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (response.status === 401) {
    handleUnauthorized()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error(`Failed to delete document: ${response.status}`)
  }
}

export async function uploadDocument(file: File): Promise<void> {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Authentication required. Please log in again.')
  }

  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(
    `${API_BASE_URL}/api/documents/upload`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  )

  if (response.status === 401) {
    handleUnauthorized()
    throw new Error('Session expired. Please log in again.')
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail || `Upload failed: ${response.status}`
    )
  }

  await response.json()
}