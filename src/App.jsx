import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Scene from './scene/Scene.jsx'
import { content } from './content.js'
import { scrollState } from './scene/scrollState.js'

const SECTION_IDS = ['hero', 'stack', 'work', 'now', 'contact']

function canUseWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))
    )
  } catch (e) {
    return false
  }
}

class SceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    if (this.props.onFail) this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    io.observe(el)
    const fallback = setTimeout(() => setSeen(true), 1200)
    return () => {
      io.disconnect()
      clearTimeout(fallback)
    }
  }, [])
  return (
    <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function Preloader({ done, pct }) {
  return (
    <div className={`preloader ${done ? 'done' : ''}`}>
      <div className="pre-inner">
        <div className="pre-count">{String(pct).padStart(3, '0')}</div>
        <div className="pre-bar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <div className="pre-label">Assembling</div>
      </div>
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('ae-lang') === 'ar' ? 'ar' : 'en'
    } catch (e) {
      return 'en'
    }
  })
  const [fontsReady, setFontsReady] = useState(false)
  const [mode, setMode] = useState(() => {
    const reduced = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
    return reduced || !canUseWebGL() ? 'static' : '3d'
  })
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const [section, setSection] = useState(0)
  const [activeProject, setActiveProject] = useState('muyassir')
  const [hoverLayer, setHoverLayer] = useState(-1)

  const t = content[lang]
  const projects = t.work.projects
  const project = projects.find((p) => p.id === activeProject) || projects[0]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    scrollState.lang = lang
    try {
      localStorage.setItem('ae-lang', lang)
    } catch (e) {}
  }, [lang])

  useEffect(() => {
    let cancelled = false
    const fonts = document.fonts
    if (!fonts) {
      setFontsReady(true)
      return
    }
    Promise.all([
      fonts.load('700 100px "Space Grotesk"', 'AHMED ELROBY'),
      fonts.load('700 100px "IBM Plex Sans Arabic"', 'أحمد الروبي')
    ])
      .then(() => !cancelled && setFontsReady(true))
      .catch(() => !cancelled && setFontsReady(true))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      n = Math.min(100, n + Math.random() * 9 + 4)
      setPct(Math.floor(n))
      if (n >= 100) {
        clearInterval(id)
        setTimeout(() => setDone(true), 1500)
      }
    }, 55)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const compute = () => {
      const centers = SECTION_IDS.map((id) => {
        const el = document.getElementById(id)
        return el ? el.offsetTop + el.offsetHeight / 2 : 0
      })
      const y = window.scrollY + window.innerHeight / 2
      let f = 0
      if (y <= centers[0]) f = 0
      else if (y >= centers[centers.length - 1]) f = centers.length - 1
      else {
        for (let i = 0; i < centers.length - 1; i++) {
          if (y >= centers[i] && y <= centers[i + 1]) {
            f = i + (y - centers[i]) / Math.max(1, centers[i + 1] - centers[i])
            break
          }
        }
      }
      scrollState.f = f
      const idx = Math.round(f)
      setSection((prev) => (prev === idx ? prev : idx))
    }

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(compute)
    }
    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [lang])

  useEffect(() => {
    const onMove = (e) => {
      scrollState.mx = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.my = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const goTo = useCallback((id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const onSelect = useCallback((id) => setActiveProject(id), [])

  return (
    <div className={`app ${mode === 'static' ? 'no3d' : ''}`}>
      {mode === '3d' && fontsReady && (
        <SceneBoundary onFail={() => setMode('static')}>
          <Scene projects={projects} active={activeProject} onSelect={onSelect} onHoverLayer={setHoverLayer} />
        </SceneBoundary>
      )}

      <header className="top">
        <div className="mark">
          AE<span>.</span>
        </div>
        <nav className="nav" aria-label="Sections">
          {t.nav.map((label, i) => (
            <button
              key={label}
              className={`nav-link ${section === i ? 'on' : ''}`}
              onClick={() => goTo(SECTION_IDS[i])}
              aria-current={section === i ? 'true' : undefined}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="top-right">
          <button className="lang" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} aria-label="Switch language">
            {t.langLabel}
          </button>
        </div>
      </header>


      <main>
        <section className="sec sec-hero" id="hero">
          <div className="hero-kicker mono">
            <i />
            {t.kicker}
          </div>
          <div className="hero-bottom">
            <Reveal>
              <h1 className={mode === 'static' ? 'hero-name-static' : 'sr-only'}>{t.name}</h1>
              <p className="hero-role">{t.hero.role}</p>
              <p className="hero-line">{t.hero.line}</p>
            </Reveal>
            <Reveal delay={160} className="hero-right">
              <span className="pill">
                <span className="dot" />
                {t.hero.status}
              </span>
              <p className="mono dim">{t.hero.loc}</p>
            </Reveal>
          </div>
          <div className="scroll-cue">
            <span />
            {t.hero.scroll}
          </div>
        </section>

        <section className="sec sec-stack" id="stack">
          <div className="scrim" />
          <Reveal>
            <div className="head">
              <div className="head-top mono">
                {t.stack.fig}
                <i />
              </div>
              <h2 className="title">{t.stack.title}</h2>
              <p className="lede">{t.stack.lede}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="layers">
              {t.stack.layers.map((l, i) => (
                <div
                  key={l.n}
                  className={`layer ${hoverLayer === i ? 'on' : ''}`}
                  onMouseEnter={() => setHoverLayer(i)}
                  onMouseLeave={() => setHoverLayer(-1)}
                >
                  <span className="layer-n">{l.n}</span>
                  <span className="layer-name">{l.name}</span>
                  <span className="layer-note">{l.note}</span>
                  <ul className="layer-items">
                    {l.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        <section className="sec sec-work" id="work">
          <div className="scrim" />
          <Reveal>
            <div className="head">
              <div className="head-top mono">
                {t.work.fig}
                <i />
              </div>
              <h2 className="title">{t.work.title}</h2>
              <p className="lede">{t.work.lede}</p>
            </div>
          </Reveal>

          <div className="work-stage" />

          <Reveal delay={100}>
            <div className="work-bottom">
              <div className="tabs">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    className={`tab ${p.id === project.id ? 'on' : ''}`}
                    onClick={() => setActiveProject(p.id)}
                    onMouseEnter={() => setActiveProject(p.id)}
                  >
                    <span>{p.name}</span>
                    <span className="st">{p.status}</span>
                  </button>
                ))}
              </div>
              <div className="detail">
                <div className="detail-top">
                  <span className="detail-name">{project.name}</span>
                  <span className="detail-sub">{project.subtitle}</span>
                </div>
                <p className="detail-desc">{project.desc}</p>
                <div className="chips">
                  {project.stack.map((s) => (
                    <span className="chip" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
                {project.note && <p className="detail-note">{project.note}</p>}
                {project.links.length > 0 && (
                  <div className="links">
                    {project.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </section>

        <section className="sec sec-now" id="now">
          <div className="scrim" />
          <Reveal>
            <div className="head">
              <div className="head-top mono">
                {t.now.fig}
                <i />
              </div>
              <h2 className="title">{t.now.title}</h2>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="now-grid">
              <p className="now-body">{t.now.body}</p>
              <dl className="facts">
                {t.now.facts.map(([k, v]) => (
                  <div className="fact" key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </section>

        <section className="sec sec-contact" id="contact">
          <div className="scrim" />
          <Reveal>
            <div className="head" style={{ marginBottom: 26 }}>
              <div className="head-top mono">
                {t.contact.fig}
                <i />
              </div>
              <h2 className="title">{t.contact.title}</h2>
              <p className="lede">{t.contact.body}</p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="contact-inner">
              <a className="email" href={`mailto:${t.contact.email}`}>
                {t.contact.email}
              </a>
              <div className="contact-row">
                <div className="contact-links">
                  {t.contact.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  ))}
                </div>
                <span className="mono dim">{t.contact.cv}</span>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <div className="foot">
        <span>{t.contact.foot}</span>
        <span>© 2026</span>
      </div>

      <div className="vignette" />
      <div className="grain" />
      <Preloader done={done} pct={pct} />
    </div>
  )
}
