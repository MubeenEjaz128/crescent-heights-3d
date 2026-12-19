import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  BUILDING_CONFIG,
  getTowerConfig,
  getUnitById,
  ROOM_VIEWPOINTS,
  TOWERS,
  UNIT_WALL_COLLIDERS,
  type CameraPreset,
  type LevelSelection,
  type TowerId,
  type TowerSelection,
  type UnitSpec,
} from '../data/buildingData'
import { buildFullBuildingScene, type BuildingSceneHandle } from './buildingScene'
import { createMaterialLibrary } from './materials'

export interface JoystickVector {
  x: number
  y: number
}

export interface LiftLiveState {
  towerId: TowerId
  currentFloor: number
  targetFloor: number
  phase: 'Doors Open' | 'Closing Doors' | 'Moving Up' | 'Moving Down'
}

interface ThreeBuildingCanvasProps {
  isNight: boolean
  autoRotate: boolean
  showSizes: boolean
  doorsOpen: boolean
  windowsOpen: boolean
  gateOpen: boolean
  liftTargetFloor: number
  selectedTower: TowerSelection
  floorSeparation: number
  selectedLevel: LevelSelection
  cameraPreset: CameraPreset
  cameraSignal: number
  isolatedUnitId: string | null
  hoveredUnitId: string | null
  isWalkthrough: boolean
  activeRoomId: string
  roomSignal: number
  joystickRef: React.MutableRefObject<JoystickVector>
  onHoverUnit: (unitId: string | null) => void
  onSelectUnit: (unitId: string) => void
  onToggleGate: () => void
  onLiftStatusChange: (status: LiftLiveState) => void
}

function getLevelVisibleMax(level: LevelSelection): number | null {
  if (level === 'full') return null
  if (level === 'ground') return 0
  if (level === 'rooftop') return 99
  const match = /^floor-(\d+)$/.exec(level)
  return match ? Number(match[1]) : null
}

function getFloorCenterY(floor: number, separation: number): number {
  return (
    BUILDING_CONFIG.groundHeight +
    (floor - 1) * BUILDING_CONFIG.floorHeight +
    floor * separation +
    1.5
  )
}

function isObjectVisibleInHierarchy(obj: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = obj
  while (p) {
    if (!p.visible) return false
    p = p.parent
  }
  return true
}

