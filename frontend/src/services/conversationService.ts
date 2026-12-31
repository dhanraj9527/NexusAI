
import { getAccessToken, handleUnauthorized } from './authService'

import type {
  ConversationListResponse,
  CreateConversationResponse,
  ConversationMessagesResponse,
  ChatRequest,
  ChatResponse,
} from '../types/conversation'

const API_BASE_URL = 'https://nexusai-4qn8.onrender.com'

function getAuthHeaders() {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Authentication required. Please log in again.')
  }

  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

// Handle expired or invalid authentication
function checkUnauthorized(response: Response): void {
  if (response.status === 401) {
    handleUnauthorized()
    throw new Error('Session expired. Please log in again.')
  }
}

// Get all conversations
export async function getConversations(): Promise<ConversationListResponse> {
  const response = await fetch(`${API_BASE_URL}/api/conversations`, {
    headers: getAuthHeaders(),
  })

  checkUnauthorized(response)

  if (!response.ok) {
    throw new Error(`Failed to load conversations: ${response.status}`)
  }

  return response.json()
}

// Create a new conversation
export async function createConversation(): Promise<CreateConversationResponse> {
  const response = await fetch(`${API_BASE_URL}/api/conversations`, {
    method: 'POST',
    headers: getAuthHeaders(),
  })

  checkUnauthorized(response)

  if (!response.ok) {
    throw new Error(`Failed to create conversation: ${response.status}`)
  }

  return response.json()
}

// Get messages for a conversation
export async function getConversationMessages(
  conversationId: string
): Promise<ConversationMessagesResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/conversations/${conversationId}/messages`,
    {
      headers: getAuthHeaders(),
    }
  )

  checkUnauthorized(response)

  if (!response.ok) {
    throw new Error(`Failed to load messages: ${response.status}`)
  }

  return response.json()
}

// Send a question to NexusAI
export async function sendChatMessage(
  request: ChatRequest
): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
  })

  checkUnauthorized(response)

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail || `Failed to send message: ${response.status}`
    )
  }

  return response.json()
}
