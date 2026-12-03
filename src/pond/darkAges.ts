const turn = Math.PI * 2

type Mushroom = {
  x: number
  y: number
  scale: number
  capColor: string
  glowColor: string
  spotColor: string
  stemColor: string
  phase: number
  threshold: number
}

type Tombstone = {
  x: number
  y: number
  width: number
  height: number
  tilt: number
  threshold: number
}

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return value - Math.floor(value)
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

const mushroomThemes = [
  { cap: '#7d52b8', glow: '166, 118, 255', spot: '#d8bfff', stem: '#c9bfdc' }, // Puff/Fume violet
  { cap: '#3b8c8e', glow: '102, 232, 218', spot: '#b8fff6', stem: '#b8d6d2' }, // Cyan-teal spore
  { cap: '#d29338', glow: '255, 206, 102', spot: '#fff0b8', stem: '#e3d5b8' }, // Sun-shroom amber
  { cap: '#9b4a8c', glow: '235, 130, 210', spot: '#ffc7f0', stem: '#d6bfd1' }, // Hypno magenta
]

const mushrooms: Mushroom[] = Array.from({ length: 24 }, (_, i) => {
  const theme = mushroomThemes[i % mushroomThemes.length]
  return {
    x: 0.05 + pseudoRandom(i * 19 + 301) * 0.9,
    y: 0.28 + pseudoRandom(i * 19 + 302) * 0.66,
    scale: 0.68 + pseudoRandom(i * 23 + 303) * 0.72,
    capColor: theme.cap,
    glowColor: theme.glow,
    spotColor: theme.spot,
    stemColor: theme.stem,
    phase: pseudoRandom(i * 29 + 304) * turn,
    threshold: 0.36 + pseudoRandom(i * 31 + 305) * 0.42,
  }
}).sort((a, b) => a.y - b.y)

const tombstones: Tombstone[] = [
  { x: 0.11, y: 0.31, width: 28, height: 38, tilt: -0.06, threshold: 0.44 },
  { x: 0.87, y: 0.27, width: 32, height: 44, tilt: 0.05, threshold: 0.48 },
  { x: 0.07, y: 0.68, width: 30, height: 42, tilt: 0.04, threshold: 0.52 },
  { x: 0.92, y: 0.62, width: 26, height: 36, tilt: -0.05, threshold: 0.5 },
  { x: 0.82, y: 0.84, width: 34, height: 46, tilt: 0.03, threshold: 0.56 },
]

