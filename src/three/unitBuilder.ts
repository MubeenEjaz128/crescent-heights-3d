import * as THREE from 'three'
import { BUILDING_CONFIG, UNIT_ROOM_DIMENSIONS, type UnitSpec } from '../data/buildingData'
import type { BuildingMaterialLibrary } from './materials'

export interface AnimatedHinge {
  pivot: THREE.Object3D
  closedRotY: number
  openRotY: number
  mesh: THREE.Mesh
}

export interface AnimatedSlider {
  group: THREE.Object3D
  closedX: number
  openX: number
  mesh: THREE.Mesh
}

export interface UnitVisualHandle {
  unit: UnitSpec
  root: THREE.Group
  interiorGroup: THREE.Group
  hitMesh: THREE.Mesh
  hoverShell: THREE.Mesh
  selectedTrim: THREE.Group
  ceilingGroup: THREE.Group
  dimensionGroup: THREE.Group
  doorHinges: AnimatedHinge[]
  windowHinges: AnimatedHinge[]
  balconySlider: AnimatedSlider
  interactiveMeshes: THREE.Mesh[]
  setHighlightState: (state: 'none' | 'hovered' | 'isolated') => void
  setOpenness: (doorsAmount: number, windowsAmount: number) => void
}

class GeometryPool {
  private boxes = new Map<string, THREE.BoxGeometry>()
  private cylinders = new Map<string, THREE.CylinderGeometry>()

