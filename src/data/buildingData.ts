export type TowerId = 'A' | 'B' | 'C'
export type TowerSelection = 'all' | TowerId

export type LevelSelection =
  | 'full'
  | 'ground'
  | 'floor-1'
  | 'floor-2'
  | 'floor-3'
  | 'floor-4'
  | 'floor-5'
  | 'floor-6'
  | 'floor-7'
  | 'floor-8'
  | 'rooftop'

export type CameraPreset = 'overview' | 'front' | 'rear' | 'side' | 'aerial' | 'entrance'

export type NavSection =
  | 'home'
  | 'overview'
  | 'interiors'
  | 'floor-plans'
  | 'unit-finder'
  | 'payment-plan'
  | 'location'
  | '3d-tour'

export interface RoomDimensionSpec {
  id: string
  name: string
  shortLabel: string
  feetSize: string
  metricSize: string
  areaSqFt: number
  labelPosition: [number, number, number]
}

export interface RoomViewpoint {
  id: string
  label: string
  position: [number, number, number]
  yaw: number
  pitch: number
}

export interface LocalWallBox {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface TowerConfig {
  id: TowerId
  name: string
  shortName: string
  tagline: string
  floors: number
  unitsPerFloor: number
  totalUnits: number
  worldOffset: [number, number, number]
  rotationY: number
  footprintFeet: string
  heightFeet: string
  heightMeters: number
  accentHex: string
}

export interface UnitSpec {
  id: string
  towerId: TowerId
  towerName: string
  code: string
  floor: number
  flatNumber: number
  wing: 'Boulevard Wing' | 'Courtyard Wing'
  facing: string
  bedrooms: number
  bathrooms: number
  balcony: boolean
  footprint: string
  footprintFeet: string
  coveredAreaSqFt: number
  furnishing: 'Turnkey Furnished'
  status: 'Available' | 'Show Apartment' | 'Reserved'
  priceCrore: number
  /** Local offset inside the tower */
  offsetX: number
  offsetZ: number
  rotationY: number
}

export const TOWERS: TowerConfig[] = [
  {
    id: 'A',
    name: 'Tower A · Crescent North',
    shortName: 'Tower A',
    tagline: '6 Residential Floors · 36 Residences',
    floors: 6,
    unitsPerFloor: 6,
    totalUnits: 36,
    worldOffset: [-30, 0, 8],
    rotationY: 0,
    footprintFeet: '84\'-0" × 80\'-0"',
    heightFeet: '78\'-6"',
    heightMeters: 23.9,
    accentHex: '#f5c451',
  },
  {
    id: 'B',
    name: 'Tower B · Grand Signature',
    shortName: 'Tower B',
    tagline: '8 Residential Floors · 48 Residences',
    floors: 8,
    unitsPerFloor: 6,
    totalUnits: 48,
    worldOffset: [0, 0, -14],
    rotationY: 0,
    footprintFeet: '84\'-0" × 80\'-0"',
    heightFeet: '100\'-0"',
    heightMeters: 30.5,
    accentHex: '#34d399',
  },
  {
    id: 'C',
    name: 'Tower C · Emerald East',
    shortName: 'Tower C',
    tagline: '5 Residential Floors · 30 Residences',
    floors: 5,
    unitsPerFloor: 6,
    totalUnits: 30,
    worldOffset: [30, 0, 8],
    rotationY: 0,
    footprintFeet: '84\'-0" × 80\'-0"',
    heightFeet: '67\'-10"',
    heightMeters: 20.7,
    accentHex: '#60a5fa',
  },
]

export const BUILDING_CONFIG = {
  brandName: 'AL-NOOR LEGACY',
  projectName: 'Crescent Heights Complex',
  locationLabel: 'Sector Z · DHA Phase 8 Main Boulevard, Lahore',
  plotAreaLabel: '16 Kanal Master Plot (275\' × 245\')',
  buildingFootprintLabel: '84\'-0" × 80\'-0" per tower',
  totalHeightLabel: 'Up to 100\'-0" (Tower B Signature)',
  stiltHeightLabel: '12\'-6" (3.80 m Clear Stilt)',
  floorHeightLabel: '10\'-8" (3.25 m Slab-to-Slab)',
  rooftopSpecs: {
    terraceSize: '84\'-0" × 80\'-0" (6,720 sq.ft)',
    pergolaLounge: '24\'-0" × 18\'-0" BBQ & Sit-out',
    solarCapacity: '18 kW Hybrid Solar / Tower',
    waterTank: '12,000 Gal Overhead RCC Tank',
    parapetHeight: '4\'-0" Coping & Glass Guard',
  },
  description:
    'Three-tower gated luxury complex in DHA Phase 8 featuring 19 residential floors, 114 turnkey furnished apartments, central fountain promenade, stilt parking, and solar-equipped rooftops.',
  totalTowers: 3,
  totalFloors: 19,
  unitsPerFloor: 6,
  totalUnits: 114,
  totalBedrooms: 228,
  totalBalconies: 114,
  groundHeight: 3.8,
  floorHeight: 3.25,
  unitWidth: 8.1,
  unitMainDepth: 10.4,
  balconyDepth: 1.7,
  unitHeight: 3.05,
  maxSeparation: 6.5,
} as const

export const UNIT_ROOM_DIMENSIONS: RoomDimensionSpec[] = [
  {
    id: 'living',
    name: 'Drawing / Living & Dining',
    shortLabel: 'LIVING  18\'6" × 13\'6"',
    feetSize: '18\'-6" × 13\'-6"',
    metricSize: '5.64 × 4.11 m',
    areaSqFt: 250,
    labelPosition: [-1.85, 2.75, 2.1],
  },
  {
    id: 'kitchen',
    name: 'Modular Kitchen & Nook',
    shortLabel: 'KITCHEN  12\'6" × 10\'0"',
    feetSize: '12\'-6" × 10\'-0"',
    metricSize: '3.81 × 3.05 m',
    areaSqFt: 125,
    labelPosition: [-1.9, 2.75, -3.15],
  },
  {
    id: 'master',
    name: 'Master Bedroom Suite',
    shortLabel: 'MASTER BED  13\'0" × 12\'0"',
    feetSize: '13\'-0" × 12\'-0"',
    metricSize: '3.96 × 3.66 m',
    areaSqFt: 156,
    labelPosition: [2.15, 2.75, 3.25],
  },
  {
    id: 'bedroom2',
    name: 'Second Bedroom / Study',
    shortLabel: 'BEDROOM 2  12\'0" × 11\'6"',
    feetSize: '12\'-0" × 11\'-6"',
    metricSize: '3.66 × 3.51 m',
    areaSqFt: 138,
    labelPosition: [2.15, 2.75, -0.38],
  },
  {
    id: 'bathroom',
    name: 'Spa Washroom',
    shortLabel: 'BATH  9\'0" × 7\'0"',
    feetSize: '9\'-0" × 7\'-0"',
    metricSize: '2.74 × 2.13 m',
    areaSqFt: 63,
    labelPosition: [2.15, 2.75, -3.62],
  },
  {
    id: 'balcony',
    name: 'Private Balcony Terrace',
    shortLabel: 'BALCONY  13\'0" × 5\'6"',
    feetSize: '13\'-0" × 5\'-6"',
    metricSize: '3.96 × 1.68 m',
    areaSqFt: 72,
    labelPosition: [-1.85, 2.05, 6.05],
  },
]

export function getLevelItemsForTower(
  towerId: TowerSelection
): Array<{ id: LevelSelection; label: string; subtitle: string; floorIndex?: number }> {
  const maxFloors =
    towerId === 'all' ? 8 : (TOWERS.find((t) => t.id === towerId)?.floors ?? 6)
  const items: Array<{
    id: LevelSelection
    label: string
    subtitle: string
    floorIndex?: number
  }> = [
    {
      id: 'full',
      label: towerId === 'all' ? 'Full Complex' : `Full Tower ${towerId}`,
      subtitle:
        towerId === 'all'
          ? '3 towers · 114 residences'
          : `${maxFloors} floors · ${maxFloors * 6} residences`,
    },
    {
      id: 'ground',
      label: 'Ground & Stilt',
      subtitle: 'Security gate, plaza & parking',
    },
  ]

  for (let f = 1; f <= maxFloors; f++) {
    const heightFt = 12.5 + (f - 1) * 10.66
    const ft = Math.floor(heightFt)
    const inch = Math.round((heightFt - ft) * 12)
    items.push({
      id: `floor-${f}` as LevelSelection,
      label: `Floor ${f}`,
      subtitle: `${towerId === 'all' ? 'All active towers' : '6 residences'} · +${ft}'-${inch}"`,
      floorIndex: f,
    })
  }

  items.push({
    id: 'rooftop',
    label: 'Rooftop Terrace',
    subtitle: 'Solar, pergola & water tank',
  })
  return items
}

export const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'side', label: 'Side' },
  { id: 'aerial', label: 'Aerial' },
  { id: 'entrance', label: 'Entrance' },
]

