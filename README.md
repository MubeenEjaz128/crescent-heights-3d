# Crescent Heights Complex — 3D Real-Estate Explorer

Interactive 3-tower architectural WebGL explorer and real-estate platform tailored for **DHA Phase 8, Lahore (Pakistan)** under **Al-Noor Legacy**.

## Tech Stack
- **React 19** + **TypeScript** + **Vite**
- **Three.js** (`OrbitControls`, procedural canvas PBR textures, raycasting, first-person walkthrough)
- **GSAP** (3D camera transitions, animated lifts, interactive doors/windows/gate, and perspective card motion)
- **Tailwind CSS v4** + **Lucide React**

## Key Features
- **3-Tower Masterplan**: Explore **Tower A (6F)**, **Tower B (8F)**, and **Tower C (5F)** (114 residences total) around a central fountain plaza, or isolate any single tower/floor/unit.
- **Functional 3D Mechanics**: Open/close apartment doors, outward-opening casement windows, sliding balcony glass portals, compound security boom barrier, lobby entrance doors, and live animated passenger lifts (`G` through `F8`).
- **Room Sizes & First-Person Walkthrough**: Toggleable 3D room dimensions (`ft-in` & `sq.ft`), Day/Night lighting, exploded floor stack, and room-by-room walkthrough via virtual joystick or `WASD` + drag-to-look.
- **Pakistani Pricing & Inventory**: PKR Crore/Lac pricing, 114-unit finder, and 4-year developer installment calculator.

## Local Development
```bash
npm install
npm run dev
```