  box(w: number, h: number, d: number): THREE.BoxGeometry {
    const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`
    let geo = this.boxes.get(key)
    if (!geo) {
      geo = new THREE.BoxGeometry(w, h, d)
      this.boxes.set(key, geo)
    }
    return geo
  }

  cylinder(rt: number, rb: number, h: number, seg = 12): THREE.CylinderGeometry {
    const key = `${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`
    let geo = this.cylinders.get(key)
    if (!geo) {
      geo = new THREE.CylinderGeometry(rt, rb, h, seg)
      this.cylinders.set(key, geo)
    }
    return geo
  }

  dispose(): void {
    this.boxes.forEach((g) => g.dispose())
    this.cylinders.forEach((g) => g.dispose())
    this.boxes.clear()
    this.cylinders.clear()
  }
}

function createRoomSizeSprite(
  title: string,
  feet: string,
  areaSqFt: number
): {
  sprite: THREE.Sprite
  material: THREE.SpriteMaterial
  texture: THREE.CanvasTexture
} {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 92
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'rgba(11, 15, 23, 0.92)'
  ctx.beginPath()
  ctx.roundRect(6, 6, 308, 80, 16)
  ctx.fill()

  ctx.strokeStyle = 'rgba(226, 190, 137, 0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  ctx.fillStyle = '#eccda0'
  ctx.font = '700 18px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, 160, 29)

  ctx.fillStyle = '#f8fafc'
  ctx.font = '600 17px JetBrains Mono, monospace'
  ctx.fillText(`${feet}  ·  ${areaSqFt} ft²`, 160, 59)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(2.45, 0.72, 1)
  return { sprite, material, texture }
}

export class UnitFactory {
  private pool = new GeometryPool()
  private mats: BuildingMaterialLibrary
  private hitMaterial = new THREE.MeshBasicMaterial({ visible: false })
  private sharedDimensionTemplates: Array<{
    pos: [number, number, number]
    mat: THREE.SpriteMaterial
    tex: THREE.CanvasTexture
  }>

  constructor(mats: BuildingMaterialLibrary) {
    this.mats = mats
    this.sharedDimensionTemplates = UNIT_ROOM_DIMENSIONS.map((dim) => {
      const shortTitle = dim.shortLabel.split('  ')[0]
      const { material, texture } = createRoomSizeSprite(shortTitle, dim.feetSize, dim.areaSqFt)
      return {
        pos: dim.labelPosition,
        mat: material,
        tex: texture,
      }
    })
  }

  private addBox(
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = false,
    receiveShadow = true
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(this.pool.box(w, h, d), mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = castShadow
    mesh.receiveShadow = receiveShadow
    parent.add(mesh)
    return mesh
  }

  /**
   * Builds a wall with an interactive casement window (opens outward on hinges) OR sliding balcony portal.
   */
  private addInteractiveWindowWallX(
    parent: THREE.Object3D,
    startX: number,
    endX: number,
    z: number,
    thickness: number,
    wallHeight: number,
    winStartX: number,
    winEndX: number,
    sillY: number,
    headY: number,
    floorY: number,
    isBalconySlider: boolean,
    windowHinges: AnimatedHinge[],
    interactiveMeshes: THREE.Mesh[]
  ): AnimatedSlider | null {
    const winW = winEndX - winStartX
    const winH = headY - sillY

    if (winStartX > startX + 0.02) {
      const w = winStartX - startX
      this.addBox(parent, w, wallHeight, thickness, startX + w / 2, floorY + wallHeight / 2, z, this.mats.exteriorWall, true)
    }
    if (endX > winEndX + 0.02) {
      const w = endX - winEndX
      this.addBox(parent, w, wallHeight, thickness, winEndX + w / 2, floorY + wallHeight / 2, z, this.mats.exteriorWall, true)
    }
    if (sillY > 0.02) {
      this.addBox(parent, winW, sillY, thickness, (winStartX + winEndX) / 2, floorY + sillY / 2, z, this.mats.exteriorWall, true)
    }
    if (wallHeight - headY > 0.02) {
      const h = wallHeight - headY
      this.addBox(parent, winW, h, thickness, (winStartX + winEndX) / 2, floorY + headY + h / 2, z, this.mats.exteriorWall, true)
    }

    const cx = (winStartX + winEndX) / 2
    const cy = floorY + sillY + winH / 2
    // Outer frame
    this.addBox(parent, winW, 0.055, thickness + 0.03, cx, floorY + sillY + 0.025, z, this.mats.windowMullion)
    this.addBox(parent, winW, 0.055, thickness + 0.03, cx, floorY + headY - 0.025, z, this.mats.windowMullion)
    this.addBox(parent, 0.055, winH, thickness + 0.03, winStartX + 0.025, cy, z, this.mats.windowMullion)
    this.addBox(parent, 0.055, winH, thickness + 0.03, winEndX - 0.025, cy, z, this.mats.windowMullion)

    if (isBalconySlider) {
      // Left fixed glass panel
      const panelW = winW * 0.5
      this.addBox(parent, panelW, winH - 0.08, 0.035, winStartX + panelW * 0.5, cy, z - 0.02, this.mats.windowGlass)
      // Right sliding glass panel + frame + handle
      const sliderGrp = new THREE.Group()
      const closedX = winStartX + panelW * 1.5
      const openX = winStartX + panelW * 0.54
      sliderGrp.position.set(closedX, cy, z + 0.02)
      const slidePane = this.addBox(sliderGrp, panelW, winH - 0.08, 0.035, 0, 0, 0, this.mats.windowGlass)
      this.addBox(sliderGrp, panelW, 0.045, 0.05, 0, (winH - 0.08) / 2 - 0.02, 0, this.mats.windowMullion)
      this.addBox(sliderGrp, panelW, 0.045, 0.05, 0, -(winH - 0.08) / 2 + 0.02, 0, this.mats.windowMullion)
      this.addBox(sliderGrp, 0.045, winH - 0.08, 0.05, -panelW / 2 + 0.02, 0, 0, this.mats.windowMullion)
      this.addBox(sliderGrp, 0.045, winH - 0.08, 0.05, panelW / 2 - 0.02, 0, 0, this.mats.windowMullion)
      this.addBox(sliderGrp, 0.04, 0.24, 0.08, -panelW / 2 + 0.09, -0.05, 0, this.mats.chromeMetal)
      slidePane.userData.interactKind = 'window'
      interactiveMeshes.push(slidePane)
      parent.add(sliderGrp)
      return { group: sliderGrp, closedX, openX, mesh: slidePane }
    }

    // Dual-sash casement window (left half fixed, right half hinged outward)
    const halfW = winW * 0.5
    this.addBox(parent, halfW - 0.04, winH - 0.08, 0.035, winStartX + halfW * 0.5, cy, z, this.mats.windowGlass)
    this.addBox(parent, 0.045, winH, thickness + 0.02, cx, cy, z, this.mats.windowMullion)

    const hingePivot = new THREE.Group()
    hingePivot.position.set(winEndX - 0.03, cy, z + 0.02)
    const sashW = halfW - 0.05
    const sashGlass = this.addBox(hingePivot, sashW, winH - 0.08, 0.035, -sashW / 2, 0, 0, this.mats.windowGlass)
    this.addBox(hingePivot, sashW, 0.04, 0.05, -sashW / 2, (winH - 0.1) / 2, 0, this.mats.windowMullion)
    this.addBox(hingePivot, sashW, 0.04, 0.05, -sashW / 2, -(winH - 0.1) / 2, 0, this.mats.windowMullion)
    this.addBox(hingePivot, 0.04, winH - 0.08, 0.05, -sashW + 0.02, 0, 0, this.mats.windowMullion)
    sashGlass.userData.interactKind = 'window'
    interactiveMeshes.push(sashGlass)
    parent.add(hingePivot)

    windowHinges.push({
      pivot: hingePivot,
      closedRotY: 0,
      openRotY: -0.92, // swings outward cleanly
      mesh: sashGlass,
    })
    return null
  }

  private addInteractiveWindowWallZ(
    parent: THREE.Object3D,
    x: number,
    startZ: number,
    endZ: number,
    thickness: number,
    wallHeight: number,
    winStartZ: number,
    winEndZ: number,
    sillY: number,
    headY: number,
    floorY: number,
    openDirSign: 1 | -1,
    windowHinges: AnimatedHinge[],
    interactiveMeshes: THREE.Mesh[]
  ): void {
    const winD = winEndZ - winStartZ
    const winH = headY - sillY

    if (winStartZ > startZ + 0.02) {
      const d = winStartZ - startZ
      this.addBox(parent, thickness, wallHeight, d, x, floorY + wallHeight / 2, startZ + d / 2, this.mats.exteriorWall, true)
    }
    if (endZ > winEndZ + 0.02) {
      const d = endZ - winEndZ
      this.addBox(parent, thickness, wallHeight, d, x, floorY + wallHeight / 2, winEndZ + d / 2, this.mats.exteriorWall, true)
    }
    if (sillY > 0.02) {
      this.addBox(parent, thickness, sillY, winD, x, floorY + sillY / 2, (winStartZ + winEndZ) / 2, this.mats.exteriorWall, true)
    }
    if (wallHeight - headY > 0.02) {
      const h = wallHeight - headY
      this.addBox(parent, thickness, h, winD, x, floorY + headY + h / 2, (winStartZ + winEndZ) / 2, this.mats.exteriorWall, true)
    }
    const cz = (winStartZ + winEndZ) / 2
    const cy = floorY + sillY + winH / 2
    this.addBox(parent, thickness + 0.03, 0.055, winD, x, floorY + sillY + 0.025, cz, this.mats.windowMullion)
    this.addBox(parent, thickness + 0.03, 0.055, winD, x, floorY + headY - 0.025, cz, this.mats.windowMullion)
    this.addBox(parent, thickness + 0.03, winH, 0.055, x, cy, winStartZ + 0.025, this.mats.windowMullion)
    this.addBox(parent, thickness + 0.03, winH, 0.055, x, cy, winEndZ - 0.025, this.mats.windowMullion)

    // Half fixed + half outward-hinged casement
    const halfD = winD * 0.5
    this.addBox(parent, 0.035, winH - 0.08, halfD - 0.04, x, cy, winStartZ + halfD * 0.5, this.mats.windowGlass)
    this.addBox(parent, thickness + 0.02, winH, 0.045, x, cy, cz, this.mats.windowMullion)

    const hingePivot = new THREE.Group()
    hingePivot.position.set(x + openDirSign * 0.02, cy, winEndZ - 0.03)
    const sashD = halfD - 0.05
    const sashGlass = this.addBox(hingePivot, 0.035, winH - 0.08, sashD, 0, 0, -sashD / 2, this.mats.windowGlass)
    this.addBox(hingePivot, 0.05, 0.04, sashD, 0, (winH - 0.1) / 2, -sashD / 2, this.mats.windowMullion)
    this.addBox(hingePivot, 0.05, 0.04, sashD, 0, -(winH - 0.1) / 2, -sashD / 2, this.mats.windowMullion)
    this.addBox(hingePivot, 0.05, winH - 0.08, 0.04, 0, 0, -sashD + 0.02, this.mats.windowMullion)
    sashGlass.userData.interactKind = 'window'
    interactiveMeshes.push(sashGlass)
    parent.add(hingePivot)

    windowHinges.push({
      pivot: hingePivot,
      closedRotY: 0,
      openRotY: openDirSign * 0.88,
      mesh: sashGlass,
    })
  }

  private addInteractiveDoor(
    parent: THREE.Object3D,
    x: number,
    floorY: number,
    zCenter: number,
    doorWidth: number,
    openAngleRad: number,
    isMainDoor: boolean,
    doorHinges: AnimatedHinge[],
    interactiveMeshes: THREE.Mesh[]
  ): void {
    const doorH = 2.18
    if (isMainDoor) {
      // Main entrance door along X at z = -5.1
      this.addBox(parent, 0.05, doorH, 0.2, x - doorWidth / 2, floorY + doorH / 2, zCenter, this.mats.darkWalnut)
      this.addBox(parent, 0.05, doorH, 0.2, x + doorWidth / 2, floorY + doorH / 2, zCenter, this.mats.darkWalnut)
      this.addBox(parent, doorWidth, 0.05, 0.2, x, floorY + doorH, zCenter, this.mats.darkWalnut)

      const pivot = new THREE.Group()
      pivot.position.set(x - doorWidth / 2 + 0.03, floorY, zCenter)
      const leafW = doorWidth - 0.06
      const leaf = this.addBox(pivot, leafW, doorH - 0.04, 0.065, leafW / 2, (doorH - 0.04) / 2, 0, this.mats.darkWalnut, true)
      this.addBox(pivot, 0.14, 0.04, 0.12, leafW - 0.12, 1.04, 0, this.mats.brassAccent)
      leaf.userData.interactKind = 'door'
      interactiveMeshes.push(leaf)
      parent.add(pivot)
      doorHinges.push({ pivot, closedRotY: 0, openRotY: openAngleRad, mesh: leaf })
      return
    }

    // Interior partition door along Z at x = 0.24
    this.addBox(parent, 0.16, doorH, 0.05, x, floorY + doorH / 2, zCenter - doorWidth / 2 + 0.025, this.mats.darkWalnut)
    this.addBox(parent, 0.16, doorH, 0.05, x, floorY + doorH / 2, zCenter + doorWidth / 2 - 0.025, this.mats.darkWalnut)
    this.addBox(parent, 0.16, 0.05, doorWidth, x, floorY + doorH - 0.025, zCenter, this.mats.darkWalnut)

    const pivot = new THREE.Group()
    pivot.position.set(x, floorY, zCenter - doorWidth / 2 + 0.05)
    const leafW = doorWidth - 0.12
    const leaf = this.addBox(pivot, 0.045, doorH - 0.04, leafW, 0, (doorH - 0.04) / 2, leafW / 2, this.mats.lightOak, true)
    this.addBox(pivot, 0.1, 0.03, 0.12, 0, 1.02, leafW - 0.12, this.mats.brassAccent)
    leaf.userData.interactKind = 'door'
    interactiveMeshes.push(leaf)
    parent.add(pivot)

    doorHinges.push({
      pivot,
      closedRotY: 0,
      openRotY: openAngleRad,
      mesh: leaf,
    })
  }

  private addSplitAC(parent: THREE.Object3D, x: number, y: number, z: number, rotY = 0): void {
    const ac = new THREE.Group()
    ac.position.set(x, y, z)
    ac.rotation.y = rotY
    this.addBox(ac, 0.98, 0.28, 0.22, 0, 0, 0, this.mats.acBody, true)
    this.addBox(ac, 0.88, 0.04, 0.03, 0, -0.09, 0.11, this.mats.windowMullion)
    parent.add(ac)
  }

  private addCeilingFan(parent: THREE.Object3D, x: number, y: number, z: number): void {
    const fan = new THREE.Group()
    fan.position.set(x, y, z)
    const rod = new THREE.Mesh(this.pool.cylinder(0.02, 0.02, 0.26, 8), this.mats.chromeMetal)
    rod.position.y = -0.13
    fan.add(rod)
    const hub = new THREE.Mesh(this.pool.cylinder(0.11, 0.11, 0.08, 12), this.mats.darkWalnut)
    hub.position.y = -0.26
    fan.add(hub)
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(this.pool.box(0.56, 0.015, 0.11), this.mats.darkWalnut)
      const ang = (i * Math.PI * 2) / 3
      blade.position.set(Math.cos(ang) * 0.34, -0.26, Math.sin(ang) * 0.34)
      blade.rotation.y = -ang
      fan.add(blade)
    }
    parent.add(fan)
  }

  buildApartmentUnit(unit: UnitSpec): UnitVisualHandle {
    const root = new THREE.Group()
    root.position.set(unit.offsetX, 0, unit.offsetZ)
    root.rotation.y = unit.rotationY
    root.userData.unitId = unit.id
    root.userData.towerId = unit.towerId

    const W = BUILDING_CONFIG.unitWidth
    const D = BUILDING_CONFIG.unitMainDepth
    const slabH = 0.16
    const floorY = slabH
    const wallH = 2.86

    const doorHinges: AnimatedHinge[] = []
    const windowHinges: AnimatedHinge[] = []
    const interactiveMeshes: THREE.Mesh[] = []

    // 1. Floor slab & textured zones
    this.addBox(root, W, slabH, D, 0, slabH / 2, 0, this.mats.concreteSlab, false, true)
    this.addBox(root, 4.18, 0.02, 10.22, -1.9, floorY + 0.01, 0.0, this.mats.tileFloor, false, true)
    this.addBox(root, 3.64, 0.02, 7.15, 2.1, floorY + 0.01, 1.5, this.mats.woodFloor, false, true)
    this.addBox(root, 3.64, 0.02, 2.85, 2.1, floorY + 0.01, -3.65, this.mats.bathTileFloor, false, true)

    // 2. Exterior facade walls with interactive sliding portal & casement windows
    const balconySlider = this.addInteractiveWindowWallX(
      root, -4.05, -0.45, 5.1, 0.18, wallH, -2.9, -0.9, 0.0, 2.35, floorY, true, windowHinges, interactiveMeshes
    )!
    this.addInteractiveWindowWallX(
      root, -0.45, 4.05, 5.1, 0.18, wallH, 0.95, 3.35, 0.72, 2.38, floorY, false, windowHinges, interactiveMeshes
    )
    // Concrete sunshade eyebrow above Master Bedroom window
    this.addBox(root, 2.65, 0.08, 0.42, 2.15, floorY + 2.48, 5.34, this.mats.concreteSlab, true)

    this.addInteractiveWindowWallZ(root, -3.96, -5.2, 0.2, 0.18, wallH, -4.1, -2.5, 0.95, 2.35, floorY, -1, windowHinges, interactiveMeshes)
    this.addInteractiveWindowWallZ(root, -3.96, 0.2, 5.2, 0.18, wallH, 1.1, 3.6, 0.72, 2.38, floorY, -1, windowHinges, interactiveMeshes)
    this.addInteractiveWindowWallZ(root, 3.96, -5.2, -2.2, 0.18, wallH, -4.2, -3.1, 1.55, 2.35, floorY, 1, windowHinges, interactiveMeshes)
    this.addInteractiveWindowWallZ(root, 3.96, -2.2, 1.45, 0.18, wallH, -1.25, 0.55, 0.75, 2.35, floorY, 1, windowHinges, interactiveMeshes)
    this.addInteractiveWindowWallZ(root, 3.96, 1.45, 5.2, 0.18, wallH, 2.25, 4.15, 0.72, 2.38, floorY, 1, windowHinges, interactiveMeshes)

    // Rear corridor wall with working main entrance door
    this.addBox(root, 1.85, wallH, 0.18, -3.1, floorY + wallH / 2, -5.1, this.mats.exteriorWall, true)
    this.addBox(root, 5.25, wallH, 0.18, 1.42, floorY + wallH / 2, -5.1, this.mats.exteriorWall, true)
    this.addBox(root, 1.0, wallH - 2.25, 0.18, -1.68, floorY + 2.25 + (wallH - 2.25) / 2, -5.1, this.mats.exteriorWall, true)
    this.addInteractiveDoor(root, -1.68, floorY, -5.1, 0.96, -1.22, true, doorHinges, interactiveMeshes)

    // 3. Projecting Balcony
    const balW = 4.0
    const balD = BUILDING_CONFIG.balconyDepth
    const balCX = -1.85
    const balCZ = 5.2 + balD / 2
    this.addBox(root, balW, 0.14, balD, balCX, 0.09, balCZ, this.mats.concreteSlab, false, true)
    this.addBox(root, balW - 0.12, 0.02, balD - 0.12, balCX, 0.17, balCZ, this.mats.tileFloor, false, true)
    this.addBox(root, balW - 0.08, 0.98, 0.04, balCX, 0.67, 5.2 + balD - 0.04, this.mats.balconyGlass)
    this.addBox(root, 0.04, 0.98, balD - 0.06, -3.82, 0.67, balCZ, this.mats.balconyGlass)
    this.addBox(root, 0.04, 0.98, balD - 0.06, 0.12, 0.67, balCZ, this.mats.balconyGlass)
    this.addBox(root, balW, 0.05, 0.06, balCX, 1.17, 5.2 + balD - 0.04, this.mats.windowMullion)
    this.addBox(root, 0.06, 0.05, balD, -3.82, 1.17, balCZ, this.mats.windowMullion)
    this.addBox(root, 0.06, 0.05, balD, 0.12, 1.17, balCZ, this.mats.windowMullion)
    for (const px of [-3.82, -2.5, -1.2, 0.12]) {
      this.addBox(root, 0.05, 1.02, 0.05, px, 0.67, 5.2 + balD - 0.04, this.mats.chromeMetal)
    }
    for (const cx of [-3.25, -2.05]) {
      this.addBox(root, 0.62, 0.12, 0.62, cx, 0.42, 6.08, this.mats.lightOak, true)
      this.addBox(root, 0.56, 0.08, 0.56, cx, 0.5, 6.08, this.mats.fabricAccent)
      this.addBox(root, 0.62, 0.44, 0.1, cx, 0.68, 6.34, this.mats.lightOak, true)
    }
    const patioTbl = new THREE.Mesh(this.pool.cylinder(0.28, 0.28, 0.04, 14), this.mats.balconyGlass)
    patioTbl.position.set(-2.65, 0.56, 5.98)
    root.add(patioTbl)
    const patioStem = new THREE.Mesh(this.pool.cylinder(0.03, 0.14, 0.38, 10), this.mats.structuralSteel)
    patioStem.position.set(-2.65, 0.36, 5.98)
    root.add(patioStem)
    this.addBox(root, 0.72, 0.55, 0.28, -0.28, 0.45, 5.45, this.mats.acBody, true)
    this.addBox(root, 0.42, 0.38, 0.42, -0.45, 0.36, 6.32, this.mats.ceramicWhite, true)
    const plantTop = new THREE.Mesh(this.pool.cylinder(0.24, 0.14, 0.48, 8), this.mats.foliagePrimary)
    plantTop.position.set(-0.45, 0.75, 6.32)
    root.add(plantTop)

    for (const lx of [-3.98, -3.78, 3.78, 3.98]) {
      this.addBox(root, 0.06, wallH + 0.15, 0.12, lx, floorY + wallH / 2, 5.24, this.mats.copperLouver, true)
    }

    // 4. LOD Interior Partition Walls, Working Doors & Furniture
    const interiorGroup = new THREE.Group()
    root.add(interiorGroup)

    const partT = 0.12
    const partH = wallH
    this.addBox(interiorGroup, 1.58, partH, partT, -3.07, floorY + partH / 2, -1.2, this.mats.interiorWall, true)
    const spineSegs: Array<[number, number]> = [
      [-5.02, -4.1],
      [-2.9, -1.05],
      [0.15, 2.05],
      [3.25, 5.02],
    ]
    for (const [z0, z1] of spineSegs) {
      const len = z1 - z0
      this.addBox(interiorGroup, partT, partH, len, 0.24, floorY + partH / 2, (z0 + z1) / 2, this.mats.interiorWall, true)
    }
    for (const [dz0, dz1] of [
      [-4.1, -2.9],
      [-1.05, 0.15],
      [2.05, 3.25],
    ]) {
      const dl = dz1 - dz0
      const lh = partH - 2.22
      this.addBox(interiorGroup, partT, lh, dl, 0.24, floorY + 2.22 + lh / 2, (dz0 + dz1) / 2, this.mats.interiorWall, true)
    }
    this.addBox(interiorGroup, 3.6, partH, partT, 2.08, floorY + partH / 2, -2.2, this.mats.interiorWall, true)
    this.addBox(interiorGroup, 3.6, partH, partT, 2.08, floorY + partH / 2, 1.45, this.mats.interiorWall, true)

    this.addInteractiveDoor(interiorGroup, 0.24, floorY, -3.5, 1.15, -1.25, false, doorHinges, interactiveMeshes)
    this.addInteractiveDoor(interiorGroup, 0.24, floorY, -0.45, 1.15, -1.25, false, doorHinges, interactiveMeshes)
    this.addInteractiveDoor(interiorGroup, 0.24, floorY, 2.65, 1.15, -1.25, false, doorHinges, interactiveMeshes)

    this.buildLivingRoomFurniture(interiorGroup, floorY)
    this.buildKitchenFurniture(interiorGroup, floorY)
    this.buildMasterBedroomFurniture(interiorGroup, floorY)
    this.buildSecondBedroomFurniture(interiorGroup, floorY)
    this.buildBathroomFixtures(interiorGroup, floorY)

    // 5. Walkthrough Ceiling + Fans
    const ceilingGroup = new THREE.Group()
    ceilingGroup.visible = false
    this.addBox(ceilingGroup, W - 0.1, 0.12, D - 0.1, 0, floorY + wallH + 0.06, 0, this.mats.interiorWall, false, true)
    for (const [lx, lz] of [
      [-1.9, 2.1],
      [-2.1, -3.1],
      [2.1, 3.25],
      [2.1, -0.35],
      [2.1, -3.6],
    ]) {
      this.addBox(ceilingGroup, 0.7, 0.04, 0.7, lx, floorY + wallH - 0.01, lz, this.mats.ledBacklight)
    }
    this.addCeilingFan(ceilingGroup, -1.9, floorY + wallH, 2.1)
    this.addCeilingFan(ceilingGroup, 2.15, floorY + wallH, 3.25)
    this.addCeilingFan(ceilingGroup, 2.15, floorY + wallH, -0.35)
    root.add(ceilingGroup)

    // 6. 3D Room Size Sprites
    const dimensionGroup = new THREE.Group()
    for (const tmpl of this.sharedDimensionTemplates) {
      const sp = new THREE.Sprite(tmpl.mat)
      sp.position.set(...tmpl.pos)
      sp.scale.set(2.45, 0.72, 1)
      dimensionGroup.add(sp)
    }
    dimensionGroup.visible = false
    root.add(dimensionGroup)

    // 7. Interactive Hit Volume, Hover Shell & Selected Perimeter Trim
    const hitMesh = new THREE.Mesh(
      this.pool.box(W, BUILDING_CONFIG.unitHeight, D + balD * 0.45),
      this.hitMaterial
    )
    hitMesh.position.set(0, BUILDING_CONFIG.unitHeight / 2, balD * 0.2)
    hitMesh.userData.unitId = unit.id
    hitMesh.userData.towerId = unit.towerId
    root.add(hitMesh)

    const hoverShell = new THREE.Mesh(
      this.pool.box(W + 0.12, BUILDING_CONFIG.unitHeight + 0.08, D + 0.12),
      this.mats.hoverHighlightShell
    )
    hoverShell.position.set(0, BUILDING_CONFIG.unitHeight / 2, 0)
    hoverShell.visible = false
    hoverShell.raycast = () => {}
    root.add(hoverShell)

    const selectedTrim = new THREE.Group()
    const trimH = 0.07
    this.addBox(selectedTrim, W + 0.18, trimH, 0.08, 0, 0.18, 5.24, this.mats.selectedTrim)
    this.addBox(selectedTrim, W + 0.18, trimH, 0.08, 0, 0.18, -5.24, this.mats.selectedTrim)
    this.addBox(selectedTrim, 0.08, trimH, D + 0.18, -4.08, 0.18, 0, this.mats.selectedTrim)
    this.addBox(selectedTrim, 0.08, trimH, D + 0.18, 4.08, 0.18, 0, this.mats.selectedTrim)
    selectedTrim.visible = false
    root.add(selectedTrim)

    return {
      unit,
      root,
      interiorGroup,
      hitMesh,
      hoverShell,
      selectedTrim,
      ceilingGroup,
      dimensionGroup,
      doorHinges,
      windowHinges,
      balconySlider,
      interactiveMeshes,
      setHighlightState: (state) => {
        hoverShell.visible = state === 'hovered'
        selectedTrim.visible = state === 'isolated'
      },
      setOpenness: (doorsAmt, windowsAmt) => {
        for (const dh of doorHinges) {
          dh.pivot.rotation.y = THREE.MathUtils.lerp(dh.closedRotY, dh.openRotY, doorsAmt)
        }
        for (const wh of windowHinges) {
          wh.pivot.rotation.y = THREE.MathUtils.lerp(wh.closedRotY, wh.openRotY, windowsAmt)
        }
        balconySlider.group.position.x = THREE.MathUtils.lerp(
          balconySlider.closedX,
          balconySlider.openX,
          windowsAmt
        )
      },
    }
  }

  private buildLivingRoomFurniture(root: THREE.Group, floorY: number): void {
    this.addBox(root, 2.45, 0.02, 2.9, -2.05, floorY + 0.025, 2.25, this.mats.rugWeave, false, true)
    this.addBox(root, 0.92, 0.18, 2.45, -0.58, floorY + 0.2, 2.25, this.mats.darkWalnut, true)
    this.addBox(root, 0.88, 0.18, 2.38, -0.58, floorY + 0.36, 2.25, this.mats.fabricSofa, true)
    this.addBox(root, 0.18, 0.56, 2.45, -0.2, floorY + 0.56, 2.25, this.mats.fabricSofa, true)
    this.addBox(root, 0.92, 0.44, 0.18, -0.58, floorY + 0.42, 1.12, this.mats.fabricSofa, true)
    this.addBox(root, 0.92, 0.44, 0.18, -0.58, floorY + 0.42, 3.38, this.mats.fabricSofa, true)
    this.addBox(root, 1.55, 0.16, 0.86, -1.25, floorY + 0.19, 1.5, this.mats.darkWalnut, true)
    this.addBox(root, 1.52, 0.16, 0.82, -1.25, floorY + 0.34, 1.5, this.mats.fabricSofa, true)
    for (const cz of [1.55, 2.25, 2.95]) {
      this.addBox(root, 0.14, 0.3, 0.36, -0.36, floorY + 0.56, cz, this.mats.fabricAccent)
    }

    this.addBox(root, 0.72, 0.05, 1.18, -1.9, floorY + 0.4, 2.38, this.mats.darkWalnut, true)
    for (const [tx, tz] of [
      [-1.6, 1.85],
      [-2.2, 1.85],
      [-1.6, 2.9],
      [-2.2, 2.9],
    ]) {
      this.addBox(root, 0.04, 0.36, 0.04, tx, floorY + 0.2, tz, this.mats.brassAccent)
    }
    this.addBox(root, 0.34, 0.03, 0.46, -1.9, floorY + 0.44, 2.4, this.mats.ceramicWhite)

    // Slatted Walnut Media Wall + 55" 4K Smart LED TV + Backlight + Soundbar
    for (let sz = 1.25; sz <= 3.35; sz += 0.18) {
      this.addBox(root, 0.04, 2.45, 0.09, -3.84, floorY + 1.24, sz, this.mats.darkWalnut, true)
    }
    this.addBox(root, 0.42, 0.34, 2.25, -3.62, floorY + 0.36, 2.3, this.mats.lightOak, true)
    this.addBox(root, 0.44, 0.04, 2.28, -3.62, floorY + 0.54, 2.3, this.mats.kitchenCounter)
    this.addBox(root, 0.12, 0.08, 1.05, -3.55, floorY + 0.6, 2.3, this.mats.structuralSteel)
    this.addBox(root, 0.02, 0.96, 1.62, -3.81, floorY + 1.32, 2.3, this.mats.ledBacklight)
    this.addBox(root, 0.045, 0.88, 1.54, -3.76, floorY + 1.32, 2.3, this.mats.structuralSteel, true)
    this.addBox(root, 0.02, 0.81, 1.47, -3.73, floorY + 1.32, 2.3, this.mats.tvScreen)

    this.addSplitAC(root, -3.74, floorY + 2.52, 2.3, Math.PI / 2)
    this.addBox(root, 0.45, 2.38, 0.14, -3.22, floorY + 1.2, 4.92, this.mats.curtainFabric, true)
    this.addBox(root, 0.45, 2.38, 0.14, -0.62, floorY + 1.2, 4.92, this.mats.curtainFabric, true)

    const pole = new THREE.Mesh(this.pool.cylinder(0.025, 0.03, 1.65, 8), this.mats.brassAccent)
    pole.position.set(-3.45, floorY + 0.84, 4.35)
    root.add(pole)
    const shade = new THREE.Mesh(this.pool.cylinder(0.16, 0.22, 0.28, 12), this.mats.warmLampBulb)
    shade.position.set(-3.45, floorY + 1.65, 4.35)
    root.add(shade)
  }

  private buildKitchenFurniture(root: THREE.Group, floorY: number): void {
    this.addBox(root, 0.68, 0.88, 3.15, -3.52, floorY + 0.45, -3.15, this.mats.lightOak, true)
    this.addBox(root, 0.72, 0.05, 3.18, -3.51, floorY + 0.91, -3.15, this.mats.kitchenCounter, true)
    this.addBox(root, 0.03, 0.72, 3.1, -3.84, floorY + 1.28, -3.15, this.mats.kitchenBacksplash)
    this.addBox(root, 0.38, 0.72, 2.15, -3.68, floorY + 1.98, -3.5, this.mats.ceramicWhite, true)
    this.addBox(root, 0.04, 0.02, 2.1, -3.52, floorY + 1.61, -3.5, this.mats.ledBacklight)
    this.addBox(root, 0.48, 0.03, 0.74, -3.5, floorY + 0.94, -3.65, this.mats.structuralSteel)
    this.addBox(root, 0.54, 0.14, 0.82, -3.58, floorY + 1.68, -3.65, this.mats.applianceSteel, true)
    this.addBox(root, 0.24, 0.85, 0.26, -3.68, floorY + 2.15, -3.65, this.mats.applianceSteel)
    this.addBox(root, 0.46, 0.03, 0.72, -3.5, floorY + 0.93, -2.35, this.mats.applianceSteel)
    this.addBox(root, 0.04, 0.28, 0.04, -3.72, floorY + 1.08, -2.35, this.mats.chromeMetal)
    this.addBox(root, 0.14, 0.04, 0.04, -3.66, floorY + 1.21, -2.35, this.mats.chromeMetal)
    this.addBox(root, 0.74, 1.98, 0.84, -2.75, floorY + 1.0, -4.52, this.mats.applianceSteel, true)
    this.addBox(root, 0.02, 1.85, 0.02, -2.75, floorY + 1.0, -4.08, this.mats.structuralSteel)
    this.addBox(root, 0.95, 0.06, 1.5, -1.65, floorY + 0.76, -2.68, this.mats.darkWalnut, true)
    for (const [lx, lz] of [
      [-2.04, -3.32],
      [-1.26, -3.32],
      [-2.04, -2.04],
      [-1.26, -2.04],
    ]) {
      this.addBox(root, 0.05, 0.74, 0.05, lx, floorY + 0.38, lz, this.mats.structuralSteel)
    }
    for (const cz of [-3.08, -2.28]) {
      this.addBox(root, 0.42, 0.06, 0.42, -1.04, floorY + 0.45, cz, this.mats.fabricSofa, true)
      this.addBox(root, 0.06, 0.46, 0.42, -0.86, floorY + 0.68, cz, this.mats.fabricSofa, true)
      this.addBox(root, 0.42, 0.06, 0.42, -2.26, floorY + 0.45, cz, this.mats.fabricSofa, true)
      this.addBox(root, 0.06, 0.46, 0.42, -2.44, floorY + 0.68, cz, this.mats.fabricSofa, true)
    }
  }

  private buildMasterBedroomFurniture(root: THREE.Group, floorY: number): void {
    this.addBox(root, 0.06, 2.5, 2.4, 3.82, floorY + 1.26, 3.25, this.mats.darkWalnut, true)
    this.addBox(root, 2.08, 0.28, 1.72, 2.72, floorY + 0.16, 3.25, this.mats.darkWalnut, true)
    this.addBox(root, 0.14, 1.15, 1.82, 3.74, floorY + 0.58, 3.25, this.mats.fabricSofa, true)
    this.addBox(root, 1.96, 0.24, 1.62, 2.7, floorY + 0.39, 3.25, this.mats.bedLinen, true)
    this.addBox(root, 1.22, 0.05, 1.64, 2.34, floorY + 0.52, 3.25, this.mats.bedThrow)
    for (const pz of [2.84, 3.66]) {
      this.addBox(root, 0.42, 0.15, 0.65, 3.44, floorY + 0.56, pz, this.mats.bedLinen)
      this.addBox(root, 0.28, 0.16, 0.42, 3.26, floorY + 0.59, pz, this.mats.fabricAccent)
    }
    for (const nz of [2.1, 4.4]) {
      this.addBox(root, 0.46, 0.48, 0.48, 3.55, floorY + 0.25, nz, this.mats.lightOak, true)
      const lamp = new THREE.Mesh(this.pool.cylinder(0.11, 0.14, 0.22, 10), this.mats.warmLampBulb)
      lamp.position.set(3.55, floorY + 0.66, nz)
      root.add(lamp)
      const stem = new THREE.Mesh(this.pool.cylinder(0.02, 0.05, 0.14, 8), this.mats.brassAccent)
      stem.position.set(3.55, floorY + 0.54, nz)
      root.add(stem)
    }
    this.addBox(root, 1.95, 2.25, 0.58, 2.0, floorY + 1.13, 1.84, this.mats.lightOak, true)
    this.addBox(root, 0.58, 1.95, 0.02, 2.0, floorY + 1.15, 2.14, this.mats.mirrorGlass)
    this.addBox(root, 0.04, 0.72, 1.24, 0.35, floorY + 1.38, 3.25, this.mats.structuralSteel)
    this.addBox(root, 0.02, 0.66, 1.18, 0.38, floorY + 1.38, 3.25, this.mats.tvScreen)
    this.addSplitAC(root, 2.15, floorY + 2.52, 4.9, 0)
    this.addBox(root, 0.38, 2.25, 0.14, 1.0, floorY + 1.2, 4.9, this.mats.curtainFabric)
    this.addBox(root, 0.38, 2.25, 0.14, 3.35, floorY + 1.2, 4.9, this.mats.curtainFabric)
  }

  private buildSecondBedroomFurniture(root: THREE.Group, floorY: number): void {
    this.addBox(root, 1.95, 0.26, 1.28, 2.78, floorY + 0.15, 0.55, this.mats.lightOak, true)
    this.addBox(root, 0.12, 0.95, 1.32, 3.74, floorY + 0.48, 0.55, this.mats.fabricSofa, true)
    this.addBox(root, 1.86, 0.2, 1.2, 2.76, floorY + 0.36, 0.55, this.mats.bedLinen, true)
    this.addBox(root, 1.15, 0.05, 1.22, 2.42, floorY + 0.47, 0.55, this.mats.fabricAccent)
    this.addBox(root, 0.38, 0.12, 0.68, 3.45, floorY + 0.5, 0.55, this.mats.bedLinen)

    this.addBox(root, 1.4, 0.06, 0.64, 2.65, floorY + 0.74, -1.72, this.mats.darkWalnut, true)
    this.addBox(root, 0.06, 0.72, 0.56, 2.02, floorY + 0.37, -1.72, this.mats.structuralSteel)
    this.addBox(root, 0.06, 0.72, 0.56, 3.28, floorY + 0.37, -1.72, this.mats.structuralSteel)
    this.addBox(root, 0.62, 0.38, 0.03, 2.65, floorY + 1.04, -1.86, this.mats.structuralSteel)
    this.addBox(root, 0.58, 0.34, 0.02, 2.65, floorY + 1.04, -1.84, this.mats.tvScreen)
    this.addBox(root, 0.46, 0.06, 0.46, 2.65, floorY + 0.45, -1.05, this.mats.fabricSofa, true)
    this.addBox(root, 0.46, 0.44, 0.06, 2.65, floorY + 0.68, -0.84, this.mats.fabricSofa, true)

    this.addBox(root, 1.15, 2.2, 0.56, 1.1, floorY + 1.1, -1.8, this.mats.lightOak, true)
    this.addBox(root, 0.03, 0.72, 0.95, 0.33, floorY + 1.55, 0.85, this.mats.fabricAccent)
  }

  private buildBathroomFixtures(root: THREE.Group, floorY: number): void {
    this.addBox(root, 1.35, 0.06, 1.3, 3.12, floorY + 0.04, -4.3, this.mats.ceramicWhite)
    this.addBox(root, 0.04, 2.15, 1.3, 2.45, floorY + 1.08, -4.3, this.mats.balconyGlass)
    this.addBox(root, 1.32, 2.15, 0.04, 3.12, floorY + 1.08, -3.65, this.mats.balconyGlass)
    this.addBox(root, 0.04, 1.95, 0.04, 3.74, floorY + 1.15, -4.3, this.mats.chromeMetal)
    this.addBox(root, 0.28, 0.03, 0.28, 3.56, floorY + 2.1, -4.3, this.mats.chromeMetal)

    this.addBox(root, 1.3, 0.48, 0.52, 2.05, floorY + 0.55, -2.56, this.mats.darkWalnut, true)
    this.addBox(root, 1.34, 0.05, 0.55, 2.05, floorY + 0.81, -2.56, this.mats.kitchenCounter)
    this.addBox(root, 0.46, 0.12, 0.38, 2.05, floorY + 0.88, -2.56, this.mats.ceramicWhite)
    this.addBox(root, 0.04, 0.18, 0.04, 2.05, floorY + 0.94, -2.38, this.mats.chromeMetal)
    this.addBox(root, 1.18, 0.92, 0.03, 2.05, floorY + 1.54, -2.3, this.mats.ledBacklight)
    this.addBox(root, 1.1, 0.84, 0.03, 2.05, floorY + 1.54, -2.28, this.mats.mirrorGlass)

    this.addBox(root, 0.44, 0.42, 0.62, 1.15, floorY + 0.22, -4.58, this.mats.ceramicWhite, true)
    this.addBox(root, 0.44, 0.78, 0.22, 1.15, floorY + 0.4, -4.82, this.mats.ceramicWhite, true)
    this.addBox(root, 0.55, 0.04, 0.08, 0.35, floorY + 1.25, -3.9, this.mats.chromeMetal)
    this.addBox(root, 0.42, 0.38, 0.06, 0.37, floorY + 1.06, -3.9, this.mats.bedThrow)
  }

  dispose(): void {
    this.pool.dispose()
    this.hitMaterial.dispose()
    this.sharedDimensionTemplates.forEach((t) => {
      t.mat.dispose()
      t.tex.dispose()
    })
  }
}
