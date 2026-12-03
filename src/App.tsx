import { useEffect, useRef } from 'react'
import { startPond } from './pond/scene'

export default function App() {
  const water = useRef<HTMLCanvasElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (water.current && surface.current) {
      return startPond(water.current, surface.current)
    }
  }, [])

  return (
    <main className="pond">
      <canvas className="pond-layer" ref={water} aria-hidden="true" />
      <canvas className="pond-layer" ref={surface} aria-hidden="true" />
      <h1>hi, i'm dinesh.</h1>
    </main>
  )
}
