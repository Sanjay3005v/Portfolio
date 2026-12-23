# Sanjay V — 3D Interactive Portfolio

An interactive 3D developer portfolio featuring twelve cel-shaded octagonal stone medallions revolving smoothly in a tilted circular orbit. Clicking any orbiting medallion glides it directly forward to the viewer and opens that portfolio section with zero intro cutscenes or power gimmicks.

## Run Locally

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Editing Portfolio Content (`/src/data/portfolio.json`)

All resume data lives cleanly in [`src/data/portfolio.json`](src/data/portfolio.json) — including profile summary, grouped technical skills (`skillGroups`), flagship project (`Pet Insurance Quote Management System`) with 7 layered architecture cards (`diffs`), all 6 side projects (`Maverick Mindset`, `Enterprise RAG Knowledge Assistant`, `Maverick Bank`, `Real-time Chat`, `WishPool`, `SyncCast`), Hexaware experience, Panimalar Engineering College education, hackathon wins, certifications, live GitHub/LeetCode usernames, and contact links.

## Features

- **Smooth Slanted 3D Orbit**: 12 chamfered octagonal stone medallions with clean 2-tone cel-shaded cartoon faces revolving around the courtyard.
- **Direct Zoom & Inspect**: Clicking any stone (or selecting from the bottom bar / mobile swipeable carousel / arrow keys + Enter) brings that medallion toward the viewer alongside the portfolio panel.
- **Classic View**: One-click switch in the top header to view the full structured resume as a clean scrollable page.
