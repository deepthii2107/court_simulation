import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CourtroomPage from './components/CourtroomPage'
import CaseFilesPage from './components/CaseFilesPage'
import ChatbotPage from './components/ChatbotPage'
import AboutPage from './components/AboutPage'
import LoginPage from './components/LoginPage'
import { INITIAL_CASE_FILES, INITIAL_CHATS } from './data/seedData'

const CASES_STORAGE_KEY = 'benchline_case_files_v1'
const CHATS_STORAGE_KEY = 'benchline_chats_v1'
const USER_STORAGE_KEY = 'benchline_user_v1'

function loadStored(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('courtroom')
  const [cases, setCases] = useState(() =>
    loadStored(CASES_STORAGE_KEY, INITIAL_CASE_FILES),
  )
  const [chats, setChats] = useState(() =>
    loadStored(CHATS_STORAGE_KEY, INITIAL_CHATS),
  )
  const [activeChatId, setActiveChatId] = useState(
    () => chats[0]?.id || INITIAL_CHATS[0].id,
  )
  const [userEmail, setUserEmail] = useState(() =>
    loadStored(USER_STORAGE_KEY, ''),
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(CASES_STORAGE_KEY, JSON.stringify(cases))
    } catch {
      // Ignore storage quota issues
    }
  }, [cases])

  useEffect(() => {
    try {
      window.localStorage.setItem(CHATS_STORAGE_KEY, JSON.stringify(chats))
    } catch {
      // Ignore storage quota issues
    }
  }, [chats])

  function handleSaveCase(newCase) {
    setCases((prev) => [newCase, ...prev])
  }

  function handleDeleteCase(caseId) {
    setCases((prev) => prev.filter((item) => item.id !== caseId))
  }

  function handleUpdateChats(nextChats, nextActiveId) {
    setChats(nextChats)
    if (nextActiveId) {
      setActiveChatId(nextActiveId)
    }
  }

  function handleLogin(email, rememberMe) {
    setUserEmail(email)
    if (rememberMe) {
      try {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(email))
      } catch {
        // Ignore storage errors
      }
    }
    setActiveTab('courtroom')
  }

  function handleLogout() {
    setUserEmail('')
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onNavigate={setActiveTab}
        userEmail={userEmail}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <div className="container">
          {activeTab === 'courtroom' && (
            <CourtroomPage onSaveCase={handleSaveCase} />
          )}
          {activeTab === 'cases' && (
            <CaseFilesPage cases={cases} onDeleteCase={handleDeleteCase} />
          )}
          {activeTab === 'chatbot' && (
            <ChatbotPage
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={setActiveChatId}
              onUpdateChats={handleUpdateChats}
            />
          )}
          {activeTab === 'about' && <AboutPage onNavigate={setActiveTab} />}
          {activeTab === 'login' && (
            <LoginPage onLogin={handleLogin} onNavigate={setActiveTab} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
