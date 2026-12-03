import type { Point } from './inhabitants'

const turn = Math.PI * 2

type GrassBlade = {
  x: number
  y: number
  height: number
  width: number
  lean: number
  phase: number
  colorIndex: number
  threshold: number
}

type Wildflower = {
  x: number
  y: number
  size: number
  petals: number
  rotation: number
  petalColor: string
  centerColor: string
  threshold: number
}

const grassPalette = ['#4f6f31', '#60823a', '#739744', '#89ad52', '#a2c262', '#bfd477']
const nightGrassPalette = ['#1b271e', '#223125', '#293b2d', '#314636', '#3a523f', '#445e49']

type Ember = {
  angle: number
  speed: number
  size: number
  color: string
  delay: number
}

const embers: Ember[] = Array.from({ length: 44 }, (_, i) => ({
  angle: pseudoRandom(i * 41 + 7) * turn,
  speed: 0.35 + pseudoRandom(i * 43 + 11) * 0.95,
  size: 2.2 + pseudoRandom(i * 47 + 13) * 4.5,
  color: i % 3 === 0 ? '#fffbe2' : i % 3 === 1 ? '#ffd86b' : '#ff9f43',
  delay: pseudoRandom(i * 53 + 17) * 0.12,
}))

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return value - Math.floor(value)
}

function buildBlades(count: number): GrassBlade[] {
  const blades: GrassBlade[] = []
  for (let i = 0; i < count; i++) {
    const x = pseudoRandom(i * 3 + 1)
    const y = pseudoRandom(i * 3 + 2)
    // Keep the immediate top-left sun sky clear of tall blades so the sun shines cleanly
    const sunDist = Math.hypot(x - 0.08, y - 0.1)
    if (sunDist < 0.12) continue

    blades.push({
      x,
      y,
      height: 18 + pseudoRandom(i * 5 + 3) * 26,
      width: 1.6 + pseudoRandom(i * 5 + 4) * 1.9,
      lean: (pseudoRandom(i * 7 + 5) - 0.5) * 8,
      phase: pseudoRandom(i * 7 + 6) * turn,
      colorIndex: i % grassPalette.length,
      threshold: 0.08 + pseudoRandom(i * 11 + 7) * 0.55,
    })
  }
  blades.sort((a, b) => a.y - b.y)
  return blades
}

function buildFlowers(count: number): Wildflower[] {
  const flowers: Wildflower[] = []
  const petalColors = ['#fff9e2', '#ffe67d', '#d8e2ff', '#ffd6e0']
  for (let i = 0; i < count; i++) {
    const x = 0.04 + pseudoRandom(i * 13 + 101) * 0.92
    const y = 0.14 + pseudoRandom(i * 13 + 102) * 0.82
    if (Math.hypot(x - 0.08, y - 0.1) < 0.18) continue

    const isButtercup = i % 3 === 1
    flowers.push({
      x,
      y,
      size: 4.5 + pseudoRandom(i * 17 + 103) * 4.5,
      petals: isButtercup ? 5 : 6 + (i % 3),
      rotation: pseudoRandom(i * 19 + 104) * turn,
      petalColor: petalColors[i % petalColors.length],
      centerColor: isButtercup ? '#d88924' : '#e5b13a',
      threshold: 0.42 + pseudoRandom(i * 23 + 105) * 0.42,
    })
  }
  flowers.sort((a, b) => a.y - b.y)
  return flowers
}

const blades = buildBlades(520)
const flowers = buildFlowers(42)

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const dayGrassRgb = grassPalette.map(parseHex)
const nightGrassRgb = nightGrassPalette.map(parseHex)

function getBladeColor(index: number, nightMix: number) {
  if (nightMix <= 0.005) return grassPalette[index]
  if (nightMix >= 0.995) return nightGrassPalette[index]
  const [r1, g1, b1] = dayGrassRgb[index]
  const [r2, g2, b2] = nightGrassRgb[index]
  const r = Math.round(r1 + (r2 - r1) * nightMix)
  const g = Math.round(g1 + (g2 - g1) * nightMix)
  const b = Math.round(b1 + (b2 - b1) * nightMix)
  return `rgb(${r}, ${g}, ${b})`
}