export const ROOM_VIEWPOINTS: RoomViewpoint[] = [
  {
    id: 'living',
    label: 'Living Room',
    position: [-1.4, 1.62, 1.1],
    yaw: Math.PI * 0.68,
    pitch: -0.05,
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    position: [-1.35, 1.62, -2.55],
    yaw: Math.PI * 0.36,
    pitch: -0.08,
  },
  {
    id: 'master',
    label: 'Master Bedroom',
    position: [1.1, 1.62, 3.25],
    yaw: -Math.PI * 0.52,
    pitch: -0.06,
  },
  {
    id: 'bedroom2',
    label: 'Second Bedroom',
    position: [1.1, 1.62, -0.35],
    yaw: -Math.PI * 0.42,
    pitch: -0.06,
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    position: [1.1, 1.62, -3.55],
    yaw: -Math.PI * 0.45,
    pitch: -0.08,
  },
  {
    id: 'balcony',
    label: 'Balcony',
    position: [-1.85, 1.62, 5.9],
    yaw: Math.PI * 0.96,
    pitch: -0.08,
  },
]

export const UNIT_WALL_COLLIDERS: LocalWallBox[] = [
  { minX: -4.15, maxX: -3.82, minZ: -5.3, maxZ: 5.3 },
  { minX: 3.82, maxX: 4.15, minZ: -5.3, maxZ: 5.3 },
  { minX: -4.1, maxX: 4.1, minZ: -5.35, maxZ: -4.92 },
  { minX: -4.1, maxX: -2.95, minZ: 4.92, maxZ: 5.35 },
  { minX: -0.85, maxX: 4.1, minZ: 4.92, maxZ: 5.35 },
  { minX: -3.95, maxX: -3.62, minZ: 5.1, maxZ: 6.95 },
  { minX: -0.15, maxX: 0.25, minZ: 5.1, maxZ: 6.95 },
  { minX: -3.95, maxX: 0.25, minZ: 6.68, maxZ: 7.05 },
  { minX: -3.95, maxX: -2.25, minZ: -1.35, maxZ: -1.05 },
  { minX: 0.1, maxX: 0.38, minZ: -5.05, maxZ: -4.1 },
  { minX: 0.1, maxX: 0.38, minZ: -2.9, maxZ: -1.05 },
  { minX: 0.1, maxX: 0.38, minZ: 0.15, maxZ: 2.05 },
  { minX: 0.1, maxX: 0.38, minZ: 3.25, maxZ: 5.05 },
  { minX: 0.25, maxX: 3.95, minZ: -2.35, maxZ: -2.05 },
  { minX: 0.25, maxX: 3.95, minZ: 1.3, maxZ: 1.6 },
]