export function paintDarkAges(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  night: number,
  moving: boolean,
) {
  const nightAlpha = smoothstep(0.32, 0.88, night)
  if (nightAlpha <= 0.005) return

  const scale = Math.min(1.35, Math.max(0.75, Math.min(width, height) / 720))

  ctx.save()

  // Quiet stars & pale moon in the upper-right sky
  ctx.globalAlpha = nightAlpha * 0.85
  for (let i = 1; i <= 34; i++) {
    const sx = pseudoRandom(i * 37 + 501) * width
    const sy = pseudoRandom(i * 37 + 502) * height * 0.42
    const twinkle = moving ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.3 + i * 2.7)) : 0.7
    ctx.fillStyle = `rgba(230, 226, 255, ${twinkle * 0.65})`
    ctx.beginPath()
    ctx.arc(sx, sy, (0.8 + (i % 3) * 0.45) * scale, 0, turn)
    ctx.fill()
  }

  const moonX = width - Math.max(68, Math.min(width * 0.11, 130))
  const moonY = Math.max(62, Math.min(height * 0.13, 118))
  const moonR = Math.max(18, Math.min(30, Math.min(width, height) * 0.042))
  const moonHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 4.2)
  moonHalo.addColorStop(0, 'rgba(216, 212, 255, 0.28)')
  moonHalo.addColorStop(0.5, 'rgba(155, 145, 220, 0.08)')
  moonHalo.addColorStop(1, 'rgba(155, 145, 220, 0)')
  ctx.fillStyle = moonHalo
  ctx.beginPath()
  ctx.arc(moonX, moonY, moonR * 4.2, 0, turn)
  ctx.fill()

  ctx.fillStyle = '#e7e2f8'
  ctx.beginPath()
  ctx.arc(moonX, moonY, moonR, 0, turn)
  ctx.fill()
  ctx.fillStyle = 'rgba(160, 152, 198, 0.26)'
  ctx.beginPath()
  ctx.arc(moonX - moonR * 0.25, moonY - moonR * 0.15, moonR * 0.24, 0, turn)
  ctx.arc(moonX + moonR * 0.3, moonY + moonR * 0.22, moonR * 0.16, 0, turn)
  ctx.fill()

  // Weathered medieval tombstones
  for (const stone of tombstones) {
    const appear = smoothstep(stone.threshold, stone.threshold + 0.28, night)
    if (appear <= 0.01) continue

    const x = stone.x * width
    const y = stone.y * height
    const w = stone.width * scale
    const h = stone.height * scale

    ctx.save()
    ctx.globalAlpha = appear * 0.85
    ctx.translate(x, y)
    ctx.rotate(stone.tilt)

    // Ground shadow
    ctx.fillStyle = 'rgba(10, 9, 20, 0.45)'
    ctx.beginPath()
    ctx.ellipse(0, 2 * scale, w * 0.72, 5 * scale, 0, 0, turn)
    ctx.fill()

    // Stone body with arched top
    const grad = ctx.createLinearGradient(0, -h, 0, 0)
    grad.addColorStop(0, '#46435e')
    grad.addColorStop(1, '#262436')
    ctx.fillStyle = grad
    ctx.strokeStyle = 'rgba(150, 144, 192, 0.22)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-w * 0.5, 0)
    ctx.lineTo(-w * 0.46, -h * 0.65)
    ctx.arc(0, -h * 0.65, w * 0.46, Math.PI, 0, false)
    ctx.lineTo(w * 0.5, 0)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Subtle mossy patch at base
    ctx.fillStyle = 'rgba(54, 84, 58, 0.65)'
    ctx.beginPath()
    ctx.ellipse(-w * 0.18, -2 * scale, w * 0.26, 4.5 * scale, -0.1, 0, turn)
    ctx.fill()
    ctx.restore()
  }

  // Bioluminescent Dark Ages mushrooms
  for (const shroom of mushrooms) {
    const bloom = smoothstep(shroom.threshold, shroom.threshold + 0.26, night)
    if (bloom <= 0.01) continue

    const x = shroom.x * width
    const y = shroom.y * height
    const s = shroom.scale * scale * bloom
    const pulse = moving ? 0.78 + 0.22 * Math.sin(time * 1.8 + shroom.phase) : 0.9

    ctx.save()
    ctx.globalAlpha = bloom
    ctx.translate(x, y)

    // Bioluminescent ground glow
    const glow = ctx.createRadialGradient(0, -8 * s, 2 * s, 0, -8 * s, 30 * s)
    glow.addColorStop(0, `rgba(${shroom.glowColor}, ${0.34 * pulse})`)
    glow.addColorStop(1, `rgba(${shroom.glowColor}, 0)`)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, -8 * s, 30 * s, 0, turn)
    ctx.fill()

    // Stem
    ctx.fillStyle = shroom.stemColor
    ctx.beginPath()
    ctx.moveTo(-3.2 * s, 0)
    ctx.quadraticCurveTo(-2.5 * s, -6 * s, -2.2 * s, -10 * s)
    ctx.lineTo(2.2 * s, -10 * s)
    ctx.quadraticCurveTo(2.5 * s, -6 * s, 3.2 * s, 0)
    ctx.closePath()
    ctx.fill()

    // Cap
    ctx.fillStyle = shroom.capColor
    ctx.beginPath()
    ctx.ellipse(0, -10 * s, 9.5 * s, 6.2 * s, 0, Math.PI, 0, false)
    ctx.quadraticCurveTo(9.5 * s, -7.5 * s, 0, -7.5 * s)
    ctx.quadraticCurveTo(-9.5 * s, -7.5 * s, -9.5 * s, -10 * s)
    ctx.fill()

    // Glowing cap spots
    ctx.fillStyle = shroom.spotColor
    ctx.globalAlpha = bloom * pulse
    ctx.beginPath()
    ctx.arc(-3.5 * s, -12 * s, 1.5 * s, 0, turn)
    ctx.arc(3.2 * s, -11.5 * s, 1.2 * s, 0, turn)
    ctx.arc(0.4 * s, -14 * s, 1.0 * s, 0, turn)
    ctx.fill()

    ctx.restore()
  }

  // Low drifting night fog bands
  ctx.globalAlpha = nightAlpha * 0.42
  for (let band = 0; band < 3; band++) {
    const drift = moving ? Math.sin(time * (0.22 + band * 0.08) + band * 2) * width * 0.08 : 0
    const fx = width * (0.2 + band * 0.3) + drift
    const fy = height * (0.68 + band * 0.11)
    const fog = ctx.createRadialGradient(fx, fy, 10, fx, fy, width * 0.38)
    fog.addColorStop(0, 'rgba(136, 124, 186, 0.24)')
    fog.addColorStop(1, 'rgba(136, 124, 186, 0)')
    ctx.fillStyle = fog
    ctx.fillRect(0, height * 0.35, width, height * 0.65)
  }

  // Drifting bioluminescent spores
  ctx.globalAlpha = nightAlpha
  for (let i = 1; i <= 28; i++) {
    const driftX = moving ? Math.sin(time * 0.6 + i * 1.7) * 18 : 0
    const driftY = moving ? -time * (7 + (i % 4) * 3) : 0
    const x = (((pseudoRandom(i * 41 + 601) * width + driftX) % width) + width) % width
    const y = (((pseudoRandom(i * 43 + 602) * height + driftY) % height) + height) % height
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.9 + i * 2.3))
    const theme = mushroomThemes[i % mushroomThemes.length]
    ctx.fillStyle = `rgba(${theme.glow}, ${pulse * 0.75})`
    ctx.beginPath()
    ctx.arc(x, y, (1.2 + (i % 3) * 0.65) * scale, 0, turn)
    ctx.fill()
  }

  ctx.restore()
}
