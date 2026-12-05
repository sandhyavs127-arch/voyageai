
import { useState } from 'react'
import './App.css'
import Conversation from './Conversation'

function App() {
  const [listening, setListening] = useState(false)
  const [showConversation, setShowConversation] = useState(false)

  if (showConversation) {
    return (
      <Conversation
        onBack={() => {
          setShowConversation(false)
          setListening(false)
        }}
      />
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Voyage<span>AI</span></h2>
        <button className="language">🌐 English ▾</button>
      </nav>

      <main className="hero">
        <p className="tag">✦ YOUR PERSONAL AI TRAVEL ASSISTANT</p>

        <h1>
          Explore the world.<br />
          <span>We'll plan the journey.</span>
        </h1>

        <p className="description">
          Tell us where you want to go. Your AI travel companion
          will take care of the planning and create a journey
          that matches your style and budget.
        </p>

        <section className="voice-section">
          <p className="voice-prompt">
            YOUR JOURNEY STARTS WITH A CONVERSATION
          </p>

          <button
            className={`mic-button ${listening ? 'listening' : ''}`}
            onClick={() => {
              setListening(true)
              setShowConversation(true)
            }}
            aria-label="Start voice conversation"
          >
            <svg
              viewBox="0 0 24 24"
              className="mic-icon"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <path d="M12 17v5" />
              <path d="M8 22h8" />
            </svg>
          </button>

          <h2 className="voice-title">Talk to Voyage AI</h2>

          <p className="voice-subtitle">
            Tap the microphone and tell us where you want to go.
          </p>

          <p className="voice-hint">
            ✦ Speak naturally. Your AI travel companion is ready.
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>✦ VOYAGE AI — EXPLORE WITHOUT LIMITS ✦</p>
      </footer>
    </div>
  )
}

export default App