function computeCameraTargetAndPos(
  preset: CameraPreset,
  selectedTower: TowerSelection,
  level: LevelSelection,
  separation: number,
  isolatedUnit: UnitSpec | undefined
): { pos: THREE.Vector3; target: THREE.Vector3 } {
  if (isolatedUnit) {
    const towerCfg = getTowerConfig(isolatedUnit.towerId)!
    const [tx, , tz] = towerCfg.worldOffset
    const uy = getFloorCenterY(isolatedUnit.floor, separation)
    const cx = tx + isolatedUnit.offsetX
    const cz = tz + isolatedUnit.offsetZ + (isolatedUnit.rotationY === 0 ? 0.6 : -0.6)
    const target = new THREE.Vector3(cx, uy, cz)
    const dirZ = isolatedUnit.rotationY === 0 ? 11.5 : -11.5
    const pos = new THREE.Vector3(cx + 8.8, uy + 9.2, cz + dirZ)
    return { pos, target }
  }

  // Master 3-Tower Complex framing
  if (selectedTower === 'all') {
    const distScale = 1 + separation * 0.05
    if (level === 'ground' && preset === 'overview') {
      return {
        pos: new THREE.Vector3(-12, 16, 56),
        target: new THREE.Vector3(0, 2.5, 6),
      }
    }
    switch (preset) {
      case 'front':
        return {
          pos: new THREE.Vector3(0, 20 * distScale, 86 * distScale),
          target: new THREE.Vector3(0, 11, 0),
        }
      case 'rear':
        return {
          pos: new THREE.Vector3(0, 22 * distScale, -84 * distScale),
          target: new THREE.Vector3(0, 11, -2),
        }
      case 'side':
        return {
          pos: new THREE.Vector3(88 * distScale, 24 * distScale, 4),
          target: new THREE.Vector3(0, 11, 0),
        }
      case 'aerial':
        return {
          pos: new THREE.Vector3(38 * distScale, 78 * distScale, 46 * distScale),
          target: new THREE.Vector3(0, 6, 0),
        }
      case 'entrance':
        return {
          pos: new THREE.Vector3(-12, 5.2, 46),
          target: new THREE.Vector3(-4, 2.4, 24),
        }
      case 'overview':
      default:
        return {
          pos: new THREE.Vector3(56 * distScale, 46 * distScale, 68 * distScale),
          target: new THREE.Vector3(0, 10, -2),
        }
    }
  }

  // Single focused tower framing
  const towerCfg = getTowerConfig(selectedTower) ?? TOWERS[0]
  const [tx, , tz] = towerCfg.worldOffset
  const totalH =
    BUILDING_CONFIG.groundHeight +
    towerCfg.floors * BUILDING_CONFIG.floorHeight +
    (towerCfg.floors + 1) * separation
  const midY = totalH * 0.46
  const distScale = 1 + separation * 0.065

  if (level !== 'full' && preset === 'overview') {
    if (level === 'ground') {
      return {
        pos: new THREE.Vector3(tx + 22, 14, tz + 28),
        target: new THREE.Vector3(tx, 2, tz + 4),
      }
    }
    if (level === 'rooftop') {
      const ry =
        BUILDING_CONFIG.groundHeight +
        towerCfg.floors * BUILDING_CONFIG.floorHeight +
        (towerCfg.floors + 1) * separation
      return {
        pos: new THREE.Vector3(tx + 24, ry + 18, tz + 25),
        target: new THREE.Vector3(tx, ry + 1.5, tz),
      }
    }
    const maxF = getLevelVisibleMax(level)
    if (maxF && maxF >= 1 && maxF <= towerCfg.floors) {
      const fy = getFloorCenterY(maxF, separation)
      return {
        pos: new THREE.Vector3(tx + 23, fy + 16, tz + 26),
        target: new THREE.Vector3(tx, fy, tz),
      }
    }
  }

  switch (preset) {
    case 'front':
      return {
        pos: new THREE.Vector3(tx, midY + 4, tz + 46 * distScale),
        target: new THREE.Vector3(tx, midY, tz),
      }
    case 'rear':
      return {
        pos: new THREE.Vector3(tx, midY + 5, tz - 46 * distScale),
        target: new THREE.Vector3(tx, midY, tz),
      }
    case 'side':
      return {
        pos: new THREE.Vector3(tx + 48 * distScale, midY + 5, tz + 4),
        target: new THREE.Vector3(tx, midY, tz),
      }
    case 'aerial':
      return {
        pos: new THREE.Vector3(
          tx + 24 * distScale,
          totalH + 34 * distScale,
          tz + 26 * distScale
        ),
        target: new THREE.Vector3(tx, midY * 0.7, tz),
      }
    case 'entrance':
      return {
        pos: new THREE.Vector3(tx + 6, 4.8, tz + 26),
        target: new THREE.Vector3(tx, 2.2, tz + 12),
      }
    case 'overview':
    default:
      return {
        pos: new THREE.Vector3(
          tx + 34 * distScale,
          midY + 21 * distScale,
          tz + 37 * distScale
        ),
        target: new THREE.Vector3(tx + 1, midY * 0.85, tz),
      }
  }
}

function collidesWithWall(x: number, z: number, radius = 0.28): boolean {
  if (x < -3.8 || x > 3.8 || z < -4.95 || z > 6.72) return true
  if (z > 5.05 && (x > 0.1 || x < -3.75)) return true

  for (const box of UNIT_WALL_COLLIDERS) {
    if (
      x + radius > box.minX &&
      x - radius < box.maxX &&
      z + radius > box.minZ &&
      z - radius < box.maxZ
    ) {
      return true
    }
  }
  return false
}

