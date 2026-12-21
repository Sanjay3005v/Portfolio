# Sanjay V — 8-Bit Arcade World Map Portfolio (`retro-arcade` branch)

Standalone retro 8-bit arcade level-select portfolio built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide icons.

## Features

- **Cartridge Boot Screen**: Power-on flicker, retro loading bar, `"Press Start 2P"` title card, and `PRESS START / SKIP [ESC]`.
- **Interactive World Map**:
  - 8 stages along a winding path (`1-1 START`, `1-2 SKILL TREE`, `2-BOSS PET INSURE`, `3-1 SIDE QUESTS`, `4-1 HEXAWARE HQ`, `5-1 TROPHY ROOM`, `6-1 HIGH SCORES`, `7-END CONTINUE?`).
  - Visited stages unlock and light up; an 8-bit pixel character walks between nodes with footstep dust puffs and a squash-and-stretch arrival jump.
- **Level Highlights**:
  - **World 1-2 (Skill Tree)**: Equip any skill to your active loadout.
  - **World 2-BOSS (Pet Insurance Quote Management System)**: Expand phases to drain the Boss HP bar.
  - **World 5-1 (Trophy Room)**: `"ACHIEVEMENT UNLOCKED!"` pop-in banner.
  - **World 7-END (Continue?)**: `"GAME OVER — CONTINUE?"` screen with `"INSERT COIN"` contact buttons.
- **CRT Toggle & Secret Level**:
  - Toggle `CRT ON/OFF` in the top HUD bar for scanlines & chromatic aberration vignette.
  - Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) unlocks **Secret Level: World 9-9** with pixel fireworks.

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
