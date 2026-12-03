const turn = Math.PI * 2

type Fish = {
  x: number
  y: number
  roamX: number
  roamY: number
  rate: number
  phase: number
  size: number
  colors: string[]
}

const fish: Fish[] = [
  { x: 0.27, y: 0.29, roamX: 0.15, roamY: 0.13, rate: 0.24, phase: 1.0, size: 1.13, colors: ['#dd572c', '#e48446', '#a83b22'] },
  { x: 0.73, y: 0.25, roamX: 0.15, roamY: 0.14, rate: -0.27, phase: 2.4, size: 0.84, colors: ['#d79a2d', '#e9b445', '#a56830'] },
  { x: 0.72, y: 0.71, roamX: 0.17, roamY: 0.12, rate: 0.25, phase: 0.95, size: 1.18, colors: ['#ba492b', '#e48750', '#34332a'] },
  { x: 0.25, y: 0.72, roamX: 0.17, roamY: 0.14, rate: -0.21, phase: 2.1, size: 0.92, colors: ['#bd4a32', '#dc6b49', '#b75633'] },
  { x: 0.48, y: 0.84, roamX: 0.15, roamY: 0.06, rate: 0.34, phase: 3.8, size: 0.68, colors: ['#d3943e', '#f1c16a', '#bc7933'] },
  { x: 0.71, y: 0.48, roamX: 0.20, roamY: 0.16, rate: -0.18, phase: 5.7, size: 0.74, colors: ['#777360', '#53554a', '#d97643'] },
]

function drawFish(ctx: CanvasRenderingContext2D, colors: string[], swim: number) {
  const bend = Math.sin(swim) * 8
  const tail = Math.sin(swim - 0.8) * 16
  const flank = ctx.createLinearGradient(0, -13, 0, 14)
  flank.addColorStop(0, '#c7ad79')
  flank.addColorStop(0.28, '#f8ecc7')
  flank.addColorStop(0.55, '#fff8e6')
  flank.addColorStop(1, '#cdb789')
  const fin = ctx.createLinearGradient(-10, 0, 63, 0)
  fin.addColorStop(0, 'rgba(179, 133, 81, 0.86)')
  fin.addColorStop(1, 'rgba(255, 242, 197, 0.74)')

  ctx.fillStyle = fin
  ctx.strokeStyle = 'rgba(121, 91, 52, 0.24)'
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(31, bend)
  ctx.bezierCurveTo(43, bend - 3, 51, tail - 10, 62, tail - 13)
  ctx.quadraticCurveTo(62, tail - 5, 54, tail)
  ctx.quadraticCurveTo(63, tail + 5, 61, tail + 13)
  ctx.bezierCurveTo(49, tail + 10, 43, bend + 4, 31, bend + 2)
  ctx.fill()
  ctx.stroke()

  for (const side of [-1, 1]) {
    const paddle = Math.sin(swim + side * 0.9) * 4
    ctx.save()
    ctx.scale(1, side)
    ctx.beginPath()
    ctx.moveTo(-17, 8)
    ctx.bezierCurveTo(-13, 19 + paddle, 0, 27 + paddle, 10, 24 + paddle)
    ctx.bezierCurveTo(8, 18, 4, 12, -4, 8)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  const body = new Path2D()
  body.moveTo(-36, 0)
  body.bezierCurveTo(-36, -10, -23, -14, -7, -13)
  body.bezierCurveTo(13, -12, 23, bend - 6, 39, bend - 2)
  body.quadraticCurveTo(42, bend, 39, bend + 2)
  body.bezierCurveTo(23, bend + 7, 11, 13, -8, 13)
  body.bezierCurveTo(-26, 13, -36, 8, -36, 0)

  ctx.fillStyle = flank
  ctx.fill(body)
  ctx.save()
  ctx.clip(body)

  const marks = [
    { x: -21, y: -4, width: 13, height: 9, angle: -0.29 },
    { x: -2, y: 6, width: 12, height: 8, angle: 0.3 },
    { x: 19, y: bend * 0.55 - 4, width: 12, height: 7, angle: -0.17 },
  ]
  marks.forEach(({ x, y, width, height, angle }, index) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(width, height)
    ctx.beginPath()
    ctx.moveTo(-1.0, -0.12)
    ctx.bezierCurveTo(-1.05, -0.64, -0.67, -0.9, -0.32, -0.73)
    ctx.bezierCurveTo(0.15, -1.1, 1.1, -0.7, 0.89, -0.16)
    ctx.bezierCurveTo(1.26, 0.22, 0.46, 0.96, 0.07, 0.73)
    ctx.bezierCurveTo(-0.43, 1.11, -1.12, 0.59, -1.0, -0.12)
    ctx.fillStyle = colors[index]
    ctx.globalAlpha = 0.91
    ctx.fill()
    ctx.restore()
  })

  ctx.strokeStyle = 'rgba(255, 252, 224, 0.30)'
  ctx.lineWidth = 0.85
  for (let row = -2; row <= 2; row++) {
    for (let column = 0; column < 8; column++) {
      const x = -17 + column * 6 + (row % 2) * 3
      const y = row * 4 + Math.max(x, 0) * bend / 39
      ctx.beginPath()
      ctx.arc(x, y, 3.5, -0.65, 0.66)
      ctx.stroke()
    }
  }
  ctx.beginPath()
  ctx.moveTo(-12, -2)
  ctx.bezierCurveTo(2, -3, 21, bend * 0.65 - 2, 31, bend - 1.5)
  ctx.strokeStyle = 'rgba(255, 250, 219, 0.65)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()

  ctx.strokeStyle = 'rgba(112, 83, 50, 0.27)'
  ctx.lineWidth = 0.75
  ctx.stroke(body)
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#40392a'
    ctx.beginPath()
    ctx.ellipse(-28, side * 7, 1.65, 1.3, side * 0.3, 0, turn)
    ctx.fill()
    ctx.fillStyle = '#fff6dc'
    ctx.fillRect(-29, side * 7 - 0.5, 0.75, 0.65)
  }
}

