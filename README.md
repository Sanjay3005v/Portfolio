# Sanjay V — Interactive Multi-Theme Portfolio (`main`)

Connector hub hosting **twelve interactive portfolio experiences** built from the same resume, project, and live stats data using React, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js, and Lucide icons.

## Live Vercel Deployments (Per Branch)

| Branch | Theme | Live Vercel URL |
| --- | --- | --- |
| `main` | Multi-Theme Hub (Production) | https://portfolio-alpha-drab-97.vercel.app |
| `infinity-gauntlet` | Thanos 3D Infinity Gauntlet & Snap | https://portfolio-git-infinity-gauntlet-sanjays-projects-e6c8423a.vercel.app |
| `ben10-omnitrix` | Ben 10 Classic OS Omnitrix 3D | https://portfolio-git-ben10-omnitrix-sanjays-projects-e6c8423a.vercel.app |
| `zodiac-vault` | 3D Zodiac Talismans Vault | https://portfolio-git-zodiac-vault-sanjays-projects-e6c8423a.vercel.app |
| `git` | Git Commit Graph | https://portfolio-git-git-sanjays-projects-e6c8423a.vercel.app |
| `space-mission-control` | Space Mission Control | https://portfolio-git-space-mission-control-sanjays-projects-e6c8423a.vercel.app |
| `retro-arcade` | 8-Bit Arcade Quest | https://portfolio-git-retro-arcade-sanjays-projects-e6c8423a.vercel.app |
| `sanjay-os` | SanjayOS Desktop | https://portfolio-git-sanjay-os-sanjays-projects-e6c8423a.vercel.app |
| `ai-neural` | AI Neural Graph / Ask Sanjay-RAG | https://portfolio-git-ai-neural-sanjays-projects-e6c8423a.vercel.app |
| `career-metro` | Career Metro Transit Map | https://portfolio-git-career-metro-sanjays-projects-e6c8423a.vercel.app |
| `cyberpunk-tron` | Cyberpunk Netrunner HUD | https://portfolio-git-cyberpunk-tron-sanjays-projects-e6c8423a.vercel.app |
| `sanjay-times` | The Sanjay Times (Newspaper) | https://portfolio-git-sanjay-times-sanjays-projects-e6c8423a.vercel.app |
| `yggdrasil` | Yggdrasil — Cosmic World Tree | https://portfolio-git-yggdrasil-sanjays-projects-e6c8423a.vercel.app |
| `blackhole-atom` | Black Hole Atom | https://portfolio-git-blackhole-atom-sanjays-projects-e6c8423a.vercel.app |

## Themes Included

1. **Git Commit Graph** (`src/themes/git/`) — VS Code & terminal aesthetic (`git log --graph`), commit diffs, `git checkout <theme>` terminal command, and Konami overlay.
2. **Space Mission Control** (`src/themes/space/`) — Constellation star-chart (`STAR-CHART v2.6`), bezier probe travel with thruster trails, **Autopilot Tour**, `COMMS-LOG` terminal, and Konami warp jump.
3. **8-Bit Arcade Quest** (`src/themes/arcade/`) — Platformer world-map (`WORLD 1-1` to `7-END`), Boss HP battle, `CRT ON/OFF`, `SFX ON/OFF` Web Audio chiptune tones, `A`/`D` keyboard walking, and Konami Secret Level (`WORLD 9-9`).
4. **SanjayOS Desktop** (`src/themes/os/`) — Dark-mode desktop with draggable/minimizable/maximizable windows, dock, and 9 built-in apps (`About.md`, `Skills.sys`, `PetInsure.app`, `Projects/`, `Career.log`, `Awards.db`, `Activity Monitor`, `Contact.sh`, `Terminal.zsh`).
5. **AI Neural Graph / Ask Sanjay-RAG** (`src/themes/neural/`) — Interactive vector knowledge graph with **"Ask Sanjay-RAG"** prompt bar, suggested queries, and citation-grounded answers.
6. **Career Metro** (`src/themes/metro/`) — Color-coded subway transit map with an animated gliding train across 8 stations.
7. **Cyberpunk Netrunner HUD** (`src/themes/cyber/`) — Synthwave neon grid with holographic data shards and breach-protocol category filters (`ALL`, `SYSTEM`, `CODE`, `COMMS`).
8. **The Sanjay Times (Newspaper)** (`src/themes/news/`) — Classic broadsheet newspaper editorial layout with center-fold 3D page turns and 2D drag-and-drop stories.
9. **Yggdrasil — Cosmic World Tree** (`src/themes/yggdrasil/`) — Photorealistic MCU/Loki-inspired cosmic World Tree connecting the Realms with Bifrost orb travel.
10. **Black Hole Atom** (`src/themes/blackhole/`) — Immersive fullscreen singularity with swirling gravitational starfield, revolving atomic electron nodes, and a top-side HUD pop-up drawer.
11. **Zodiac Vault** (`zodiac-vault` branch) — Interactive 3D Jackie Chan Adventures talisman vault with zodiac powers and scroll drawers.
12. **Ben 10 Omnitrix** (`ben10-omnitrix` branch) — Interactive 3D Classic OS Omnitrix watch with rotating alien dial and DNA transformation data slates.

## Interactive Features

- **Live Theme Preview Thumbnails** inside each Version Selector card + reactive clashing background.
- **Global Command Palette (`Ctrl+K` / `Cmd+K`)** to jump to any theme, open Quick Resume / PDF, or copy contact email from anywhere.
- **Interactive Clean Architecture Flow Diagram** inside *Pet Insurance Quote Management System* across themes.
- **Quick Resume / PDF** modal with 1-click **Print / Save PDF** + **Surprise Me** randomizer.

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
