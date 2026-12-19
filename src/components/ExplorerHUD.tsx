import gsap from 'gsap'
import {
  ArrowLeft,
  ArrowUpDown,
  Compass,
  DoorOpen,
  Expand,
  Footprints,
  Layers,
  Minimize2,
  Moon,
  Play,
  RotateCcw,
  RotateCw,
  Ruler,
  ShieldCheck,
  Square,
  Sun,
  Wind,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import {
  BUILDING_CONFIG,
  CAMERA_PRESETS,
  getLevelItemsForTower,
  getTowerConfig,
  getUnitById,
  getUnitsByTowerAndFloor,
  ROOM_VIEWPOINTS,
  TOWERS,
  UNIT_ROOM_DIMENSIONS,
  type CameraPreset,
  type LevelSelection,
  type TowerSelection,
  type UnitSpec,
} from '../data/buildingData'
import type { JoystickVector, LiftLiveState } from '../three/ThreeBuildingCanvas'
import { VirtualJoystick } from './VirtualJoystick'

interface ExplorerHUDProps {
  isNight: boolean
  isExploded: boolean
  autoRotate: boolean
  showSizes: boolean
  doorsOpen: boolean
  windowsOpen: boolean
  gateOpen: boolean
  isDemoPlaying: boolean
  liftTargetFloor: number
  liftStatus: LiftLiveState
  selectedTower: TowerSelection
  isFullscreen: boolean
  floorSeparation: number
  selectedLevel: LevelSelection
  cameraPreset: CameraPreset
  isolatedUnitId: string | null
  hoveredUnitId: string | null
  isWalkthrough: boolean
  activeRoomId: string
  joystickRef: React.MutableRefObject<JoystickVector>
  onToggleNight: () => void
  onToggleExplode: () => void
  onToggleRotate: () => void
  onToggleSizes: () => void
  onToggleDoors: () => void
  onToggleWindows: () => void
  onToggleGate: () => void
  onToggleDemo: () => void
  onSelectLiftFloor: (floor: number) => void
  onSelectTower: (tower: TowerSelection) => void
  onReset: () => void
  onToggleFullscreen: () => void
  onChangeSeparation: (val: number) => void
  onSelectLevel: (level: LevelSelection) => void
  onSelectCameraPreset: (preset: CameraPreset) => void
  onSelectUnit: (unitId: string) => void
  onClearUnit: () => void
  onEnterWalkthrough: () => void
  onExitWalkthrough: () => void
  onSelectRoom: (roomId: string) => void
  onOpenEnquire: (unit?: UnitSpec) => void
}

export function ExplorerHUD({
  isNight,
  isExploded,
  autoRotate,
  showSizes,
  doorsOpen,
  windowsOpen,
  gateOpen,
  isDemoPlaying,
  liftTargetFloor,
  liftStatus,
  selectedTower,
  isFullscreen,
  floorSeparation,
  selectedLevel,
  cameraPreset,
  isolatedUnitId,
  hoveredUnitId,
  isWalkthrough,
  activeRoomId,
  joystickRef,
  onToggleNight,
  onToggleExplode,
  onToggleRotate,
  onToggleSizes,
  onToggleDoors,
  onToggleWindows,
  onToggleGate,
  onToggleDemo,
  onSelectLiftFloor,
  onSelectTower,
  onReset,
  onToggleFullscreen,
  onChangeSeparation,
  onSelectLevel,
  onSelectCameraPreset,
  onSelectUnit,
  onClearUnit,
  onEnterWalkthrough,
  onExitWalkthrough,
  onSelectRoom,
  onOpenEnquire,
}: ExplorerHUDProps) {
  const inspectorRef = useRef<HTMLDivElement | null>(null)
  const isolatedUnit = getUnitById(isolatedUnitId)
  const hoveredUnit = getUnitById(hoveredUnitId)
  const activeTowerCfg = getTowerConfig(selectedTower)
  const levelItems = getLevelItemsForTower(selectedTower)
  const activeLevelObj = levelItems.find((l) => l.id === selectedLevel)

  const sliderPct = (floorSeparation / BUILDING_CONFIG.maxSeparation) * 100
  const maxLiftFloors = activeTowerCfg ? activeTowerCfg.floors : 8

  useEffect(() => {
    if (!inspectorRef.current) return
    gsap.fromTo(
      inspectorRef.current,
      { rotateY: -6, x: 12, transformPerspective: 900 },
      { rotateY: 0, x: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform' }
    )
  }, [selectedLevel, isolatedUnitId, selectedTower, isWalkthrough])

  // =========================================================================
  // WALKTHROUGH HUD
  // =========================================================================
  if (isWalkthrough && isolatedUnit) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto rounded-2xl border border-[#dfb77e]/25 bg-[#0b0f17]/90 px-4 py-2.5 shadow-xl backdrop-blur-md">
            <div className="font-display text-lg font-bold leading-tight text-[#eccda0]">
              {isolatedUnit.towerName} · {isolatedUnit.code}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">
              WALKTHROUGH · {isolatedUnit.coveredAreaSqFt} SQ.FT · CLICK DOORS OR WINDOWS
            </div>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <button
              onClick={onToggleDoors}
              className={`btn-luxury-glass flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                doorsOpen
                  ? 'border-[#dfb77e] bg-[#dfb77e] text-[#11151d]'
                  : 'border-white/20 bg-[#0b0f17]/85 text-slate-200'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
              Doors: {doorsOpen ? 'Open' : 'Closed'}
            </button>
            <button
              onClick={onToggleWindows}
              className={`btn-luxury-glass flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                windowsOpen
                  ? 'border-[#dfb77e] bg-[#dfb77e] text-[#11151d]'
                  : 'border-white/20 bg-[#0b0f17]/85 text-slate-200'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              Windows: {windowsOpen ? 'Open' : 'Closed'}
            </button>
            <button
              onClick={onToggleNight}
              className="btn-luxury-glass flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-[#0b0f17]/85 px-3 py-1.5 text-xs font-semibold uppercase text-slate-200 backdrop-blur-md"
            >
              {isNight ? <Moon className="h-3.5 w-3.5 text-[#dfb77e]" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
              {isNight ? 'NIGHT' : 'DAY'}
            </button>
            <button
              onClick={onExitWalkthrough}
              className="btn-luxury-gold flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Exit walkthrough
            </button>
          </div>
        </div>

        <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row sm:items-end">
          <VirtualJoystick joystickRef={joystickRef} />

          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-[#0b0f17]/90 p-1.5 shadow-2xl backdrop-blur-md">
            {ROOM_VIEWPOINTS.map((room) => {
              const active = room.id === activeRoomId
              const dim = UNIT_ROOM_DIMENSIONS.find((d) => d.id === room.id)
              return (
                <button
                  key={room.id}
                  onClick={() => onSelectRoom(room.id)}
                  className={`btn-luxury-glass rounded-xl px-3 py-1.5 text-left transition ${
                    active
                      ? 'bg-[#dfb77e] text-[#11151d] shadow'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div className="whitespace-nowrap text-xs font-semibold leading-tight">
                    {room.label}
                  </div>
                  {dim && (
                    <div
                      className={`font-mono-num text-[9px] ${
                        active ? 'text-[#11151d]/80' : 'text-[#dfb77e]/85'
                      }`}
                    >
                      {dim.feetSize}
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          <div className="hidden w-24 sm:block" />
        </div>
      </div>
    )
  }

  // =========================================================================
  // MAIN COMPLEX / TOWER / FLOOR / ISOLATED EXPLORER HUD
  // =========================================================================
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      <div className="flex flex-1 items-start justify-between gap-3 overflow-hidden">
        {/* LEFT COLUMN: Tower Switcher + Levels List */}
        <div className="flex max-h-full flex-col gap-2.5">
          {/* Building / Tower Switcher */}
          <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#0b0f17]/90 p-2.5 shadow-xl backdrop-blur-md">
            <div className="font-display text-base font-bold leading-tight text-[#eccda0] sm:text-lg">
              {activeTowerCfg ? activeTowerCfg.name : BUILDING_CONFIG.projectName}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              DHA PHASE 8 · LAHORE
            </div>

            <div className="mt-2 grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'all', label: 'All (3)' },
                  { id: 'A', label: 'Twr A' },
                  { id: 'B', label: 'Twr B' },
                  { id: 'C', label: 'Twr C' },
                ] as Array<{ id: TowerSelection; label: string }>
              ).map((tb) => {
                const active =
                  (!isolatedUnit && selectedTower === tb.id) ||
                  (isolatedUnit && isolatedUnit.towerId === tb.id)
                return (
                  <button
                    key={tb.id}
                    onClick={() => onSelectTower(tb.id)}
                    className={`whitespace-nowrap rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                      active
                        ? 'bg-[#dfb77e] text-[#11151d] shadow'
                        : 'bg-white/8 text-slate-300 hover:bg-white/14'
                    }`}
                  >
                    {tb.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Levels Selector */}
          <div className="pointer-events-auto hud-scroll hidden max-h-[calc(100vh-275px)] w-52 flex-col overflow-y-auto rounded-2xl border border-white/15 bg-[#0b0f17]/88 p-2 shadow-2xl backdrop-blur-md md:flex">
            <div className="mb-1.5 flex items-center justify-between px-2 pt-0.5">
              <span className="text-xs font-semibold text-[#eccda0]">Levels</span>
              <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                SELECT FLOOR
              </span>
            </div>

            <div className="flex flex-col gap-1">
              {levelItems.map((item) => {
                const isSelected = !isolatedUnit && selectedLevel === item.id
                const containsIsolated =
                  isolatedUnit && item.floorIndex === isolatedUnit.floor
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectLevel(item.id)}
                    className={`btn-luxury-glass group flex flex-col rounded-xl border px-2.5 py-1.5 text-left transition ${
                      isSelected || containsIsolated
                        ? 'border-[#dfb77e]/65 bg-[#dfb77e]/18 text-white'
                        : 'border-transparent text-slate-300 hover:border-white/10 hover:bg-white/8'
                    }`}
                  >
                    <span className="text-xs font-semibold leading-tight">{item.label}</span>
                    <span className="text-[10px] text-slate-400">{item.subtitle}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* CENTER HOVER PILL */}
        {hoveredUnit && !isolatedUnit && (
          <div className="pointer-events-none hidden rounded-full border border-[#dfb77e]/50 bg-[#0b0f17]/92 px-4 py-1.5 text-xs font-semibold text-[#eccda0] shadow-lg backdrop-blur-md xl:block">
            {hoveredUnit.towerName} · {hoveredUnit.code} · {hoveredUnit.coveredAreaSqFt} sq.ft ·
            PKR {hoveredUnit.priceCrore} Cr — Click to isolate
          </div>
        )}

        {/* RIGHT COLUMN: Dual-Tier Action Toolbar + Contextual Inspector */}
        <div className="flex max-h-full flex-col items-end gap-2">
          {/* Row 1: Camera & View Controls */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
            <button
              onClick={onToggleSizes}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow backdrop-blur-md ${
                showSizes
                  ? 'border-[#dfb77e] bg-[#dfb77e] text-[#11151d]'
                  : 'border-white/18 bg-[#0b0f17]/88 text-slate-200'
              }`}
            >
              <Ruler className="h-3 w-3" /> SIZES
            </button>

            <button
              onClick={onToggleNight}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow backdrop-blur-md ${
                isNight
                  ? 'border-[#dfb77e]/55 bg-[#0b0f17]/88 text-[#eccda0]'
                  : 'border-slate-300 bg-white/90 text-slate-900'
              }`}
            >
              {isNight ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              {isNight ? 'NIGHT' : 'DAY'}
            </button>

            <button
              onClick={onToggleExplode}
              disabled={Boolean(isolatedUnit)}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow backdrop-blur-md disabled:opacity-45 ${
                isExploded
                  ? 'border-[#dfb77e] bg-[#dfb77e] text-[#11151d]'
                  : 'border-white/18 bg-[#0b0f17]/88 text-slate-200'
              }`}
            >
              <Layers className="h-3 w-3" /> EXPLODE
            </button>

            <button
              onClick={onToggleRotate}
              disabled={Boolean(isolatedUnit)}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider shadow backdrop-blur-md disabled:opacity-45 ${
                autoRotate
                  ? 'border-[#dfb77e] bg-[#dfb77e] text-[#11151d]'
                  : 'border-white/18 bg-[#0b0f17]/88 text-slate-200'
              }`}
            >
              <RotateCw className="h-3 w-3" /> ROTATE
            </button>

            <button
              onClick={onReset}
              className="btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border border-white/18 bg-[#0b0f17]/88 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200 shadow backdrop-blur-md"
            >
              <RotateCcw className="h-3 w-3" /> RESET
            </button>

            <button
              onClick={onToggleFullscreen}
              className="btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border border-white/18 bg-[#0b0f17]/88 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-200 shadow backdrop-blur-md"
            >
              {isFullscreen ? <Minimize2 className="h-3 w-3" /> : <Expand className="h-3 w-3" />}
              {isFullscreen ? 'EXIT' : 'FULL'}
            </button>
          </div>

          {/* Row 2: Working Functional Controls (Doors, Windows, Security Gate, Live Demo) */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
            <button
              onClick={onToggleDoors}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                doorsOpen
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/15 bg-[#0b0f17]/85 text-slate-300'
              }`}
            >
              <DoorOpen className="h-3 w-3" /> Doors: {doorsOpen ? 'Open' : 'Closed'}
            </button>

            <button
              onClick={onToggleWindows}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                windowsOpen
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                  : 'border-white/15 bg-[#0b0f17]/85 text-slate-300'
              }`}
            >
              <Wind className="h-3 w-3" /> Windows: {windowsOpen ? 'Open' : 'Closed'}
            </button>

            <button
              onClick={onToggleGate}
              className={`btn-luxury-glass flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                gateOpen
                  ? 'border-[#dfb77e]/65 bg-[#dfb77e]/20 text-[#eccda0]'
                  : 'border-white/15 bg-[#0b0f17]/85 text-slate-300'
              }`}
            >
              <ShieldCheck className="h-3 w-3" /> Gate &amp; Lobby: {gateOpen ? 'Open' : 'Closed'}
            </button>

            <button
              onClick={onToggleDemo}
              className={`btn-luxury-gold flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider`}
            >
              {isDemoPlaying ? <Square className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
              {isDemoPlaying ? 'Stop Play' : 'Play Live Demo'}
            </button>
          </div>

          {/* RIGHT INSPECTOR CARD */}
          <div
            ref={inspectorRef}
            className="pointer-events-auto hud-scroll w-72 max-h-[calc(100vh-275px)] overflow-y-auto rounded-2xl border border-white/15 bg-[#0b0f17]/90 p-3.5 text-slate-100 shadow-2xl backdrop-blur-md sm:w-80"
          >
            {isolatedUnit ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#dfb77e]">
                    {isolatedUnit.towerName} · {isolatedUnit.id}
                  </span>
                  <span className="font-mono-num rounded-full bg-[#dfb77e]/20 px-2 py-0.5 text-[10px] font-bold text-[#eccda0]">
                    PKR {isolatedUnit.priceCrore} Cr
                  </span>
                </div>
                <h2 className="font-display mt-0.5 text-2xl font-bold text-white">
                  {isolatedUnit.code}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {isolatedUnit.wing} · {isolatedUnit.coveredAreaSqFt} sq.ft ({isolatedUnit.footprintFeet})
                </p>

                <div className="mt-2.5 divide-y divide-white/10 text-xs">
                  <SpecRow label="Floor & Flat" value={`Floor ${isolatedUnit.floor} · Flat ${isolatedUnit.flatNumber}`} />
                  <SpecRow label="Unit Envelope" value={`${isolatedUnit.footprintFeet}`} />
                  <SpecRow label="Furnishing" value={isolatedUnit.furnishing} />
                </div>

                <div className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#dfb77e]">
                    Room-by-Room Sizes
                  </div>
                  <div className="space-y-1 text-[11px]">
                    {UNIT_ROOM_DIMENSIONS.map((room) => (
                      <div key={room.id} className="flex items-center justify-between">
                        <span className="text-slate-300">{room.name}</span>
                        <span className="font-mono-num font-semibold text-white">
                          {room.feetSize}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Tip: Click any door, sliding glass, or casement window directly in 3D to open or
                  close it.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={onEnterWalkthrough}
                    className="btn-luxury-gold flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                  >
                    <Footprints className="h-3.5 w-3.5" /> Walkthrough
                  </button>
                  <button
                    onClick={() => onOpenEnquire(isolatedUnit)}
                    className="btn-luxury-glass rounded-xl border border-white/20 bg-white/6 px-3 py-2 text-xs font-semibold text-white hover:bg-white/12"
                  >
                    Enquire PKR
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-medium text-slate-300">
                  <button
                    onClick={() => onSelectLevel(`floor-${isolatedUnit.floor}` as LevelSelection)}
                    className="hover:text-[#eccda0]"
                  >
                    ← Floor {isolatedUnit.floor}
                  </button>
                  <button onClick={onClearUnit} className="hover:text-[#eccda0]">
                    Back to overview
                  </button>
                </div>
              </div>
            ) : selectedLevel.startsWith('floor-') && activeLevelObj?.floorIndex ? (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#dfb77e]">
                  {activeTowerCfg ? activeTowerCfg.name : 'ALL ACTIVE TOWERS'}
                </div>
                <h2 className="font-display mt-0.5 text-2xl font-bold text-white">
                  Floor {activeLevelObj.floorIndex}
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Select any residence below to isolate its doors, windows &amp; room sizes.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {getUnitsByTowerAndFloor(selectedTower, activeLevelObj.floorIndex)
                    .slice(0, 12)
                    .map((u) => (
                      <button
                        key={u.id}
                        onClick={() => onSelectUnit(u.id)}
                        className="btn-luxury-glass rounded-xl border border-white/12 bg-white/5 px-2.5 py-1.5 text-left hover:border-[#dfb77e]/60 hover:bg-[#dfb77e]/15"
                      >
                        <div className="text-[11px] font-bold text-white">{u.code}</div>
                        <div className="font-mono-num text-[10px] text-[#eccda0]">
                          {u.coveredAreaSqFt} ft² · {u.priceCrore} Cr
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            ) : selectedLevel === 'rooftop' ? (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#dfb77e]">
                  EQUIPPED TERRACES
                </div>
                <h2 className="font-display mt-0.5 text-2xl font-bold text-white">
                  Rooftop Lounge &amp; Utilities
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Porcelain deck with pergola BBQ lounge, 18 kW solar array, stair mumty, and
                  elevated RCC overhead water tank.
                </p>
                <div className="mt-3 divide-y divide-white/10 text-xs">
                  <SpecRow label="Terrace Size" value={BUILDING_CONFIG.rooftopSpecs.terraceSize} />
                  <SpecRow label="Pergola Lounge" value={BUILDING_CONFIG.rooftopSpecs.pergolaLounge} />
                  <SpecRow label="Solar Capacity" value={BUILDING_CONFIG.rooftopSpecs.solarCapacity} />
                  <SpecRow label="Water Tank" value={BUILDING_CONFIG.rooftopSpecs.waterTank} />
                </div>
              </div>
            ) : (
              /* COMPLEX OR TOWER OVERVIEW + WORKING PASSENGER LIFT SIMULATOR */
              <div className="space-y-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#dfb77e]">
                    {activeTowerCfg ? 'TOWER SPECIFICATIONS' : '3-TOWER MASTER COMPLEX'}
                  </div>
                  <h2 className="font-display mt-0.5 text-2xl font-bold text-white">
                    {activeTowerCfg ? activeTowerCfg.name : BUILDING_CONFIG.projectName}
                  </h2>
                  <div className="mt-2 divide-y divide-white/10 text-xs">
                    <SpecRow
                      label={activeTowerCfg ? 'Tower Height' : 'Max Height'}
                      value={activeTowerCfg ? activeTowerCfg.heightFeet : BUILDING_CONFIG.totalHeightLabel}
                    />
                    <SpecRow
                      label="Floors / Flats"
                      value={
                        activeTowerCfg
                          ? `${activeTowerCfg.floors} Floors · ${activeTowerCfg.totalUnits} Flats`
                          : '3 Towers · 19 Floors · 114 Flats'
                      }
                    />
                    <SpecRow label="Master Plot" value={BUILDING_CONFIG.plotAreaLabel} />
                    <SpecRow label="Fire & Backup" value="Dual Stairs · 250 kVA Gen" />
                  </div>
                </div>

                {/* Live Passenger Elevator Process & Control Simulator */}
                <div className="rounded-xl border border-[#dfb77e]/30 bg-white/[0.04] p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#eccda0]">
                      <ArrowUpDown className="h-3 w-3" /> Lift Process (Tower {liftStatus.towerId})
                    </span>
                    <span className="font-mono-num rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {liftStatus.currentFloor === 0 ? 'G' : `F${liftStatus.currentFloor}`} ·{' '}
                      {liftStatus.phase}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-snug text-slate-400">
                    2× MRL Gearless Passenger Lifts (1,000 kg / 13 persons, 1.75 m/s, ARD battery
                    rescue). Call lift in 3D glass shaft:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {Array.from({ length: maxLiftFloors + 1 }, (_, fl) => (
                      <button
                        key={fl}
                        onClick={() => onSelectLiftFloor(fl)}
                        className={`font-mono-num rounded px-2 py-1 text-[10px] font-bold transition ${
                          liftTargetFloor === fl
                            ? 'bg-[#dfb77e] text-[#11151d]'
                            : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {fl === 0 ? 'G' : `F${fl}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tower Quick Jump in Complex Mode */}
                {!activeTowerCfg && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {TOWERS.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => onSelectTower(t.id)}
                        className="btn-luxury-glass rounded-lg border border-white/12 bg-white/5 px-2 py-1.5 text-center hover:border-[#dfb77e]/60"
                      >
                        <div className="text-[11px] font-bold text-white">{t.shortName}</div>
                        <div className="font-mono-num text-[9px] text-[#eccda0]">{t.floors}F · {t.totalUnits}U</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="pointer-events-none flex flex-col items-center gap-2 pt-2">
        <div className="pointer-events-auto flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-white/15 bg-[#0b0f17]/88 p-1 backdrop-blur-md md:hidden">
          {levelItems.map((item) => {
            const active = !isolatedUnit && selectedLevel === item.id
            return (
              <button
                key={item.id}
                onClick={() => onSelectLevel(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  active ? 'bg-[#dfb77e] text-[#11151d]' : 'text-slate-300'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        {!isolatedUnit && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-[#0b0f17]/88 px-4 py-1.5 shadow-xl backdrop-blur-md">
            <span className="whitespace-nowrap text-xs font-medium text-slate-300">
              Floor separation
            </span>
            <input
              type="range"
              min={0}
              max={BUILDING_CONFIG.maxSeparation}
              step={0.05}
              value={floorSeparation}
              onChange={(e) => onChangeSeparation(parseFloat(e.target.value))}
              className="hud-slider w-32 sm:w-44"
              style={{
                background: `linear-gradient(to right, #e2be89 0%, #e2be89 ${sliderPct}%, rgba(255,255,255,0.2) ${sliderPct}%, rgba(255,255,255,0.2) 100%)`,
              }}
              aria-label="Floor separation distance"
            />
            <span className="font-mono-num w-14 text-right text-xs font-semibold text-[#eccda0]">
              {floorSeparation.toFixed(2)} m
            </span>
          </div>
        )}

        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-white/15 bg-[#0b0f17]/88 p-1 shadow-xl backdrop-blur-md">
          <Compass className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#dfb77e] sm:block" />
          {CAMERA_PRESETS.map((preset) => {
            const active = !isolatedUnit && cameraPreset === preset.id
            return (
              <button
                key={preset.id}
                onClick={() => onSelectCameraPreset(preset.id)}
                className={`btn-luxury-glass whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#dfb77e] text-[#11151d] shadow'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-slate-400">{label}</span>
      <span className="font-mono-num text-right font-semibold text-[#eccda0]">{value}</span>
    </div>
  )
}