export type Point = { x: number; y: number }
export type Greeting = { top: number; bottom: number }
export type Pea = Point & { age: number; below: boolean; eaten: boolean; gulp: number }

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const largestFish = Math.max(...fish.map(({ size }) => size))

function fishScale(width: number, height: number, greeting: Greeting, size: number) {
  const usualScale = clamp(Math.min(width, height) / 585, 0.66, 1.52) * size
  return Math.max(0, Math.min(usualScale, (Math.min(greeting.top, height - greeting.bottom) - 8) / 162))
}

function pondBounds(width: number, height: number, scale: number) {
  // Leave room for the entire fish, including the tail at full extension.
  const radius = 75 * scale
  const margin = Math.min(width * 0.27, radius * 0.7)
  return {
    left: margin,
    right: width - margin,
    top: radius,
    bottom: height - radius,
  }
}

function swimmingBounds(width: number, height: number, greeting: Greeting, below: boolean, scale: number) {
  const bounds = pondBounds(width, height, scale)
  const radius = 75 * scale
  return {
    ...bounds,
    top: below ? greeting.bottom + 8 + radius : bounds.top,
    bottom: below ? bounds.bottom : greeting.top - 8 - radius,
  }
}

export function keepPeaReachable(point: Point, width: number, height: number, greeting: Greeting) {
  const bounds = pondBounds(width, height, fishScale(width, height, greeting, largestFish))
  return {
    x: clamp(point.x, bounds.left, bounds.right),
    y: clamp(point.y, bounds.top, bounds.bottom),
  }
}

function moveTowards(from: Point, to: Point, maxStep: number): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const distance = Math.hypot(dx, dy)
  if (distance <= maxStep) return to
  return { x: from.x + dx * maxStep / distance, y: from.y + dy * maxStep / distance }
}

function turnTowards(heading: number, dx: number, dy: number, elapsed: number, turnRate: number) {
  if (Math.hypot(dx, dy) <= 0.01) return heading
  const angle = Math.atan2(dy, dx) - heading
  const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
  const eased = turn * (1 - Math.exp(-elapsed * 5))
  return heading + clamp(eased, -turnRate * elapsed, turnRate * elapsed)
}

