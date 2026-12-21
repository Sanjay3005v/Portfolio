# Sanjay V — Interactive Multi-Theme Portfolio (`main`)

Connector hub hosting **four interactive portfolio experiences** built from the same resume, project, and live stats data using React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide icons.

## Themes Included

1. **Git Commit Graph** (`src/themes/git/`)
   - VS Code & terminal aesthetic (`git log --graph --all --oneline`).
   - Interactive commit nodes, code diff views, terminal easter egg (`help`, `cd <section>`, `git checkout <theme>`), and Konami code overlay.
2. **Space Mission Control** (`src/themes/space/`)
   - Deep-space constellation star-chart (`STAR-CHART v2.6`) with parallax starfield, radar boot sequence, bezier spacecraft travel with thruster trails, HUD docking panels, **Autopilot Tour**, `COMMS-LOG` terminal, and Konami warp jump.
3. **8-Bit Arcade Quest** (`src/themes/arcade/`)
   - Retro platformer world-map (`WORLD 1-1` to `7-END`) with cartridge boot, walking 8-bit sprite, Boss HP battle (`Pet Insurance Quote Management System`), `CRT ON/OFF`, `SFX ON/OFF` Web Audio chiptune tones, `A`/`D` keyboard walking, and Konami Secret Level (`WORLD 9-9`).
4. **SanjayOS Desktop** (`src/themes/os/`)
   - Dark-mode desktop environment with draggable/minimizable/maximizable windows, bottom dock, 9 built-in apps (`About.md`, `Skills.sys`, `PetInsure.app`, `Projects/`, `Career.log`, `Awards.db`, `Activity Monitor`, `Contact.sh`, `Terminal.zsh`).

## Version Selector & Global Features

- **Reactive Quad-Theme Clash Background**: Hovering any theme card highlights its diagonal zone.
- **Surprise Me**: Launches a random theme.
- **Quick Resume / PDF**: Opens an ATS-friendly 1-page resume modal with 1-click **Print / Save PDF**.
- **Reload to Selector**: Reloading the page always returns to the Version Selector; use the floating **Switch Version** button anytime.

## Repository Branches

| Branch | Purpose |
| --- | --- |
| `main` | Connector hub with Version Selector + all 4 themes |
| `git` | Standalone Git Commit Graph portfolio |
| `space-mission-control` | Standalone Space Mission Control portfolio |
| `retro-arcade` | Standalone 8-Bit Arcade portfolio |
| `sanjay-os` | SanjayOS desktop + cross-theme upgrades branch |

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
