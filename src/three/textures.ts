import * as THREE from 'three'

export interface ProceduralTextureSet {
  woodFloor: THREE.CanvasTexture
  porcelainTile: THREE.CanvasTexture
  darkTile: THREE.CanvasTexture
  plasterWall: THREE.CanvasTexture
  travertineFacade: THREE.CanvasTexture
  wovenRug: THREE.CanvasTexture
  tvDisplay: THREE.CanvasTexture
  kitchenBacksplash: THREE.CanvasTexture
  asphalt: THREE.CanvasTexture
  solarPanel: THREE.CanvasTexture
  dispose: () => void
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  return [canvas, ctx]
}

function wrapTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function createProceduralTextures(): ProceduralTextureSet {
  const all: THREE.CanvasTexture[] = []
  const track = (t: THREE.CanvasTexture) => {
    all.push(t)
    return t
  }

  // 1. Warm Oak Hardwood Plank Texture
  const woodFloor = (() => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#c59969'
    ctx.fillRect(0, 0, 512, 512)
    const plankH = 64
    for (let row = 0; row < 8; row++) {
      const y = row * plankH
      const shade = ((row * 37) % 18) - 9
      ctx.fillStyle = `rgb(${194 + shade}, ${149 + shade}, ${101 + shade})`
      ctx.fillRect(0, y, 512, plankH - 2)
      // Wood grain streaks
      ctx.strokeStyle = 'rgba(110, 72, 34, 0.14)'
      ctx.lineWidth = 1.2
      for (let g = 0; g < 16; g++) {
        const gy = y + 4 + ((g * 4) % (plankH - 8))
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 3, 340, gy - ((g % 3) - 1) * 3, 512, gy)
        ctx.stroke()
      }
      // Plank horizontal seam
      ctx.fillStyle = 'rgba(72, 46, 22, 0.35)'
      ctx.fillRect(0, y + plankH - 2, 512, 2)
      // Staggered vertical joint
      const jointX = ((row * 173 + 96) % 420) + 40
      ctx.fillRect(jointX, y, 2, plankH)
    }
    return track(wrapTexture(c, 3, 4))
  })()

  // 2. Porcelain Marble Floor Tile (Living/Kitchen/Terrace)
  const porcelainTile = (() => {
    const [c, ctx] = makeCanvas(512, 512)
    ctx.fillStyle = '#e7e2d8'
    ctx.fillRect(0, 0, 512, 512)
    const tile = 128
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const x = col * tile
        const y = r * tile
        const v = ((r * 7 + col * 13) % 8) - 4
        ctx.fillStyle = `rgb(${232 + v}, ${227 + v}, ${218 + v})`
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4)
        // Subtle marble vein
        ctx.strokeStyle = 'rgba(168, 158, 144, 0.25)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x + 12, y + 20 + (r % 2) * 30)
        ctx.quadraticCurveTo(x + 64, y + 55, x + tile - 10, y + tile - 24)
        ctx.stroke()
      }
    }
    ctx.strokeStyle = 'rgba(145, 138, 128, 0.45)'
    ctx.lineWidth = 3
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath()
      ctx.moveTo(i * tile, 0)
      ctx.lineTo(i * tile, 512)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * tile)
      ctx.lineTo(512, i * tile)
      ctx.stroke()
    }
    return track(wrapTexture(c, 2, 2))
  })()

  // 3. Dark Slate / Bathroom Floor Tile
  const darkTile = (() => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#5f6870'
    ctx.fillRect(0, 0, 256, 256)
    const tile = 64
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const v = ((r * 5 + col * 9) % 10) - 5
        ctx.fillStyle = `rgb(${96 + v}, ${105 + v}, ${112 + v})`
        ctx.fillRect(col * tile + 2, r * tile + 2, tile - 4, tile - 4)
      }
    }
    return track(wrapTexture(c, 2, 2))
  })()

  // 4. Subtle Architectural Plaster Wall
  const plasterWall = (() => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#f5efe4'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 256
      const y = (i * 137) % 256
      ctx.fillStyle = i % 2 === 0 ? 'rgba(210, 198, 180, 0.14)' : 'rgba(255, 255, 255, 0.18)'
      ctx.fillRect(x, y, 3, 2)
    }
    return track(wrapTexture(c, 2, 2))
  })()

  // 5. Exterior Travertine / Concrete Cladding
  const travertineFacade = (() => {
    const [c, ctx] = makeCanvas(512, 256)
    ctx.fillStyle = '#ece9e2'
    ctx.fillRect(0, 0, 512, 256)
    for (let row = 0; row < 4; row++) {
      const y = row * 64
      ctx.fillStyle = 'rgba(130, 125, 118, 0.28)'
      ctx.fillRect(0, y, 512, 2)
      const shift = (row % 2) * 128
      ctx.fillRect((128 + shift) % 512, y, 2, 64)
      ctx.fillRect((384 + shift) % 512, y, 2, 64)
    }
    return track(wrapTexture(c, 3, 2))
  })()

  // 6. Woven Geometric Area Rug
  const wovenRug = (() => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#dcd2be'
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = '#9c8b70'
    ctx.lineWidth = 6
    ctx.strokeRect(14, 14, 228, 228)
    ctx.strokeStyle = 'rgba(120, 102, 74, 0.35)'
    ctx.lineWidth = 2
    for (let i = 28; i < 236; i += 24) {
      ctx.beginPath()
      ctx.moveTo(24, i)
      ctx.lineTo(232, i)
      ctx.stroke()
    }
    return track(wrapTexture(c, 1, 1))
  })()

  // 7. Realistic 4K Smart LED TV Screen Artwork
  const tvDisplay = (() => {
    const [c, ctx] = makeCanvas(512, 288)
    const grad = ctx.createLinearGradient(0, 0, 512, 288)
    grad.addColorStop(0, '#0f2d4e')
    grad.addColorStop(0.55, '#1b6d6c')
    grad.addColorStop(1, '#d9983c')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 288)
    // Stylized mountain & sun scenic 4K wallpaper
    ctx.fillStyle = 'rgba(255, 224, 145, 0.85)'
    ctx.beginPath()
    ctx.arc(360, 102, 42, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(12, 29, 44, 0.72)'
    ctx.beginPath()
    ctx.moveTo(0, 288)
    ctx.lineTo(130, 145)
    ctx.lineTo(250, 230)
    ctx.lineTo(390, 130)
    ctx.lineTo(512, 240)
    ctx.lineTo(512, 288)
    ctx.closePath()
    ctx.fill()
    // Subtle Smart TV time & channel HUD bar
    ctx.fillStyle = 'rgba(0,0,0,0.45)'
    ctx.fillRect(16, 234, 210, 36)
    ctx.fillStyle = '#fef3c7'
    ctx.font = 'bold 14px sans-serif'
    ctx.fillText('4K UHD · CRESCENT LIVING', 28, 257)
    return track(wrapTexture(c, 1, 1))
  })()

  // 8. Kitchen Mosaic Backsplash
  const kitchenBacksplash = (() => {
    const [c, ctx] = makeCanvas(256, 128)
    ctx.fillStyle = '#f0ede6'
    ctx.fillRect(0, 0, 256, 128)
    ctx.strokeStyle = 'rgba(150, 145, 135, 0.45)'
    ctx.lineWidth = 2
    for (let y = 0; y < 128; y += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 32
      for (let x = -32; x < 256; x += 64) {
        ctx.strokeRect(x + offset, y, 64, 32)
      }
    }
    return track(wrapTexture(c, 3, 1))
  })()

  // 9. Textured Asphalt Driveway
  const asphalt = (() => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#242a33'
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 1600; i++) {
      const x = (i * 53) % 256
      const y = (i * 97) % 256
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.16)'
      ctx.fillRect(x, y, 2, 2)
    }
    return track(wrapTexture(c, 6, 6))
  })()

  // 10. Photovoltaic Solar Panel Grid
  const solarPanel = (() => {
    const [c, ctx] = makeCanvas(256, 256)
    ctx.fillStyle = '#12264f'
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = '#93c5fd'
    ctx.lineWidth = 3
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath()
      ctx.moveTo(i * 64, 0)
      ctx.lineTo(i * 64, 256)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * 64)
      ctx.lineTo(256, i * 64)
      ctx.stroke()
    }
    return track(wrapTexture(c, 1, 1))
  })()

  return {
    woodFloor,
    porcelainTile,
    darkTile,
    plasterWall,
    travertineFacade,
    wovenRug,
    tvDisplay,
    kitchenBacksplash,
    asphalt,
    solarPanel,
    dispose: () => {
      all.forEach((t) => t.dispose())
    },
  }
}