export function ThreeBuildingCanvas({
  isNight,
  autoRotate,
  showSizes,
  doorsOpen,
  windowsOpen,
  gateOpen,
  liftTargetFloor,
  selectedTower,
  floorSeparation,
  selectedLevel,
  cameraPreset,
  cameraSignal,
  isolatedUnitId,
  hoveredUnitId,
  isWalkthrough,
  activeRoomId,
  roomSignal,
  joystickRef,
  onHoverUnit,
  onSelectUnit,
  onToggleGate,
  onLiftStatusChange,
}: ThreeBuildingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  const propsRef = useRef({
    isNight,
    autoRotate,
    showSizes,
    doorsOpen,
    windowsOpen,
    gateOpen,
    liftTargetFloor,
    selectedTower,
    floorSeparation,
    selectedLevel,
    cameraPreset,
    isolatedUnitId,
    hoveredUnitId,
    isWalkthrough,
    onHoverUnit,
    onSelectUnit,
    onToggleGate,
    onLiftStatusChange,
  })
  useEffect(() => {
    propsRef.current = {
      isNight,
      autoRotate,
      showSizes,
      doorsOpen,
      windowsOpen,
      gateOpen,
      liftTargetFloor,
      selectedTower,
      floorSeparation,
      selectedLevel,
      cameraPreset,
      isolatedUnitId,
      hoveredUnitId,
      isWalkthrough,
      onHoverUnit,
      onSelectUnit,
      onToggleGate,
      onLiftStatusChange,
    }
  })

  const engineRef = useRef<{
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    scene: THREE.Scene
    building: BuildingSceneHandle
    ambientLight: THREE.HemisphereLight
    sunLight: THREE.DirectionalLight
    fillLight: THREE.DirectionalLight
    unitInteriorLight: THREE.PointLight
    mats: ReturnType<typeof createMaterialLibrary>
    sepProxy: { value: number }
    doorsProxy: { value: number }
    windowsProxy: { value: number }
    gateProxy: { value: number }
    liftProxy: { floorPos: number; doorOpen: number; towerId: TowerId }
    liftTl: gsap.core.Timeline | null
    camTween: gsap.core.Tween | null
    perDoorOverrides: Map<THREE.Mesh, boolean>
    perWindowOverrides: Map<THREE.Mesh, boolean>
    walk: {
      localPos: THREE.Vector3
      yaw: number
      pitch: number
      goalPos: THREE.Vector3 | null
      goalYaw: number | null
      goalPitch: number | null
    }
  } | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0b1220, 0.0028)

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.12,
      460
    )
    camera.position.set(56, 46, 68)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.075
    controls.minDistance = 5.5
    controls.maxDistance = 175
    controls.maxPolarAngle = Math.PI * 0.488
    controls.target.set(0, 10, -2)

    const ambientLight = new THREE.HemisphereLight(0xb8cdf0, 0x1a1e2a, 0.95)
    scene.add(ambientLight)

    const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.45)
    sunLight.position.set(48, 68, 42)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(2048, 2048)
    sunLight.shadow.camera.near = 6
    sunLight.shadow.camera.far = 210
    sunLight.shadow.camera.left = -64
    sunLight.shadow.camera.right = 64
    sunLight.shadow.camera.top = 64
    sunLight.shadow.camera.bottom = -64
    sunLight.shadow.bias = -0.0005
    scene.add(sunLight)

    const fillLight = new THREE.DirectionalLight(0x7aa4db, 0.52)
    fillLight.position.set(-42, 26, -34)
    scene.add(fillLight)

    const unitInteriorLight = new THREE.PointLight(0xffe7bd, 0, 18, 1.4)
    scene.add(unitInteriorLight)

    const mats = createMaterialLibrary()
    const building = buildFullBuildingScene(mats)
    scene.add(building.root)

    building.root.position.y = -4
    gsap.to(building.root.position, {
      y: 0,
      duration: 1.05,
      ease: 'power3.out',
    })

    const livingStart = ROOM_VIEWPOINTS[0]
    const engine = {
      camera,
      controls,
      scene,
      building,
      ambientLight,
      sunLight,
      fillLight,
      unitInteriorLight,
      mats,
      sepProxy: { value: propsRef.current.floorSeparation },
      doorsProxy: { value: propsRef.current.doorsOpen ? 1 : 0 },
      windowsProxy: { value: propsRef.current.windowsOpen ? 1 : 0 },
      gateProxy: { value: propsRef.current.gateOpen ? 1 : 0 },
      liftProxy: { floorPos: 0, doorOpen: 1, towerId: 'B' as TowerId },
      liftTl: null as gsap.core.Timeline | null,
      camTween: null as gsap.core.Tween | null,
      perDoorOverrides: new Map<THREE.Mesh, boolean>(),
      perWindowOverrides: new Map<THREE.Mesh, boolean>(),
      walk: {
        localPos: new THREE.Vector3(...livingStart.position),
        yaw: livingStart.yaw,
        pitch: livingStart.pitch,
        goalPos: null as THREE.Vector3 | null,
        goalYaw: null as number | null,
        goalPitch: null as number | null,
      },
    }
    engineRef.current = engine

    const onControlStart = () => {
      if (engine.camTween) {
        engine.camTween.kill()
        engine.camTween = null
      }
    }
    controls.addEventListener('start', onControlStart)

    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let downX = 0
    let downY = 0
    let isDraggingLook = false
    let lastLookX = 0
    let lastLookY = 0

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
      if (propsRef.current.isWalkthrough) {
        isDraggingLook = true
        lastLookX = e.clientX
        lastLookY = e.clientY
        engine.walk.goalYaw = null
        engine.walk.goalPitch = null
        engine.walk.goalPos = null
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (propsRef.current.isWalkthrough) {
        if (isDraggingLook) {
          const dx = e.clientX - lastLookX
          const dy = e.clientY - lastLookY
          lastLookX = e.clientX
          lastLookY = e.clientY
          engine.walk.yaw -= dx * 0.0045
          engine.walk.pitch = THREE.MathUtils.clamp(
            engine.walk.pitch - dy * 0.0038,
            -1.05,
            1.05
          )
        }
        return
      }

      updatePointerNdc(e)
      raycaster.setFromCamera(pointerNdc, camera)

      // Check interactive doors/windows/gates first
      const visibleInteractives = building.interactiveMeshes.filter(isObjectVisibleInHierarchy)
      const iHits = raycaster.intersectObjects(visibleInteractives, false)
      if (iHits.length > 0 && (propsRef.current.isolatedUnitId || iHits[0].object.userData.interactKind === 'gate')) {
        if (propsRef.current.hoveredUnitId) propsRef.current.onHoverUnit(null)
        renderer.domElement.style.cursor = 'pointer'
        return
      }

      if (propsRef.current.isolatedUnitId) {
        if (propsRef.current.hoveredUnitId) propsRef.current.onHoverUnit(null)
        renderer.domElement.style.cursor = 'grab'
        return
      }

      const visibleHits = building.hitMeshes.filter(isObjectVisibleInHierarchy)
      const hits = raycaster.intersectObjects(visibleHits, false)
      const hitUnitId = hits.length > 0 ? (hits[0].object.userData.unitId as string) : null
      if (hitUnitId !== propsRef.current.hoveredUnitId) {
        propsRef.current.onHoverUnit(hitUnitId)
      }
      renderer.domElement.style.cursor = hitUnitId ? 'pointer' : 'grab'
    }

    const onPointerUp = (e: PointerEvent) => {
      isDraggingLook = false
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY)
      if (moved > 6) return

      updatePointerNdc(e)
      raycaster.setFromCamera(pointerNdc, camera)

      // 1. Direct click on interactive doors, windows, or security gate!
      const visibleInteractives = building.interactiveMeshes.filter(isObjectVisibleInHierarchy)
      const iHits = raycaster.intersectObjects(visibleInteractives, false)
      if (iHits.length > 0) {
        const hitObj = iHits[0].object as THREE.Mesh
        const kind = hitObj.userData.interactKind as string | undefined
        if (kind === 'gate') {
          propsRef.current.onToggleGate()
          return
        }
        if (propsRef.current.isolatedUnitId || propsRef.current.isWalkthrough) {
          if (kind === 'door') {
            const cur = engine.perDoorOverrides.get(hitObj) ?? propsRef.current.doorsOpen
            engine.perDoorOverrides.set(hitObj, !cur)
            return
          }
          if (kind === 'window') {
            const cur = engine.perWindowOverrides.get(hitObj) ?? propsRef.current.windowsOpen
            engine.perWindowOverrides.set(hitObj, !cur)
            return
          }
        }
      }

      if (propsRef.current.isWalkthrough || propsRef.current.isolatedUnitId) return

      // 2. Click an apartment unit to isolate it
      const visibleHits = building.hitMeshes.filter(isObjectVisibleInHierarchy)
      const hits = raycaster.intersectObjects(visibleHits, false)
      if (hits.length > 0) {
        const hitUnitId = hits[0].object.userData.unitId as string
        propsRef.current.onSelectUnit(hitUnitId)
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const keys = new Set<string>()
    const onKeyDown = (e: KeyboardEvent) => keys.add(e.code)
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const ro = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    ro.observe(container)

    let rafId = 0
    let prevTime = performance.now()
    const lookEuler = new THREE.Euler(0, 0, 0, 'YXZ')
    const lookTargetVec = new THREE.Vector3()

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - prevTime) / 1000)
      prevTime = now
      const p = propsRef.current

      const visibleMax = getLevelVisibleMax(p.selectedLevel)
      building.updateScene({
        selectedTower: p.selectedTower,
        floorSeparation: engine.sepProxy.value,
        visibleMaxFloor: visibleMax,
        isolatedUnitId: p.isolatedUnitId,
        hoveredUnitId: p.hoveredUnitId,
        isWalkthrough: p.isWalkthrough,
        showSizes: p.showSizes,
        gateOpenAmount: engine.gateProxy.value,
        doorsOpenAmount: engine.doorsProxy.value,
        windowsOpenAmount: engine.windowsProxy.value,
        perDoorOverrides: engine.perDoorOverrides,
        perWindowOverrides: engine.perWindowOverrides,
      })

      // Update elevator cabin position on every tower cleanly
      for (const tCfg of TOWERS) {
        if (tCfg.id === engine.liftProxy.towerId) {
          building.setTowerLift(
            tCfg.id,
            engine.liftProxy.floorPos,
            engine.sepProxy.value,
            engine.liftProxy.doorOpen
          )
        } else {
          building.setTowerLift(tCfg.id, 0, engine.sepProxy.value, 0.5)
        }
      }

      const isoUnit = getUnitById(p.isolatedUnitId)
      if (p.isWalkthrough && isoUnit) {
        controls.enabled = false
        const towerCfg = getTowerConfig(isoUnit.towerId)!
        const [tx, , tz] = towerCfg.worldOffset
        const unitFloorY =
          BUILDING_CONFIG.groundHeight +
          (isoUnit.floor - 1) * BUILDING_CONFIG.floorHeight +
          isoUnit.floor * engine.sepProxy.value

        if (engine.walk.goalPos) {
          engine.walk.localPos.lerp(engine.walk.goalPos, Math.min(1, dt * 6.5))
          if (engine.walk.goalYaw !== null) {
            let dy = engine.walk.goalYaw - engine.walk.yaw
            while (dy > Math.PI) dy -= Math.PI * 2
            while (dy < -Math.PI) dy += Math.PI * 2
            engine.walk.yaw += dy * Math.min(1, dt * 6.5)
          }
          if (engine.walk.goalPitch !== null) {
            engine.walk.pitch = THREE.MathUtils.lerp(
              engine.walk.pitch,
              engine.walk.goalPitch,
              Math.min(1, dt * 6.5)
            )
          }
          if (engine.walk.localPos.distanceTo(engine.walk.goalPos) < 0.04) {
            engine.walk.goalPos = null
            engine.walk.goalYaw = null
            engine.walk.goalPitch = null
          }
        }

        let moveF = joystickRef.current.y
        let moveS = joystickRef.current.x
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveS += 1
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveS -= 1

        if (Math.abs(moveF) > 0.05 || Math.abs(moveS) > 0.05) {
          engine.walk.goalPos = null
          const speed = 3.2 * dt
          const sinY = Math.sin(engine.walk.yaw)
          const cosY = Math.cos(engine.walk.yaw)
          const stepX = (-sinY * moveF + cosY * moveS) * speed
          const stepZ = (-cosY * moveF - sinY * moveS) * speed

          const nx = engine.walk.localPos.x + stepX
          if (!collidesWithWall(nx, engine.walk.localPos.z)) {
            engine.walk.localPos.x = nx
          }
          const nz = engine.walk.localPos.z + stepZ
          if (!collidesWithWall(engine.walk.localPos.x, nz)) {
            engine.walk.localPos.z = nz
          }
        }

        const cosR = Math.cos(isoUnit.rotationY)
        const sinR = Math.sin(isoUnit.rotationY)
        const lx = engine.walk.localPos.x
        const lz = engine.walk.localPos.z
        const worldX = tx + isoUnit.offsetX + lx * cosR + lz * sinR
        const worldZ = tz + isoUnit.offsetZ - lx * sinR + lz * cosR
        const worldY = unitFloorY + engine.walk.localPos.y

        camera.position.set(worldX, worldY, worldZ)
        lookEuler.set(engine.walk.pitch, engine.walk.yaw + isoUnit.rotationY, 0, 'YXZ')
        lookTargetVec.set(0, 0, -1).applyEuler(lookEuler).add(camera.position)
        camera.lookAt(lookTargetVec)

        unitInteriorLight.position.set(
          tx + isoUnit.offsetX,
          unitFloorY + 2.55,
          tz + isoUnit.offsetZ
        )
        unitInteriorLight.intensity = p.isNight ? 11 : 4.5
      } else {
        controls.enabled = true
        controls.autoRotate = p.autoRotate && !p.isolatedUnitId
        controls.autoRotateSpeed = 0.75

        if (isoUnit) {
          const towerCfg = getTowerConfig(isoUnit.towerId)!
          const [tx, , tz] = towerCfg.worldOffset
          const unitFloorY =
            BUILDING_CONFIG.groundHeight +
            (isoUnit.floor - 1) * BUILDING_CONFIG.floorHeight +
            isoUnit.floor * engine.sepProxy.value
          unitInteriorLight.position.set(
            tx + isoUnit.offsetX,
            unitFloorY + 3.2,
            tz + isoUnit.offsetZ
          )
          unitInteriorLight.intensity = p.isNight ? 9 : 3.2
        } else {
          unitInteriorLight.intensity = 0
        }

        controls.update()
      }

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      if (engine.camTween) engine.camTween.kill()
      if (engine.liftTl) engine.liftTl.kill()
      gsap.killTweensOf(engine.sepProxy)
      gsap.killTweensOf(engine.doorsProxy)
      gsap.killTweensOf(engine.windowsProxy)
      gsap.killTweensOf(engine.gateProxy)
      gsap.killTweensOf(building.root.position)
      controls.removeEventListener('start', onControlStart)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      controls.dispose()
      building.dispose()
      mats.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
      engineRef.current = null
    }
  }, [joystickRef])

  // Smooth GSAP tweens for Floor Separation, Doors, Windows, and Security Gate
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    gsap.to(engine.sepProxy, {
      value: floorSeparation,
      duration: 0.75,
      ease: 'power3.out',
      overwrite: true,
    })
  }, [floorSeparation])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.perDoorOverrides.clear()
    gsap.to(engine.doorsProxy, {
      value: doorsOpen ? 1 : 0,
      duration: 0.6,
      ease: 'power2.inOut',
      overwrite: true,
    })
  }, [doorsOpen])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.perWindowOverrides.clear()
    gsap.to(engine.windowsProxy, {
      value: windowsOpen ? 1 : 0,
      duration: 0.65,
      ease: 'power2.inOut',
      overwrite: true,
    })
  }, [windowsOpen])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    gsap.to(engine.gateProxy, {
      value: gateOpen ? 1 : 0,
      duration: 0.7,
      ease: 'back.out(1.2)',
      overwrite: true,
    })
  }, [gateOpen])

  // Working Animated Passenger Lift Simulation Sequence (Doors Close -> Travel -> Doors Open)
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    const activeTowerId: TowerId = selectedTower === 'all' ? 'B' : selectedTower
    const maxFl = getTowerConfig(activeTowerId)?.floors ?? 8
    const clampedTarget = Math.min(maxFl, Math.max(0, liftTargetFloor))

    if (engine.liftProxy.towerId !== activeTowerId) {
      engine.liftProxy.towerId = activeTowerId
      engine.liftProxy.floorPos = 0
      engine.liftProxy.doorOpen = 1
    }

    if (engine.liftTl) engine.liftTl.kill()
    const startFloor = engine.liftProxy.floorPos
    const floorDiff = Math.abs(clampedTarget - startFloor)

    if (floorDiff < 0.05) {
      propsRef.current.onLiftStatusChange({
        towerId: activeTowerId,
        currentFloor: Math.round(startFloor),
        targetFloor: clampedTarget,
        phase: 'Doors Open',
      })
      return
    }

    const dirPhase = clampedTarget > startFloor ? 'Moving Up' : 'Moving Down'
    const tl = gsap.timeline()
    engine.liftTl = tl

    tl.call(() => {
      propsRef.current.onLiftStatusChange({
        towerId: activeTowerId,
        currentFloor: Math.round(engine.liftProxy.floorPos),
        targetFloor: clampedTarget,
        phase: 'Closing Doors',
      })
    })
    tl.to(engine.liftProxy, { doorOpen: 0, duration: 0.35, ease: 'power2.inOut' })
    tl.call(() => {
      propsRef.current.onLiftStatusChange({
        towerId: activeTowerId,
        currentFloor: Math.round(engine.liftProxy.floorPos),
        targetFloor: clampedTarget,
        phase: dirPhase,
      })
    })
    tl.to(engine.liftProxy, {
      floorPos: clampedTarget,
      duration: Math.max(0.65, floorDiff * 0.42),
      ease: 'power2.inOut',
      onUpdate: () => {
        propsRef.current.onLiftStatusChange({
          towerId: activeTowerId,
          currentFloor: Math.round(engine.liftProxy.floorPos),
          targetFloor: clampedTarget,
          phase: dirPhase,
        })
      },
    })
    tl.to(engine.liftProxy, { doorOpen: 1, duration: 0.4, ease: 'power2.out' })
    tl.call(() => {
      propsRef.current.onLiftStatusChange({
        towerId: activeTowerId,
        currentFloor: clampedTarget,
        targetFloor: clampedTarget,
        phase: 'Doors Open',
      })
    })
  }, [liftTargetFloor, selectedTower])

  // Sync Midnight / Daylight Lighting
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.mats.applyLightingMode(isNight)

    if (isNight) {
      engine.scene.fog = new THREE.FogExp2(0x0b1220, 0.0028)
      engine.ambientLight.color.setHex(0xb8cdf0)
      engine.ambientLight.groundColor.setHex(0x1a1e2a)
      engine.ambientLight.intensity = 0.95
      engine.sunLight.color.setHex(0xffe9c7)
      engine.sunLight.intensity = 1.35
      engine.fillLight.color.setHex(0x6d93cc)
      engine.fillLight.intensity = 0.55
      engine.building.streetLights.forEach((l) => {
        l.intensity = 14
      })
    } else {
      engine.scene.fog = new THREE.FogExp2(0xdde5ef, 0.002)
      engine.ambientLight.color.setHex(0xffffff)
      engine.ambientLight.groundColor.setHex(0xa8b4a0)
      engine.ambientLight.intensity = 1.4
      engine.sunLight.color.setHex(0xfffaf0)
      engine.sunLight.intensity = 1.95
      engine.fillLight.color.setHex(0xc8dcf5)
      engine.fillLight.intensity = 0.48
      engine.building.streetLights.forEach((l) => {
        l.intensity = 0
      })
    }
  }, [isNight])

  // Camera transitions
  useEffect(() => {
    const engine = engineRef.current
    if (!engine || isWalkthrough) return
    const isoUnit = getUnitById(isolatedUnitId)
    const { pos, target } = computeCameraTargetAndPos(
      cameraPreset,
      selectedTower,
      selectedLevel,
      propsRef.current.floorSeparation,
      isoUnit
    )

    if (engine.camTween) engine.camTween.kill()
    const startPos = engine.camera.position.clone()
    const startTarget = engine.controls.target.clone()
    const animObj = { t: 0 }
    engine.camTween = gsap.to(animObj, {
      t: 1,
      duration: 0.9,
      ease: 'power3.inOut',
      onUpdate: () => {
        engine.camera.position.lerpVectors(startPos, pos, animObj.t)
        engine.controls.target.lerpVectors(startTarget, target, animObj.t)
      },
      onComplete: () => {
        engine.camTween = null
      },
    })
  }, [cameraPreset, selectedTower, selectedLevel, isolatedUnitId, cameraSignal, isWalkthrough])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine || !isWalkthrough) return
    const start = ROOM_VIEWPOINTS[0]
    engine.walk.localPos.set(...start.position)
    engine.walk.yaw = start.yaw
    engine.walk.pitch = start.pitch
    engine.walk.goalPos = null
    engine.walk.goalYaw = null
    engine.walk.goalPitch = null
  }, [isWalkthrough, isolatedUnitId])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine || !isWalkthrough) return
    const vp = ROOM_VIEWPOINTS.find((r) => r.id === activeRoomId)
    if (!vp) return
    engine.walk.goalPos = new THREE.Vector3(...vp.position)
    engine.walk.goalYaw = vp.yaw
    engine.walk.goalPitch = vp.pitch
  }, [activeRoomId, roomSignal, isWalkthrough])

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none overflow-hidden transition-colors duration-700"
      style={{
        background: isNight
          ? 'radial-gradient(circle at 50% 35%, #1c2840 0%, #101726 55%, #080b12 100%)'
          : 'radial-gradient(circle at 50% 30%, #f5f7fa 0%, #d8e1eb 58%, #b9c7d9 100%)',
      }}
    />
  )
}
