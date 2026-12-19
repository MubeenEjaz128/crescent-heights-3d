import { ArrowUpRight, Box, Building2, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { BUILDING_CONFIG, type NavSection } from '../data/buildingData'

interface FooterProps {
  onNavigateSection: (section: NavSection) => void
  onOpenEnquire: () => void
}

export function Footer({ onNavigateSection, onOpenEnquire }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#070a11] px-4 py-12 text-slate-300 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#eccda0] to-[#c89758] text-xs font-black text-[#11151d] shadow">
                AN
              </div>
              <div>
                <div className="font-display text-lg font-bold text-[#eccda0]">
                  {BUILDING_CONFIG.brandName}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  {BUILDING_CONFIG.projectName}
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Interactive 3-tower WebGL architectural explorer for luxury living in DHA Phase 8
              Lahore. Test doors, windows, elevator operation, and walk inside any unit.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#dfb77e]" />
              DHA &amp; LDA Compliant Multi-Tower Masterplan
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#dfb77e]">
              Explore Complex
            </h4>
            <ul className="space-y-2 text-xs">
              {(
                [
                  ['home', 'Complex Showcase'],
                  ['overview', 'Engineering & Lift Specs'],
                  ['interiors', 'Interior Dimensions'],
                  ['floor-plans', 'Typical Floor Plates'],
                  ['unit-finder', '114-Unit Availability'],
                  ['payment-plan', 'PKR Payment Calculator'],
                ] as Array<[NavSection, string]>
              ).map(([sec, label]) => (
                <li key={sec}>
                  <button
                    onClick={() => onNavigateSection(sec)}
                    className="group inline-flex items-center gap-1 text-slate-300 transition hover:text-[#eccda0]"
                  >
                    <span>{label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#dfb77e]">
              Sales Gallery (Pakistan)
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#dfb77e]" />
                <span>Plot 14-C, Sector Z Commercial, DHA Phase 8 Main Boulevard, Lahore</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#dfb77e]" />
                <span>+92 (42) 111-786-009 · +92 300 842 1900</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#dfb77e]" />
                <span>sales@alnoorlegacy.pk</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#dfb77e]" />
                <span>Mon – Sun · 10:00 AM – 8:00 PM PKT</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Building2 className="h-4 w-4 text-[#dfb77e]" />
              Live 3D Complex Tour
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Switch across Tower A (6F), Tower B (8F), and Tower C (5F), operate the passenger
              lift, open doors &amp; windows, and check exact room sizes.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => onNavigateSection('3d-tour')}
                className="btn-luxury-gold flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold"
              >
                <Box className="h-3.5 w-3.5" /> Open 3D Explorer
              </button>
              <button
                onClick={onOpenEnquire}
                className="btn-luxury-glass rounded-xl border border-white/20 bg-white/6 py-2 text-xs font-semibold text-white hover:bg-white/12"
              >
                Schedule Private Site Visit
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <span>
            © 2026 {BUILDING_CONFIG.brandName} · {BUILDING_CONFIG.projectName}. All rights
            reserved.
          </span>
          <span>
            3 Towers · 114 Residences · Standard measurements in ft-in &amp; sq.ft · Priced in PKR
          </span>
        </div>
      </div>
    </footer>
  )
}
