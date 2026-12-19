import gsap from 'gsap'
import { CheckCircle2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ALL_UNITS, BUILDING_CONFIG, type UnitSpec } from '../data/buildingData'

interface EnquireModalProps {
  unit?: UnitSpec
  onClose: () => void
}

export function EnquireModal({ unit, onClose }: EnquireModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null)
  const [selectedUnitId, setSelectedUnitId] = useState(unit?.id ?? 'A_L1_F1')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [visitType, setVisitType] = useState<'Site Visit' | 'Video Tour' | 'Floorplan PDF'>(
    'Site Visit'
  )
  const [submitted, setSubmitted] = useState(false)

  const chosen = ALL_UNITS.find((u) => u.id === selectedUnitId)

  useEffect(() => {
    if (!modalRef.current) return
    gsap.fromTo(
      modalRef.current,
      { opacity: 0.2, scale: 0.94, rotateX: 8, y: 16, transformPerspective: 1000 },
      { opacity: 1, scale: 1, rotateX: 0, y: 0, duration: 0.38, ease: 'power3.out' }
    )
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) return
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-md rounded-2xl border border-[#e2be89]/30 bg-[#0e131d] p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close enquiry dialog"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#eccda0]" />
            <h3 className="font-display mt-3 text-2xl font-bold text-white">
              Booking Inquiry Received
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Shukriya, <span className="font-semibold text-white">{name}</span>. Our DHA Phase 8
              sales consultant for{' '}
              <span className="font-semibold text-[#eccda0]">
                {BUILDING_CONFIG.projectName} ({chosen?.code})
              </span>{' '}
              will contact you on <span className="font-mono-num text-white">{phone}</span> for
              your <span className="text-white">{visitType.toLowerCase()}</span>.
            </p>
            <button
              onClick={onClose}
              className="btn-luxury-gold mt-6 w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Return to Explorer
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#dfb77e]">
                {BUILDING_CONFIG.brandName} · DHA LAHORE
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                Enquire · {BUILDING_CONFIG.projectName}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Book a private visit or request the PKR payment schedule &amp; CAD floorplan.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Residence Selection (114 Units)
              </label>
              <select
                value={selectedUnitId}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#070a11] px-3 py-2 text-xs text-white outline-none focus:border-[#dfb77e]"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.towerName} · {u.code} · {u.coveredAreaSqFt} sq.ft · PKR {u.priceCrore} Cr
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['Site Visit', 'Video Tour', 'Floorplan PDF'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setVisitType(t)}
                  className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                    visitType === t
                      ? 'border-[#dfb77e] bg-[#dfb77e]/20 text-[#eccda0]'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Full Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Hamza Tariq"
                  className="w-full rounded-xl border border-white/15 bg-[#070a11] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#dfb77e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Mobile / WhatsApp *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full rounded-xl border border-white/15 bg-[#070a11] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#dfb77e]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hamza@example.pk"
                className="w-full rounded-xl border border-white/15 bg-[#070a11] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#dfb77e]"
              />
            </div>

            <button
              type="submit"
              className="btn-luxury-gold mt-2 w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Submit Booking Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