const fishFrames = 48
const fishCols = 8
const fishSpriteScale = 1.5
const fishBox = { x: -40, y: -34, width: 108, height: 68 }
const fishCell = { width: Math.round(fishBox.width * fishSpriteScale), height: Math.round(fishBox.height * fishSpriteScale) }

function createSpriteCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  return ctx ? { canvas, ctx } : null
}

function bakeFishSheet(colors: string[]) {
  const rows = Math.ceil(fishFrames / fishCols)
  const sprite = createSpriteCanvas(fishCols * fishCell.width, rows * fishCell.height)
  if (!sprite) return null

  const { canvas, ctx } = sprite
  for (let frame = 0; frame < fishFrames; frame++) {
    const col = frame % fishCols
    const row = Math.floor(frame / fishCols)
    const swim = (frame / fishFrames) * turn
    ctx.save()
    ctx.translate(col * fishCell.width - fishBox.x * fishSpriteScale, row * fishCell.height - fishBox.y * fishSpriteScale)
    ctx.scale(fishSpriteScale, fishSpriteScale)
    drawFish(ctx, colors, swim)
    ctx.restore()
  }
  return canvas
}

function bakeShadowSprite() {
  const sprite = createSpriteCanvas(110, 36)
  if (!sprite) return null

  const { canvas, ctx } = sprite
  ctx.translate(55, 18)
  ctx.scale(55, 18)
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  shadow.addColorStop(0, 'rgba(101, 73, 29, 0.23)')
  shadow.addColorStop(1, 'rgba(101, 73, 29, 0)')
  ctx.fillStyle = shadow
  ctx.fillRect(-1, -1, 2, 2)
  return canvas
}

function paintFish(
  ctx: CanvasRenderingContext2D,
  position: Point,
  direction: number,
  scale: number,
  colors: string[],
  swim: number,
  sheet: HTMLCanvasElement | null,
  shadowSprite: HTMLCanvasElement | null,
) {
  ctx.save()
  ctx.translate(position.x + 6 * scale, position.y + 10 * scale)
  ctx.rotate(direction)
  if (shadowSprite) {
    ctx.drawImage(shadowSprite, -55 * scale, -18 * scale, 110 * scale, 36 * scale)
  } else {
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shadow.addColorStop(0, 'rgba(101, 73, 29, 0.23)')
    shadow.addColorStop(1, 'rgba(101, 73, 29, 0)')
    ctx.scale(55 * scale, 18 * scale)
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
  }
  ctx.restore()

  ctx.save()
  ctx.translate(position.x, position.y)
  ctx.rotate(direction)
  if (sheet) {
    const phase = ((swim % turn) + turn) % turn
    const frame = Math.round((phase / turn) * fishFrames) % fishFrames
    const sx = (frame % fishCols) * fishCell.width
    const sy = Math.floor(frame / fishCols) * fishCell.height
    ctx.drawImage(
      sheet,
      sx,
      sy,
      fishCell.width,
      fishCell.height,
      fishBox.x * scale,
      fishBox.y * scale,
      fishBox.width * scale,
      fishBox.height * scale,
    )
  } else {
    ctx.scale(scale, scale)
    drawFish(ctx, colors, swim)
  }
  ctx.restore()
}

