import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { normalizedShapeUVs } from './phone-screen-uv.mjs'

export type RexScreen = 'home' | 'library' | 'lyrics' | 'search' | 'settings' | 'player'

type Props = {
  screen?: RexScreen
  className?: string
  label?: string
  interactive?: boolean
  onScreenChange?: (screen: RexScreen) => void
}

const W = 512
const H = 1100

function roundedShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function drawCover(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, tone = 0) {
  const covers = [
    { background: '#180b12', shadow: '#421526', accent: '#E44765', light: '#f5a0a9', title: 'AFTER HOURS', subtitle: 'THE WEEKND' },
    { background: '#101114', shadow: '#34343a', accent: '#9d9ca0', light: '#eee9e8', title: 'AMERICAN', subtitle: 'WEDDING' },
    { background: '#381119', shadow: '#731d30', accent: '#d06a58', light: '#f2c49d', title: 'HOTEL', subtitle: 'CALIFORNIA' },
    { background: '#24121d', shadow: '#5b253d', accent: '#bd567c', light: '#edb3c1', title: 'SOS', subtitle: 'SZA' },
  ]
  const cover = covers[tone % covers.length]
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, Math.min(22, width * .1))
  ctx.clip()

  const base = ctx.createLinearGradient(x, y, x + width * .82, y + height)
  base.addColorStop(0, cover.background)
  base.addColorStop(.55, cover.shadow)
  base.addColorStop(1, '#09090d')
  ctx.fillStyle = base
  ctx.fillRect(x, y, width, height)

  const halo = ctx.createRadialGradient(
    x + width * .69, y + height * .31, 1,
    x + width * .69, y + height * .31, width * .72,
  )
  halo.addColorStop(0, cover.light + 'aa')
  halo.addColorStop(.24, cover.accent + '66')
  halo.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = halo
  ctx.fillRect(x, y, width, height)

  ctx.globalAlpha = .22
  ctx.fillStyle = cover.accent
  ctx.beginPath()
  ctx.moveTo(x + width * .64, y)
  ctx.lineTo(x + width, y)
  ctx.lineTo(x + width, y + height)
  ctx.lineTo(x + width * .35, y + height)
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1

  ctx.strokeStyle = 'rgba(255,255,255,.19)'
  ctx.lineWidth = Math.max(1, width * .003)
  ctx.beginPath()
  ctx.arc(x + width * .7, y + height * .34, width * .36, -.9, 2.2)
  ctx.stroke()

  ctx.fillStyle = 'rgba(5,4,8,.36)'
  ctx.fillRect(x, y + height * .68, width, height * .32)

  const titleSize = Math.max(9, width * (tone === 2 ? .12 : .105))
  text(ctx, cover.title, x + width * .085, y + height * .81, titleSize, '#fff4ef', 700, 'Georgia')
  text(ctx, cover.subtitle, x + width * .09, y + height * .89, Math.max(6, width * .042), 'rgba(255,244,239,.75)', 500)

  ctx.globalAlpha = .16
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1
  for (let index = 0; index < 9; index += 1) {
    const offset = index * width * .105
    ctx.beginPath()
    ctx.moveTo(x + offset, y)
    ctx.lineTo(x + offset + width * .3, y + height)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.restore()
}
function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color = '#f7f3f1', weight = 500, family = 'Arial') {
  ctx.fillStyle = color
  ctx.font = weight + ' ' + size + 'px ' + family
  ctx.fillText(value, x, y)
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color = 'rgba(255,255,255,.12)') {
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, fill: string, stroke = 'rgba(255,255,255,.15)') {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, height / 2)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1
  ctx.stroke()
}

