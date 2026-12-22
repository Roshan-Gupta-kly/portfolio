# Roshan Gupta — Futuristic Interactive Data Portfolio

A single-page interactive personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Three.js / React Three Fiber**, focused on Data Science, Data Engineering, and Machine Learning & AI.

## Key Features
- **Strict Three-Color Dual Theme:** Switch smoothly between **Wine Red** (`#050505` / `#B3133A` / `#F5F2F2`) and **Electric Blue** (`#050505` / `#287BFF` / `#F5F2F2`) with `localStorage` persistence and dynamic 3D lighting synchronization.
- **360° Top-Edge Navigation Wheel (`Navbar360`):** Hidden-upper-half circular wheel driven by `Math.atan2()` cursor angle tracking and Framer Motion spring physics, plus full keyboard navigation and a compact circular mobile menu.
- **3D Humanoid Robot Centerpiece (`RobotScene`):** Procedural futuristic white-and-dark humanoid robot standing on a multi-tiered segmented glowing platform with upward volumetric light beams, an independently rotating neon ring (`RotatingRing`), and traveling circumference sparks (`ParticleEffects`). Automatically swaps to `public/models/robot.glb` when present.
- **Interactive Neural Pipeline Canvas:** Chamfered About Me card featuring a live theme-synced HTML5 Canvas node network.
- **Categorized Technical Skills & Featured Projects:** Monochrome icons, hover-reactive cards, and theme-tinted custom visuals.
- **Honest Contact API (`/api/contact`):** Client + server validated form that delivers via Resend when `RESEND_API_KEY` is configured and otherwise returns a clear configuration notice.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the portfolio.

## Environment Variables (Optional)

Copy `.env.example` to `.env.local` and set `RESEND_API_KEY` to enable live contact form emails.

## Custom 3D Robot Model

Drop a custom GLB model at `public/models/robot.glb` — the server page automatically detects it and swaps it into the hero scene without any code changes.

## Contact
- **Email:** roshanguptakly@gmail.com
- **GitHub:** https://github.com/Roshan-Gupta-kly
- **LinkedIn:** https://www.linkedin.com/in/roshan-gupta-2817522a5/