export function createFishSchool() {
  const shadowSprite = bakeShadowSprite()
  const school = fish.map((fish, index) => ({
    fish,
    sheet: bakeFishSheet(fish.colors),
    angle: fish.phase,
    swim: index * 1.7,
    heading: 0,
    speed: 0,
    position: undefined as Point | undefined,
    offset: { x: 0, y: 0 },
    target: undefined as Pea | undefined,
    returning: false,
  }))

  return {
    resetPositions() {
      for (const koi of school) {
        koi.position = undefined
        koi.speed = 0
        koi.offset = { x: 0, y: 0 }
        koi.target = undefined
        koi.returning = false
      }
    },
    draw(
      ctx: CanvasRenderingContext2D,
      overlayCtx: CanvasRenderingContext2D,
      width: number,
      height: number,
      greeting: Greeting,
      pointer: Point | undefined,
      elapsed: number,
      peas: Pea[] = [],
      ambient = true,
    ) {
      const claimed = new Set<Pea>()
      for (const { target } of school) {
        if (target && !target.eaten) claimed.add(target)
      }
      for (const koi of school) {
        const { fish, position } = koi
        const scale = fishScale(width, height, greeting, fish.size)
        if (scale <= 0) continue

        const below = fish.y > 0.5
        const { left, right, top, bottom } = swimmingBounds(width, height, greeting, below, scale)
        const verticalRoam = Math.min(fish.roamY * height, (bottom - top) * 0.43)
        const centerY = clamp(fish.y * height, top + verticalRoam, bottom - verticalRoam)

        if (koi.target?.eaten) koi.target = undefined
        if (!koi.target && position) {
          let closest = Infinity
          for (const pea of peas) {
            if (pea.below !== below || pea.age < 0.3 || pea.eaten || claimed.has(pea)) continue
            const distance = Math.hypot(pea.x - position.x, pea.y - position.y)
            if (distance < closest) {
              koi.target = pea
              closest = distance
            }
          }
          if (koi.target) claimed.add(koi.target)
        }
        const target = koi.target
        const driftTime = ambient ? elapsed : 0
        const awayX = position && pointer ? position.x - pointer.x : 0
        const awayY = position && pointer ? position.y - pointer.y : 0
        const distance = Math.hypot(awayX, awayY)
        const range = 86 + 35 * scale
        const proximity = position && pointer ? 1 - clamp(distance / range, 0, 1) : 0
        const retreat = proximity * proximity * (3 - 2 * proximity)
        const orbitSpeed = (1 - retreat * 0.87) * (koi.returning ? 0.45 : 1)
        koi.angle += driftTime * fish.rate * orbitSpeed
        const gulping = Boolean(target && target.gulp > 0)
        koi.swim += driftTime * (gulping ? 2.5 : target ? 3.3 : 4 - retreat * 1.3)

        const drift = retreat * (65 + 25 * scale)
        const goalX = awayX / Math.max(distance, 1) * drift
        const goalY = awayY / Math.max(distance, 1) * drift
        const easing = 1 - Math.exp(-driftTime * 2)
        koi.offset.x += clamp((goalX - koi.offset.x) * easing, -31 * driftTime, 31 * driftTime)
        koi.offset.y += clamp((goalY - koi.offset.y) * easing, -31 * driftTime, 31 * driftTime)

        const horizontalRoam = Math.min(fish.roamX * width, (right - left) / 2)
        const centerX = clamp(fish.x * width, left + horizontalRoam, right - horizontalRoam)
        const orbit = {
          x: clamp(centerX + horizontalRoam * Math.cos(koi.angle) + koi.offset.x, left, right),
          y: clamp(centerY + verticalRoam * Math.sin(koi.angle) + koi.offset.y, top, bottom),
        }
        let next = orbit
        if (position && target) {
          const dx = target.x - position.x
          const dy = target.y - position.y
          koi.heading = turnTowards(koi.heading, dx, dy, elapsed, 1.55)

          const distance = Math.hypot(dx, dy)
          const remaining = Math.max(0, distance - 32 * scale)
          const forwardX = Math.cos(koi.heading)
          const forwardY = Math.sin(koi.heading)
          const alignment = distance ? Math.max(0, (dx * forwardX + dy * forwardY) / distance) : 0
          const cruise = 35 + 18 * scale
          const approach = Math.sqrt(Math.min(1, remaining / (35 + 18 * scale)))
          const desiredSpeed = cruise * approach * alignment ** 2
          koi.speed += clamp(desiredSpeed - koi.speed, -85 * elapsed, 38 * elapsed)
          const step = Math.min(remaining, koi.speed * alignment * elapsed)
          const feedBounds = pondBounds(width, height, scale)
          next = {
            x: clamp(position.x + forwardX * step, feedBounds.left, feedBounds.right),
            y: clamp(position.y + forwardY * step, feedBounds.top, feedBounds.bottom),
          }
          koi.returning = true
        } else if (position && koi.returning) {
          koi.speed = Math.min(58 + 19 * scale, koi.speed + 38 * driftTime)
          next = moveTowards(position, orbit, koi.speed * driftTime)
          koi.returning = next !== orbit
          koi.heading = turnTowards(koi.heading, next.x - position.x, next.y - position.y, elapsed, 1.55)
        } else if (position) {
          koi.speed = driftTime ? Math.hypot(next.x - position.x, next.y - position.y) / driftTime : 0
          koi.heading = turnTowards(koi.heading, next.x - position.x, next.y - position.y, elapsed, 2.8)
        }

        if (!position) {
          koi.heading = Math.atan2(verticalRoam * Math.cos(koi.angle) * fish.rate,
            -horizontalRoam * Math.sin(koi.angle) * fish.rate)
        }

        koi.position = next
        if (target) {
          const dx = target.x - next.x
          const dy = target.y - next.y
          const forwardX = Math.cos(koi.heading)
          const forwardY = Math.sin(koi.heading)
          const ahead = dx * forwardX + dy * forwardY
          const across = Math.abs(dx * forwardY - dy * forwardX)
          const withinReach = ahead > 0 && ahead <= 39 * scale && across < Math.max(5, 5 * scale)
          if (withinReach || Math.hypot(dx, dy) < 15 * scale) {
            target.gulp += elapsed
            if (target.gulp >= 0.5) {
              target.eaten = true
              koi.target = undefined
            }
          }
        }
        const direction = koi.heading + Math.PI + Math.sin(koi.swim) * 0.042
        const feeding = Boolean(koi.target || koi.returning)
        paintFish(feeding ? overlayCtx : ctx, next, direction, scale, fish.colors, koi.swim, koi.sheet, shadowSprite)
      }
    },
  }
}

