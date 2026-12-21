# Sanjay V — SanjayOS Desktop & Multi-Theme Upgrades (`sanjay-os` branch)

Adds the **SanjayOS** desktop environment (`src/themes/os/`) and upgrades across the Version Selector and existing themes.

## SanjayOS Features

- **Desktop Environment**: Top menu bar with live local clock, desktop app icons, and a bottom dock with active app indicators.
- **Draggable Window Manager**: Open multiple apps side-by-side, drag by title bar, minimize, maximize, or close.
- **Built-in Apps**:
  - `About.md` — Bio, tagline, synopsis, highlights, and achievements.
  - `Skills.sys` — Categorized tech stack.
  - `PetInsure.app` — Flagship *Pet Insurance Quote Management System* with expandable modules.
  - `Projects/` — 6 GitHub builds with code & live links.
  - `Career.log` — Hexaware experience, education, trainings, and activities.
  - `Awards.db` — Hackathon wins & certifications.
  - `Activity Monitor` — Live GitHub & LeetCode stats embeds.
  - `Contact.sh` — Copyable email/phone & profile links.
  - `Terminal.zsh` — Interactive shell (`help`, `ls`, `open <app>`, `whoami`, `neofetch`, `clear`).

## Included Theme Upgrades

- **Version Selector**: 4-way reactive clashing background, **Surprise Me** randomizer, and **Quick Resume / PDF** modal.
- **Git Commit Graph**: `git checkout space | arcade | os | selector` inside the terminal easter egg.
- **Space Mission Control**: **Autopilot Tour** (`TOUR` / `AUTOPILOT ON`) in the top HUD bar.
- **8-Bit Arcade**: `SFX ON/OFF` Web Audio chiptune tones (muted by default) + `A`/`D` keyboard stage navigation.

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