export function paintSun(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  meadow: number,
  night: number,
  moving: boolean,
) {
  const visibility = smoothstep(0.06, 0.52, meadow)
  if (visibility <= 0.005) return

  const shortEdge = Math.min(width, height)
  const maxDim = Math.max(width, height)
  const sunX = Math.max(54, Math.min(width * 0.095, 118))
  const sunY = Math.max(54, Math.min(height * 0.115, 112))
  const baseRadius = Math.max(24, Math.min(44, shortEdge * 0.062)) * (0.75 + 0.25 * visibility)
  const pulse = moving ? Math.sin(time * 0.9) * 0.04 : 0

  // Sun destabilizes (0 -> 0.22), then explodes (0.16 -> 0.72)
  const swell = smoothstep(0.02, 0.28, night)
  const blast = smoothstep(0.16, 0.72, night)
  const coreFade = 1 - smoothstep(0.24, 0.52, night)
  const radius = baseRadius * (1 + swell * 0.65 + blast * 0.9)

  ctx.save()

  if (coreFade > 0.005) {
    ctx.globalAlpha = visibility * coreFade

    // Wide atmospheric halo radiating from top-left
    const haloRadius = maxDim * (0.58 + swell * 0.22)
    const halo = ctx.createRadialGradient(sunX, sunY, radius * 0.5, sunX, sunY, haloRadius)
    halo.addColorStop(0, 'rgba(255, 245, 184, 0.55)')
    halo.addColorStop(0.22, 'rgba(255, 232, 138, 0.24)')
    halo.addColorStop(0.55, 'rgba(246, 224, 132, 0.08)')
    halo.addColorStop(1, 'rgba(246, 224, 132, 0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, width, height)

    // Soft rotating sunbeams
    const rayCount = 12
    const baseAngle = moving ? time * 0.08 : 0
    for (let i = 0; i < rayCount; i++) {
      const angle = baseAngle + (i * turn) / rayCount
      const rayLength = radius * (2.25 + (i % 2) * 0.55 + pulse * 3 + swell * 1.4)
      const spread = 0.09
      ctx.beginPath()
      ctx.moveTo(sunX, sunY)
      ctx.lineTo(sunX + Math.cos(angle - spread) * rayLength, sunY + Math.sin(angle - spread) * rayLength)
      ctx.lineTo(sunX + Math.cos(angle + spread) * rayLength, sunY + Math.sin(angle + spread) * rayLength)
      ctx.closePath()
      const rayFill = ctx.createRadialGradient(sunX, sunY, radius * 0.7, sunX, sunY, rayLength)
      rayFill.addColorStop(0, 'rgba(255, 244, 178, 0.42)')
      rayFill.addColorStop(1, 'rgba(255, 244, 178, 0)')
      ctx.fillStyle = rayFill
      ctx.fill()
    }

    // Outer warm corona
    const corona = ctx.createRadialGradient(sunX, sunY, radius * 0.65, sunX, sunY, radius * 1.95)
    corona.addColorStop(0, 'rgba(255, 240, 150, 0.8)')
    corona.addColorStop(0.55, 'rgba(255, 222, 108, 0.32)')
    corona.addColorStop(1, 'rgba(255, 222, 108, 0)')
    ctx.beginPath()
    ctx.arc(sunX, sunY, radius * 1.95, 0, turn)
    ctx.fillStyle = corona
    ctx.fill()

    // Crisp, warm sun disc (whitening right before it explodes)
    const disc = ctx.createRadialGradient(
      sunX - radius * 0.2,
      sunY - radius * 0.2,
      radius * 0.1,
      sunX,
      sunY,
      radius * (1 + pulse),
    )
    disc.addColorStop(0, '#fffef2')
    disc.addColorStop(0.65, swell > 0.3 ? '#fff5be' : '#ffe785')
    disc.addColorStop(1, swell > 0.3 ? '#ffd869' : '#f4be44')
    ctx.beginPath()
    ctx.arc(sunX, sunY, radius * (1 + pulse), 0, turn)
    ctx.fillStyle = disc
    ctx.fill()
  }

  // Shockwave rings & radial solar embers during explosion
  if (blast > 0.005 && blast < 0.995) {
    const shockFade = (1 - blast) ** 1.4
    for (let ring = 0; ring < 2; ring++) {
      const ringProgress = clamp01(blast - ring * 0.09)
      if (ringProgress <= 0) continue
      const ringRadius = baseRadius + ringProgress * maxDim * 1.25
      ctx.beginPath()
      ctx.arc(sunX, sunY, ringRadius, 0, turn)
      ctx.lineWidth = (ring === 0 ? 5 : 2.5) * (1 - ringProgress * 0.7)
      ctx.strokeStyle = `rgba(255, 238, 170, ${shockFade * (ring === 0 ? 0.65 : 0.38)})`
      ctx.stroke()
    }

    for (const ember of embers) {
      const t = clamp01((blast - ember.delay) / (1 - ember.delay))
      if (t <= 0 || t >= 1) continue
      const dist = baseRadius * 0.6 + t * ember.speed * maxDim * 0.85
      const ex = sunX + Math.cos(ember.angle) * dist
      const ey = sunY + Math.sin(ember.angle) * dist
      const alpha = (1 - t) ** 1.3 * visibility
      const r = ember.size * (1 - t * 0.55)
      ctx.globalAlpha = alpha
      ctx.fillStyle = ember.color
      ctx.beginPath()
      ctx.arc(ex, ey, r, 0, turn)
      ctx.fill()
    }
  }

  ctx.restore()
}

export function paintMeadow(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  meadow: number,
  night: number,
  pointer: Point | undefined,
  moving: boolean,
) {
  if (meadow <= 0.02) return

  const scale = Math.min(1.35, Math.max(0.75, Math.min(width, height) / 720))
  const nightMix = smoothstep(0.2, 0.75, night)
  const dayFade = 1 - smoothstep(0.18, 0.6, night)
  const bladeColors = grassPalette.map((_, index) => getBladeColor(index, nightMix))

  // Swaying grass blades
  for (const blade of blades) {
    const growth = smoothstep(blade.threshold, blade.threshold + 0.32, meadow)
    if (growth <= 0.01) continue

    const baseX = blade.x * width
    const baseY = blade.y * height
    const bladeHeight = blade.height * scale * growth
    const wind = moving
      ? Math.sin(time * 1.45 + blade.x * 5.2 + blade.y * 2.1 + blade.phase) * 6.5 * scale
      : 0

    let pointerPush = 0
    if (pointer) {
      const dx = baseX - pointer.x
      const dy = baseY - pointer.y
      const dist = Math.hypot(dx, dy)
      if (dist < 110 * scale && dist > 0.1) {
        const force = (1 - dist / (110 * scale)) ** 2
        pointerPush = Math.sign(dx || 1) * force * 18 * scale
      }
    }

    const tipX = baseX + blade.lean * scale + wind + pointerPush
    const tipY = baseY - bladeHeight
    const ctrlX = baseX + (blade.lean * scale + wind * 0.45 + pointerPush * 0.4) * 0.5
    const ctrlY = baseY - bladeHeight * 0.55
    const halfBase = blade.width * scale * 0.55

    ctx.save()
    ctx.globalAlpha = Math.min(0.95, growth * 0.95)
    ctx.beginPath()
    ctx.moveTo(baseX - halfBase, baseY)
    ctx.quadraticCurveTo(ctrlX - halfBase * 0.35, ctrlY, tipX, tipY)
    ctx.quadraticCurveTo(ctrlX + halfBase * 0.35, ctrlY, baseX + halfBase, baseY)
    ctx.closePath()
    ctx.fillStyle = bladeColors[blade.colorIndex]
    ctx.fill()
    ctx.restore()
  }

  // Wildflowers blooming across the daytime meadow (closing at night)
  if (dayFade > 0.01) {
    for (const flower of flowers) {
      const bloom = smoothstep(flower.threshold, flower.threshold + 0.28, meadow) * dayFade
      if (bloom <= 0.01) continue

    const swayX = moving ? Math.sin(time * 1.2 + flower.x * 5 + flower.rotation) * 3.5 * scale : 0
    const x = flower.x * width + swayX
    const y = flower.y * height
    const size = flower.size * scale * bloom

    ctx.save()
    ctx.globalAlpha = bloom
    ctx.translate(x, y)
    ctx.rotate(flower.rotation + (moving ? Math.sin(time * 0.8 + flower.x * 4) * 0.08 : 0))

    // Tiny stem shadow
    ctx.fillStyle = 'rgba(54, 72, 28, 0.2)'
    ctx.beginPath()
    ctx.ellipse(1.2, 2.2, size * 0.85, size * 0.55, 0, 0, turn)
    ctx.fill()

    // Petals
    ctx.fillStyle = flower.petalColor
    for (let p = 0; p < flower.petals; p++) {
      const angle = (p * turn) / flower.petals
      ctx.save()
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.ellipse(size * 0.55, 0, size * 0.48, size * 0.28, 0, 0, turn)
      ctx.fill()
      ctx.restore()
    }

    // Center
    ctx.fillStyle = flower.centerColor
    ctx.beginPath()
    ctx.arc(0, 0, size * 0.32, 0, turn)
    ctx.fill()
    ctx.restore()
    }
  }

  // Sunlit pollen motes drifting in the warm air
  const moteAlpha = smoothstep(0.35, 0.85, meadow) * dayFade
  if (moteAlpha > 0.01) {
    ctx.save()
    for (let i = 1; i <= 26; i++) {
      const driftX = moving ? time * (8 + (i % 5) * 3) + Math.sin(time * 0.5 + i) * 14 : 0
      const driftY = moving ? Math.cos(time * 0.42 + i * 1.3) * 12 : 0
      const x = (((pseudoRandom(i * 29) * width + driftX) % width) + width) % width
      const y = (((pseudoRandom(i * 31) * height + driftY) % height) + height) % height
      const glow = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.4 + i * 2.1))
      ctx.fillStyle = `rgba(255, 249, 208, ${moteAlpha * glow * 0.72})`
      ctx.beginPath()
      ctx.arc(x, y, (1.1 + (i % 3) * 0.7) * scale, 0, turn)
      ctx.fill()
    }
    ctx.restore()
  }
}
