import { ArrowRight, Folder, MessageSquare, Scale } from 'lucide-react'

const FEATURES = [
  {
    num: '01',
    title: 'Run a mock hearing',
    desc: 'Present a case and see how the defense, prosecution, and judge respond.',
    icon: Scale,
    tab: 'courtroom',
  },
  {
    num: '02',
    title: 'Review past cases',
    desc: 'Return to case descriptions, supporting evidence, and hearing transcripts.',
    icon: Folder,
    tab: 'cases',
  },
  {
    num: '03',
    title: 'Study the Constitution',
    desc: 'Ask questions about the Indian Constitution and use source references to read further.',
    icon: MessageSquare,
    tab: 'chatbot',
  },
]

export default function AboutPage({ onNavigate }) {
  return (
    <div className="page-stack">
      <section className="card hero-card about-hero">
        <div className="about-hero-copy">
          <div className="eyebrow">04 / ABOUT BENCHLINE</div>
          <h1 className="serif-title hero-lg">
            Learn how legal arguments take shape.
          </h1>
          <p className="hero-desc">
            Benchline is a practice space for exploring how evidence, competing
            arguments, and constitutional principles come together in a hearing.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate('courtroom')}
          >
            <span>Explore the courtroom</span>
            <ArrowRight size={15} strokeWidth={2} />
          </button>
        </div>

        <div className="fig-card">
          <div className="fig-top">
            <span>BENCHLINE</span>
            <span>FIG. 01</span>
          </div>
          <div className="fig-center">
            <span className="section-glyph" aria-hidden="true">
              §
            </span>
          </div>
          <div className="fig-bottom">PRACTICE · REVIEW · STUDY</div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-header-row">
          <h2 className="section-heading">Three ways to learn</h2>
          <span className="eyebrow-muted">THE WORKSPACE</span>
        </div>

        <div className="three-col-grid">
          {FEATURES.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.num}
                type="button"
                className="card feature-card"
                onClick={() => onNavigate(item.tab)}
              >
                <div className="feature-top">
                  <Icon size={17} className="accent-icon" strokeWidth={1.7} />
                  <span className="mono-num">{item.num}</span>
                </div>
                <div className="feature-title">{item.title}</div>
                <p className="feature-desc">{item.desc}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="card disclaimer-banner">
        <span className="disclaimer-icon">
          <Scale size={16} strokeWidth={1.7} />
        </span>
        <div>
          <div className="disclaimer-title">Built for learning, not legal advice</div>
          <div className="disclaimer-sub">
            The hearings are fictional. If you have a real legal question, speak
            with a qualified professional.
          </div>
        </div>
      </section>
    </div>
  )
}
