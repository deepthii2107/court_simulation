import { useState } from 'react'
import { ArrowRight, ArrowUp, BookOpen, MessageSquare, Plus } from 'lucide-react'
import { askConstitutionQuestion } from '../api'
import { CHAT_SUGGESTIONS } from '../data/seedData'

function renderFormattedText(text) {
  const lines = text.split('\n').filter((line) => line.trim() !== '')
  return lines.map((line, idx) => {
    const trimmed = line.trim()
    const isBullet = /^[-*•]\s+/.test(trimmed)
    const cleanLine = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed

    // Render **bold** spans cleanly
    const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g).map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx}>{part.slice(2, -2)}</strong>
      }
      return part
    })

    if (isBullet) {
      return (
        <div key={idx} className="chat-bullet-row">
          <span className="chat-bullet-dot">•</span>
          <span>{parts}</span>
        </div>
      )
    }

    return (
      <p key={idx} className="chat-para">
        {parts}
      </p>
    )
  })
}

export default function ChatbotPage({ chats, activeChatId, onSelectChat, onUpdateChats }) {
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0]

  function handleNewChat() {
    const newChat = {
      id: `chat-${Date.now()}`,
      title: 'New constitutional query',
      messages: [],
    }
    onUpdateChats([newChat, ...chats], newChat.id)
    setErrorMsg('')
    setInput('')
  }

  async function sendQuestion(rawQuestion) {
    const question = rawQuestion.trim()
    if (!question || isSending || !activeChat) return

    setErrorMsg('')
    setInput('')
    setIsSending(true)

    const userMsg = { role: 'user', text: question }
    const updatedTitle =
      activeChat.messages.length === 0
        ? question.length > 34
          ? `${question.slice(0, 34).trim()}...`
          : question
        : activeChat.title

    const withUser = chats.map((c) =>
      c.id === activeChat.id
        ? { ...c, title: updatedTitle, messages: [...c.messages, userMsg] }
        : c,
    )
    onUpdateChats(withUser, activeChat.id)

    try {
      const data = await askConstitutionQuestion(question)
      const assistantMsg = {
        role: 'assistant',
        text: data?.answer || 'No response returned from the RAG service.',
        source: 'SOURCE · INDIAN CONSTITUTION RAG',
      }
      const withAnswer = withUser.map((c) =>
        c.id === activeChat.id
          ? { ...c, messages: [...c.messages, assistantMsg] }
          : c,
      )
      onUpdateChats(withAnswer, activeChat.id)
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Could not reach /ask endpoint. Make sure uvicorn is running on port 8000.',
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendQuestion(input)
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="eyebrow">03 / CONSTITUTIONAL STUDY</div>
        <h1 className="serif-title page-title">Constitution chat</h1>
        <p className="page-sub">
          Ask about the Indian Constitution, compare Articles, and find starting
          points in the text.
        </p>
      </div>

      <section className="card chat-shell">
        <aside className="chat-sidebar">
          <button
            type="button"
            className="btn-primary btn-full"
            onClick={handleNewChat}
          >
            <Plus size={15} strokeWidth={2.2} />
            <span>New chat</span>
          </button>

          <div className="sidebar-label">RECENT CHATS</div>

          <div className="recent-chats-list">
            {chats.map((chat) => (
              <button
                key={chat.id}
                type="button"
                className={`recent-chat-btn ${
                  chat.id === activeChat?.id ? 'is-active' : ''
                }`}
                onClick={() => onSelectChat(chat.id)}
              >
                <MessageSquare size={14} strokeWidth={1.7} />
                <span>{chat.title}</span>
              </button>
            ))}
          </div>

          <div className="sidebar-footer">
            <BookOpen size={14} className="accent-icon" />
            <span>Indian Constitution</span>
          </div>
        </aside>

        <div className="chat-main">
          <div className="chat-topbar">
            <div className="chat-thread-title">
              {activeChat?.title || 'Constitution study'}
            </div>
            <span className="pill-badge mono-pill">INDIAN CONSTITUTION</span>
          </div>

          <div className="chat-messages">
            {activeChat?.messages.length === 0 ? (
              <div className="chat-empty-state">
                Ask any question about Indian constitutional Articles,
                Fundamental Rights, or Directive Principles.
              </div>
            ) : (
              activeChat?.messages.map((msg, idx) =>
                msg.role === 'user' ? (
                  <div key={idx} className="chat-user-row">
                    <div className="chat-user-bubble">{msg.text}</div>
                  </div>
                ) : (
                  <div key={idx} className="chat-assistant-row">
                    <span className="guide-icon">
                      <BookOpen size={15} strokeWidth={1.8} />
                    </span>
                    <div className="guide-content">
                      <div className="guide-name">Constitution guide</div>
                      <div className="guide-text">
                        {renderFormattedText(msg.text)}
                      </div>
                      {msg.source && (
                        <span className="source-pill">{msg.source}</span>
                      )}
                    </div>
                  </div>
                ),
              )
            )}

            {isSending && (
              <div className="chat-assistant-row">
                <span className="guide-icon">
                  <BookOpen size={15} strokeWidth={1.8} />
                </span>
                <div className="guide-content">
                  <div className="guide-name">Constitution guide</div>
                  <div className="guide-thinking">
                    Searching Constitution passages...
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="chat-composer-area">
            <div className="suggestion-chips">
              {CHAT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip-btn"
                  onClick={() => sendQuestion(s)}
                  disabled={isSending}
                >
                  <span>{s}</span>
                  <ArrowRight size={12} />
                </button>
              ))}
            </div>

            {errorMsg && <div className="inline-alert">{errorMsg}</div>}

            <form className="composer-box" onSubmit={handleSubmit}>
              <input
                type="text"
                className="composer-input"
                placeholder="Ask a question about the Constitution..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isSending}
              />
              <button
                type="submit"
                className="composer-send-btn"
                disabled={isSending || !input.trim()}
                aria-label="Send question"
              >
                <ArrowUp size={15} strokeWidth={2.2} />
              </button>
            </form>

            <div className="composer-hint">
              For educational use. Check important answers against the original
              text.
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