// Each pad has a normalized position, radius, split angle, and color variant.
const pads = [
  [0.017, 0.105, 53, 1.05, 0], [0.075, 0.085, 28, 2.7, 1], [0.066, 0.181, 42, 0.48, 2],
  [0.111, 0.145, 18, 4.2, 0], [0.116, 0.253, 13, 3.3, 1], [0.004, 0.219, 26, 2.9, 1],
  [0.901, 0.064, 23, 2.2, 1], [0.955, 0.118, 35, 3.7, 0], [1.001, 0.185, 25, 2.0, 2],
  [0.014, 0.845, 39, 0.5, 1], [0.071, 0.9, 29, 3.1, 0], [0.039, 0.954, 49, 1.3, 2],
  [0.105, 0.961, 16, 4.2, 1], [0.138, 0.898, 13, 2.2, 2],
  [0.98, 0.785, 49, 2.75, 2], [0.921, 0.845, 39, 4.6, 0], [0.979, 0.898, 31, 1.95, 1],
  [0.873, 0.909, 23, 2.6, 2], [0.933, 0.955, 21, 0.9, 0], [0.859, 0.815, 13, 1.2, 1],
]

const leafColors = [
  ['#a0a969', '#6e7940', '#46592e'],
  ['#c0bc71', '#929953', '#68713d'],
  ['#adb47a', '#7e8b54', '#526437'],
]

function leafPath() {
  const path = new Path2D()
  path.moveTo(0.045, 0)
  for (let step = 0; step <= 68; step++) {
    const angle = 0.26 + (turn - 0.44) * step / 68
    const edge = 1 + Math.sin(angle * 5 + 0.2) * 0.033 + Math.sin(angle * 11) * 0.024
    path.lineTo(Math.cos(angle) * edge, Math.sin(angle) * edge * 0.91)
  }
  path.closePath()
  return path
}

const leaf = leafPath()

const padExtent = 1.3
const padPixelsPerUnit = 80
const flowerExtent = 1.15
const flowerPixelsPerUnit = 80

let padSprites: (HTMLCanvasElement | null)[] | undefined
let flowerSprite: HTMLCanvasElement | null | undefined

