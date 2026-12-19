import { useRef, useState } from 'react'
import type { JoystickVector } from '../three/ThreeBuildingCanvas'

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<JoystickVector>
}

export function VirtualJoystick({ joystickRef }: VirtualJoystickProps) {
  const padRef = useRef<HTMLDivElement | null>(null)
  const activePointerId = useRef<number | null>(null)
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 })

  const maxRadius = 34

  const updateFromClient = (clientX: number, clientY: number) => {
    const pad = padRef.current
    if (!pad) return
    const rect = pad.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius
      dy = (dy / dist) * maxRadius
    }
    setKnobOffset({ x: dx, y: dy })
    joystickRef.current = {
      x: dx / maxRadius,
      y: -dy / maxRadius,
    }
  }

  const resetStick = () => {
    activePointerId.current = null
    setKnobOffset({ x: 0, y: 0 })
    joystickRef.current = { x: 0, y: 0 }
  }

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5">
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation()
          activePointerId.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromClient(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return
          e.stopPropagation()
          updateFromClient(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) {
            e.stopPropagation()
            resetStick()
          }
        }}
        onPointerCancel={resetStick}
        className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-white/20 bg-[#0b0f17]/80 shadow-xl backdrop-blur-md"
        aria-label="Walkthrough movement joystick"
      >
        <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#dfb77e]/35" />
        <div
          className="pointer-events-none h-9 w-9 rounded-full border-2 border-[#eccda0]/85 bg-slate-100 shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-transform duration-75"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>
      <span className="rounded-full bg-[#0b0f17]/85 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-slate-300 backdrop-blur">
        WALK / WASD
      </span>
    </div>
  )
}
