import { createFishSchool, paintPads, type Point } from './inhabitants'
import { createWater, rippleCount } from './water'

const turn = Math.PI * 2
const rippleLife = 1.65

type Ripple = { x: number; y: number; started: number }

function paintRipples(
  ctx: CanvasRenderingContext2D,
  ripples: Ripple[],
  time: number,
  shortEdge: number,
  hasWater: boolean,
) {
  for (const ripple of ripples) {
    const age = time - ripple.started
    const radius = age * 0.42 * shortEdge
    const opacity = (1 - age / rippleLife) ** 2

    for (let ring = 0; ring < 3; ring++) {
      const size = radius - ring * shortEdge * 0.027
      if (size <= 0) continue

      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, size, 0, turn)
      ctx.lineWidth = ring === 0 ? 1.45 : 0.85
      ctx.strokeStyle = `rgba(255, 255, 240, ${opacity * (hasWater ? 0.46 : 0.78) / (1 + ring * 0.72)})`
      ctx.stroke()
      if (hasWater) continue

      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, size + 2, 0, turn)
      ctx.strokeStyle = `rgba(159, 131, 60, ${opacity * 0.19 / (1 + ring)})`
      ctx.stroke()
    }
  }
}

function paintGlints(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  for (let index = 1; index <= 40; index++) {
    const x = ((index * 0.618034) % 1) * width + Math.sin(time * 0.4 + index) * 7
    const y = ((index * 0.414214) % 1) * height + Math.cos(time * 0.25 + index) * 5
    const light = (0.5 + Math.sin(time * 1.05 + index * 1.76) * 0.5) ** 3
    ctx.beginPath()
    ctx.ellipse(x, y, 1.2 + (index % 3) * 1.3, 0.85, -0.1, 0, turn)
    ctx.fillStyle = `rgba(255, 255, 244, ${light * 0.74})`
    ctx.fill()
  }
}

export function startPond(waterCanvas: HTMLCanvasElement, surface: HTMLCanvasElement, heading: HTMLHeadingElement) {
  const ctx = surface.getContext('2d')
  if (!ctx) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const rippleUniforms = new Float32Array(rippleCount * 3)
  const ripples: Ripple[] = []
  const school = createFishSchool()
  let water = createWater(waterCanvas)
  let bounds: DOMRect
  let greeting: { top: number; bottom: number }
  let frame = 0
  let seconds = 0
  let previousTime = performance.now()
  let lastRipple: Ripple | undefined
  let pointer: Point | undefined

  function draw(timestamp: number) {
    if (!ctx) return
    const moving = !reducedMotion.matches
    const elapsed = moving ? Math.max(0, Math.min(0.05, (timestamp - previousTime) / 1000)) : 0
    seconds += elapsed
    previousTime = timestamp
    const { width, height } = bounds

    while (ripples.length && seconds - ripples[0].started >= rippleLife) ripples.shift()
    for (let index = 0; index < rippleCount; index++) {
      const ripple = ripples[index]
      rippleUniforms[index * 3] = ripple ? ripple.x / width : 0
      rippleUniforms[index * 3 + 1] = ripple ? 1 - ripple.y / height : 0
      rippleUniforms[index * 3 + 2] = ripple ? seconds - ripple.started : 12
    }

    water?.draw(seconds, rippleUniforms)
    ctx.clearRect(0, 0, width, height)
    paintGlints(ctx, width, height, seconds)
    school.draw(ctx, width, height, greeting, pointer, elapsed)
    paintRipples(ctx, ripples, seconds, Math.min(width, height), Boolean(water))
    paintPads(ctx, width, height, seconds)
    if (moving) frame = requestAnimationFrame(draw)
  }

  function redraw() {
    cancelAnimationFrame(frame)
    previousTime = performance.now()
    draw(previousTime)
  }

  function resize() {
    if (!ctx) return
    const nextBounds = surface.getBoundingClientRect()
    const { width, height } = nextBounds
    if (!width || !height) return
    bounds = nextBounds
    const textBounds = heading.getBoundingClientRect()
    greeting = { top: textBounds.top - bounds.top, bottom: textBounds.bottom - bounds.top }
    const scale = Math.min(window.devicePixelRatio || 1, 2, 3200 / Math.max(width, height))
    surface.width = Math.round(width * scale)
    surface.height = Math.round(height * scale)
    ctx.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0)
    water?.resize(width, height)
    ripples.length = 0
    lastRipple = undefined
    pointer = undefined
    school.resetPositions()
    redraw()
  }

  function disturb(event: PointerEvent) {
    if (reducedMotion.matches || !event.isPrimary) return

    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    pointer = { x, y }
    if (lastRipple && event.type !== 'pointerdown') {
      const elapsed = seconds - lastRipple.started
      if (elapsed < 0.14 || Math.hypot(x - lastRipple.x, y - lastRipple.y) < 26) return
    }

    lastRipple = { x, y, started: seconds }
    ripples.push(lastRipple)
    if (ripples.length > rippleCount) ripples.shift()
  }

  function updateMotion() {
    ripples.length = 0
    lastRipple = undefined
    pointer = undefined
    redraw()
  }

  function clearPointer() {
    pointer = undefined
  }

  function endPointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') clearPointer()
  }

  function leaveWindow(event: PointerEvent) {
    if (!event.relatedTarget) clearPointer()
  }

  function loseWater(event: Event) {
    event.preventDefault()
    water = null
    redraw()
  }

  function restoreWater() {
    water = createWater(waterCanvas)
    resize()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(surface)
  observer.observe(heading)
  reducedMotion.addEventListener('change', updateMotion)
  window.addEventListener('pointermove', disturb, { passive: true })
  window.addEventListener('pointerdown', disturb, { passive: true })
  window.addEventListener('pointerup', endPointer)
  window.addEventListener('pointercancel', clearPointer)
  window.addEventListener('pointerout', leaveWindow)
  window.addEventListener('blur', clearPointer)
  waterCanvas.addEventListener('webglcontextlost', loseWater)
  waterCanvas.addEventListener('webglcontextrestored', restoreWater)
  resize()

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    reducedMotion.removeEventListener('change', updateMotion)
    window.removeEventListener('pointermove', disturb)
    window.removeEventListener('pointerdown', disturb)
    window.removeEventListener('pointerup', endPointer)
    window.removeEventListener('pointercancel', clearPointer)
    window.removeEventListener('pointerout', leaveWindow)
    window.removeEventListener('blur', clearPointer)
    waterCanvas.removeEventListener('webglcontextlost', loseWater)
    waterCanvas.removeEventListener('webglcontextrestored', restoreWater)
    water?.dispose()
  }
}
