import { useMemo, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Folder,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react'

export default function CaseFilesPage({ cases, onDeleteCase }) {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState(cases[0]?.id || null)

  const filteredCases = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cases
    return cases.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.caseDescription.toLowerCase().includes(q) ||
        c.evidence.some((e) => e.toLowerCase().includes(q)),
    )
  }, [cases, query])

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="eyebrow">02 / CASE ARCHIVE</div>
        <h1 className="serif-title page-title">Case files</h1>
        <p className="page-sub">
          Revisit previous simulations and review the evidence and transcript
          for each case.
        </p>
      </div>

      <div className="archive-toolbar">
        <div className="archive-count-row">
          <h2 className="section-heading">Case history</h2>
          <span className="pill-badge">
            {filteredCases.length}{' '}
            {filteredCases.length === 1 ? 'case' : 'cases'}
          </span>
        </div>

        <label className="search-box">
          <Search size={14} className="muted-icon" />
          <input
            type="search"
            placeholder="Search your cases"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      {filteredCases.length === 0 ? (
        <div className="card empty-archive">
          No matching case files found. Run a simulation in the Courtroom tab or
          clear your search filter.
        </div>
      ) : (
        <div className="cases-list">
          {filteredCases.map((item) => {
            const isOpen = expandedId === item.id
            return (
              <article key={item.id} className="card case-card">
                <div className="case-card-top">
                  <div className="case-ident">
                    <span className="case-folder-icon">
                      <Folder size={16} strokeWidth={1.7} />
                    </span>
                    <div>
                      <div className="case-id">{item.id}</div>
                      <h3 className="case-title">{item.title}</h3>
                      <p className="case-summary">{item.caseDescription}</p>
                    </div>
                  </div>

                  <div className="case-actions">
                    <span className="case-date">{item.date}</span>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() =>
                        setExpandedId(isOpen ? null : item.id)
                      }
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp size={14} />
                          <span>Hide details</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown size={14} />
                          <span>View details</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn-outline btn-danger-subtle"
                      onClick={() => onDeleteCase(item.id)}
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="case-details-grid">
                    <div className="detail-subcard">
                      <div className="detail-subhead">
                        <FileText size={14} className="muted-icon" />
                        <span>Evidence</span>
                      </div>
                      <ul className="evidence-list">
                        {item.evidence.map((ev, idx) => (
                          <li key={idx}>
                            <FileText size={13} className="muted-icon" />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="detail-subcard">
                      <div className="detail-subhead">
                        <MessageSquare size={14} className="muted-icon" />
                        <span>Transcript</span>
                      </div>
                      <div className="case-transcript-list">
                        {item.transcript.map((turn, idx) => (
                          <div key={idx} className="case-transcript-item">
                            <div className="case-turn-meta">
                              <span>{turn.time}</span>
                              <span>·</span>
                              <span
                                className={
                                  turn.speaker === 'judge'
                                    ? 'is-judge-text'
                                    : ''
                                }
                              >
                                {turn.label}
                              </span>
                            </div>
                            <p className="case-turn-text">{turn.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
