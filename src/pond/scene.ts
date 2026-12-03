import { createFishSchool, keepPeaReachable, paintPads, type Greeting, type Pea, type Point } from './inhabitants'
import { paintDarkAges } from './darkAges'
import { paintMeadow, paintSun } from './meadow'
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

function paintPeas(ctx: CanvasRenderingContext2D, peas: Pea[], moving: boolean) {
  peas.forEach(({ x, y, age, eaten, gulp }, index) => {
    if (eaten) return

    const fall = moving ? Math.max(0, 1 - age / 0.28) : 0
    const bob = moving ? Math.sin(age * 4 + index) * 0.7 : 0
    const swallow = Math.min(1, gulp / 0.5)
    const size = 1 - swallow * 0.65
    const top = y - 22 * fall + bob + swallow * 2.5
    ctx.save()
    ctx.globalAlpha = 1 - swallow * 0.85
    ctx.beginPath()
    ctx.ellipse(x + 1.5, y + 2, 4 * size, 2.7 * size, 0, 0, turn)
    ctx.fillStyle = '#63563045'
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x, top, 4 * size, 3.6 * size, -0.3, 0, turn)
    ctx.fillStyle = '#718b3c'
    ctx.strokeStyle = '#425731'
    ctx.lineWidth = 0.8 * size
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(x - 1 * size, top - 1.1 * size, 1.8 * size, 1 * size, -0.45, 0, turn)
    ctx.fillStyle = '#b9ce77'
    ctx.fill()
    ctx.restore()
  })
}