function bakeFlowerSprite() {
  const size = Math.round(flowerExtent * 2 * flowerPixelsPerUnit)
  const sprite = createSpriteCanvas(size, size)
  if (!sprite) return null

  const { canvas, ctx } = sprite
  ctx.translate(size / 2, size / 2)
  ctx.scale(flowerPixelsPerUnit, flowerPixelsPerUnit)
  for (let tier = 0; tier < 3; tier++) {
    const count = 8 - tier
    const length = 1 - tier * 0.21
    for (let petal = 0; petal < count; petal++) {
      ctx.save()
      ctx.rotate(petal * turn / count + tier * 0.46)
      const color = ctx.createLinearGradient(0, 0, length, 0)
      color.addColorStop(0, ['#a59152', '#dfc77f', '#e7bf62'][tier])
      color.addColorStop(0.55, ['#f4eed4', '#fff6df', '#fff4cd'][tier])
      color.addColorStop(1, '#fffdf1')
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(length * 0.58, -0.37, length, 0)
      ctx.quadraticCurveTo(length * 0.76, 0.29, 0, 0)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.fillStyle = '#d7a13e'
  ctx.beginPath()
  ctx.arc(0, 0, 0.17, 0, turn)
  ctx.fill()
  ctx.fillStyle = '#ffe4a0'
  for (let dot = 0; dot < 7; dot++) {
    const angle = dot * turn / 7
    ctx.beginPath()
    ctx.arc(Math.cos(angle) * 0.125, Math.sin(angle) * 0.125, 0.028, 0, turn)
    ctx.fill()
  }
  return canvas
}

function bakePadSprite(variation: number) {
  const size = Math.round(padExtent * 2 * padPixelsPerUnit)
  const sprite = createSpriteCanvas(size, size)
  if (!sprite) return null

  const { canvas, ctx } = sprite
  ctx.translate(size / 2, size / 2)
  ctx.scale(padPixelsPerUnit, padPixelsPerUnit)

  ctx.save()
  ctx.translate(0.025, 0.12)
  ctx.scale(1.04, 1.06)
  ctx.fillStyle = 'rgba(81, 72, 26, 0.23)'
  ctx.fill(leaf)
  ctx.restore()

  const [light, middle, dark] = leafColors[variation]
  const color = ctx.createRadialGradient(-0.25, -0.22, 0.06, -0.07, -0.08, 1.27)
  color.addColorStop(0, light)
  color.addColorStop(0.58, middle)
  color.addColorStop(1, dark)
  ctx.fillStyle = color
  ctx.fill(leaf)
  ctx.lineWidth = 0.018
  ctx.strokeStyle = 'rgba(64, 82, 37, 0.62)'
  ctx.stroke(leaf)

  ctx.save()
  ctx.clip(leaf)
  for (let vein = 0; vein < 13; vein++) {
    const angle = 0.33 + vein * 0.461
    const x = Math.cos(angle)
    const y = Math.sin(angle) * 0.9
    ctx.beginPath()
    ctx.moveTo(0.035, 0)
    ctx.quadraticCurveTo(x * 0.55 - y * 0.12, y * 0.52 + x * 0.085, x * 0.95, y * 0.95)
    ctx.lineWidth = 0.015
    ctx.strokeStyle = vein % 2 ? 'rgba(238, 235, 162, 0.24)' : 'rgba(60, 83, 39, 0.24)'
    ctx.stroke()
  }
  ctx.restore()

  ctx.beginPath()
  ctx.arc(0.042, 0.005, 0.044, 0, turn)
  ctx.fillStyle = light
  ctx.fill()
  return canvas
}

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rotation: number) {
  if (flowerSprite === undefined) flowerSprite = bakeFlowerSprite()
  if (!flowerSprite) return

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  const extent = size * flowerExtent
  ctx.drawImage(flowerSprite, -extent, -extent, extent * 2, extent * 2)
  ctx.restore()
}

export function paintPads(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  if (!padSprites) padSprites = leafColors.map((_, variation) => bakePadSprite(variation))
  const scale = Math.min(1.4, Math.max(0.65, Math.min(width, height) / 630))
  pads.forEach(([px, py, radius, rotation, variation], index) => {
    const sprite = padSprites?.[variation]
    if (!sprite) return

    const x = px * width + Math.sin(time * 0.48 + index) * 2.5 * scale
    const y = py * height + Math.cos(time * 0.39 + index) * 2.5 * scale
    const size = radius * scale
    const extent = size * padExtent
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rotation + Math.sin(time * 0.36 + index) * 0.045)
    ctx.drawImage(sprite, -extent, -extent, extent * 2, extent * 2)
    ctx.restore()

    if (index === 2 || index === 16) {
      flower(ctx, x + size * 0.42, y - size * 0.23, size * 0.64, rotation)
    }
  })
}
