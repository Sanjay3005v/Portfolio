# Sanjay V — Git Commit Graph Portfolio (`git` branch)

Standalone VS Code & terminal-themed portfolio where every resume section is represented as an interactive commit node on a live `git log --graph --all --oneline` timeline.

## Features

- **Terminal Boot Sequence**: Simulated CLI boot screen (`TerminalBoot`) before revealing the commit graph.
- **Interactive Commit Graph**: Click any commit node (`hero`, `skills`, `project`, `sideprojects`, `experience`, `certifications`, `livestats`, `contact`) to inspect its panel.
- **Diff & Code Aesthetic**: Typewriter comments, syntax-inspired color palette, and expandable project architecture diffs.
- **Easter Eggs**:
  - Bottom-right `easter-egg — zsh` terminal (`help`, `whoami`, `ls`, `cd <section>`, `git blame`, `git status`, `sudo make-coffee`, `clear`).
  - Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`) overlay & confetti burst.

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