export function startPond(
  waterCanvas: HTMLCanvasElement,
  surface: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  heading: HTMLHeadingElement,
) {
  const ctx = surface.getContext('2d')
  const overlayCtx = overlay.getContext('2d')
  if (!ctx || !overlayCtx) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const rippleUniforms = new Float32Array(rippleCount * 3)
  const ripples: Ripple[] = []
  let peas: Pea[] = []
  const school = createFishSchool()
  let water = createWater(waterCanvas)
  let bounds: DOMRect
  let greeting: Greeting
  let frame = 0
  let seconds = 0
  let previousTime = performance.now()
  let lastRipple: Ripple | undefined
  let pointer: Point | undefined
  let progress = 0
  let night = 0

  function draw(timestamp: number) {
    if (!ctx || !overlayCtx) return
    const moving = !reducedMotion.matches
    const elapsed = Math.max(0, Math.min(0.05, (timestamp - previousTime) / 1000))
    if (moving) seconds += elapsed
    previousTime = timestamp
    const { width, height } = bounds

    for (const pea of peas) {
      pea.age += elapsed
      if (pea.age > 60) pea.eaten = true
    }
    while (ripples.length && seconds - ripples[0].started >= rippleLife) ripples.shift()
    for (let index = 0; index < rippleCount; index++) {
      const ripple = ripples[index]
      rippleUniforms[index * 3] = ripple ? ripple.x / width : 0
      rippleUniforms[index * 3 + 1] = ripple ? 1 - ripple.y / height : 0
      rippleUniforms[index * 3 + 2] = ripple ? seconds - ripple.started : 12
    }

    water?.draw(seconds, rippleUniforms, progress, night)
    ctx.clearRect(0, 0, width, height)
    overlayCtx.clearRect(0, 0, width, height)

    const pondAlpha = Math.max(0, 1 - progress * 1.45)
    if (pondAlpha > 0.01) {
      ctx.save()
      overlayCtx.save()
      ctx.globalAlpha = pondAlpha
      overlayCtx.globalAlpha = pondAlpha
      paintGlints(ctx, width, height, seconds)
      paintPeas(overlayCtx, peas, moving)
      school.draw(ctx, overlayCtx, width, height, greeting, pointer, elapsed, peas, moving)
      paintRipples(ctx, ripples, seconds, Math.min(width, height), Boolean(water))
      paintPads(ctx, width, height, seconds)
      overlayCtx.restore()
      ctx.restore()
    }

    paintMeadow(ctx, width, height, seconds, progress, night, pointer, moving)
    paintDarkAges(ctx, width, height, seconds, night, moving)
    paintSun(ctx, width, height, seconds, progress, night, moving)

    peas = peas.filter(pea => !pea.eaten)
    if (moving || peas.length) frame = requestAnimationFrame(draw)
  }

  function redraw() {
    cancelAnimationFrame(frame)
    previousTime = performance.now()
    draw(previousTime)
  }

  function resize() {
    if (!ctx || !overlayCtx) return
    const nextBounds = surface.getBoundingClientRect()
    const { width, height } = nextBounds
    if (!width || !height) return
    const oldBounds = bounds
    bounds = nextBounds
    const textBounds = heading.getBoundingClientRect()
    greeting = { top: textBounds.top - bounds.top, bottom: textBounds.bottom - bounds.top }
    if (oldBounds) {
      const textMid = (greeting.top + greeting.bottom) / 2
      for (const pea of peas) {
        const point = { x: pea.x * width / oldBounds.width, y: pea.y * height / oldBounds.height }
        Object.assign(pea, keepPeaReachable(point, width, height, greeting))
        pea.below = pea.y >= textMid
      }
    }
    const scale = Math.min(window.devicePixelRatio || 1, 2, 3200 / Math.max(width, height))
    surface.width = Math.round(width * scale)
    surface.height = Math.round(height * scale)
    overlay.width = surface.width
    overlay.height = surface.height
    const transform = surface.width / width
    ctx.setTransform(transform, 0, 0, surface.height / height, 0, 0)
    overlayCtx.setTransform(transform, 0, 0, surface.height / height, 0, 0)
    water?.resize(width, height)
    ripples.length = 0
    lastRipple = undefined
    pointer = undefined
    school.resetPositions()
    redraw()
  }

  function disturb(event: PointerEvent) {
    if (reducedMotion.matches || !event.isPrimary || !bounds) return

    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    pointer = { x, y }
    if (progress >= 0.65) return
    if (lastRipple && event.type !== 'pointerdown') {
      const elapsed = seconds - lastRipple.started
      if (elapsed < 0.14 || Math.hypot(x - lastRipple.x, y - lastRipple.y) < 26) return
    }

    lastRipple = addRipple({ x, y })
  }

  function addRipple(point: Point) {
    const ripple = { ...point, started: seconds }
    ripples.push(ripple)
    if (ripples.length > rippleCount) ripples.shift()
    return ripple
  }

  function dropPeas(point: Point) {
    if (!bounds) return
    const { left, top, width, height } = bounds
    const center = { x: point.x - left, y: point.y - top }
    const origin = keepPeaReachable(center, width, height, greeting)
    const count = 3 + Math.floor(Math.random() * 6)
    const spread = 18 + Math.random() * 24
    const dropped: Point[] = []
    const textMid = (greeting.top + greeting.bottom) / 2
    for (let i = 0; i < count; i++) {
      let position = origin
      for (let attempt = 0; attempt < 8; attempt++) {
        const angle = Math.random() * turn
        const distance = Math.sqrt(Math.random()) * spread
        const scatter = { x: origin.x + Math.cos(angle) * distance, y: origin.y + Math.sin(angle) * distance }
        position = keepPeaReachable(scatter, width, height, greeting)
        if (dropped.every(other => Math.hypot(position.x - other.x, position.y - other.y) >= 10)) break
      }
      dropped.push(position)
      peas.push({
        ...position,
        below: position.y >= textMid,
        age: -i * (0.03 + Math.random() * 0.03),
        eaten: false,
        gulp: 0,
      })
    }
    while (peas.length > 25) {
      const oldest = peas.shift()
      if (oldest) oldest.eaten = true
    }
    pointer = undefined
    if (!reducedMotion.matches) addRipple(origin)
    redraw()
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

  function dispose() {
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

  function setProgress(meadowValue: number, nightValue = 0) {
    const nextMeadow = Math.max(0, Math.min(1, meadowValue))
    const nextNight = Math.max(0, Math.min(1, nightValue))
    if (nextMeadow === progress && nextNight === night) return
    progress = nextMeadow
    night = nextNight
    if (reducedMotion.matches) redraw()
  }

  return { dispose, dropPeas, setProgress }
}