function drawScreen(
  canvas: HTMLCanvasElement,
  screen: RexScreen,
  playing: boolean,
  liked: boolean,
  quality: string,
  searchText: string,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, W, H)
  const bg = ctx.createLinearGradient(0, 0, W * .7, H)
  bg.addColorStop(0, '#171318')
  bg.addColorStop(.5, '#09090c')
  bg.addColorStop(1, '#121014')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(430, 110, 10, 430, 110, 450)
  glow.addColorStop(0, 'rgba(228,71,101,.25)')
  glow.addColorStop(1, 'rgba(147,54,70,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // A restrained status bar and camera-island clearance.
  text(ctx, '9:41', 32, 36, 15, '#f5f0ee', 700)
  text(ctx, '◔  ◉  ▮  82%', 375, 36, 12, '#f5f0ee', 600)
  const pageTop = 84

  if (screen === 'home') {
    text(ctx, 'REX', 30, pageTop + 18, 32, '#f5f1ef', 800)
    ctx.fillStyle = '#E44765'
    ctx.fillRect(91, pageTop + 12, 24, 5)
    text(ctx, 'GOOD EVENING,', 30, 180, 13, '#aaa3a5', 600)
    text(ctx, 'Threerex.', 30, 236, 43, '#fffaf7', 700)
    ctx.fillStyle = '#E44765'
    ctx.fillRect(219, 207, 5, 5)
    text(ctx, 'What are we listening to today?', 30, 273, 15, '#b6aeb1', 500)
    drawCover(ctx, 28, 312, 456, 300, 0)
    const shade = ctx.createLinearGradient(28, 312, 440, 612)
    shade.addColorStop(0, 'rgba(8,7,11,.65)')
    shade.addColorStop(1, 'rgba(8,7,11,.03)')
    ctx.fillStyle = shade
    ctx.fillRect(28, 312, 456, 300)
    text(ctx, 'PICK UP WHERE YOU LEFT OFF', 56, 365, 12, '#f3dfe0', 700)
    text(ctx, 'After Hours', 56, 445, 34, '#fff8f4', 700)
    text(ctx, 'The Weeknd', 56, 472, 17, '#eee0de', 400)
    pill(ctx, 54, 514, 138, 49, 'rgba(255,255,255,.19)', 'rgba(255,255,255,.5)')
    text(ctx, playing ? 'Ⅱ  NOW PLAYING' : '▶  PLAY NOW', 75, 545, 13, '#fff', 700)
    pill(ctx, 28, 634, 218, 91, 'rgba(255,255,255,.055)')
    pill(ctx, 264, 634, 220, 91, 'rgba(255,255,255,.055)')
    text(ctx, '♡', 47, 689, 34, '#f2dce0', 400)
    text(ctx, 'Liked songs', 96, 675, 16, '#fff', 700)
    text(ctx, '2 saved tracks', 96, 698, 12, '#a9a0a5')
    text(ctx, '♫', 282, 689, 32, '#f2dce0', 400)
    text(ctx, 'Your playlists', 331, 675, 15, '#fff', 700)
    text(ctx, '0 collections', 331, 698, 12, '#a9a0a5')
    text(ctx, 'Recently played', 30, 786, 20, '#fff', 700)
    for (let i = 0; i < 3; i++) {
      drawCover(ctx, 30 + i * 154, 813, 136, 137, (i + 1) % 4)
      text(ctx, ['American Wedding', 'Hotel California', 'Snooze'][i], 30 + i * 154, 978, 11, '#eee8e7', 600)
    }
  } else if (screen === 'library') {
    text(ctx, 'Library', 30, 163, 46, '#fff', 700)
    pill(ctx, 28, 195, 456, 62, 'rgba(255,255,255,.06)')
    pill(ctx, 34, 201, 109, 50, 'rgba(173,65,82,.36)', 'rgba(218,119,132,.18)')
    ;['Music', 'Playlists', 'Albums', 'Artists'].forEach((v, i) => text(ctx, v, 51 + i * 111, 233, 13, i === 0 ? '#fff' : '#a69da2', 600))
    const items = [['♡', 'Liked Songs', '2 songs'], ['◷', 'Recently Played', '15 songs'], ['◉', 'Your playlists', 'English · 0 songs']]
    items.forEach((item, i) => {
      const y = 320 + i * 116
      pill(ctx, 29, y, 75, 75, 'rgba(255,255,255,.075)')
      text(ctx, item[0], 52, y + 48, 31, '#f6e7e7', 400)
      text(ctx, item[1], 125, y + 30, 18, '#fff', 700)
      text(ctx, item[2], 125, y + 56, 13, '#a99fa5')
      text(ctx, '›', 450, y + 46, 28, '#d8c9ce', 400)
      if (i < 2) line(ctx, 120, y + 94, 480, y + 94)
    })
    text(ctx, 'YOUR COLLECTION', 31, 728, 12, '#d77a86', 600)
    text(ctx, 'A little more personal.', 31, 775, 28, '#fff', 700)
    text(ctx, 'Keep the songs you love close.', 31, 805, 14, '#a99fa5')
    drawCover(ctx, 30, 849, 100, 100, 1)
    drawCover(ctx, 145, 849, 100, 100, 2)
    drawCover(ctx, 260, 849, 100, 100, 3)
  } else if (screen === 'search') {
    text(ctx, 'Search', 30, 163, 48, '#fff', 700)
    text(ctx, 'Find songs, artists, albums and playlists.', 30, 199, 13, '#aaa2a6')
    pill(ctx, 28, 236, 456, 66, 'rgba(255,255,255,.07)')
    text(ctx, '⌕', 48, 279, 30, '#d8cbd0')
    text(ctx, searchText || 'Songs, artists, albums...', 94, 276, 16, searchText ? '#fff' : '#89838a')
    ;['All', 'Songs', 'Artists', 'Albums'].forEach((v, i) => {
      pill(ctx, 28 + i * 115, 326, 104, 42, i === 0 ? 'rgba(174,65,83,.34)' : 'rgba(255,255,255,.05)')
      text(ctx, v, 55 + i * 115, 352, 13, '#f5eeee', 600)
    })
    text(ctx, 'RECENT SEARCHES', 30, 445, 12, '#E44765', 600)
    ;['After Hours', 'American Wedding', 'Hotel California'].forEach((v, i) => {
      const y = 486 + i * 87
      text(ctx, '⌕', 42, y + 25, 24, '#E44765')
      text(ctx, v, 93, y + 20, 16, '#f5eff0', 600)
      text(ctx, '›', 450, y + 22, 26, '#9c9299')
      line(ctx, 90, y + 45, 477, y + 45)
    })
    pill(ctx, 28, 770, 456, 132, 'rgba(228,71,101,.14)', 'rgba(228,71,101,.28)')
    text(ctx, 'DISCOVER SOMETHING NEW', 51, 809, 11, '#E44765', 700)
    text(ctx, 'Start with a song.', 51, 852, 23, '#fff', 700)
    text(ctx, 'REX searches the live music catalogue.', 51, 879, 12, '#b4a8ad')
  } else if (screen === 'lyrics') {
    drawCover(ctx, 0, 80, W, 440, 3)
    const overlay = ctx.createLinearGradient(0, 80, 0, 650)
    overlay.addColorStop(0, 'rgba(20,14,20,.18)')
    overlay.addColorStop(1, '#101014')
    ctx.fillStyle = overlay
    ctx.fillRect(0, 80, W, 610)
    text(ctx, '‹', 28, 145, 35, '#fff')
    text(ctx, 'Hotel California', 80, 128, 18, '#fff', 700)
    text(ctx, 'Eagles', 80, 152, 12, '#d1c2c4')
    text(ctx, '♡', 448, 145, 28, '#fff')
    text(ctx, '● LIVE LYRICS', 31, 233, 11, '#F08AA0', 700)
    text(ctx, '01:24 / 06:30', 374, 233, 10, '#d3c0c4')
    ;['A quiet road beneath the lights', 'Somewhere the night opens wide', 'A thousand miles from yesterday', 'The words are drifting by', 'And I am right where I belong'].forEach((v, i) => {
      text(ctx, v, 30, 345 + i * 95, 21, i === 1 ? '#fff' : 'rgba(255,255,255,.33)', 700)
    })
    text(ctx, 'LET THE MUSIC SAY IT FOR YOU.', 30, 1017, 9, '#b6a5ac', 600)
    text(ctx, 'THE EAGLES', 404, 1017, 9, '#b6a5ac', 600)
  } else if (screen === 'settings') {
    text(ctx, 'Settings', 30, 163, 45, '#fff', 700)
    pill(ctx, 28, 198, 456, 103, 'rgba(255,255,255,.065)')
    ctx.beginPath(); ctx.roundRect(43, 213, 73, 73, 14); ctx.fillStyle = '#d9a68d'; ctx.fill()
    text(ctx, 'R', 68, 263, 40, '#392c2d', 700)
    text(ctx, 'Threerex', 137, 245, 17, '#fff', 700)
    text(ctx, 'REX profile', 137, 270, 13, '#a8a0a6')
    text(ctx, 'PLAYBACK', 31, 351, 13, '#E44765', 700)
    const rows = [['☷', 'Audio quality', quality], ['♫', 'Playback behaviour', 'Autoplay and lyrics follow'], ['♬', 'Lyrics', 'Synced lyrics and karaoke display']]
    rows.forEach((row, i) => {
      const y = 391 + i * 120
      text(ctx, row[0], 36, y + 35, 28, '#e8dade')
      text(ctx, row[1], 91, y + 25, 16, '#fff', 700)
      text(ctx, row[2], 91, y + 52, 12, '#aaa1a7')
      text(ctx, '›', 452, y + 43, 26, '#d3c5ca')
      line(ctx, 30, y + 85, 480, y + 85)
    })
    text(ctx, 'STREAMING QUALITY', 31, 780, 11, '#E44765', 700)
    ;['Data Saver', 'Balanced', 'High'].forEach((v, i) => {
      pill(ctx, 28 + i * 155, 810, 144, 53, quality === v ? 'rgba(179,70,87,.37)' : 'rgba(255,255,255,.06)', quality === v ? '#d06d7d' : 'rgba(255,255,255,.17)')
      text(ctx, v, 53 + i * 155, 843, 12, '#fff', 600)
    })
  } else {
    text(ctx, 'NOW PLAYING', 30, 122, 11, '#E44765', 700)
    drawCover(ctx, 50, 185, 412, 420, 0)
    text(ctx, 'After Hours', 30, 672, 36, '#fff', 700)
    text(ctx, 'The Weeknd', 30, 704, 16, '#aaa2a8')
    text(ctx, liked ? '♥' : '♡', 444, 678, 26, '#e28795')
    pill(ctx, 30, 755, 452, 4, 'rgba(255,255,255,.18)', 'transparent')
    pill(ctx, 30, 755, 193, 4, '#e7d8d7', 'transparent')
    text(ctx, '1:24', 30, 779, 10, '#aaa0a6')
    text(ctx, '3:17', 441, 779, 10, '#aaa0a6')
    text(ctx, '⇄', 60, 864, 25, '#e8dfe2')
    text(ctx, '|◀', 145, 864, 25, '#e8dfe2')
    text(ctx, playing ? 'Ⅱ' : '▶', 240, 871, 39, '#fff', 700)
    text(ctx, '▶|', 353, 864, 25, '#e8dfe2')
    text(ctx, '↻', 436, 864, 25, '#e8dfe2')
    text(ctx, 'LYRICS', 30, 972, 11, '#df8793', 700)
    text(ctx, 'QUEUE', 419, 972, 11, '#df8793', 700)
  }

  // Mini-player glass and navigation rail are consistent across the app.
  if (screen !== 'player') {
    ctx.beginPath()
    ctx.roundRect(18, 1000, 476, 58, 17)
    ctx.fillStyle = 'rgba(255,255,255,.105)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,.2)'
    ctx.stroke()
    drawCover(ctx, 28, 1008, 42, 42, 0)
    text(ctx, 'After Hours', 82, 1027, 13, '#fff', 700)
    text(ctx, 'The Weeknd', 82, 1045, 10, '#b9afb5')
    text(ctx, playing ? 'Ⅱ' : '▶', 425, 1037, 20, '#fff', 700)
    text(ctx, '♫', 466, 1037, 19, '#e28b98', 600)
    // Translucent four-tab dock.
    ctx.beginPath()
    ctx.roundRect(95, 1064, 322, 30, 15)
    ctx.fillStyle = 'rgba(255,255,255,.10)'
    ctx.fill()
    text(ctx, '⌂', 128, 1086, 18, screen === 'home' ? '#fff' : '#989198', 700)
    text(ctx, '▥', 211, 1086, 16, screen === 'library' ? '#fff' : '#989198', 700)
    text(ctx, '♫', 292, 1086, 16, screen === 'lyrics' ? '#fff' : '#989198', 700)
    text(ctx, '⌕', 377, 1086, 18, screen === 'search' ? '#fff' : '#989198', 700)
  }
}

