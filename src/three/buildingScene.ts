import * as THREE from 'three'
import {
  ALL_UNITS,
  BUILDING_CONFIG,
  TOWERS,
  type TowerConfig,
  type TowerId,
  type TowerSelection,
} from '../data/buildingData'
import type { BuildingMaterialLibrary } from './materials'
import { UnitFactory, type UnitVisualHandle } from './unitBuilder'

export interface FloorGroupHandle {
  floor: number
  group: THREE.Group
  badge: THREE.Sprite
  badgeMat: THREE.SpriteMaterial
  units: UnitVisualHandle[]
}

export interface TowerVisualHandle {
  config: TowerConfig
  root: THREE.Group
  groundGroup: THREE.Group
  frameGroup: THREE.Group
  coreGroup: THREE.Group
  rooftopGroup: THREE.Group
  towerBadge: THREE.Sprite
  towerBadgeMat: THREE.SpriteMaterial
  towerDimGroup: THREE.Group
  floors: FloorGroupHandle[]
  lobbyDoorLeft: THREE.Mesh
  lobbyDoorRight: THREE.Mesh
  liftCarGroup: THREE.Group
  liftDoorLeft: THREE.Mesh
  liftDoorRight: THREE.Mesh
  updateLayout: (
    floorSeparation: number,
    visibleMaxFloor: number | null,
    isTowerFocused: boolean,
    isolatedUnitId: string | null,
    hoveredUnitId: string | null,
    isWalkthrough: boolean,
    showSizes: boolean,
    showTowerBadge: boolean
  ) => void
  setLiftState: (floorPosition: number, floorSeparation: number, doorOpenAmt: number) => void
}

export interface BuildingSceneHandle {
  root: THREE.Group
  siteGroup: THREE.Group
  towersById: Map<TowerId, TowerVisualHandle>
  unitsById: Map<string, UnitVisualHandle>
  hitMeshes: THREE.Mesh[]
  interactiveMeshes: THREE.Mesh[]
  gateMeshes: THREE.Mesh[]
  streetLights: THREE.PointLight[]
  updateScene: (params: {
    selectedTower: TowerSelection
    floorSeparation: number
    visibleMaxFloor: number | null
    isolatedUnitId: string | null
    hoveredUnitId: string | null
    isWalkthrough: boolean
    showSizes: boolean
    gateOpenAmount: number
    doorsOpenAmount: number
    windowsOpenAmount: number
    perDoorOverrides: Map<THREE.Mesh, boolean>
    perWindowOverrides: Map<THREE.Mesh, boolean>
  }) => void
  setTowerLift: (towerId: TowerId, floorPos: number, separation: number, doorAmt: number) => void
  dispose: () => void
}

function createTextSprite(
  topText: string,
  subText: string | null,
  width = 280,
  height = 76
): {
  sprite: THREE.Sprite
  material: THREE.SpriteMaterial
  texture: THREE.CanvasTexture
} {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(11, 15, 23, 0.92)'
  ctx.beginPath()
  ctx.roundRect(6, 6, width - 12, height - 12, 20)
  ctx.fill()

  ctx.strokeStyle = 'rgba(226, 190, 137, 0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (subText) {
    ctx.fillStyle = '#eccda0'
    ctx.font = '700 20px Inter, system-ui, sans-serif'
    ctx.fillText(topText, width / 2, height * 0.34)
    ctx.fillStyle = '#f8fafc'
    ctx.font = '600 17px JetBrains Mono, monospace'
    ctx.fillText(subText, width / 2, height * 0.68)
  } else {
    ctx.fillStyle = '#eccda0'
    ctx.font = '700 24px Inter, system-ui, sans-serif'
    ctx.fillText(topText, width / 2, height / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  })
  const sprite = new THREE.Sprite(material)
  return { sprite, material, texture }
}

function createSignboardTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0c1018'
  ctx.fillRect(0, 0, 512, 128)
  ctx.strokeStyle = '#dfb77e'
  ctx.lineWidth = 6
  ctx.strokeRect(8, 8, 496, 112)
  ctx.fillStyle = '#eccda0'
  ctx.font = 'bold 32px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(title, 256, 54)
  ctx.fillStyle = '#cbd5e1'
  ctx.font = '600 18px Inter, sans-serif'
  ctx.fillText(subtitle, 256, 94)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function buildFullBuildingScene(mats: BuildingMaterialLibrary): BuildingSceneHandle {
  const root = new THREE.Group()
  const unitFactory = new UnitFactory(mats)
  const disposableGeos: THREE.BufferGeometry[] = []
  const disposableTextures: THREE.Texture[] = []
  const disposableMats: THREE.Material[] = []

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g)
    return g
  }

  const box = (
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
  ): THREE.Mesh => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d))
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = castShadow
    m.receiveShadow = receiveShadow
    parent.add(m)
    return m
  }

  const hitMeshes: THREE.Mesh[] = []
  const interactiveMeshes: THREE.Mesh[] = []
  const gateMeshes: THREE.Mesh[] = []
  const unitsById = new Map<string, UnitVisualHandle>()

  // =========================================================================
  // 1. MASTER-PLANNED 3-TOWER COMPOUND (94m × 74m Gated Site + Fountain Plaza)
  // =========================================================================
  const siteGroup = new THREE.Group()
  root.add(siteGroup)

  // Main earth & asphalt road deck
  box(siteGroup, 94, 0.7, 74, 0, -0.42, -2, mats.asphalt, false, true)
  // Landscaped estate lawn base
  box(siteGroup, 90, 0.08, 70, 0, -0.05, -2, mats.grass, false, true)

  // Boulevard driveway loop & cross-avenues connecting Tower A, B, C
  box(siteGroup, 84, 0.09, 7.6, 0, -0.03, 25.5, mats.asphalt, false, true)
  box(siteGroup, 84, 0.09, 6.2, 0, -0.03, -29.8, mats.asphalt, false, true)
  box(siteGroup, 7.2, 0.09, 60, -41.5, -0.03, -2, mats.asphalt, false, true)
  box(siteGroup, 7.2, 0.09, 60, 41.5, -0.03, -2, mats.asphalt, false, true)

  // Central Pedestrian Promenade & Reflecting Water Fountain Plaza (x: -13..+13, z: +4..+21)
  box(siteGroup, 26, 0.14, 19, 0, 0.02, 12.2, mats.tileFloor, false, true)
  // Circular Fountain Basin with illuminated water & sculptural stone tiers
  const basinOuter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.4, 4.6, 0.55, 24)),
    mats.perimeterWall
  )
  basinOuter.position.set(0, 0.28, 12.2)
  basinOuter.receiveShadow = true
  siteGroup.add(basinOuter)

  const fountainWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.25,
  })
  disposableMats.push(fountainWaterMat)
  const waterDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.9, 3.9, 0.12, 24)),
    fountainWaterMat
  )
  waterDisc.position.set(0, 0.48, 12.2)
  siteGroup.add(waterDisc)

  const fountainTier = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.95, 1.35, 1.45, 16)),
    mats.copperLouver
  )
  fountainTier.position.set(0, 0.9, 12.2)
  siteGroup.add(fountainTier)

  // Plaza Pergola Benches & Planters
  for (const bx of [-8.2, 8.2]) {
    box(siteGroup, 2.2, 0.12, 0.65, bx, 0.46, 12.2, mats.copperLouver, true)
    box(siteGroup, 0.14, 0.42, 0.5, bx - 0.85, 0.24, 12.2, mats.structuralSteel)
    box(siteGroup, 0.14, 0.42, 0.5, bx + 0.85, 0.24, 12.2, mats.structuralSteel)
    box(siteGroup, 3.4, 0.48, 0.9, bx, 0.28, 19.2, mats.foliageSecondary, true)
  }

  // Compound Boundary Wall (x: ±46, z: -34 .. +31.5) with Gated Security Entry at x = -11..0, z = +31.5
  const wallZFront = 31.5
  const wallZBack = -34.5
  const wallX = 45.8
  box(siteGroup, 45.8, 1.0, 0.28, 22.9, 0.46, wallZFront, mats.perimeterWall, true)
  box(siteGroup, 34.0, 1.0, 0.28, -28.8, 0.46, wallZFront, mats.perimeterWall, true)
  box(siteGroup, wallX * 2, 1.0, 0.28, 0, 0.46, wallZBack, mats.perimeterWall, true)
  box(siteGroup, 0.28, 1.0, wallZFront - wallZBack, -wallX, 0.46, (wallZFront + wallZBack) / 2, mats.perimeterWall, true)
  box(siteGroup, 0.28, 1.0, wallZFront - wallZBack, wallX, 0.46, (wallZFront + wallZBack) / 2, mats.perimeterWall, true)

  // Security Checkpost, Illuminated Signboard & Functional Boom Barrier Gate
  box(siteGroup, 0.95, 2.5, 0.95, -11.4, 1.2, wallZFront, mats.perimeterWall, true)
  box(siteGroup, 0.95, 2.5, 0.95, 0.4, 1.2, wallZFront, mats.perimeterWall, true)
  box(siteGroup, 2.6, 2.4, 2.2, -13.2, 1.2, wallZFront - 1.3, mats.exteriorWall, true)
  box(siteGroup, 2.9, 0.14, 2.45, -13.2, 2.45, wallZFront - 1.3, mats.copperLouver, true)
  box(siteGroup, 1.6, 0.95, 0.05, -13.2, 1.4, wallZFront - 0.18, mats.windowGlass)

  // Animated Boom Barrier Arm pivoted at x = -10.8
  const gateArmPivot = new THREE.Group()
  gateArmPivot.position.set(-10.6, 1.05, wallZFront)
  const gateArmMesh = box(gateArmPivot, 8.8, 0.11, 0.11, 4.4, 0, 0, mats.safetyYellow, true)
  gateArmMesh.userData.interactKind = 'gate'
  gateMeshes.push(gateArmMesh)
  interactiveMeshes.push(gateArmMesh)
  siteGroup.add(gateArmPivot)

  const signTex = createSignboardTexture('CRESCENT COMPLEX', 'AL-NOOR LEGACY · DHA PHASE 8 LAHORE')
  disposableTextures.push(signTex)
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: signTex,
    emissiveIntensity: 0.35,
  })
  disposableMats.push(signMat)
  box(siteGroup, 6.4, 1.75, 0.38, 4.4, 0.9, wallZFront + 0.12, mats.structuralSteel, true)
  box(siteGroup, 5.9, 1.35, 0.06, 4.4, 0.95, wallZFront + 0.32, signMat)

  // Compound Trees & Street Lamps
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 1.35, 8))
  const crownGeo1 = trackGeo(new THREE.IcosahedronGeometry(1.08, 1))
  const crownGeo2 = trackGeo(new THREE.IcosahedronGeometry(0.84, 1))
  const treeCoords: Array<[number, number]> = [
    [-42, 29],
    [-32, 29],
    [-20, 29],
    [12, 29],
    [24, 29],
    [36, 29],
    [43, 18],
    [43, 4],
    [43, -12],
    [43, -26],
    [-43, 18],
    [-43, 4],
    [-43, -12],
    [-43, -26],
    [-28, -32],
    [-14, -32],
    [14, -32],
    [28, -32],
    [-14, 12],
    [14, 12],
  ]
  for (const [tx, tz] of treeCoords) {
    const tGrp = new THREE.Group()
    tGrp.position.set(tx, 0, tz)
    const trunk = new THREE.Mesh(trunkGeo, mats.treeTrunk)
    trunk.position.y = 0.68
    trunk.castShadow = true
    tGrp.add(trunk)
    const c1 = new THREE.Mesh(crownGeo1, mats.foliagePrimary)
    c1.position.set(0, 1.95, 0)
    c1.castShadow = true
    tGrp.add(c1)
    const c2 = new THREE.Mesh(crownGeo2, mats.foliageSecondary)
    c2.position.set(0.42, 2.35, -0.22)
    tGrp.add(c2)
    siteGroup.add(tGrp)
  }

  const streetLights: THREE.PointLight[] = []
  for (const [lx, lz] of [
    [-32, 22],
    [-15, 22],
    [15, 22],
    [32, 22],
    [-15, -2],
    [15, -2],
  ]) {
    const lGrp = new THREE.Group()
    lGrp.position.set(lx, 0, lz)
    box(lGrp, 0.1, 3.6, 0.1, 0, 1.8, 0, mats.lampPost, true)
    box(lGrp, 0.1, 0.1, 0.75, 0, 3.55, 0.34, mats.lampPost)
    box(lGrp, 0.26, 0.08, 0.4, 0, 3.48, 0.62, mats.streetBulb)
    siteGroup.add(lGrp)
  }
  for (const [px, pz] of [
    [-22, 20],
    [0, 14],
    [22, 20],
  ]) {
    const pt = new THREE.PointLight(0xffcb78, 12, 32, 1.5)
    pt.position.set(px, 4.5, pz)
    siteGroup.add(pt)
    streetLights.push(pt)
  }

  // Compound Cars & Marked Visitor Bays
  const addCar = (x: number, z: number, rotY: number, paintIdx: number) => {
    const car = new THREE.Group()
    car.position.set(x, 0.04, z)
    car.rotation.y = rotY
    const paint = mats.carPaints[paintIdx % mats.carPaints.length]
    box(car, 1.78, 0.56, 3.9, 0, 0.46, 0, paint, true)
    box(car, 1.54, 0.48, 2.05, 0, 0.96, -0.15, paint, true)
    box(car, 1.58, 0.36, 1.85, 0, 0.94, -0.14, mats.carGlass)
    box(car, 0.36, 0.16, 0.06, -0.58, 0.5, 1.96, mats.headlight)
    box(car, 0.36, 0.16, 0.06, 0.58, 0.5, 1.96, mats.headlight)
    box(car, 0.36, 0.14, 0.06, -0.58, 0.52, -1.96, mats.taillight)
    box(car, 0.36, 0.14, 0.06, 0.58, 0.52, -1.96, mats.taillight)
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12))
    wheelGeo.rotateZ(Math.PI / 2)
    for (const [wx, wz] of [
      [-0.86, 1.18],
      [0.86, 1.18],
      [-0.86, -1.18],
      [0.86, -1.18],
    ]) {
      const w = new THREE.Mesh(wheelGeo, mats.carTire)
      w.position.set(wx, 0.3, wz)
      car.add(w)
    }
    siteGroup.add(car)
  }

  for (let i = 0; i < 6; i++) {
    box(siteGroup, 0.09, 0.02, 4.4, -36 + i * 3.2, 0.03, 25.8, mats.roadLine, false, true)
    box(siteGroup, 0.09, 0.02, 4.4, 19 + i * 3.2, 0.03, 25.8, mats.roadLine, false, true)
  }
  addCar(-34.4, 25.8, Math.PI, 0)
  addCar(-31.2, 25.8, Math.PI, 1)
  addCar(-24.8, 25.8, Math.PI, 2)
  addCar(20.6, 25.8, Math.PI, 3)
  addCar(27.0, 25.8, Math.PI, 4)
  addCar(30.2, 25.8, Math.PI, 5)
  addCar(-41.5, 4, Math.PI / 2, 0)
  addCar(41.5, -6, -Math.PI / 2, 2)

  // =========================================================================
  // 2. BUILD TOWER FACTORY (Builds Tower A, Tower B, Tower C cleanly)
  // =========================================================================
  const towersById = new Map<TowerId, TowerVisualHandle>()

  const buildTower = (towerCfg: TowerConfig): TowerVisualHandle => {
    const tRoot = new THREE.Group()
    tRoot.position.set(...towerCfg.worldOffset)
    tRoot.rotation.y = towerCfg.rotationY
    tRoot.userData.towerId = towerCfg.id
    root.add(tRoot)

    const gH = BUILDING_CONFIG.groundHeight // 3.8
    const fH = BUILDING_CONFIG.floorHeight // 3.25
    const numFloors = towerCfg.floors
    const baseBuildingH = gH + numFloors * fH

    // Tower Podium Plinth
    box(tRoot, 28.2, 0.22, 25.8, 0.6, 0.03, 0, mats.concreteSlab, false, true)

    // --- Ground Stilt Parking + Architectural Front Elevation Entrance Colonnade ---
    const groundGroup = new THREE.Group()
    tRoot.add(groundGroup)
    box(groundGroup, 26.2, 0.16, 24.4, 0, 0.12, 0, mats.concreteSlab, false, true)
    for (const cx of [-12.3, -4.1, 4.1, 12.3]) {
      for (const cz of [-11.5, -2.2, 2.2, 11.5]) {
        box(groundGroup, 0.56, gH, 0.56, cx, gH / 2, cz, mats.concreteSlab, true, true)
        box(groundGroup, 0.62, 0.9, 0.62, cx, 0.65, cz, mats.safetyYellow)
      }
    }
    for (const px of [-8.2, 0, 8.2]) {
      box(groundGroup, 0.08, 0.02, 4.2, px - 1.5, 0.21, 7.2, mats.roadLine, false, true)
      box(groundGroup, 0.08, 0.02, 4.2, px + 1.5, 0.21, 7.2, mats.roadLine, false, true)
      box(groundGroup, 0.08, 0.02, 4.2, px - 1.5, 0.21, -7.2, mats.roadLine, false, true)
      box(groundGroup, 0.08, 0.02, 4.2, px + 1.5, 0.21, -7.2, mats.roadLine, false, true)
    }

    // Architectural Front Elevation Grand Entrance Lobby Portal (centered at front +Z = +12.2)
    box(groundGroup, 6.4, 0.28, 3.0, 0, gH - 0.16, 12.8, mats.copperLouver, true)
    box(groundGroup, 0.45, gH - 0.2, 0.45, -2.8, (gH - 0.2) / 2, 13.8, mats.exteriorWall, true)
    box(groundGroup, 0.45, gH - 0.2, 0.45, 2.8, (gH - 0.2) / 2, 13.8, mats.exteriorWall, true)
    // Lobby warm soffit LED strip
    box(groundGroup, 5.4, 0.05, 0.35, 0, gH - 0.32, 13.4, mats.ledBacklight)
    // Functional sliding glass lobby entrance doors!
    const lobbyDoorLeft = box(groundGroup, 1.35, 2.85, 0.06, -0.68, 1.55, 11.75, mats.windowGlass)
    const lobbyDoorRight = box(groundGroup, 1.35, 2.85, 0.06, 0.68, 1.55, 11.75, mats.windowGlass)
    lobbyDoorLeft.userData.interactKind = 'gate'
    lobbyDoorRight.userData.interactKind = 'gate'
    gateMeshes.push(lobbyDoorLeft, lobbyDoorRight)
    interactiveMeshes.push(lobbyDoorLeft, lobbyDoorRight)

    // Side core glass lobby vestibule + Standby Generator
    box(groundGroup, 4.1, gH - 0.1, 4.3, 14.8, gH / 2, 0, mats.windowGlass)
    box(groundGroup, 2.6, 0.22, 4.8, 17.5, gH - 0.35, 0, mats.copperLouver, true)
    box(groundGroup, 2.8, 1.55, 1.4, -10.8, 0.95, -9.8, mats.bedThrow, true)

    // --- Architectural Structural Frame & Louvers ---
    const frameGroup = new THREE.Group()
    tRoot.add(frameGroup)

    const wireGeo = trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(25.8, baseBuildingH, 24.4)))
    const wireSeg = new THREE.LineSegments(wireGeo, mats.wireframeFrame)
    wireSeg.position.y = baseBuildingH / 2
    frameGroup.add(wireSeg)

    const louverColumns: THREE.Mesh[] = []
    for (const [lx, lz] of [
      [-12.85, 11.75],
      [-12.6, 11.75],
      [12.6, 11.75],
      [12.85, 11.75],
      [-12.85, -11.75],
      [12.85, -11.75],
      [-4.2, 12.1],
      [4.2, 12.1],
    ]) {
      const geo = trackGeo(new THREE.BoxGeometry(0.12, 1, 0.18))
      const m = new THREE.Mesh(geo, mats.copperLouver)
      m.position.set(lx, baseBuildingH / 2, lz)
      m.scale.y = baseBuildingH
      frameGroup.add(m)
      louverColumns.push(m)
    }

    // Tower floating badge & dimension sprites
    const { sprite: towerBadge, material: towerBadgeMat, texture: tbTex } = createTextSprite(
      towerCfg.shortName.toUpperCase(),
      `${towerCfg.floors} Floors · ${towerCfg.totalUnits} Flats`,
      280,
      78
    )
    towerBadge.scale.set(7.2, 2.0, 1)
    towerBadge.position.set(0, baseBuildingH + 7.2, 0)
    tRoot.add(towerBadge)
    disposableTextures.push(tbTex)
    disposableMats.push(towerBadgeMat)

    const towerDimGroup = new THREE.Group()
    const tDims: Array<{ top: string; sub: string; pos: [number, number, number] }> = [
      { top: `${towerCfg.shortName.toUpperCase()} WIDTH`, sub: towerCfg.footprintFeet, pos: [0, 1.5, 15.2] },
      { top: `${towerCfg.shortName.toUpperCase()} HEIGHT`, sub: towerCfg.heightFeet, pos: [-15.2, baseBuildingH * 0.56, 12.2] },
    ]
    for (const d of tDims) {
      const { sprite, material, texture } = createTextSprite(d.top, d.sub, 300, 84)
      sprite.position.set(...d.pos)
      sprite.scale.set(4.8, 1.35, 1)
      towerDimGroup.add(sprite)
      disposableMats.push(material)
      disposableTextures.push(texture)
    }
    tRoot.add(towerDimGroup)

    // --- Shared Glass Elevator & Dual Staircase Core (with Functional Animated Lift Car!) ---
    const coreGroup = new THREE.Group()
    tRoot.add(coreGroup)

    const coreShaftMeshes: THREE.Mesh[] = []
    const addCoreStretchBox = (w: number, d: number, x: number, z: number, mat: THREE.Material) => {
      const geo = trackGeo(new THREE.BoxGeometry(w, 1, d))
      const m = new THREE.Mesh(geo, mat)
      m.position.set(x, baseBuildingH / 2, z)
      m.scale.y = baseBuildingH
      m.castShadow = true
      m.receiveShadow = true
      coreGroup.add(m)
      coreShaftMeshes.push(m)
    }
    addCoreStretchBox(0.24, 4.6, 17.0, 0, mats.exteriorWall)
    addCoreStretchBox(4.4, 0.24, 14.8, -2.3, mats.exteriorWall)
    addCoreStretchBox(4.4, 0.24, 14.8, 2.3, mats.exteriorWall)
    addCoreStretchBox(0.08, 4.4, 12.65, 0, mats.windowGlass)

    // Elevator steel guide rails inside shaft
    addCoreStretchBox(0.08, 0.08, 13.1, -1.95, mats.structuralSteel)
    addCoreStretchBox(0.08, 0.08, 14.6, -1.95, mats.structuralSteel)

    // Functional 3D Animated Elevator Cabin + Sliding Cabin Doors + Warm Ceiling Light!
    const liftCarGroup = new THREE.Group()
    liftCarGroup.position.set(13.85, 0.2, -1.1)
    box(liftCarGroup, 1.55, 0.12, 1.55, 0, 0.06, 0, mats.structuralSteel) // Floor
    box(liftCarGroup, 1.55, 0.12, 1.55, 0, 2.42, 0, mats.structuralSteel) // Roof
    box(liftCarGroup, 1.35, 0.04, 1.35, 0, 2.34, 0, mats.ledBacklight) // Cabin LED panel
    box(liftCarGroup, 1.5, 2.28, 0.06, 0, 1.24, -0.74, mats.applianceSteel) // Back wall
    box(liftCarGroup, 0.06, 2.28, 1.5, 0.74, 1.24, 0, mats.applianceSteel) // Right wall
    box(liftCarGroup, 0.06, 2.28, 1.5, -0.74, 1.24, 0, mats.windowGlass) // Panoramic glass side
    // Sliding front cabin doors (part along Z!)
    const liftDoorLeft = box(liftCarGroup, 0.68, 2.18, 0.05, -0.35, 1.2, 0.74, mats.chromeMetal)
    const liftDoorRight = box(liftCarGroup, 0.68, 2.18, 0.05, 0.35, 1.2, 0.74, mats.chromeMetal)
    coreGroup.add(liftCarGroup)

    const stairLevels: THREE.Group[] = []
    for (let i = 0; i <= numFloors; i++) {
      const st = new THREE.Group()
      box(st, 4.1, 0.16, 4.2, 14.8, 0.08, 0, mats.concreteSlab)
      for (let s = 0; s < 8; s++) {
        box(st, 0.28, 0.18, 1.15, 14.4 + s * 0.25, 0.2 + s * 0.2, 1.0, mats.corridorFloor)
      }
      coreGroup.add(st)
      stairLevels.push(st)
    }

    // --- Residential Floors ---
    const floors: FloorGroupHandle[] = []
    for (let f = 1; f <= numFloors; f++) {
      const floorGroup = new THREE.Group()
      tRoot.add(floorGroup)

      box(floorGroup, 25.4, 0.16, 2.6, 0, 0.08, 0, mats.corridorFloor, false, true)
      box(floorGroup, 25.9, 0.14, 0.1, 0, 0.08, 11.75, mats.structuralSteel)
      box(floorGroup, 25.9, 0.14, 0.1, 0, 0.08, -11.75, mats.structuralSteel)
      box(floorGroup, 0.06, 2.8, 2.5, -12.68, 1.56, 0, mats.windowGlass)

      for (const dx of [-4.22, 4.22]) {
        box(floorGroup, 0.22, 2.85, 10.4, dx, 1.58, 6.5, mats.exteriorWall, true)
        box(floorGroup, 0.22, 2.85, 10.4, dx, 1.58, -6.5, mats.exteriorWall, true)
      }

      const floorUnits = ALL_UNITS.filter(
        (u) => u.towerId === towerCfg.id && u.floor === f
      ).map((u) => {
        const handle = unitFactory.buildApartmentUnit(u)
        floorGroup.add(handle.root)
        unitsById.set(u.id, handle)
        hitMeshes.push(handle.hitMesh)
        interactiveMeshes.push(...handle.interactiveMeshes)
        return handle
      })

      const { sprite, material, texture } = createTextSprite(`FLOOR ${f}`, null, 256, 68)
      sprite.scale.set(4.5, 1.2, 1)
      sprite.position.set(16.6, 1.65, 11.4)
      material.opacity = 0
      floorGroup.add(sprite)
      disposableTextures.push(texture)
      disposableMats.push(material)

      floors.push({
        floor: f,
        group: floorGroup,
        badge: sprite,
        badgeMat: material,
        units: floorUnits,
      })
    }

    // --- Equipped Rooftop ---
    const rooftopGroup = new THREE.Group()
    tRoot.add(rooftopGroup)

    box(rooftopGroup, 26.2, 0.24, 24.4, 0, 0.12, 0, mats.concreteSlab, true, true)
    box(rooftopGroup, 25.4, 0.04, 23.6, 0, 0.25, 0, mats.tileFloor, false, true)
    box(rooftopGroup, 10.2, 0.05, 9.6, -6.8, 0.27, 5.2, mats.grass, false, true)
    box(rooftopGroup, 26.2, 0.95, 0.28, 0, 0.68, 12.06, mats.exteriorWall, true)
    box(rooftopGroup, 26.2, 0.95, 0.28, 0, 0.68, -12.06, mats.exteriorWall, true)
    box(rooftopGroup, 0.28, 0.95, 24.4, -12.96, 0.68, 0, mats.exteriorWall, true)
    box(rooftopGroup, 0.28, 0.95, 24.4, 12.96, 0.68, 0, mats.exteriorWall, true)
    box(rooftopGroup, 26.35, 0.09, 0.36, 0, 1.2, 12.06, mats.structuralSteel)
    box(rooftopGroup, 26.35, 0.09, 0.36, 0, 1.2, -12.06, mats.structuralSteel)
    box(rooftopGroup, 0.36, 0.09, 24.55, -12.96, 1.2, 0, mats.structuralSteel)
    box(rooftopGroup, 0.36, 0.09, 24.55, 12.96, 1.2, 0, mats.structuralSteel)
    box(rooftopGroup, 25.8, 0.35, 0.04, 0, 1.42, 12.06, mats.balconyGlass)

    // Mumty + Overhead RCC Water Tank
    box(rooftopGroup, 4.8, 3.0, 5.0, 14.8, 1.65, 0, mats.exteriorWall, true)
    box(rooftopGroup, 5.1, 0.2, 5.3, 14.8, 3.2, 0, mats.structuralSteel)
    for (const [px, pz] of [
      [13.6, -1.6],
      [16.0, -1.6],
      [13.6, 1.6],
      [16.0, 1.6],
    ]) {
      box(rooftopGroup, 0.32, 1.4, 0.32, px, 3.9, pz, mats.concreteSlab, true)
    }
    box(rooftopGroup, 3.4, 1.85, 4.0, 14.8, 5.45, 0, mats.waterTankConcrete, true)
    box(rooftopGroup, 3.6, 0.14, 4.2, 14.8, 6.42, 0, mats.structuralSteel)

    // Solar Panels
    for (const rowZ of [-7.8, -4.6]) {
      for (let sx = -9.5; sx <= 6.5; sx += 4.0) {
        const panelGrp = new THREE.Group()
        panelGrp.position.set(sx, 0.85, rowZ)
        box(panelGrp, 3.4, 0.55, 0.12, 0, -0.35, -0.45, mats.structuralSteel)
        const tilt = new THREE.Group()
        tilt.rotation.x = 0.36
        box(tilt, 3.55, 0.08, 1.95, 0, 0, 0, mats.structuralSteel, true)
        box(tilt, 3.4, 0.04, 1.8, 0, 0.05, 0, mats.solarPanelMat)
        panelGrp.add(tilt)
        rooftopGroup.add(panelGrp)
      }
    }

    // Pergola BBQ Lounge
    for (const px of [-9.5, -4.0]) {
      for (const pz of [2.5, 8.2]) {
        box(rooftopGroup, 0.18, 2.7, 0.18, px, 1.6, pz, mats.copperLouver, true)
      }
    }
    box(rooftopGroup, 5.8, 0.14, 0.18, -6.75, 2.95, 2.5, mats.darkWalnut, true)
    box(rooftopGroup, 5.8, 0.14, 0.18, -6.75, 2.95, 8.2, mats.darkWalnut, true)
    for (let b = 2.8; b <= 8.0; b += 0.75) {
      box(rooftopGroup, 5.8, 0.12, 0.12, -6.75, 3.02, b, mats.copperLouver, true)
    }
    box(rooftopGroup, 2.9, 0.38, 0.85, -6.8, 0.48, 3.6, mats.fabricSofa, true)
    box(rooftopGroup, 0.85, 0.38, 2.5, -8.5, 0.48, 4.9, mats.fabricSofa, true)
    box(rooftopGroup, 1.25, 0.38, 0.85, -6.7, 0.46, 5.3, mats.darkWalnut, true)
    box(rooftopGroup, 2.2, 0.92, 0.75, -1.2, 0.72, 6.2, mats.perimeterWall, true)
    box(rooftopGroup, 0.85, 0.1, 0.55, -1.2, 1.22, 6.2, mats.structuralSteel)

    const updateLayout: TowerVisualHandle['updateLayout'] = (
      floorSeparation,
      visibleMaxFloor,
      isTowerFocused,
      isolatedUnitId,
      hoveredUnitId,
      isWalkthrough,
      showSizes,
      showTowerBadge
    ) => {
      const s = Math.max(0, floorSeparation)
      const totalH = gH + numFloors * fH + (numFloors + 1) * s

      wireSeg.scale.y = totalH / baseBuildingH
      wireSeg.position.y = totalH / 2
      for (const m of louverColumns) {
        m.scale.y = totalH
        m.position.y = totalH / 2
      }
      for (const m of coreShaftMeshes) {
        m.scale.y = totalH
        m.position.y = totalH / 2
      }

      if (stairLevels[0]) stairLevels[0].position.y = 0
      for (let i = 0; i < floors.length; i++) {
        const f = i + 1
        const y = gH + i * fH + f * s
        floors[i].group.position.y = y
        if (stairLevels[f]) stairLevels[f].position.y = y
      }

      const roofY = gH + numFloors * fH + (numFloors + 1) * s
      rooftopGroup.position.y = roofY

      const hasIsolatedInTower = Boolean(
        isolatedUnitId && floors.some((fl) => fl.units.some((u) => u.unit.id === isolatedUnitId))
      )
      const hideTowerBecauseOtherUnitIsolated = Boolean(isolatedUnitId && !hasIsolatedInTower)

      if (hideTowerBecauseOtherUnitIsolated) {
        tRoot.visible = false
        return
      }
      tRoot.visible = true

      const isIsolated = hasIsolatedInTower
      groundGroup.visible = !isIsolated && (visibleMaxFloor === null || visibleMaxFloor >= 0)
      frameGroup.visible = !isIsolated && (visibleMaxFloor === null || visibleMaxFloor >= 0)
      coreGroup.visible = !isIsolated && (visibleMaxFloor === null || visibleMaxFloor >= 0)

      const roofSelected = visibleMaxFloor === 99
      rooftopGroup.visible = !isIsolated && (visibleMaxFloor === null || roofSelected)

      towerBadge.visible = showTowerBadge && !isIsolated && visibleMaxFloor === null
      towerBadge.position.y = roofY + 8.5

      towerDimGroup.visible =
        showSizes && isTowerFocused && !isIsolated && visibleMaxFloor === null && s < 0.5

      for (const fh of floors) {
        const showFloor =
          !isIsolated &&
          (visibleMaxFloor === null ||
            (visibleMaxFloor >= fh.floor && visibleMaxFloor <= numFloors) ||
            roofSelected)

        const hasIsolatedHere = fh.units.some((u) => u.unit.id === isolatedUnitId)
        fh.group.visible = isIsolated ? hasIsolatedHere : showFloor

        for (const child of fh.group.children) {
          if (!child.userData.unitId && child !== fh.badge) {
            child.visible = !isIsolated
          }
        }

        const badgeOpacity =
          isTowerFocused && !isIsolated && s > 0.35 ? Math.min(1, (s - 0.35) / 1.4) : 0
        fh.badge.visible = fh.group.visible && badgeOpacity > 0.02
        fh.badgeMat.opacity = badgeOpacity

        const isTopVisibleFloor =
          (visibleMaxFloor !== null && visibleMaxFloor === fh.floor) ||
          (visibleMaxFloor === null && fh.floor === numFloors)

        // Smart LOD: keep detailed room interior furniture active when tower focused, exploded, sliced, or hovered/isolated
        const showInterior =
          isTowerFocused ||
          s > 0.25 ||
          hasIsolatedHere ||
          (visibleMaxFloor !== null && visibleMaxFloor === fh.floor)

        for (const uh of fh.units) {
          const unitVisible = !isIsolated || uh.unit.id === isolatedUnitId
          uh.root.visible = unitVisible
          uh.interiorGroup.visible =
            showInterior || uh.unit.id === hoveredUnitId || isIsolated
          uh.ceilingGroup.visible = isWalkthrough && uh.unit.id === isolatedUnitId
          uh.dimensionGroup.visible =
            showSizes &&
            !isWalkthrough &&
            ((isIsolated && uh.unit.id === isolatedUnitId) ||
              (!isIsolated &&
                isTowerFocused &&
                visibleMaxFloor !== null &&
                isTopVisibleFloor &&
                uh.unit.flatNumber === 1))
        }
      }
    }

    const setLiftState: TowerVisualHandle['setLiftState'] = (
      floorPos,
      floorSeparation,
      doorOpenAmt
    ) => {
      // floorPos 0 = ground (y=0.2), 1..numFloors = floor level
      let liftY = 0.2
      if (floorPos > 0) {
        const idx = Math.min(numFloors, floorPos)
        liftY = gH + (idx - 1) * fH + idx * floorSeparation + 0.16
      }
      liftCarGroup.position.y = liftY
      const slideOffset = THREE.MathUtils.lerp(0.35, 0.78, doorOpenAmt)
      liftDoorLeft.position.x = -slideOffset
      liftDoorRight.position.x = slideOffset
    }

    return {
      config: towerCfg,
      root: tRoot,
      groundGroup,
      frameGroup,
      coreGroup,
      rooftopGroup,
      towerBadge,
      towerBadgeMat,
      towerDimGroup,
      floors,
      lobbyDoorLeft,
      lobbyDoorRight,
      liftCarGroup,
      liftDoorLeft,
      liftDoorRight,
      updateLayout,
      setLiftState,
    }
  }

  for (const tCfg of TOWERS) {
    towersById.set(tCfg.id, buildTower(tCfg))
  }

  const updateScene: BuildingSceneHandle['updateScene'] = ({
    selectedTower,
    floorSeparation,
    visibleMaxFloor,
    isolatedUnitId,
    hoveredUnitId,
    isWalkthrough,
    showSizes,
    gateOpenAmount,
    doorsOpenAmount,
    windowsOpenAmount,
    perDoorOverrides,
    perWindowOverrides,
  }) => {
    siteGroup.visible = !isolatedUnitId || isWalkthrough

    // Compound security boom barrier + lobby sliding glass doors
    gateArmPivot.rotation.z = THREE.MathUtils.lerp(0, 1.25, gateOpenAmount)

    for (const [tId, th] of towersById) {
      const showThisTower = selectedTower === 'all' || selectedTower === tId
      const isolatedTowerId = isolatedUnitId ? (isolatedUnitId.split('_')[0] as TowerId) : null

      if (isolatedTowerId && isolatedTowerId !== tId) {
        th.root.visible = false
        continue
      }
      if (!isolatedTowerId && !showThisTower) {
        th.root.visible = false
        continue
      }

      th.root.visible = true
      th.lobbyDoorLeft.position.x = THREE.MathUtils.lerp(-0.68, -1.68, gateOpenAmount)
      th.lobbyDoorRight.position.x = THREE.MathUtils.lerp(0.68, 1.68, gateOpenAmount)

      th.updateLayout(
        floorSeparation,
        visibleMaxFloor,
        selectedTower !== 'all',
        isolatedUnitId,
        hoveredUnitId,
        isWalkthrough,
        showSizes,
        selectedTower === 'all'
      )
    }

    // Apply interactive door & window openness across visible units
    for (const [id, uh] of unitsById) {
      if (isolatedUnitId === id && !isWalkthrough) {
        uh.setHighlightState('isolated')
      } else if (!isolatedUnitId && hoveredUnitId === id) {
        uh.setHighlightState('hovered')
      } else {
        uh.setHighlightState('none')
      }

      for (const dh of uh.doorHinges) {
        const override = perDoorOverrides.get(dh.mesh)
        const amt = override !== undefined ? (override ? 1 : 0) : doorsOpenAmount
        dh.pivot.rotation.y = THREE.MathUtils.lerp(dh.closedRotY, dh.openRotY, amt)
      }
      for (const wh of uh.windowHinges) {
        const override = perWindowOverrides.get(wh.mesh)
        const amt = override !== undefined ? (override ? 1 : 0) : windowsOpenAmount
        wh.pivot.rotation.y = THREE.MathUtils.lerp(wh.closedRotY, wh.openRotY, amt)
      }
      const sliderOverride = perWindowOverrides.get(uh.balconySlider.mesh)
      const sAmt = sliderOverride !== undefined ? (sliderOverride ? 1 : 0) : windowsOpenAmount
      uh.balconySlider.group.position.x = THREE.MathUtils.lerp(
        uh.balconySlider.closedX,
        uh.balconySlider.openX,
        sAmt
      )
    }
  }

  const setTowerLift: BuildingSceneHandle['setTowerLift'] = (
    towerId,
    floorPos,
    separation,
    doorAmt
  ) => {
    const th = towersById.get(towerId)
    if (th) th.setLiftState(floorPos, separation, doorAmt)
  }

  return {
    root,
    siteGroup,
    towersById,
    unitsById,
    hitMeshes,
    interactiveMeshes,
    gateMeshes,
    streetLights,
    updateScene,
    setTowerLift,
    dispose: () => {
      unitFactory.dispose()
      disposableGeos.forEach((g) => g.dispose())
      disposableTextures.forEach((t) => t.dispose())
      disposableMats.forEach((m) => m.dispose())
    },
  }
}
