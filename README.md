# ZODIAC VAULT — 3D Interactive Chinese Zodiac Portfolio

An interactive **"Ink & Jade Action Cartoon"** 3D portfolio experience built with React, Vite, TypeScript, React Three Fiber, Drei, Postprocessing, GSAP, Framer Motion, Tailwind CSS, and Zustand.

Twelve carved octagonal granite talismans float inside a twilight temple courtyard cyclorama. Each talisman renders real-time bump-mapped sumi-e relief depth, thick chamfered stone bevels, inked `<Outlines>`, and selective mineral-pigment bloom. Hovering tilts the medallion toward the pointer and awakens a whisper; clicking launches it to center stage, unleashes a unique power animation from `/src/powers/`, and sweeps open a glowing jade-and-gold scroll revealing that section of your portfolio.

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

## How to Edit Your Portfolio Content (`/src/data/portfolio.json`)

All portfolio content is loaded from [`src/data/portfolio.json`](src/data/portfolio.json) using this structure:

```json
{
  "name": "Your Name",
  "title": "Your Role",
  "about": "...",
  "skills": ["..."],
  "projects": [{ "name": "", "description": "", "tech": [], "link": "", "image": "" }],
  "experience": [{ "company": "", "role": "", "period": "", "summary": "" }],
  "achievement": { "headline": "", "summary": "", "metrics": [{ "label": "", "value": "" }] },
  "sideProjects": [{ "name": "", "description": "", "tech": [], "link": "", "image": "" }],
  "workflow": ["..."],
  "education": [{ "institution": "", "degree": "", "period": "", "details": "" }],
  "funFacts": ["..."],
  "certifications": [{ "name": "", "issuer": "", "year": "" }],
  "testimonials": [{ "quote": "", "author": "", "role": "" }],
  "contact": { "email": "", "linkedin": "", "github": "" }
}
```

Edit any field in `src/data/portfolio.json` and save — Vite updates both the 3D talisman scrolls and the **Classic View** automatically.

## How to Swap Talisman Artwork & Powers

1. **Swap Talisman Stone Plates (`/public/images/talismans/*.jpg`)**:
   - Place a square 1:1 sumi-e / stone plate image in `public/images/talismans/<animal>.jpg` (or update `imageUrl` in [`src/data/zodiac.ts`](src/data/zodiac.ts)).
   - [`src/three/talismanTexture.ts`](src/three/talismanTexture.ts) automatically derives the carved `bumpMap` relief depth and selective mineral-pigment `emissiveMap` from each image onto the thick chamfered octagon in [`src/three/svgEmblem.ts`](src/three/svgEmblem.ts).
2. **Update Attribution**:
   - Always record any new third-party asset's title, author, license, and source URL in [`public/models/CREDITS.md`](public/models/CREDITS.md) and [`src/components/CreditsModal.tsx`](src/components/CreditsModal.tsx).
3. **Customize a Power Animation (`/src/powers/*.tsx`)**:
   - Each of the 12 powers implements the shared `PowerHandle` interface (`play(): Promise<void>`) in [`src/powers/types.ts`](src/powers/types.ts) and is lazy-loaded via [`src/powers/PowerStage.tsx`](src/powers/PowerStage.tsx).

## Features Included

- **Carved 3D Octagonal Talismans**: Chamfered `ExtrudeGeometry` stone tablets with planar-projected UVs, luminance bump-relief carving, selective pigment bloom masks, inked `<Outlines>`, Poly Haven CC0 slate rims, curved twilight temple pagoda cyclorama, and instanced drifting sky lanterns & petals.
- **12 Unique Zodiac Powers**: Glyph Swarm (Rat), Ground-Pound Shockwave (Ox), Fire Claw Slashes (Tiger), Stealth Afterimage Dash (Rabbit), Storm Ribbon & Lightning (Dragon), Custom GLSL Heat-Haze Refraction Shader (Snake), Comet Wind Loop (Horse), Spiraling Blossom Tree (Goat), Elastic Clone Juggle (Monkey), Sunrise & Plume Burst (Rooster), Hexagonal Shield Dome (Dog), and Gold Coin & Crimson Confetti Rain (Pig).
- **Unlock-All Progress & Combined Finale**: Opening all 12 talismans activates an orbital 12-beam sky convergence finale.
- **Accessibility & Mobile**: First-visit skippable intro, keyboard ring (`ArrowLeft` / `ArrowRight` / `Enter` + `Escape`), `prefers-reduced-motion` simplification, mobile swipeable carousel & bottom sheets, muted-by-default CC0 Kenney audio, and a full **Classic View** toggle.
