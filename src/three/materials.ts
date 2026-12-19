import * as THREE from 'three'
import { createProceduralTextures, type ProceduralTextureSet } from './textures'

export interface BuildingMaterialLibrary {
  textures: ProceduralTextureSet
  concreteSlab: THREE.MeshStandardMaterial
  exteriorWall: THREE.MeshStandardMaterial
  interiorWall: THREE.MeshStandardMaterial
  woodFloor: THREE.MeshStandardMaterial
  tileFloor: THREE.MeshStandardMaterial
  bathTileFloor: THREE.MeshStandardMaterial
  kitchenBacksplash: THREE.MeshStandardMaterial
  corridorFloor: THREE.MeshStandardMaterial
  structuralSteel: THREE.MeshStandardMaterial
  copperLouver: THREE.MeshStandardMaterial
  chromeMetal: THREE.MeshStandardMaterial
  brassAccent: THREE.MeshStandardMaterial
  windowGlass: THREE.MeshPhysicalMaterial
  balconyGlass: THREE.MeshPhysicalMaterial
  windowMullion: THREE.MeshStandardMaterial
  curtainFabric: THREE.MeshStandardMaterial
  fabricSofa: THREE.MeshStandardMaterial
  fabricAccent: THREE.MeshStandardMaterial
  darkWalnut: THREE.MeshStandardMaterial
  lightOak: THREE.MeshStandardMaterial
  bedLinen: THREE.MeshStandardMaterial
  bedThrow: THREE.MeshStandardMaterial
  kitchenCounter: THREE.MeshStandardMaterial
  applianceSteel: THREE.MeshStandardMaterial
  ceramicWhite: THREE.MeshStandardMaterial
  rugWeave: THREE.MeshStandardMaterial
  tvScreen: THREE.MeshStandardMaterial
  ledBacklight: THREE.MeshStandardMaterial
  acBody: THREE.MeshStandardMaterial
  mirrorGlass: THREE.MeshStandardMaterial
  warmLampBulb: THREE.MeshStandardMaterial
  asphalt: THREE.MeshStandardMaterial
  roadLine: THREE.MeshStandardMaterial
  grass: THREE.MeshStandardMaterial
  foliagePrimary: THREE.MeshStandardMaterial
  foliageSecondary: THREE.MeshStandardMaterial
  treeTrunk: THREE.MeshStandardMaterial
  perimeterWall: THREE.MeshStandardMaterial
  lampPost: THREE.MeshStandardMaterial
  streetBulb: THREE.MeshStandardMaterial
  headlight: THREE.MeshStandardMaterial
  taillight: THREE.MeshStandardMaterial
  carTire: THREE.MeshStandardMaterial
  carGlass: THREE.MeshStandardMaterial
  carPaints: THREE.MeshStandardMaterial[]
  solarPanelMat: THREE.MeshStandardMaterial
  waterTankConcrete: THREE.MeshStandardMaterial
  safetyYellow: THREE.MeshStandardMaterial
  hoverHighlightShell: THREE.MeshBasicMaterial
  selectedTrim: THREE.MeshStandardMaterial
  wireframeFrame: THREE.LineBasicMaterial
  applyLightingMode: (isNight: boolean) => void
  dispose: () => void
}

