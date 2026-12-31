
import { useEffect, useState, useRef } from 'react'
import {
  getConversations,
  createConversation,
  getConversationMessages,
  sendChatMessage,
} from '../services/conversationService'

import type {
  Conversation,
  ChatMessage,
} from '../types/conversation'

import './Assistant.css'

function Assistant() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [question, setQuestion] = useState('')

  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
  }, [messages, sending])

  useEffect(() => {
    loadConversations()
  }, [])

  async function loadConversations() {
    try {
      setLoading(true)
      setError('')

      const data = await getConversations()
      setConversations(data.conversations)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load conversations')
    } finally {
      setLoading(false)
    }
  }

  async function handleNewConversation() {
    try {
      setError('')

      const data = await createConversation()
      const newConversation = data.conversation

      setConversations(previous => [newConversation, ...previous])
      setActiveConversationId(newConversation.id)
      setMessages([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create conversation')
    }
  }

  async function handleSelectConversation(conversationId: string) {
    try {
      setError('')
      setActiveConversationId(conversationId)
      setMessages([])

      const data = await getConversationMessages(conversationId)
      setMessages(data.messages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages')
    }
  }

  async function handleSendMessage() {
    const trimmedQuestion = question.trim()

    if (trimmedQuestion.length < 3 || !activeConversationId || sending) {
      return
    }

    try {
      setSending(true)
      setError('')

      const response = await sendChatMessage({
        question: trimmedQuestion,
        conversation_id: activeConversationId,
        top_k: 5,
      })

      const now = new Date().toISOString()

      const userMessage: ChatMessage = {
        id: response.user_message_id,
        role: 'user',
        content: response.question,
        created_at: now,
      }

      const assistantMessage: ChatMessage = {
        id: response.assistant_message_id,
        role: 'assistant',
        content: response.answer,
        created_at: now,
      }

      setMessages(previous => [
        ...previous,
        userMessage,
        assistantMessage,
      ])

      setQuestion('')

      await loadConversations()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="assistant-page">
      <aside className="conversation-sidebar">
        <div className="conversation-heading">
          <h2>Conversations</h2>

          <button onClick={handleNewConversation}>
            New Chat
          </button>
        </div>

        {loading && <p>Loading conversations...</p>}

        {!loading && conversations.length === 0 && (
          <p className="conversation-empty">
            No conversations yet.
          </p>
        )}

        {conversations.map(conversation => (
          <button
            key={conversation.id}
            className={`conversation-item ${
              activeConversationId === conversation.id ? 'selected' : ''
            }`}
            onClick={() => handleSelectConversation(conversation.id)}
          >
            {conversation.title}
          </button>
        ))}
      </aside>

      <section className="chat-section">
        <div className="chat-header">
          <h2>AI Assistant</h2>
          <p>Ask questions about your uploaded documents.</p>
        </div>

        <div className="chat-messages">
          {!activeConversationId && (
            <div className="chat-empty">
              <h3>Welcome to NexusAI</h3>
              <p>Create a new conversation to start asking questions.</p>
            </div>
          )}

          {messages.map(message => (
            <div
              key={message.id}
              className={`chat-message ${message.role}`}
            >
              <strong>
                {message.role === 'user' ? 'You' : 'NexusAI'}
              </strong>

              <p>{message.content}</p>
            </div>
          ))}

          {sending && (
            <div className="chat-message assistant">
              <strong>NexusAI</strong>
              <p>Thinking...</p>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {error && <p className="assistant-error">{error}</p>}

        <div className="chat-input-area">
          <textarea
            value={question}
            onChange={event => setQuestion(event.target.value)}
            placeholder={
              activeConversationId
                ? 'Ask something about your documents...'
                : 'Create a new conversation first...'
            }
            disabled={!activeConversationId || sending}
            maxLength={2000}
          />

          <button
            onClick={handleSendMessage}
            disabled={
              !activeConversationId ||
              question.trim().length < 3 ||
              sending
            }
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default Assistant