export default function Device3D({ screen: requestedScreen = 'home', className = '', label, interactive = true, onScreenChange }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const textureRef = useRef<THREE.CanvasTexture | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const screenRef = useRef<RexScreen>(requestedScreen)
  const [activeScreen, setActiveScreen] = useState<RexScreen>(requestedScreen)
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState(false)
  const [quality, setQuality] = useState('Balanced')
  const [searchText] = useState('')
  const [webglUnavailable, setWebglUnavailable] = useState(false)

  const changeScreen = (next: RexScreen) => {
    setActiveScreen(next)
    screenRef.current = next
    onScreenChange?.(next)
  }

  useEffect(() => {
    setActiveScreen(requestedScreen)
    screenRef.current = requestedScreen
  }, [requestedScreen])

  useEffect(() => {
    if (!canvasRef.current || !textureRef.current) return
    drawScreen(canvasRef.current, activeScreen, playing, liked, quality, searchText)
    textureRef.current.needsUpdate = true
  }, [activeScreen, playing, liked, quality, searchText])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setWebglUnavailable(true)
      host.classList.add('webgl-unavailable')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.className = 'phone-webgl-canvas'
    renderer.domElement.setAttribute('aria-label', 'Interactive three-dimensional REX phone. Move or drag to turn the device.')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 100)
    camera.position.set(0, 0, 9.6)
    const ambient = new THREE.AmbientLight(0xffffff, 1.15)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight(0xffe8df, 3.1)
    keyLight.position.set(-3.5, 5, 6)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0xe44765, 30, 15)
    rimLight.position.set(4, -1, 3.5)
    scene.add(rimLight)
    const coolRim = new THREE.PointLight(0xd9d4c9, 11, 12)
    coolRim.position.set(-4, -3, -2)
    scene.add(coolRim)

    const phone = new THREE.Group()
    scene.add(phone)
    const bodyShape = roundedShape(2.52, 5.22, .32)
    const bodyGeometry = new THREE.ExtrudeGeometry(bodyShape, {
      depth: .19, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: .045, bevelThickness: .045,
      curveSegments: 16,
    })
    bodyGeometry.center()
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x625c61, metalness: .92, roughness: .18, clearcoat: 1, clearcoatRoughness: .11,
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    phone.add(body)

    const back = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedShape(2.42, 5.12, .29), 16),
      new THREE.MeshPhysicalMaterial({ color: 0x282629, metalness: .68, roughness: .24, side: THREE.DoubleSide }),
    )
    back.position.z = -.105
    phone.add(back)

    const screenCanvas = document.createElement('canvas')
    screenCanvas.width = W
    screenCanvas.height = H
    canvasRef.current = screenCanvas
    drawScreen(screenCanvas, screenRef.current, playing, liked, quality, searchText)
    const screenTexture = new THREE.CanvasTexture(screenCanvas)
    screenTexture.colorSpace = THREE.SRGBColorSpace
    screenTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    textureRef.current = screenTexture

    // ShapeGeometry stores raw XY coordinates in its UV attribute by default.
    // Normalize those coordinates to the full [0, 1] canvas range, otherwise only
    // a tiny central portion of the app texture is sampled on the phone display.
    const screenGeometry = new THREE.ShapeGeometry(roundedShape(2.34, 5.04, .255), 18)
    const screenPositions = screenGeometry.getAttribute('position').array
    screenGeometry.setAttribute('uv', new THREE.BufferAttribute(normalizedShapeUVs(screenPositions), 2))
    const screenMesh = new THREE.Mesh(
      screenGeometry,
      new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }),
    )
    screenMesh.position.z = .145
    screenMesh.name = 'screen'
    phone.add(screenMesh)

    const glass = new THREE.Mesh(
      screenGeometry.clone(),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .075, roughness: .08, metalness: .08, clearcoat: 1, side: THREE.DoubleSide }),
    )
    glass.position.z = .151
    phone.add(glass)

    const island = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roundedShape(.76, .18, .09), { depth: .025, bevelEnabled: true, bevelSegments: 3, bevelSize: .01, bevelThickness: .01, curveSegments: 12 }),
      new THREE.MeshStandardMaterial({ color: 0x030407, roughness: .23, metalness: .1 }),
    )
    island.position.set(-.02, 2.34, .162)
    phone.add(island)
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(.035, 24),
      new THREE.MeshBasicMaterial({ color: 0x101a2f }),
    )
    lens.position.set(.25, 2.34, .193)
    phone.add(lens)

    const sideButtonMat = new THREE.MeshStandardMaterial({ color: 0x777174, metalness: .85, roughness: .3 })
    const makeButton = (x: number, y: number, length: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(.06, length, .13), sideButtonMat)
      mesh.position.set(x, y, -.005)
      phone.add(mesh)
    }
    makeButton(-1.285, .88, .48)
    makeButton(-1.285, .27, .36)
    makeButton(1.285, .64, .64)

    const backLogo = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedShape(.48, .48, .1)),
      new THREE.MeshBasicMaterial({ color: 0x9d4855, side: THREE.DoubleSide }),
    )
    backLogo.position.set(0, 0, -.114)
    backLogo.rotation.y = Math.PI
    phone.add(backLogo)

    const groundShadow = new THREE.Mesh(
      new THREE.CircleGeometry(2.15, 64),
      new THREE.MeshBasicMaterial({ color: 0x7b3e47, transparent: true, opacity: .09, depthWrite: false }),
    )
    groundShadow.scale.set(1, .36, 1)
    groundShadow.position.set(0, -2.86, -1)
    scene.add(groundShadow)

    phone.rotation.set(-.12, -.34, .06)
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const targetRotation = { x: -.12, y: -.34 }
    const baseRotation = { x: -.12, y: -.34 }
    let frame = 0
    const clock = new THREE.Clock()

    const resize = () => {
      const width = Math.max(1, host.clientWidth)
      const height = Math.max(1, host.clientHeight)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = width < 480 ? 10.6 : 9.6
      camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    const move = (event: PointerEvent) => {
      const bounds = renderer.domElement.getBoundingClientRect()
      const px = (event.clientX - bounds.left) / bounds.width
      const py = (event.clientY - bounds.top) / bounds.height
      pointer.set(px * 2 - 1, -(py * 2 - 1))
      targetRotation.y = baseRotation.y + (px - .5) * .62
      targetRotation.x = baseRotation.x - (py - .5) * .38
      if (!interactive) return
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(screenMesh, false)
      renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab'
    }
    const leave = () => {
      targetRotation.x = baseRotation.x
      targetRotation.y = baseRotation.y
      renderer.domElement.style.cursor = 'grab'
    }
    const click = (event: MouseEvent) => {
      if (!interactive) return
      const bounds = renderer.domElement.getBoundingClientRect()
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -(((event.clientY - bounds.top) / bounds.height) * 2 - 1))
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObject(screenMesh, false)[0]
      if (!hit?.uv) return
      const x = hit.uv.x * W
      const y = (1 - hit.uv.y) * H
      if (y > 1060 && y < 1100) {
        if (x < 170) changeScreen('home')
        else if (x < 270) changeScreen('library')
        else if (x < 355) changeScreen('lyrics')
        else changeScreen('search')
        return
      }
      if (y > 990 && y < 1060) {
        if (x > 400) setPlaying(value => !value)
        else if (x > 70) changeScreen('player')
        return
      }
      if (screenRef.current === 'home' && y > 290 && y < 615) changeScreen('player')
      else if (screenRef.current === 'library' && y > 270 && y < 690) changeScreen('player')
      else if (screenRef.current === 'lyrics' && y < 180) changeScreen('player')
      else if (screenRef.current === 'player') {
        if (y > 650 && y < 730 && x > 390) setLiked(value => !value)
        else if (y > 805 && y < 935) setPlaying(value => !value)
        else if (y > 940) changeScreen('lyrics')
      } else if (screenRef.current === 'settings' && y > 785 && y < 880) {
        setQuality(value => value === 'Balanced' ? 'High' : value === 'High' ? 'Data Saver' : 'Balanced')
      } else if (screenRef.current === 'search' && y > 440 && y < 740) {
        changeScreen('player')
      }
    }
    renderer.domElement.addEventListener('pointermove', move)
    renderer.domElement.addEventListener('pointerleave', leave)
    renderer.domElement.addEventListener('click', click)
    renderer.domElement.style.cursor = interactive ? 'grab' : 'default'

    const animate = () => {
      frame = requestAnimationFrame(animate)
      const time = clock.getElapsedTime()
      const scrollOffset = Math.sin(window.scrollY * .00046) * .1
      const wantedY = targetRotation.y + scrollOffset
      phone.rotation.x = THREE.MathUtils.damp(phone.rotation.x, targetRotation.x, 4.5, clock.getDelta())
      phone.rotation.y = THREE.MathUtils.damp(phone.rotation.y, wantedY, 4.5, .016)
      phone.rotation.z = THREE.MathUtils.damp(phone.rotation.z, .06 + Math.sin(time * .38) * .018, 3, .016)
      phone.position.y = Math.sin(time * .8) * .065
      groundShadow.material.opacity = .07 + (Math.sin(time * .8) + 1) * .015
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointermove', move)
      renderer.domElement.removeEventListener('pointerleave', leave)
      renderer.domElement.removeEventListener('click', click)
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement)
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach(item => item.dispose())
          else material.dispose()
        }
      })
      screenTexture.dispose()
      renderer.dispose()
      canvasRef.current = null
      textureRef.current = null
    }
  }, [interactive])

  return (
    <div className={'device3d ' + className}>
      <div className="device3d-host" ref={hostRef} />
      {label && <div className="device3d-caption">{label}</div>}
      <div className="device3d-hint"><span/> DRAG TO EXPLORE</div>
      {webglUnavailable && <div className="device3d-fallback">3D preview unavailable in this browser.</div>}
    </div>
  )
}

