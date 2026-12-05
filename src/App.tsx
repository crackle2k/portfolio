import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { startPond } from './pond/scene'
import type { Point } from './pond/inhabitants'
import { socialLinks } from './socialLinks'

type ProjectItem = {
  id: string
  title: string
  tag?: string
  description?: string
  stack?: string[]
  href?: string
}

const projects: ProjectItem[] = [
  {
    id: 'koi-pond',
    title: 'sunlit koi pond',
    tag: 'webgl · canvas 2d',
    description:
      'an interactive top-down pond with custom caustic shaders, steering-behavior koi, and scroll-driven world transitions.',
    stack: ['TypeScript', 'WebGL', 'Canvas 2D', 'React'],
  },
  { id: 'project-two', title: 'add text here' },
  { id: 'project-three', title: 'add text here' },
  { id: 'project-four', title: 'add text here' },
]

export default function App() {
  const pond = useRef<HTMLElement>(null)
  const projectsSection = useRef<HTMLElement>(null)
  const water = useRef<HTMLCanvasElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const greeting = useRef<HTMLHeadingElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const dropPeas = useRef<((point: Point) => void) | null>(null)
  const setSceneProgress = useRef<((meadow: number, night: number) => void) | null>(null)
  const [menu, setMenu] = useState<Point | null>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [nightProgress, setNightProgress] = useState(0)
  const [visiblePieces, setVisiblePieces] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!water.current || !surface.current || !overlay.current || !greeting.current) return
    const scene = startPond(water.current, surface.current, overlay.current, greeting.current)
    if (!scene) return
    dropPeas.current = scene.dropPeas
    setSceneProgress.current = scene.setProgress
    return () => {
      dropPeas.current = null
      setSceneProgress.current = null
      scene.dispose()
    }
  }, [])

  useEffect(() => {
    function updateScroll() {
      const vh = window.innerHeight || 800
      const transitionDistance = Math.max(vh * 0.95, 420)
      const meadow = Math.max(0, Math.min(1, window.scrollY / transitionDistance))

      let night = 0
      if (projectsSection.current) {
        const top = projectsSection.current.getBoundingClientRect().top
        const start = vh * 1.3
        const end = vh * 0.3
        night = Math.max(0, Math.min(1, (start - top) / Math.max(1, start - end)))
      }

      setSceneProgress.current?.(meadow, night)
      setScrollProgress(meadow)
      setNightProgress(night)
      if (meadow >= 0.55) setMenu(null)
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [])

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-piece-id]'))
    if (!nodes.length) return

    const observer = new IntersectionObserver(
      entries => {
        setVisiblePieces(prev => {
          let changed = false
          const next = { ...prev }
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).dataset.pieceId
            if (id && entry.isIntersecting && !next[id]) {
              next[id] = true
              changed = true
            }
          }
          return changed ? next : prev
        })
      },
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    )

    for (const node of nodes) observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!menu || !menuButton.current) return
    const button = menuButton.current
    button.style.left = `${Math.max(4, Math.min(menu.x, window.innerWidth - button.offsetWidth - 4))}px`
    button.style.top = `${Math.max(4, Math.min(menu.y, window.innerHeight - button.offsetHeight - 4))}px`
    button.focus({ preventScroll: true })

    function dismiss(event: PointerEvent) {
      if (!button.contains(event.target as Node)) setMenu(null)
    }
    window.addEventListener('pointerdown', dismiss)
    return () => window.removeEventListener('pointerdown', dismiss)
  }, [menu])

  function openMenu(event: MouseEvent<HTMLElement>) {
    if (scrollProgress >= 0.55) return
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY })
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && menu) {
      event.preventDefault()
      setMenu(null)
      pond.current?.focus({ preventScroll: true })
    }
    if ((event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) && scrollProgress < 0.55) {
      event.preventDefault()
      const bounds = event.currentTarget.getBoundingClientRect()
      setMenu({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 3 })
    }
  }

  function feed() {
    if (!menu) return
    dropPeas.current?.(menu)
    setMenu(null)
    pond.current?.focus({ preventScroll: true })
  }

  return (
    <main
      ref={pond}
      className="world"
      tabIndex={0}
      aria-label="Koi pond and meadow"
      onContextMenu={openMenu}
      onKeyDown={handleKey}
    >
      <div
        className="stage"
        aria-hidden="true"
        style={{ '--meadow': scrollProgress, '--night': nightProgress } as CSSProperties}
      >
        <canvas className="pond-layer" ref={water} />
        <canvas className="pond-layer" ref={surface} />
      </div>

      <canvas className="pond-layer pond-overlay" ref={overlay} aria-hidden="true" />

      <section className="hero">
        <h1 ref={greeting} style={{ opacity: Math.max(0, 1 - scrollProgress * 1.6) }}>
          hi, i&apos;m dinesh.
        </h1>
        <p className="scroll-hint" style={{ opacity: Math.max(0, 1 - scrollProgress * 4) }}>
          scroll down
        </p>
      </section>

      <div className="meadow">
        <section className="about" aria-labelledby="about-heading">
          <header>
            <h2 id="about-heading">about me</h2>
            <p>add text here</p>
          </header>

          <section className="about-entry">
            <h3 className="meadow-label">craft</h3>
            <p>add text here</p>
          </section>

          <section className="about-entry">
            <h3 className="meadow-label">away from the screen</h3>
            <p>add text here</p>
          </section>

          <footer className="about-entry">
            <p>add text here</p>
          </footer>
        </section>

        <aside className="socials" aria-labelledby="socials-heading">
          <h2 id="socials-heading">find me elsewhere</h2>
          <ul className="social-list" role="list">
            {socialLinks.map(({ name, href, mark: [width, height, , , paths] }) => {
              const label = (
                <span className="social-label">
                  <svg className="social-logo" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
                    {[paths].flat().map(path => <path key={path} d={path} />)}
                  </svg>
                  {name}
                </span>
              )

              return (
                <li key={name}>
                  {href ? (
                    <a href={href}>
                      {label}<span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="social-unlinked">
                      {label}<span aria-hidden="true">—</span>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </aside>
      </div>

      <section ref={projectsSection} className="projects" aria-label="Projects">
        <header
          data-piece-id="projects-header"
          className={`projects-header${visiblePieces['projects-header'] ? ' is-visible' : ''}`}
        >
          <span className="projects-label">after sundown</span>
          <h2>projects</h2>
          <p>add text here</p>
        </header>

        <div className="project-grid">
          {projects.map(project => {
            const cardBody = (
              <>
                {project.tag && <span className="project-tag">{project.tag}</span>}
                <h3>{project.title}</h3>
                {project.description && <p>{project.description}</p>}
                {project.stack && (
                  <ul className="project-stack">
                    {project.stack.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </>
            )

            return (
              <article
                key={project.id}
                data-piece-id={project.id}
                className={`project-card${visiblePieces[project.id] ? ' is-visible' : ''}`}
              >
                {project.href ? (
                  <a className="project-link" href={project.href} target="_blank" rel="noreferrer">
                    {cardBody}
                  </a>
                ) : (
                  cardBody
                )}
              </article>
            )
          })}
        </div>
      </section>

      {menu && (
        <button className="pond-menu" type="button" ref={menuButton} onClick={feed} onBlur={() => setMenu(null)}>
          <span className="pea-icon" aria-hidden="true" />
          Drop peas
        </button>
      )}
    </main>
  )
}
