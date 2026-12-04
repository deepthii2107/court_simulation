import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowRight,
  BookOpen,
  FileText,
  Play,
  Scale,
  Shield,
  X,
} from 'lucide-react'
import { runCourtroomSimulation } from '../api'
import { DEFAULT_CASE_SETUP, EXAMPLE_SESSION } from '../data/seedData'

function formatElapsed(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

function parseEvidenceLines(raw) {
  return raw
    .split('\n')
    .map((line) => line.replace(/^\s*[•\-*]\s*/, '').trim())
    .filter(Boolean)
}

function formatTranscriptFromResponse(data) {
  const items = []
  const history = Array.isArray(data?.debate_history) ? data.debate_history : []
  let sec = 8

  for (const turn of history) {
    const text = (turn?.argument || '').trim()
    if (!text) continue
    const speaker = (turn?.speaker || '').toLowerCase()
    const label =
      speaker === 'defense'
        ? 'Defense lawyer'
        : speaker === 'prosecution'
          ? 'Prosecution lawyer'
          : 'Judge'
    items.push({
      time: formatElapsed(sec),
      speaker,
      label,
      text,
    })
    sec += 11
  }

  if (data?.judge_opinion && data.judge_opinion.trim()) {
    items.push({
      time: formatElapsed(sec),
      speaker: 'judge',
      label: 'Judge',
      text: data.judge_opinion.trim(),
      isJudgment: true,
    })
  }

  return items
}

export default function CourtroomPage({ onSaveCase }) {
  const [caseDescription, setCaseDescription] = useState(
    DEFAULT_CASE_SETUP.caseDescription,
  )
  const [evidenceText, setEvidenceText] = useState(
    DEFAULT_CASE_SETUP.evidenceText,
  )
  const [session, setSession] = useState(EXAMPLE_SESSION)
  const [sessionMode, setSessionMode] = useState('example') // 'example' | 'running' | 'live'
  const [activeSpeaker, setActiveSpeaker] = useState('judge')
  const [elapsedSeconds, setElapsedSeconds] = useState(34)
  const [errorMsg, setErrorMsg] = useState('')
  const [selectedMaterial, setSelectedMaterial] = useState(null)

  useEffect(() => {
    if (sessionMode !== 'running') return undefined

    setElapsedSeconds(0)
    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)

    const speakers = ['defense', 'prosecution', 'judge']
    let idx = 0
    setActiveSpeaker(speakers[0])
    const speakerId = window.setInterval(() => {
      idx = (idx + 1) % speakers.length
      setActiveSpeaker(speakers[idx])
    }, 2400)

    return () => {
      window.clearInterval(timerId)
      window.clearInterval(speakerId)
    }
  }, [sessionMode])

  const evidenceItems = useMemo(() => {
    const list = session.evidence || []
    return list.map((item, index) => ({
      id: `exhibit-${index}`,
      title: item,
      badge: `EXHIBIT ${String.fromCharCode(65 + index)} · ${
        index === 0 ? 'RECORD' : index === 1 ? 'EVIDENCE' : 'REFERENCE'
      }`,
      isReference: item.toLowerCase().includes('article') || item.toLowerCase().includes('constitution'),
    }))
  }, [session.evidence])

  async function handleStartSimulation(e) {
    e.preventDefault()
    const trimmedCase = caseDescription.trim()
    if (!trimmedCase) {
      setErrorMsg('Please enter a case description before starting.')
      return
    }

    const parsedEvidence = parseEvidenceLines(evidenceText)
    setErrorMsg('')
    setSessionMode('running')
    setSelectedMaterial(null)

    const startedAt = Date.now()

    try {
      const data = await runCourtroomSimulation({
        case_description: trimmedCase,
        evidence: parsedEvidence,
      })

      const durationSec = Math.max(
        12,
        Math.round((Date.now() - startedAt) / 1000),
      )
      const transcript = formatTranscriptFromResponse(data)
      const savedCase = {
        id: `CF-${String(Math.floor(100 + Math.random() * 900))}`,
        title:
          trimmedCase.length > 56
            ? `${trimmedCase.slice(0, 56).trim()}...`
            : trimmedCase,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        caseDescription: data.case_description,
        evidence:
          data.evidence && data.evidence.length > 0
            ? data.evidence
            : ['Indian Constitution RAG context'],
        transcript,
        judgeOpinion: data.judge_opinion || '',
      }

      setSession(savedCase)
      setElapsedSeconds(durationSec)
      setActiveSpeaker('judge')
      setSessionMode('live')
      onSaveCase(savedCase)
    } catch (err) {
      setSessionMode('example')
      setActiveSpeaker('judge')
      setErrorMsg(
        err.message ||
          'Unable to reach the backend server. Ensure uvicorn is running on port 8000.',
      )
    }
  }

  const participants = [
    {
      id: 'defense',
      name: 'Defense lawyer',
      role: 'For the accused',
      icon: Shield,
    },
    {
      id: 'judge',
      name: 'Judge',
      role: 'Presiding',
      icon: Scale,
    },
    {
      id: 'prosecution',
      name: 'Prosecution lawyer',
      role: 'For the state',
      icon: FileText,
    },
  ]

  function getStatusLabel(participantId) {
    if (sessionMode === 'running') {
      return activeSpeaker === participantId ? 'Speaking' : 'Waiting'
    }
    if (participantId === 'judge') {
      return sessionMode === 'live' ? 'Verdict ready' : 'Speaking'
    }
    return sessionMode === 'live' ? 'Completed' : 'Waiting'
  }

  const sessionPillText =
    sessionMode === 'running'
      ? 'Simulation running'
      : sessionMode === 'live'
        ? 'Live simulation'
        : 'Example session'

  return (
    <div className="page-stack">
      {/* Hero Banner */}
      <section className="card hero-card courtroom-hero">
        <div>
          <div className="eyebrow">01 / SIMULATION WORKSPACE</div>
          <h1 className="serif-title hero-lg">The courtroom</h1>
          <p className="hero-desc">
            Run a mock hearing and follow each argument as it unfolds.
          </p>
        </div>

        <div className="courthouse-blueprint" aria-hidden="true">
          <svg viewBox="0 0 280 130" className="blueprint-svg">
            <defs>
              <pattern
                id="courtGrid"
                width="16"
                height="16"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 16 0 L 0 0 0 16"
                  fill="none"
                  stroke="rgba(125, 211, 252, 0.08)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="280" height="130" fill="url(#courtGrid)" />
            <polygon
              points="46,44 140,14 234,44"
              fill="rgba(125,211,252,0.04)"
              stroke="#67B7DC"
              strokeWidth="1.2"
            />
            <circle cx="140" cy="31" r="4.5" fill="none" stroke="#67B7DC" strokeWidth="1.1" />
            <rect x="42" y="44" width="196" height="7" fill="none" stroke="#67B7DC" strokeWidth="1.2" />
            {[62, 98, 134, 170, 206].map((x) => (
              <rect
                key={x}
                x={x}
                y="51"
                width="12"
                height="46"
                fill="none"
                stroke="#67B7DC"
                strokeWidth="1.1"
              />
            ))}
            <rect x="34" y="97" width="212" height="7" fill="none" stroke="#67B7DC" strokeWidth="1.2" />
            <rect x="26" y="104" width="228" height="8" fill="none" stroke="#67B7DC" strokeWidth="1.2" />
          </svg>
        </div>
      </section>

      {/* Main Two-Column Bench */}
      <section className="courtroom-grid">
        {/* Case Setup */}
        <form className="card panel-card setup-panel" onSubmit={handleStartSimulation}>
          <div className="eyebrow">01 / CASE SETUP</div>
          <h2 className="panel-title">Prepare your case</h2>
          <p className="panel-sub">
            Describe the dispute and add the facts or exhibits each side should
            consider.
          </p>

          <label className="field-label">
            <span>Case description</span>
            <textarea
              className="text-area case-input"
              rows={5}
              value={caseDescription}
              onChange={(e) => setCaseDescription(e.target.value)}
              placeholder="Describe the constitutional dispute, parties, and key facts..."
            />
            <span className="field-hint">
              Include the parties, dispute, and key events.
            </span>
          </label>

          <label className="field-label">
            <span>Evidence</span>
            <textarea
              className="text-area evidence-input"
              rows={4}
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="• Enter one exhibit or fact per line"
            />
            <span className="field-hint">
              Add exhibits, citations, or relevant facts.
            </span>
          </label>

          {errorMsg && <div className="inline-alert">{errorMsg}</div>}

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={sessionMode === 'running'}
          >
            <Play size={14} strokeWidth={2} />
            <span>
              {sessionMode === 'running'
                ? 'Running simulation...'
                : 'Start simulation'}
            </span>
          </button>
        </form>

        {/* Hearing & Transcript */}
        <div className="card panel-card hearing-panel">
          <div className="hearing-top">
            <div>
              <div className="eyebrow">02 / HEARING</div>
              <h2 className="panel-title">The bench</h2>
            </div>
            <span className="status-pill">
              <span className="status-dot" />
              {sessionPillText}
            </span>
          </div>

          <div className="participants-row">
            {participants.map((p) => {
              const Icon = p.icon
              const isActive = activeSpeaker === p.id
              const status = getStatusLabel(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`participant-card ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveSpeaker(p.id)}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.7}
                    className={isActive ? 'accent-icon' : 'muted-icon'}
                  />
                  <div className="participant-name">{p.name}</div>
                  <div className="participant-role">{p.role}</div>
                  <div className={`participant-status ${isActive ? 'is-speaking' : ''}`}>
                    {isActive && <span className="mini-dot" />}
                    <span>{status}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="transcript-box">
            <div className="transcript-header">
              <span className="transcript-title">
                <Activity size={14} className="accent-icon" />
                <span>Live transcript</span>
              </span>
              <span className="mono-timer">
                ELAPSED {formatElapsed(elapsedSeconds)}
              </span>
            </div>

            {sessionMode === 'running' ? (
              <div className="transcript-loading">
                <span className="pulse-dot" />
                <span>
                  Defense, prosecution, and judge are deliberating on the
                  constitutional record...
                </span>
              </div>
            ) : (
              <div className="transcript-list">
                {session.transcript.map((entry, idx) => {
                  const isHighlighted =
                    entry.speaker === activeSpeaker &&
                    (entry.isJudgment || idx === session.transcript.length - 1 || entry.speaker === 'judge')
                  return (
                    <div
                      key={`${entry.time}-${idx}`}
                      className={`transcript-row ${isHighlighted ? 'is-highlighted' : ''}`}
                    >
                      <span className="transcript-time">{entry.time}</span>
                      <div className="transcript-body">
                        <div
                          className={`transcript-speaker ${
                            entry.speaker === 'judge' ? 'is-judge' : ''
                          }`}
                        >
                          {entry.label}
                          {entry.isJudgment && (
                            <span className="verdict-tag">FINAL VERDICT</span>
                          )}
                        </div>
                        <div className="transcript-text">{entry.text}</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="panel-footer-note">
            The transcript follows the order in which participants speak.
          </div>
        </div>
      </section>

      {/* Bottom Case Materials */}
      <section className="card materials-card">
        <div className="materials-header">
          <div>
            <div className="eyebrow">03 / CASE MATERIALS</div>
            <h2 className="panel-title">Evidence retrieved</h2>
          </div>
          <span className="count-badge">{evidenceItems.length} ITEMS</span>
        </div>

        <div className="materials-grid">
          {evidenceItems.map((item) => {
            const Icon = item.isReference ? BookOpen : FileText
            const isSelected = selectedMaterial?.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`material-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() =>
                  setSelectedMaterial(isSelected ? null : item)
                }
              >
                <span className="material-icon">
                  <Icon size={15} strokeWidth={1.7} />
                </span>
                <div className="material-copy">
                  <div className="material-title">{item.title}</div>
                  <div className="material-meta">{item.badge}</div>
                </div>
                <ArrowRight size={14} className="muted-icon" />
              </button>
            )
          })}
        </div>

        {selectedMaterial && (
          <div className="material-preview">
            <div>
              <div className="eyebrow">{selectedMaterial.badge}</div>
              <p className="material-preview-text">{selectedMaterial.title}</p>
            </div>
            <button
              type="button"
              className="icon-close-btn"
              onClick={() => setSelectedMaterial(null)}
              aria-label="Close material preview"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
