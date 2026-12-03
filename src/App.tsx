import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { startPond } from './pond/scene'
import type { Point } from './pond/inhabitants'

type AboutPiece = {
  id: string
  label?: string
  heading?: string
  body: string
  align: 'left' | 'right' | 'center'
}

const aboutPieces: AboutPiece[] = [
  {
    id: 'intro',
    label: 'about me',
    heading: 'building small, thoughtful corners of the web.',
    body: "i'm a software engineer who loves crafting interfaces that feel alive — where code, motion, and quiet visual detail meet.",
    align: 'left',
  },
  {
    id: 'craft',
    label: 'craft',
    body: 'drawn to creative coding, shaders, and the tiny interactions that make a digital space feel tactile and human.',
    align: 'right',
  },
  {
    id: 'outside',
    label: 'away from the screen',
    body: 'usually out wandering trails, sketching half-formed ideas, tinkering with side projects, or hunting down good tea.',
    align: 'left',
  },
  {
    id: 'closing',
    heading: 'always curious, always making.',
    body: 'thanks for stopping by the pond and staying for the meadow.',
    align: 'center',
  },
]

export default function App() {
  const pond = useRef<HTMLElement>(null)
  const water = useRef<HTMLCanvasElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const greeting = useRef<HTMLHeadingElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const dropPeas = useRef<((point: Point) => void) | null>(null)
  const setSceneProgress = useRef<((value: number) => void) | null>(null)
  const [menu, setMenu] = useState<Point | null>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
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
      const transitionDistance = Math.max(window.innerHeight * 0.95, 420)
      const progress = Math.max(0, Math.min(1, window.scrollY / transitionDistance))
      setSceneProgress.current?.(progress)
      setScrollProgress(progress)
      if (progress >= 0.55) setMenu(null)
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
        style={{ '--meadow': scrollProgress } as CSSProperties}
      >
        <canvas className="pond-layer" ref={water} />
        <canvas className="pond-layer" ref={surface} />
        <canvas className="pond-layer pond-overlay" ref={overlay} />
      </div>

      <section className="hero">
        <h1 ref={greeting} style={{ opacity: Math.max(0, 1 - scrollProgress * 1.6) }}>
          hi, i&apos;m dinesh.
        </h1>
        <p className="scroll-hint" style={{ opacity: Math.max(0, 1 - scrollProgress * 4) }}>
          scroll down
        </p>
      </section>

      <section className="about" aria-label="About me">
        {aboutPieces.map(piece => (
          <article
            key={piece.id}
            data-piece-id={piece.id}
            className={`about-piece about-${piece.align}${visiblePieces[piece.id] ? ' is-visible' : ''}`}
          >
            {piece.label && <span className="about-label">{piece.label}</span>}
            {piece.heading && <h2>{piece.heading}</h2>}
            <p>{piece.body}</p>
          </article>
        ))}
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
