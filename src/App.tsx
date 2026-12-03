import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { startPond } from './pond/scene'
import type { Point } from './pond/inhabitants'

export default function App() {
  const pond = useRef<HTMLElement>(null)
  const water = useRef<HTMLCanvasElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const greeting = useRef<HTMLHeadingElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const dropPeas = useRef<((point: Point) => void) | null>(null)
  const [menu, setMenu] = useState<Point | null>(null)

  useEffect(() => {
    if (!water.current || !surface.current || !overlay.current || !greeting.current) return
    const scene = startPond(water.current, surface.current, overlay.current, greeting.current)
    if (!scene) return
    dropPeas.current = scene.dropPeas
    return () => {
      dropPeas.current = null
      scene.dispose()
    }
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
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY })
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && menu) {
      event.preventDefault()
      setMenu(null)
      pond.current?.focus({ preventScroll: true })
    }
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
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
    <main ref={pond} className="pond" tabIndex={0} aria-label="Koi pond" onContextMenu={openMenu} onKeyDown={handleKey}>
      <canvas className="pond-layer" ref={water} aria-hidden="true" />
      <canvas className="pond-layer" ref={surface} aria-hidden="true" />
      <h1 ref={greeting}>hi, i'm dinesh.</h1>
      <canvas className="pond-layer pond-overlay" ref={overlay} aria-hidden="true" />
      {menu && (
        <button className="pond-menu" type="button" ref={menuButton} onClick={feed} onBlur={() => setMenu(null)}>
          <span className="pea-icon" aria-hidden="true" />
          Drop peas
        </button>
      )}
    </main>
  )
}
