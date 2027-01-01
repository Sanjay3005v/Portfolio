# Portfolio — Antigravity Project Guide

This repository (`Sanjay3005v/Portfolio`) is worked on across multiple devices using the same Antigravity account. Keep project-level agent instructions here so both devices stay in sync via Git.

## Stack & Commands

- **Framework**: React 19, TypeScript, Vite, Tailwind CSS v4, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), Framer Motion, GSAP, Zustand
- **Install**: `npm install`
- **Dev server**: `npm run dev`
- **Type-check & build**: `npm run build` (`tsc -b && vite build`)
- **Lint**: `npm run lint` (`oxlint`)
- **Preview**: `npm run preview`

## Multi-Device & Vercel CI/CD Workflow

1. **Sync before editing**: Always run `git pull` (or `git pull --rebase`) before starting work on either device to avoid divergence.
2. **Verify before pushing**: Run `npm run lint` and `npm run build` before committing and pushing.
3. **Vercel CI/CD**:
   - Pushing to `main` triggers the **Production** Vercel deployment.
   - Pushing to theme branches (e.g., `infinity-gauntlet`, `ben10-omnitrix`, `zodiac-vault`, etc.) triggers per-branch Vercel preview deployments.
4. **Keep agent config in Git**: Put any shared project rules or skills in `AGENTS.md` or `.agents/` so both devices pick them up automatically on pull.
