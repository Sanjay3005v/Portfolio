# ZODIAC VAULT — 3D Interactive Chinese Zodiac Portfolio

An interactive **"Ink & Jade Action Cartoon"** 3D portfolio experience built with React, Vite, TypeScript, React Three Fiber, Drei, Postprocessing, GSAP, Framer Motion, Tailwind CSS, and Zustand.

Twelve cel-shaded stone talismans float in a midnight temple courtyard. Hovering awakens a stone's whisper; clicking launches it to center stage, ignites carved light seams, unleashes a unique power animation from `/src/powers/`, and sweeps open a glowing jade-and-gold scroll revealing that section of your portfolio.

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

## How to Swap 3D Models, SVGs & Powers

1. **Swap 3D Zodiac Sculptures (`/public/models/zodiac/*.glb`)**:
   - Place a CC0 or CC-BY `.glb` model in `public/models/zodiac/<animal>.glb` (or change `modelUrl` in [`src/data/zodiac.ts`](src/data/zodiac.ts)).
   - Optionally compress for fast 60fps web loading with Meshopt + WebP:
     ```bash
     npx @gltf-transform/cli optimize input.glb output.glb --compress meshopt --texture-compress webp --texture-size 512
     ```
2. **Swap Engraved SVG Emblems (`/public/models/svg/*.svg`)**:
   - Replace `public/models/svg/<animal>.svg` (or update `svgUrl` in `src/data/zodiac.ts`). `src/three/svgEmblem.ts` parses the SVG and extrudes its glowing 3D relief with `ExtrudeGeometry`.
3. **Update Attribution**:
   - Always record any new third-party asset's title, author, license, and source URL in [`public/models/CREDITS.md`](public/models/CREDITS.md) and [`src/components/CreditsModal.tsx`](src/components/CreditsModal.tsx).
4. **Customize a Power Animation (`/src/powers/*.tsx`)**:
   - Each of the 12 powers implements the shared `PowerHandle` interface (`play(): Promise<void>`) in [`src/powers/types.ts`](src/powers/types.ts) and is lazy-loaded via [`src/powers/PowerStage.tsx`](src/powers/PowerStage.tsx).

## Features Included

- **Ink & Jade Cel-Shaded Visuals**: 4-band toon `DataTexture`, inked `<Outlines>`, Poly Haven CC0 slate stone textures, Kenney CC0 temple courtyard sanctuary, instanced sky lanterns & falling petals, bloom + chromatic aberration + vignette.
- **12 Unique Zodiac Powers**: Glyph Swarm (Rat), Ground-Pound Shockwave (Ox), Fire Claw Slashes (Tiger), Stealth Afterimage Dash (Rabbit), Storm Ribbon & Lightning (Dragon), Custom GLSL Heat-Haze Refraction Shader (Snake), Comet Wind Loop (Horse), Spiraling Blossom Tree (Goat), Elastic Clone Juggle (Monkey), Sunrise & Plume Burst (Rooster), Hexagonal Shield Dome (Dog), and Gold Coin & Crimson Confetti Rain (Pig).
- **Unlock-All Progress & Combined Finale**: Opening all 12 talismans activates an orbital 12-beam sky convergence finale.
- **Accessibility & Mobile**: First-visit skippable intro, keyboard ring (`ArrowLeft` / `ArrowRight` / `Enter` + `Escape`), `prefers-reduced-motion` simplification, mobile swipeable carousel & bottom sheets, muted-by-default CC0 Kenney audio, and a full **Classic View** toggle.