export function createMaterialLibrary(): BuildingMaterialLibrary {
  const textures = createProceduralTextures()
  const allMaterials: THREE.Material[] = []
  const reg = <T extends THREE.Material>(m: T): T => {
    allMaterials.push(m)
    return m
  }

  const concreteSlab = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd9e0e7,
      roughness: 0.78,
      metalness: 0.05,
    })
  )

  const exteriorWall = reg(
    new THREE.MeshStandardMaterial({
      map: textures.travertineFacade,
      color: 0xf6f4ee,
      roughness: 0.72,
      metalness: 0.03,
    })
  )

  const interiorWall = reg(
    new THREE.MeshStandardMaterial({
      map: textures.plasterWall,
      color: 0xf8f3ea,
      roughness: 0.86,
      metalness: 0.02,
      emissive: new THREE.Color(0xffe1a8),
      emissiveIntensity: 0.1,
    })
  )

  const woodFloor = reg(
    new THREE.MeshStandardMaterial({
      map: textures.woodFloor,
      roughness: 0.52,
      metalness: 0.06,
      emissive: new THREE.Color(0x3a2510),
      emissiveIntensity: 0.06,
    })
  )

  const tileFloor = reg(
    new THREE.MeshStandardMaterial({
      map: textures.porcelainTile,
      roughness: 0.32,
      metalness: 0.08,
      emissive: new THREE.Color(0x2d2922),
      emissiveIntensity: 0.05,
    })
  )

  const bathTileFloor = reg(
    new THREE.MeshStandardMaterial({
      map: textures.darkTile,
      roughness: 0.38,
      metalness: 0.08,
    })
  )

  const kitchenBacksplash = reg(
    new THREE.MeshStandardMaterial({
      map: textures.kitchenBacksplash,
      roughness: 0.25,
      metalness: 0.05,
    })
  )

  const corridorFloor = reg(
    new THREE.MeshStandardMaterial({
      map: textures.porcelainTile,
      color: 0xc2c8cf,
      roughness: 0.45,
      metalness: 0.08,
    })
  )

  const structuralSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1a222d,
      roughness: 0.4,
      metalness: 0.72,
    })
  )

  const copperLouver = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc89a64,
      roughness: 0.3,
      metalness: 0.68,
    })
  )

  const chromeMetal = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.92,
    })
  )

  const brassAccent = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdfb77e,
      roughness: 0.24,
      metalness: 0.85,
    })
  )

  const windowGlass = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x8dc2f2,
      roughness: 0.08,
      metalness: 0.14,
      transparent: true,
      opacity: 0.42,
      emissive: new THREE.Color(0xffc978),
      emissiveIntensity: 0.22,
    })
  )

  const balconyGlass = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0x99cbff,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.32,
    })
  )

  const windowMullion = reg(
    new THREE.MeshStandardMaterial({
      color: 0x222a35,
      roughness: 0.42,
      metalness: 0.6,
    })
  )

  const curtainFabric = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdfd7c8,
      roughness: 0.92,
      metalness: 0.0,
    })
  )

  const fabricSofa = reg(
    new THREE.MeshStandardMaterial({
      color: 0x454c57,
      roughness: 0.86,
      metalness: 0.02,
    })
  )

  const fabricAccent = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc9965b,
      roughness: 0.8,
      metalness: 0.03,
    })
  )

  const darkWalnut = reg(
    new THREE.MeshStandardMaterial({
      color: 0x523624,
      roughness: 0.5,
      metalness: 0.08,
    })
  )

  const lightOak = reg(
    new THREE.MeshStandardMaterial({
      color: 0xb68a5a,
      roughness: 0.56,
      metalness: 0.05,
    })
  )

  const bedLinen = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf8f6f2,
      roughness: 0.86,
      metalness: 0.01,
    })
  )

  const bedThrow = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2c3e55,
      roughness: 0.82,
      metalness: 0.02,
    })
  )

  const kitchenCounter = reg(
    new THREE.MeshStandardMaterial({
      map: textures.porcelainTile,
      color: 0xf3f0ea,
      roughness: 0.2,
      metalness: 0.1,
    })
  )

  const applianceSteel = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc2cbd4,
      roughness: 0.24,
      metalness: 0.82,
    })
  )

  const ceramicWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfafbfc,
      roughness: 0.16,
      metalness: 0.06,
    })
  )

  const rugWeave = reg(
    new THREE.MeshStandardMaterial({
      map: textures.wovenRug,
      roughness: 0.94,
      metalness: 0.0,
    })
  )

  const tvScreen = reg(
    new THREE.MeshStandardMaterial({
      map: textures.tvDisplay,
      roughness: 0.14,
      metalness: 0.25,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.tvDisplay,
      emissiveIntensity: 0.55,
    })
  )

  const ledBacklight = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: new THREE.Color(0xffbd59),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  )

  const acBody = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf3f5f8,
      roughness: 0.25,
      metalness: 0.1,
    })
  )

  const mirrorGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.06,
      metalness: 0.88,
    })
  )

  const warmLampBulb = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff0c4,
      emissive: new THREE.Color(0xffc966),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  )

  const asphalt = reg(
    new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      roughness: 0.9,
      metalness: 0.04,
    })
  )

  const roadLine = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.75,
    })
  )

  const grass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x3b8f38,
      roughness: 0.88,
      metalness: 0.02,
    })
  )

  const foliagePrimary = reg(
    new THREE.MeshStandardMaterial({
      color: 0x38b634,
      roughness: 0.72,
      metalness: 0.04,
    })
  )

  const foliageSecondary = reg(
    new THREE.MeshStandardMaterial({
      color: 0x248c2b,
      roughness: 0.76,
      metalness: 0.04,
    })
  )

  const treeTrunk = reg(
    new THREE.MeshStandardMaterial({
      color: 0x6b4428,
      roughness: 0.88,
    })
  )

  const perimeterWall = reg(
    new THREE.MeshStandardMaterial({
      map: textures.travertineFacade,
      color: 0xeae7df,
      roughness: 0.75,
    })
  )

  const lampPost = reg(
    new THREE.MeshStandardMaterial({
      color: 0x28323e,
      roughness: 0.45,
      metalness: 0.65,
    })
  )

  const streetBulb = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfff7dc,
      emissive: new THREE.Color(0xffd27a),
      emissiveIntensity: 2.0,
      roughness: 0.15,
    })
  )

  const headlight = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xfff4c2),
      emissiveIntensity: 2.2,
    })
  )

  const taillight = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: new THREE.Color(0xef4444),
      emissiveIntensity: 1.5,
    })
  )

  const carTire = reg(
    new THREE.MeshStandardMaterial({
      color: 0x16181d,
      roughness: 0.85,
    })
  )

  const carGlass = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e2b3c,
      roughness: 0.15,
      metalness: 0.5,
    })
  )

  const carPaints = [0xe2e8f0, 0x1f2937, 0x1d4ed8, 0xb91c1c, 0x0f766e, 0xd97706].map((c) =>
    reg(
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.28,
        metalness: 0.52,
      })
    )
  )

  const solarPanelMat = reg(
    new THREE.MeshStandardMaterial({
      map: textures.solarPanel,
      roughness: 0.2,
      metalness: 0.65,
    })
  )

  const waterTankConcrete = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      roughness: 0.72,
      metalness: 0.05,
    })
  )

  const safetyYellow = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.45,
      metalness: 0.1,
    })
  )

  const hoverHighlightShell = reg(
    new THREE.MeshBasicMaterial({
      color: 0xe2be89,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  )

  const selectedTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdfb77e,
      emissive: new THREE.Color(0xc89758),
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  )

  const wireframeFrame = reg(
    new THREE.LineBasicMaterial({
      color: 0x151e2b,
      transparent: true,
      opacity: 0.82,
    })
  )

  const applyLightingMode = (isNight: boolean) => {
    interiorWall.emissiveIntensity = isNight ? 0.18 : 0.02
    woodFloor.emissiveIntensity = isNight ? 0.08 : 0.01
    tileFloor.emissiveIntensity = isNight ? 0.07 : 0.01
    windowGlass.emissiveIntensity = isNight ? 0.3 : 0.02
    windowGlass.opacity = isNight ? 0.46 : 0.34
    warmLampBulb.emissiveIntensity = isNight ? 2.1 : 0.25
    ledBacklight.emissiveIntensity = isNight ? 1.8 : 0.4
    streetBulb.emissiveIntensity = isNight ? 2.4 : 0.15
    headlight.emissiveIntensity = isNight ? 2.5 : 0.15
    taillight.emissiveIntensity = isNight ? 1.7 : 0.25
    tvScreen.emissiveIntensity = isNight ? 0.65 : 0.35
    wireframeFrame.opacity = isNight ? 0.85 : 0.55
  }

  return {
    textures,
    concreteSlab,
    exteriorWall,
    interiorWall,
    woodFloor,
    tileFloor,
    bathTileFloor,
    kitchenBacksplash,
    corridorFloor,
    structuralSteel,
    copperLouver,
    chromeMetal,
    brassAccent,
    windowGlass,
    balconyGlass,
    windowMullion,
    curtainFabric,
    fabricSofa,
    fabricAccent,
    darkWalnut,
    lightOak,
    bedLinen,
    bedThrow,
    kitchenCounter,
    applianceSteel,
    ceramicWhite,
    rugWeave,
    tvScreen,
    ledBacklight,
    acBody,
    mirrorGlass,
    warmLampBulb,
    asphalt,
    roadLine,
    grass,
    foliagePrimary,
    foliageSecondary,
    treeTrunk,
    perimeterWall,
    lampPost,
    streetBulb,
    headlight,
    taillight,
    carTire,
    carGlass,
    carPaints,
    solarPanelMat,
    waterTankConcrete,
    safetyYellow,
    hoverHighlightShell,
    selectedTrim,
    wireframeFrame,
    applyLightingMode,
    dispose: () => {
      textures.dispose()
      for (const m of allMaterials) {
        m.dispose()
      }
    },
  }
}
