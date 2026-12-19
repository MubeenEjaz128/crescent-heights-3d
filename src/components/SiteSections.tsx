import gsap from 'gsap'
import {
  ArrowRight,
  ArrowUpDown,
  Bath,
  BedDouble,
  Box,
  Building2,
  Calculator,
  Car,
  Compass,
  DoorOpen,
  Footprints,
  Layers,
  MapPin,
  Maximize2,
  Ruler,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ALL_UNITS,
  BUILDING_CONFIG,
  TOWERS,
  UNIT_ROOM_DIMENSIONS,
  type NavSection,
  type TowerSelection,
  type UnitSpec,
} from '../data/buildingData'
import { Footer } from './Footer'

interface SiteSectionsProps {
  section: Exclude<NavSection, '3d-tour'>
  onNavigateSection: (section: NavSection) => void
  onInspectUnit3D: (unitId: string, startWalkthrough?: boolean) => void
  onSelectTower3D: (towerId: TowerSelection) => void
  onOpenEnquire: (unit?: UnitSpec) => void
}

function Tilt3DCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const cardRef = useRef<HTMLDivElement | null>(null)

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(el, {
      rotateY: nx * 8,
      rotateX: -ny * 8,
      z: 10,
      transformPerspective: 1000,
      duration: 0.3,
      ease: 'power2.out',
    })
  }

  const handleLeave = () => {
    const el = cardRef.current
    if (!el) return
    gsap.to(el, {
      rotateY: 0,
      rotateX: 0,
      z: 0,
      duration: 0.45,
      ease: 'power3.out',
    })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`gsap-card will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </div>
  )
}

export function SiteSections({
  section,
  onNavigateSection,
  onInspectUnit3D,
  onSelectTower3D,
  onOpenEnquire,
}: SiteSectionsProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [towerFilter, setTowerFilter] = useState<TowerSelection>('all')
  const [floorFilter, setFloorFilter] = useState<number | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [downPct, setDownPct] = useState(25)
  const [tenureYears, setTenureYears] = useState(4)
  const [calcUnitId, setCalcUnitId] = useState('B_L2_F1')

  // Safe GSAP 3D entrance choreography (opacity always resolves cleanly to 1 even in React StrictMode)
  useEffect(() => {
    if (!rootRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gsap-hero-3d',
        { y: 20, rotateX: 6, transformPerspective: 1200 },
        {
          y: 0,
          rotateX: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      )
      gsap.fromTo(
        '.gsap-card',
        { y: 18, rotateX: 8, scale: 0.98, transformPerspective: 1100 },
        {
          y: 0,
          rotateX: 0,
          scale: 1,
          stagger: 0.045,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      )
    }, rootRef)
    return () => ctx.revert()
  }, [section])

  const filteredUnits = useMemo(() => {
    return ALL_UNITS.filter((u) => {
      if (towerFilter !== 'all' && u.towerId !== towerFilter) return false
      if (floorFilter !== 'all' && u.floor !== floorFilter) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      return true
    })
  }, [towerFilter, floorFilter, statusFilter])

  const selectedCalcUnit = ALL_UNITS.find((u) => u.id === calcUnitId) ?? ALL_UNITS[0]
  const totalPKR = selectedCalcUnit.priceCrore * 10_000_000
  const downAmount = (totalPKR * downPct) / 100
  const possessionAmount = totalPKR * 0.1
  const installmentBalance = totalPKR - downAmount - possessionAmount
  const totalMonths = tenureYears * 12
  const monthlyInstallment = installmentBalance / totalMonths

  return (
    <div
      ref={rootRef}
      className="perspective-stage flex min-h-full flex-col justify-between bg-gradient-to-b from-[#090d16] via-[#0d1320] to-[#080b12] text-slate-100"
    >
      <div className="px-4 py-8 sm:px-8 sm:py-10">
        {section === 'home' && (
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="gsap-hero-3d grid items-center gap-8 rounded-3xl border border-white/12 bg-gradient-to-br from-[#121826]/95 via-[#0e1420]/90 to-[#0a0f18]/95 p-6 shadow-[0_25px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl lg:grid-cols-2 lg:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfb77e]/45 bg-[#dfb77e]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#eccda0]">
                  <Sparkles className="h-3.5 w-3.5" /> DHA Phase 8 · 3-Tower Complex
                </span>
                <h1 className="font-display mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
                  {BUILDING_CONFIG.projectName}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {BUILDING_CONFIG.description} Built on a{' '}
                  <span className="font-semibold text-[#eccda0]">
                    {BUILDING_CONFIG.plotAreaLabel}
                  </span>{' '}
                  master site with interactive doors, opening windows, working passenger lifts,
                  and exact room sizes.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => onNavigateSection('3d-tour')}
                    className="btn-luxury-gold flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                  >
                    <Box className="h-4 w-4" /> Explore 3-Tower Complex
                  </button>
                  <button
                    onClick={() => onInspectUnit3D('A_L1_F1', true)}
                    className="btn-luxury-glass flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-5 py-3 text-sm font-semibold text-white hover:bg-white/14"
                  >
                    <Footprints className="h-4 w-4 text-[#dfb77e]" /> Walk Show Flat (A-L1 · F1)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { label: 'Luxury Towers', val: '3 Towers', sub: '5F / 6F / 8F Skyline', icon: Building2 },
                  { label: 'Total Residences', val: '114 Flats', sub: '1,190–1,280 sq.ft', icon: Layers },
                  { label: 'Working Lifts', val: '6 Elevators', sub: 'MRL 1.75 m/s · ARD', icon: ArrowUpDown },
                  { label: 'Solar & Stilt Bays', val: '54 kW + 120', sub: 'Gated Security Gate', icon: Sun },
                ].map((stat) => (
                  <Tilt3DCard
                    key={stat.label}
                    className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 shadow-lg backdrop-blur-md transition hover:border-[#dfb77e]/50"
                  >
                    <stat.icon className="h-5 w-5 text-[#dfb77e]" />
                    <div className="font-mono-num mt-3 text-2xl font-bold text-white sm:text-3xl">
                      {stat.val}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-300">{stat.label}</div>
                    <div className="font-mono-num mt-0.5 text-[10px] text-[#dfb77e]">
                      {stat.sub}
                    </div>
                  </Tilt3DCard>
                ))}
              </div>
            </div>

            {/* Three Towers Spotlight Cards */}
            <div className="grid gap-5 md:grid-cols-3">
              {TOWERS.map((tower) => (
                <Tilt3DCard
                  key={tower.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#111723]/90 p-6 shadow-xl transition hover:border-[#dfb77e]/50"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num rounded-full bg-[#dfb77e]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#eccda0]">
                        {tower.floors} FLOORS · {tower.heightFeet}
                      </span>
                      <span className="font-mono-num text-xs font-bold text-slate-300">
                        {tower.totalUnits} Flats
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl font-bold text-white">
                      {tower.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      Footprint {tower.footprintFeet} · Dedicated dual MRL passenger lift core, solar
                      rooftop BBQ pergola &amp; turnkey furnished apartments.
                    </p>
                  </div>
                  <button
                    onClick={() => onSelectTower3D(tower.id)}
                    className="btn-luxury-glass mt-5 inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#dfb77e]/40 bg-[#dfb77e]/12 px-3.5 py-2 text-xs font-bold text-[#eccda0] hover:bg-[#dfb77e]/22"
                  >
                    Inspect {tower.shortName} in 3D <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Tilt3DCard>
              ))}
            </div>
          </div>
        )}

        {section === 'overview' && (
          <div className="mx-auto max-w-5xl space-y-8">
            <SectionHeader
              eyebrow="STRUCTURAL, LIFT & MEP SPECIFICATIONS"
              title="Complete Multi-Tower Engineering Breakdown"
              subtitle={`Built across a ${BUILDING_CONFIG.plotAreaLabel} gated compound with central fountain promenade, working lifts, and standby utilities.`}
            />

            <div className="grid gap-5 md:grid-cols-2">
              {[
                {
                  icon: ArrowUpDown,
                  title: 'Passenger & Cargo Lift Process',
                  body: 'Each tower houses 2× Gearless Machine-Room-Less (MRL) lifts (1,000 kg / 13 persons, 1.75 m/s). Equipped with Automatic Rescue Device (ARD) battery backup that safely lands the cabin at the nearest floor and opens doors during grid outages.',
                },
                {
                  icon: DoorOpen,
                  title: 'Functional Entrances, Doors & Windows',
                  body: 'Test every mechanism live in 3D: motorized security boom barrier at the compound gate, double sliding lobby glass doors, outward-opening aluminum casement windows, sliding balcony portals, and solid walnut apartment doors.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Seismic RCC Frame & Fire Safety',
                  body: 'Seismic Zone 2B RCC frame with 4×4 column bays, yellow parking guard collars, dual pressurized fire-escape staircases, wet-riser fire hose cabinets on every lobby, and 250 kVA silent backup diesel generators.',
                },
                {
                  icon: Sun,
                  title: 'Solar Hybrid & Water Storage Rooftop',
                  body: '18 kW south-tilted photovoltaic array per tower (54 kW total), 12,000-gallon elevated RCC overhead water tank + underground reserve, mumty stairwell, and shaded 24\'×18\' BBQ sit-out pergola.',
                },
                {
                  icon: Compass,
                  title: 'Boulevard & Fountain Plaza Orientation',
                  body: 'Tower A (6F) and Tower C (5F) frame the south landscaped fountain plaza while Tower B (8F) rises behind the central pedestrian promenade for uninterrupted cross-ventilation.',
                },
                {
                  icon: Car,
                  title: 'Stilt & Compound Parking',
                  body: '12\'-6" clear stilt decks beneath every tower plus marked compound visitor parking bays along the 24-ft paved asphalt driveway.',
                },
              ].map((item) => (
                <Tilt3DCard
                  key={item.title}
                  className="rounded-2xl border border-white/12 bg-[#111723]/90 p-6 shadow-xl transition hover:border-[#dfb77e]/45"
                >
                  <item.icon className="h-6 w-6 text-[#dfb77e]" />
                  <h3 className="font-display mt-3 text-2xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{item.body}</p>
                </Tilt3DCard>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => onNavigateSection('3d-tour')}
                className="btn-luxury-gold flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Test Lifts, Gate &amp; Windows in 3D <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {section === 'interiors' && (
          <div className="mx-auto max-w-6xl space-y-8">
            <SectionHeader
              eyebrow="TURNKEY INTERIOR DIMENSIONS"
              title="Every Room Built to Real Architectural Proportions"
              subtitle="Exact feet-inches & square-feet dimensions across all six spaces inside every residence."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {UNIT_ROOM_DIMENSIONS.map((r) => (
                <Tilt3DCard
                  key={r.id}
                  className="rounded-2xl border border-white/12 bg-[#111723]/90 p-5 shadow-xl transition hover:border-[#dfb77e]/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-[#dfb77e]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#eccda0]">
                      <Ruler className="h-3 w-3" /> {r.feetSize}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-slate-300">
                      {r.areaSqFt} sq.ft
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-white">{r.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {r.id === 'living' &&
                      'Porcelain marble flooring, tufted L-sofa, 55" 4K Smart LED TV on slatted walnut media wall with warm LED backlight, split AC, ceiling fan & sliding balcony portal.'}
                    {r.id === 'kitchen' &&
                      'Quartz L-counter, mosaic backsplash, 4-burner glass hob, stainless chimney hood, double-bowl sink, double-door fridge & 4-seater dining table.'}
                    {r.id === 'master' &&
                      'Oak plank flooring, quilted headboard against fluted walnut panel, bedroom LED TV, 3-door mirrored wardrobe, split inverter AC & curtains.'}
                    {r.id === 'bedroom2' &&
                      'Oak plank floor, upholstered bed with throw, study desk with widescreen monitor, swivel chair, ceiling fan & floor-to-ceiling wardrobe.'}
                    {r.id === 'bathroom' &&
                      'Anti-skid dark slate tile, tempered glass rain-shower enclosure, floating marble vanity with backlit LED mirror, modern WC & chrome fittings.'}
                    {r.id === 'balcony' &&
                      'Tempered glass balustrade with brushed steel posts, teak lounge chairs, glass patio table, outdoor AC condenser recess & evergreen planter.'}
                  </p>
                  <div className="font-mono-num mt-3 text-[10px] text-slate-500">
                    Metric equivalent: {r.metricSize}
                  </div>
                </Tilt3DCard>
              ))}
            </div>

            <div className="gsap-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dfb77e]/35 bg-[#111723]/95 p-6 shadow-2xl">
              <div>
                <div className="font-display text-2xl font-bold text-white">
                  Walk Inside the Show Apartment &amp; Open Every Door
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Click any door, window, or balcony sliding glass directly in 3D while exploring at
                  eye level.
                </p>
              </div>
              <button
                onClick={() => onInspectUnit3D('A_L1_F1', true)}
                className="btn-luxury-gold flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold"
              >
                <Footprints className="h-4 w-4" /> Enter 3D Walkthrough
              </button>
            </div>
          </div>
        )}

        {section === 'floor-plans' && (
          <div className="mx-auto max-w-5xl space-y-8">
            <SectionHeader
              eyebrow="TYPICAL FLOOR PLATE · 84'-0&quot; × 80'-0&quot;"
              title="Six Residences Around an 8'-6&quot; Central Lobby Corridor"
              subtitle="Click any typical unit position below to isolate that flat in 3D with live room dimensions."
            />

            <div className="gsap-hero-3d rounded-3xl border border-white/15 bg-[#111723]/90 p-6 shadow-2xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#eccda0]">
                  Typical Level Plate (Click any flat to isolate in 3D)
                </span>
                <span className="font-mono-num text-slate-400">
                  39&apos;-8&quot; × 26&apos;-7&quot; · 1,190–1,280 sq.ft
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[4, 5, 6].map((fn) => (
                  <Tilt3DCard key={fn}>
                    <button
                      onClick={() => onInspectUnit3D(`B_L2_F${fn}`, false)}
                      className="w-full rounded-2xl border border-white/12 bg-white/[0.04] p-4 text-left transition hover:border-[#dfb77e] hover:bg-[#dfb77e]/15"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-widest text-[#dfb77e]">
                        Courtyard Wing
                      </div>
                      <div className="font-display mt-1 text-xl font-bold text-white">
                        Typical Flat {fn}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-[#dfb77e]" /> 2 Bed
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3.5 w-3.5 text-[#dfb77e]" /> 1 Bath
                        </span>
                        <span className="flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-[#dfb77e]" />{' '}
                          {fn === 5 ? '1,190' : '1,280'} ft²
                        </span>
                      </div>
                    </button>
                  </Tilt3DCard>
                ))}
              </div>

              <div className="my-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#dfb77e]/35 bg-[#090d16] px-4 py-2.5 text-xs font-semibold text-[#eccda0]">
                <span>← Central Porcelain Corridor (8&apos;-6&quot; × 84&apos;-0&quot;)</span>
                <span>2× MRL Lift Shaft &amp; Dual Stair Core →</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((fn) => (
                  <Tilt3DCard key={fn}>
                    <button
                      onClick={() => onInspectUnit3D(`A_L1_F${fn}`, false)}
                      className="w-full rounded-2xl border border-white/12 bg-white/[0.04] p-4 text-left transition hover:border-[#dfb77e] hover:bg-[#dfb77e]/15"
                    >
                      <div className="text-[10px] font-bold uppercase tracking-widest text-[#dfb77e]">
                        Boulevard Wing
                      </div>
                      <div className="font-display mt-1 text-xl font-bold text-white">
                        Typical Flat {fn}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                        <span className="flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-[#dfb77e]" /> 2 Bed
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="h-3.5 w-3.5 text-[#dfb77e]" /> 1 Bath
                        </span>
                        <span className="flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-[#dfb77e]" />{' '}
                          {fn === 2 ? '1,190' : '1,280'} ft²
                        </span>
                      </div>
                    </button>
                  </Tilt3DCard>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'unit-finder' && (
          <div className="mx-auto max-w-6xl space-y-6">
            <SectionHeader
              eyebrow="INVENTORY · 114 RESIDENCES ACROSS 3 TOWERS · PRICED IN PKR"
              title="Unit Finder"
              subtitle="Filter by tower, floor, or status and jump directly into any unit in the 3D Explorer."
            />

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/12 bg-[#111723]/90 p-4 shadow-lg">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-slate-400">Tower:</span>
                {(['all', 'A', 'B', 'C'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTowerFilter(t)}
                    className={`btn-luxury-glass rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      towerFilter === t
                        ? 'bg-[#dfb77e] text-[#11151d]'
                        : 'bg-white/8 text-slate-200 hover:bg-white/14'
                    }`}
                  >
                    {t === 'all' ? 'All Towers' : `Tower ${t}`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-slate-400">Floor:</span>
                {(['all', 1, 2, 3, 4, 5, 6, 7, 8] as const).map((f) => (
                  <button
                    key={String(f)}
                    onClick={() => setFloorFilter(f)}
                    className={`btn-luxury-glass rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      floorFilter === f
                        ? 'bg-[#dfb77e] text-[#11151d]'
                        : 'bg-white/8 text-slate-200 hover:bg-white/14'
                    }`}
                  >
                    {f === 'all' ? 'All' : `F${f}`}
                  </button>
                ))}
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                {(['all', 'Available', 'Show Apartment', 'Reserved'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`btn-luxury-glass rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      statusFilter === st
                        ? 'bg-sky-500 text-white'
                        : 'bg-white/8 text-slate-200 hover:bg-white/14'
                    }`}
                  >
                    {st === 'all' ? 'All Status' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUnits.slice(0, 36).map((u) => (
                <Tilt3DCard
                  key={u.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#111723]/90 p-4 shadow-xl transition hover:border-[#dfb77e]/50"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xl font-bold text-white">{u.code}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          u.status === 'Available'
                            ? 'bg-emerald-400/20 text-emerald-200'
                            : u.status === 'Show Apartment'
                              ? 'bg-[#dfb77e]/25 text-[#eccda0]'
                              : 'bg-slate-400/20 text-slate-300'
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {u.towerName} · {u.facing}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-black/30 p-2.5 text-center text-[11px]">
                      <div>
                        <div className="text-slate-400">Layout</div>
                        <div className="font-mono-num font-bold text-white">2 Bed</div>
                      </div>
                      <div>
                        <div className="text-slate-400">Covered</div>
                        <div className="font-mono-num font-bold text-white">
                          {u.coveredAreaSqFt} ft²
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400">Price</div>
                        <div className="font-mono-num font-bold text-[#eccda0]">
                          {u.priceCrore} Cr
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onInspectUnit3D(u.id, false)}
                      className="btn-luxury-glass rounded-lg border border-[#dfb77e]/45 bg-[#dfb77e]/15 py-2 text-[11px] font-bold text-[#eccda0] hover:bg-[#dfb77e]/25"
                    >
                      Isolate 3D
                    </button>
                    <button
                      onClick={() => onInspectUnit3D(u.id, true)}
                      className="btn-luxury-gold rounded-lg py-2 text-[11px] font-bold"
                    >
                      Walk In
                    </button>
                    <button
                      onClick={() => onOpenEnquire(u)}
                      className="btn-luxury-glass rounded-lg border border-white/20 bg-white/8 py-2 text-[11px] font-semibold text-white hover:bg-white/15"
                    >
                      Enquire
                    </button>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
            {filteredUnits.length > 36 && (
              <p className="text-center text-xs text-slate-400">
                Showing first 36 of {filteredUnits.length} matching residences. Narrow by Tower or
                Floor above to view specific levels.
              </p>
            )}
          </div>
        )}

        {section === 'payment-plan' && (
          <div className="mx-auto max-w-5xl space-y-8">
            <SectionHeader
              eyebrow="FLEXIBLE PKR INSTALLMENTS"
              title="4-Year Developer Payment Plan Calculator"
              subtitle="Zero-markup developer installment schedule across Tower A, Tower B & Tower C."
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <Tilt3DCard className="space-y-5 rounded-3xl border border-white/15 bg-[#111723]/92 p-6 shadow-2xl">
                <div className="flex items-center gap-2 text-[#eccda0]">
                  <Calculator className="h-5 w-5" />
                  <h3 className="font-display text-2xl font-bold text-white">PKR Plan Estimator</h3>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Select Residence
                  </label>
                  <select
                    value={calcUnitId}
                    onChange={(e) => setCalcUnitId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#070a11] px-3 py-2.5 text-xs text-white outline-none focus:border-[#dfb77e]"
                  >
                    {ALL_UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.towerName} · {u.code} · {u.coveredAreaSqFt} sq.ft · PKR {u.priceCrore} Cr
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span>Booking + Confirmation Down Payment</span>
                    <span className="font-mono-num font-bold text-[#eccda0]">{downPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={45}
                    step={5}
                    value={downPct}
                    onChange={(e) => setDownPct(Number(e.target.value))}
                    className="hud-slider w-full bg-white/20"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span>Monthly Installment Tenure</span>
                    <span className="font-mono-num font-bold text-[#eccda0]">
                      {tenureYears} Years ({totalMonths} Months)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={5}
                    step={1}
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="hud-slider w-full bg-white/20"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 rounded-2xl bg-black/30 p-4 text-center">
                  <div>
                    <div className="text-[11px] text-slate-400">Down Payment</div>
                    <div className="font-mono-num mt-1 text-base font-bold text-white">
                      PKR {(downAmount / 100000).toFixed(1)} Lac
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Possession (10%)</div>
                    <div className="font-mono-num mt-1 text-base font-bold text-white">
                      PKR {(possessionAmount / 100000).toFixed(1)} Lac
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Monthly Installment</div>
                    <div className="font-mono-num mt-1 text-base font-bold text-[#eccda0]">
                      PKR {(monthlyInstallment / 100000).toFixed(2)} Lac
                    </div>
                  </div>
                </div>
              </Tilt3DCard>

              <Tilt3DCard className="rounded-3xl border border-white/15 bg-[#111723]/92 p-6 shadow-2xl">
                <h3 className="font-display text-2xl font-bold text-white">
                  Construction Milestone Breakdown
                </h3>
                <div className="mt-4 divide-y divide-white/10 text-xs">
                  {[
                    ['Booking & Tower Allocation', '15%'],
                    ['30 Days Confirmation (Allotment)', '10%'],
                    ['Excavation & Stilt Column Casting', '15%'],
                    ['Mid-Rise Slab Completion', '15%'],
                    ['Top Floor & Rooftop Solar/Mumty', '15%'],
                    ['Turnkey Interior Finishes & Lifts', '20%'],
                    ['Possession & DHA Transfer Handover', '10%'],
                  ].map(([stage, pct]) => (
                    <div key={stage} className="flex items-center justify-between py-2.5">
                      <span className="text-slate-300">{stage}</span>
                      <span className="font-mono-num font-bold text-[#eccda0]">{pct}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => onOpenEnquire(selectedCalcUnit)}
                  className="btn-luxury-gold mt-5 w-full rounded-xl py-2.5 text-xs font-bold"
                >
                  Request Official PKR Schedule for {selectedCalcUnit.code}
                </button>
              </Tilt3DCard>
            </div>
          </div>
        )}

        {section === 'location' && (
          <div className="mx-auto max-w-5xl space-y-8">
            <SectionHeader
              eyebrow="PRIME LAHORE ADDRESS"
              title={BUILDING_CONFIG.locationLabel}
              subtitle="Located directly off Main Boulevard DHA Phase 8 with effortless signal-free access to Ring Road and Allama Iqbal International Airport."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Lahore Ring Road (SL-II Interchange)', '2 mins drive'],
                ['Allama Iqbal International Airport', '7 mins drive'],
                ['DHA Raya Golf & Country Club', '5 mins drive'],
                ['Dolmen Mall & DHA Phase 6 Raya', '6 mins drive'],
                ['LUMS University Campus', '10 mins drive'],
                ['PKLI / National Hospital DHA', '8 mins drive'],
              ].map(([place, time]) => (
                <Tilt3DCard
                  key={place}
                  className="flex items-start gap-3 rounded-2xl border border-white/12 bg-[#111723]/90 p-5 shadow-xl transition hover:border-[#dfb77e]/45"
                >
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#dfb77e]" />
                  <div>
                    <div className="text-sm font-bold text-white">{place}</div>
                    <div className="font-mono-num mt-1 text-xs text-[#eccda0]">{time}</div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>

            <div className="gsap-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#111723]/92 p-6 shadow-2xl">
              <div>
                <div className="font-display text-2xl font-bold text-white">
                  Explore Gate Access &amp; Fountain Plaza in 3D
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Use the Entrance preset and toggle Gate &amp; Lobby to see the boom barrier and
                  glass doors animate open.
                </p>
              </div>
              <button
                onClick={() => onNavigateSection('3d-tour')}
                className="btn-luxury-gold flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Open 3D Explorer <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer
        onNavigateSection={onNavigateSection}
        onOpenEnquire={() => onOpenEnquire(undefined)}
      />
    </div>
  )
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string
  title: string
  subtitle: string
}) {
  return (
    <div className="gsap-hero-3d">
      <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#dfb77e]">
        {eyebrow}
      </div>
      <h2 className="font-display mt-1 text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
        {subtitle}
      </p>
    </div>
  )
}
