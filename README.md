# Sanjay V — Space Mission Control Star-Chart Portfolio (`space-mission-control` branch)

Standalone space-exploration mission control portfolio built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide icons.

## Features

- **Mission Boot Sequence**: Radar sweep, scanlines, and typed diagnostic startup lines (`SKIP [ESC]` supported).
- **Parallax Starfield**: Multi-layer drifting starfield, nebula glows, and periodic shooting stars (`prefers-reduced-motion` respected).
- **Interactive Constellation Star-Chart**:
  - 8 sectors connected by curved quadratic bezier travel routes (`Home Base`, `Skills Nebula`, `Mission Log`, `Outposts`, `Station Hexaware`, `Trophy Belt`, `Comms Array`, `Signal Beacon`).
  - Clicking any sector flies the spacecraft/probe along the bezier route with a thruster particle trail and docks a HUD overlay panel.
- **Sector Highlights**:
  - **Skills Nebula**: Interactive orbiting category satellites around a nebula core.
  - **Mission Log**: Flagship *Pet Insurance Quote Management System* with expandable Ship's Log telemetry entries.
  - **Trophy Belt**: Mineral shine-sweep animation on certifications & hackathon wins.
- **Easter Eggs**:
  - Bottom-left `COMMS-LOG` terminal (`help`, `status`, `scan`, `whoami`, `dock <sector>`, `warp`, `coffee`, `clear`).
  - Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) triggers **Warp Jump** hyperspace streaks.

## Run Locally

```bash
npm install
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint checks |
