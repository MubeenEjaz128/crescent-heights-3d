import { useCallback, useEffect, useRef, useState } from 'react'
import { EnquireModal } from './components/EnquireModal'
import { ExplorerHUD } from './components/ExplorerHUD'
import { Navbar } from './components/Navbar'
import { SiteSections } from './components/SiteSections'
import {
  BUILDING_CONFIG,
  getTowerConfig,
  getUnitById,
  ROOM_VIEWPOINTS,
  type CameraPreset,
  type LevelSelection,
  type NavSection,
  type TowerSelection,
  type UnitSpec,
} from './data/buildingData'
import {
  ThreeBuildingCanvas,
  type JoystickVector,
  type LiftLiveState,
} from './three/ThreeBuildingCanvas'

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('3d-tour')
  const [isNight, setIsNight] = useState(true)
  const [autoRotate, setAutoRotate] = useState(false)
  const [showSizes, setShowSizes] = useState(true)

  const [doorsOpen, setDoorsOpen] = useState(false)
  const [windowsOpen, setWindowsOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const [isDemoPlaying, setIsDemoPlaying] = useState(false)

  const [selectedTower, setSelectedTower] = useState<TowerSelection>('all')
  const [liftTargetFloor, setLiftTargetFloor] = useState(0)
  const [liftStatus, setLiftStatus] = useState<LiftLiveState>({
    towerId: 'B',
    currentFloor: 0,
    targetFloor: 0,
    phase: 'Doors Open',
  })

  const [floorSeparation, setFloorSeparation] = useState(0)
  const [selectedLevel, setSelectedLevel] = useState<LevelSelection>('full')
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview')
  const [cameraSignal, setCameraSignal] = useState(0)

  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null)
  const [isolatedUnitId, setIsolatedUnitId] = useState<string | null>(null)
  const [isWalkthrough, setIsWalkthrough] = useState(false)
  const [activeRoomId, setActiveRoomId] = useState<string>(ROOM_VIEWPOINTS[0].id)
  const [roomSignal, setRoomSignal] = useState(0)

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [enquireUnit, setEnquireUnit] = useState<UnitSpec | undefined>(undefined)
  const [isEnquireOpen, setIsEnquireOpen] = useState(false)

  const appRootRef = useRef<HTMLDivElement | null>(null)
  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0 })

  const handleReset = useCallback(() => {
    setIsDemoPlaying(false)
    setIsWalkthrough(false)
    setIsolatedUnitId(null)
    setSelectedTower('all')
    setSelectedLevel('full')
    setFloorSeparation(0)
    setAutoRotate(false)
    setDoorsOpen(false)
    setWindowsOpen(false)
    setGateOpen(false)
    setLiftTargetFloor(0)
    setCameraPreset('overview')
    setCameraSignal((s) => s + 1)
  }, [])

  const handleSelectTower = useCallback((tower: TowerSelection) => {
    setIsDemoPlaying(false)
    setIsWalkthrough(false)
    setIsolatedUnitId(null)
    setSelectedTower(tower)
    setSelectedLevel('full')
    setLiftTargetFloor(0)
    setCameraPreset('overview')
    setCameraSignal((s) => s + 1)
  }, [])

  const handleSelectLevel = useCallback((level: LevelSelection) => {
    setIsWalkthrough(false)
    setIsolatedUnitId(null)
    setSelectedLevel(level)
    setCameraPreset('overview')
    setCameraSignal((s) => s + 1)
  }, [])

  const handleSelectCameraPreset = useCallback((preset: CameraPreset) => {
    setIsWalkthrough(false)
    setIsolatedUnitId(null)
    setCameraPreset(preset)
    setCameraSignal((s) => s + 1)
  }, [])

  const handleSelectUnit = useCallback((unitId: string) => {
    const unit = getUnitById(unitId)
    setIsDemoPlaying(false)
    setIsWalkthrough(false)
    setHoveredUnitId(null)
    if (unit) setSelectedTower(unit.towerId)
    setIsolatedUnitId(unitId)
    setAutoRotate(false)
    setCameraSignal((s) => s + 1)
  }, [])

  const handleClearUnit = useCallback(() => {
    setIsWalkthrough(false)
    setIsolatedUnitId(null)
    setCameraSignal((s) => s + 1)
  }, [])

  const handleToggleExplode = useCallback(() => {
    setFloorSeparation((prev) => (prev > 0.5 ? 0 : BUILDING_CONFIG.maxSeparation))
  }, [])

  const handleToggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev
      if (next && appRootRef.current?.requestFullscreen) {
        appRootRef.current.requestFullscreen().catch(() => {})
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {})
      }
      return next
    })
  }, [])

  const handleInspectUnit3D = useCallback((unitId: string, startWalkthrough = false) => {
    const unit = getUnitById(unitId)
    setIsDemoPlaying(false)
    setActiveSection('3d-tour')
    setHoveredUnitId(null)
    if (unit) setSelectedTower(unit.towerId)
    setIsolatedUnitId(unitId)
    setAutoRotate(false)
    setActiveRoomId(ROOM_VIEWPOINTS[0].id)
    setIsWalkthrough(startWalkthrough)
    setCameraSignal((s) => s + 1)
  }, [])

  const handleToggleDemo = useCallback(() => {
    setIsDemoPlaying((prev) => {
      const next = !prev
      if (next) {
        const maxFl = getTowerConfig(selectedTower)?.floors ?? 8
        const midFl = Math.min(maxFl, 4)
        setGateOpen(true)
        setDoorsOpen(true)
        setWindowsOpen(true)
        setLiftTargetFloor(midFl)
      }
      return next
    })
  }, [selectedTower])

  // Playable Live Demo Choreography (timed sequence while isDemoPlaying is true)
  useEffect(() => {
    if (!isDemoPlaying) return
    const maxFl = getTowerConfig(selectedTower)?.floors ?? 8

    const t1 = window.setTimeout(() => {
      setFloorSeparation(3.2)
    }, 1500)
    const t2 = window.setTimeout(() => {
      setLiftTargetFloor(maxFl)
    }, 3200)
    const t3 = window.setTimeout(() => {
      setFloorSeparation(0)
      setLiftTargetFloor(0)
    }, 6200)
    const t4 = window.setTimeout(() => {
      setDoorsOpen(false)
      setWindowsOpen(false)
      setGateOpen(false)
      setIsDemoPlaying(false)
    }, 8800)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
    }
  }, [isDemoPlaying, selectedTower])

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return
      }
      if ((e.key === 'r' || e.key === 'R') && activeSection === '3d-tour' && !isWalkthrough) {
        handleReset()
      } else if (e.key === 'Escape') {
        if (isEnquireOpen) setIsEnquireOpen(false)
        else if (isWalkthrough) setIsWalkthrough(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeSection, isWalkthrough, isEnquireOpen, handleReset])

  const showNavbar = !isFullscreen && !isWalkthrough

  return (
    <div ref={appRootRef} className="flex h-screen w-screen flex-col overflow-hidden bg-[#090d16]">
      {showNavbar && (
        <Navbar
          activeSection={activeSection}
          onSelectSection={(sec) => {
            setActiveSection(sec)
            if (sec !== '3d-tour') {
              setIsWalkthrough(false)
              setIsDemoPlaying(false)
            }
          }}
          onOpenEnquire={() => {
            setEnquireUnit(undefined)
            setIsEnquireOpen(true)
          }}
        />
      )}

      <main className="relative flex-1 overflow-hidden">
        {activeSection === '3d-tour' ? (
          <>
            <ThreeBuildingCanvas
              isNight={isNight}
              autoRotate={autoRotate}
              showSizes={showSizes}
              doorsOpen={doorsOpen}
              windowsOpen={windowsOpen}
              gateOpen={gateOpen}
              liftTargetFloor={liftTargetFloor}
              selectedTower={selectedTower}
              floorSeparation={floorSeparation}
              selectedLevel={selectedLevel}
              cameraPreset={cameraPreset}
              cameraSignal={cameraSignal}
              isolatedUnitId={isolatedUnitId}
              hoveredUnitId={hoveredUnitId}
              isWalkthrough={isWalkthrough}
              activeRoomId={activeRoomId}
              roomSignal={roomSignal}
              joystickRef={joystickRef}
              onHoverUnit={setHoveredUnitId}
              onSelectUnit={handleSelectUnit}
              onToggleGate={() => setGateOpen((v) => !v)}
              onLiftStatusChange={setLiftStatus}
            />

            <ExplorerHUD
              isNight={isNight}
              isExploded={floorSeparation > 0.5}
              autoRotate={autoRotate}
              showSizes={showSizes}
              doorsOpen={doorsOpen}
              windowsOpen={windowsOpen}
              gateOpen={gateOpen}
              isDemoPlaying={isDemoPlaying}
              liftTargetFloor={liftTargetFloor}
              liftStatus={liftStatus}
              selectedTower={selectedTower}
              isFullscreen={isFullscreen}
              floorSeparation={floorSeparation}
              selectedLevel={selectedLevel}
              cameraPreset={cameraPreset}
              isolatedUnitId={isolatedUnitId}
              hoveredUnitId={hoveredUnitId}
              isWalkthrough={isWalkthrough}
              activeRoomId={activeRoomId}
              joystickRef={joystickRef}
              onToggleNight={() => setIsNight((v) => !v)}
              onToggleExplode={handleToggleExplode}
              onToggleRotate={() => setAutoRotate((v) => !v)}
              onToggleSizes={() => setShowSizes((v) => !v)}
              onToggleDoors={() => setDoorsOpen((v) => !v)}
              onToggleWindows={() => setWindowsOpen((v) => !v)}
              onToggleGate={() => setGateOpen((v) => !v)}
              onToggleDemo={handleToggleDemo}
              onSelectLiftFloor={setLiftTargetFloor}
              onSelectTower={handleSelectTower}
              onReset={handleReset}
              onToggleFullscreen={handleToggleFullscreen}
              onChangeSeparation={setFloorSeparation}
              onSelectLevel={handleSelectLevel}
              onSelectCameraPreset={handleSelectCameraPreset}
              onSelectUnit={handleSelectUnit}
              onClearUnit={handleClearUnit}
              onEnterWalkthrough={() => {
                setActiveRoomId(ROOM_VIEWPOINTS[0].id)
                setIsWalkthrough(true)
              }}
              onExitWalkthrough={() => setIsWalkthrough(false)}
              onSelectRoom={(roomId) => {
                setActiveRoomId(roomId)
                setRoomSignal((s) => s + 1)
              }}
              onOpenEnquire={(u) => {
                setEnquireUnit(u)
                setIsEnquireOpen(true)
              }}
            />
          </>
        ) : (
          <div className="hud-scroll h-full overflow-y-auto">
            <SiteSections
              section={activeSection}
              onNavigateSection={setActiveSection}
              onInspectUnit3D={handleInspectUnit3D}
              onSelectTower3D={(tId) => {
                setActiveSection('3d-tour')
                handleSelectTower(tId)
              }}
              onOpenEnquire={(u) => {
                setEnquireUnit(u)
                setIsEnquireOpen(true)
              }}
            />
          </div>
        )}
      </main>

      {isEnquireOpen && (
        <EnquireModal unit={enquireUnit} onClose={() => setIsEnquireOpen(false)} />
      )}
    </div>
  )
}

export default App
