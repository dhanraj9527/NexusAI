export interface Conversation {
  id: string
  title: string
  created_at: string
  updated_at: string
}

export interface ConversationListResponse {
  total_conversations: number
  conversations: Conversation[]
}

export interface CreateConversationResponse {
  message: string
  conversation: Conversation
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface ConversationMessagesResponse {
  conversation_id: string
  total_messages: number
  messages: ChatMessage[]
}

export interface ChatRequest {
  question: string
  conversation_id: string
  document_id?: string | null
  top_k?: number
}

export interface ChatSource {
  document_id: string
  filename: string
  chunk_index: number
  distance: number
}

export interface ChatResponse {
  conversation_id: string
  question: string
  answer: string
  user_message_id: string
  assistant_message_id: string
  total_sources: number
  sources: ChatSource[]
}