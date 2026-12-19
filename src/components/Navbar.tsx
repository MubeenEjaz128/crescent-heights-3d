import { Box, CalendarCheck, Menu, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { BUILDING_CONFIG, type NavSection } from '../data/buildingData'

interface NavbarProps {
  activeSection: NavSection
  onSelectSection: (section: NavSection) => void
  onOpenEnquire: () => void
}

const NAV_LINKS: Array<{ id: NavSection; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'overview', label: 'Overview' },
  { id: 'interiors', label: 'Interiors' },
  { id: 'floor-plans', label: 'Floor Plans' },
  { id: 'unit-finder', label: 'Unit Finder' },
  { id: 'payment-plan', label: 'Payment Plan' },
  { id: 'location', label: 'Location' },
  { id: '3d-tour', label: '3D Tour' },
]

export function Navbar({ activeSection, onSelectSection, onOpenEnquire }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0b0f17]/95 px-4 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6">
        {/* Brand Crest (Single-line, never wraps) */}
        <button
          onClick={() => onSelectSection('home')}
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left transition"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e2be89]/50 bg-gradient-to-br from-[#eccda0] to-[#c89758] text-[11px] font-black tracking-tight text-[#11151d] shadow transition-transform duration-300 group-hover:scale-105">
            AN
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold tracking-wider text-[#eccda0] sm:text-base">
              {BUILDING_CONFIG.brandName}
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-300 2xl:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              DHA Phase 8 · 3 Towers
            </span>
          </div>
        </button>

        {/* Center Nav (All items whitespace-nowrap so nothing breaks onto 2 lines) */}
        <nav className="hidden items-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.04] p-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.id
            return (
              <button
                key={link.id}
                onClick={() => onSelectSection(link.id)}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 xl:px-3 ${
                  active
                    ? link.id === '3d-tour'
                      ? 'bg-gradient-to-r from-[#eccda0] to-[#c89758] text-[#11151d] shadow'
                      : 'bg-white/14 text-[#eccda0] shadow-inner'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            )
          })}
        </nav>

        {/* Right Actions (All shrink-0 & single-line) */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="tel:+9242111786009"
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10 2xl:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#dfb77e]" />
            <span>042-111-786</span>
          </a>

          {activeSection !== '3d-tour' && (
            <button
              onClick={() => onSelectSection('3d-tour')}
              className="btn-luxury-glass shrink-0 whitespace-nowrap rounded-lg border border-[#e2be89]/40 bg-white/6 px-3 py-1.5 text-xs font-semibold text-[#eccda0] flex items-center gap-1.5"
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Tour</span>
            </button>
          )}

          <button
            onClick={onOpenEnquire}
            className="btn-luxury-gold flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Book Visit</span>
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-white/15 bg-white/8 p-1.5 text-slate-200 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-x-0 top-14 z-40 border-b border-white/15 bg-[#0b0f17]/98 p-4 shadow-2xl backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  onSelectSection(link.id)
                  setMobileOpen(false)
                }}
                className={`whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  activeSection === link.id
                    ? 'bg-[#dfb77e] text-[#11151d]'
                    : 'bg-white/8 text-slate-200 hover:bg-white/15'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