const X_SLOTS = [-8.45, 0, 8.45]

export const ALL_UNITS: UnitSpec[] = TOWERS.flatMap((tower) =>
  Array.from({ length: tower.floors }, (_, fIdx) => {
    const floor = fIdx + 1
    return Array.from({ length: tower.unitsPerFloor }, (__, uIdx) => {
      const flatNumber = uIdx + 1
      const isFront = uIdx < 3
      const slotIdx = uIdx % 3
      const offsetX = X_SLOTS[slotIdx]
      const offsetZ = isFront ? 6.5 : -6.5
      const rotationY = isFront ? 0 : Math.PI
      const isCorner = slotIdx !== 1
      const coveredAreaSqFt = isCorner ? 1280 : 1190
      const towerPremium = tower.id === 'B' ? 0.22 : tower.id === 'A' ? 0.08 : 0
      const baseCrore = 2.35 + towerPremium + floor * 0.11 + (isCorner ? 0.16 : 0)

      let status: UnitSpec['status'] = 'Available'
      if (tower.id === 'A' && floor === 1 && flatNumber === 1) status = 'Show Apartment'
      else if (tower.id === 'B' && floor === 2 && flatNumber === 2) status = 'Show Apartment'
      else if ((floor * 7 + flatNumber * 3 + tower.floors) % 5 === 0) status = 'Reserved'

      const wing: UnitSpec['wing'] = isFront ? 'Boulevard Wing' : 'Courtyard Wing'
      return {
        id: `${tower.id}_L${floor}_F${flatNumber}`,
        towerId: tower.id,
        towerName: tower.shortName,
        code: `${tower.id}-L${floor} · Flat ${flatNumber}`,
        floor,
        flatNumber,
        wing,
        facing: isFront
          ? 'South Plaza Fountain & Boulevard'
          : 'North Landscaped Courtyard',
        bedrooms: 2,
        bathrooms: 1,
        balcony: true,
        footprint: '12.1 × 8.1 m',
        footprintFeet: '39\'-8" × 26\'-7"',
        coveredAreaSqFt,
        furnishing: 'Turnkey Furnished' as const,
        status,
        priceCrore: Math.round(baseCrore * 100) / 100,
        offsetX,
        offsetZ,
        rotationY,
      }
    })
  }).flat()
)

export function getUnitById(id: string | null): UnitSpec | undefined {
  if (!id) return undefined
  return ALL_UNITS.find((u) => u.id === id)
}

export function getTowerConfig(id: TowerSelection): TowerConfig | undefined {
  if (id === 'all') return undefined
  return TOWERS.find((t) => t.id === id)
}

export function getUnitsByTowerAndFloor(towerId: TowerSelection, floor: number): UnitSpec[] {
  return ALL_UNITS.filter(
    (u) => (towerId === 'all' || u.towerId === towerId) && u.floor === floor
  )
}
