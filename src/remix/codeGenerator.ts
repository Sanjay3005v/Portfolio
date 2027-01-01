import {
  getJsonPortfolioSnapshot,
  type LandingThemeChoice,
  type PortfolioConfig,
} from "../data/portfolioStore"
import { buildZipBlob } from "./zipBuilder"

export interface GeneratedFile {
  path: string
  language: "typescript" | "json" | "markdown"
  description: string
  content: string
}

function formatTsValue(value: unknown): string {
  return JSON.stringify(value, null, 2)
}

export function generateProfileTs(cfg: PortfolioConfig): string {
  return `export const profile = ${formatTsValue(cfg.profile)}

export const highlights = ${formatTsValue(cfg.highlights)}

export const achievements = ${formatTsValue(cfg.achievements)}

export const softSkills = ${formatTsValue(cfg.softSkills)}

export const trainings = ${formatTsValue(cfg.trainings)}

export const activities = ${formatTsValue(cfg.activities)}
`
}

export function generateExperienceTs(cfg: PortfolioConfig): string {
  return `export const experience = ${formatTsValue(cfg.experience)}

export const certifications = ${formatTsValue(cfg.certifications)}

export const hackathons = ${formatTsValue(cfg.hackathons)}

export const education = ${formatTsValue(cfg.education)}
`
}

export function generateProjectTs(cfg: PortfolioConfig): string {
  const projectPayload = {
    name: cfg.project.name,
    tag: cfg.project.tag,
    role: cfg.project.role,
    tech: cfg.project.tech,
    tools: cfg.project.tools,
    ...(cfg.project.github ? { github: cfg.project.github } : {}),
    description: cfg.project.description,
    diffs: cfg.project.diffs,
  }
  return `export const project = ${formatTsValue(projectPayload)}
`
}

export function generateSideProjectsTs(cfg: PortfolioConfig): string {
  return `export type SideProject = {
  name: string
  icon: "mindset" | "rag" | "bank" | "chat" | "gift" | "audio" | "map"
  description: string
  tech: string[]
  github: string
  live?: string
}

export const sideProjects: SideProject[] = ${formatTsValue(cfg.sideProjects)}
`
}

export function generateSkillsTs(cfg: PortfolioConfig): string {
  const cleanGroups = cfg.skillGroups.map((g) => ({
    label: g.label,
    comment: g.comment,
    items: g.items,
  }))
  return `export type SkillGroup = {
  label: string
  comment: string
  items: string[]
}

export const skillGroups: SkillGroup[] = ${formatTsValue(cleanGroups)}
`
}

export function generateLandingThemeTs(defaultLanding: LandingThemeChoice): string {
  const value = defaultLanding === "hub" ? "null" : JSON.stringify(defaultLanding)
  return `import type { ThemeId } from "../components/VersionSelector"

// Set this to any ThemeId (e.g. "git", "space", "spotify") to boot directly
// into that world instead of the 15-world Hub when no ?theme= query param is present.
export const DEFAULT_LANDING_THEME: ThemeId | null = ${value}
`
}

export function generatePortfolioJson(cfg: PortfolioConfig): string {
  const snapshot = getJsonPortfolioSnapshot(cfg)
  return `${JSON.stringify(snapshot, null, 2)}\n`
}

export function generateCustomizeGuide(
  cfg: PortfolioConfig,
  defaultLanding: LandingThemeChoice,
): string {
  const firstName = cfg.profile.name.trim() || "Your Name"
  const landingNote =
    defaultLanding === "hub"
      ? "Hub Selector (`null` — lets visitors pick from all 15 worlds)"
      : `Direct World (\`"${defaultLanding}"\` — boots directly into that world)`

  return `# ${firstName}'s Customized Portfolio Kit

Generated from **Remix Studio** with your custom profile, projects, skills, credentials, and 3D/HUD JSON payloads.

## 1. Clone the base portfolio repository

\`\`\`bash
git clone https://github.com/Sanjay3005v/Portfolio.git my-portfolio
cd my-portfolio
npm install
\`\`\`

## 2. Drop in your customized files

Unzip this archive and copy the \`src/\` folder directly into \`my-portfolio/\`, overwriting existing files:

- \`src/data/profile.ts\`
- \`src/data/experience.ts\`
- \`src/data/project.ts\`
- \`src/data/sideProjects.ts\`
- \`src/data/skills.ts\`
- \`src/data/landingTheme.ts\` (configured for: ${landingNote})
- \`src/themes/ben10/data/portfolio.json\`
- \`src/themes/zodiac/data/portfolio.json\`
- \`src/themes/gauntlet/data/portfolio.json\`

## 3. Run locally & deploy

\`\`\`bash
npm run dev      # Preview locally with hot reload
npm run lint     # Verify Oxlint checks
npm run build    # Type-check & build dist/
\`\`\`

Deploy to **Vercel** (push your repo to GitHub and import into Vercel — Vite preset works out of the box), or upload \`dist/\` to Netlify / Cloudflare Pages / GitHub Pages.
`
}

export function generateExportFiles(
  cfg: PortfolioConfig,
  defaultLanding: LandingThemeChoice,
): GeneratedFile[] {
  const jsonContent = generatePortfolioJson(cfg)
  return [
    {
      path: "src/data/profile.ts",
      language: "typescript",
      description: "Identity, links, highlights, achievements, soft skills & activities",
      content: generateProfileTs(cfg),
    },
    {
      path: "src/data/experience.ts",
      language: "typescript",
      description: "Work experience, certifications, hackathons & education",
      content: generateExperienceTs(cfg),
    },
    {
      path: "src/data/project.ts",
      language: "typescript",
      description: "Flagship architecture project & module breakdown",
      content: generateProjectTs(cfg),
    },
    {
      path: "src/data/sideProjects.ts",
      language: "typescript",
      description: "Side projects list, tech stacks, GitHub & live links",
      content: generateSideProjectsTs(cfg),
    },
    {
      path: "src/data/skills.ts",
      language: "typescript",
      description: "Categorized skills matrix used across all themes",
      content: generateSkillsTs(cfg),
    },
    {
      path: "src/data/landingTheme.ts",
      language: "typescript",
      description: "Default landing world when no ?theme= URL parameter is set",
      content: generateLandingThemeTs(defaultLanding),
    },
    {
      path: "src/themes/ben10/data/portfolio.json",
      language: "json",
      description: "Omnitrix 3D HUD & alien dossier payload",
      content: jsonContent,
    },
    {
      path: "src/themes/zodiac/data/portfolio.json",
      language: "json",
      description: "Zodiac Vault 3D & scroll modal payload",
      content: jsonContent,
    },
    {
      path: "src/themes/gauntlet/data/portfolio.json",
      language: "json",
      description: "Infinity Gauntlet 3D & stone modal payload",
      content: jsonContent,
    },
    {
      path: "CUSTOMIZE_GUIDE.md",
      language: "markdown",
      description: "Step-by-step clone, drop-in, build, and Vercel deploy guide",
      content: generateCustomizeGuide(cfg, defaultLanding),
    },
  ]
}

export function buildPortfolioKitZip(
  cfg: PortfolioConfig,
  defaultLanding: LandingThemeChoice,
): { blob: Blob; filename: string; files: GeneratedFile[] } {
  const files = generateExportFiles(cfg, defaultLanding)
  const slug =
    cfg.profile.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "my"
  const blob = buildZipBlob(files.map((f) => ({ path: f.path, content: f.content })))
  return {
    blob,
    filename: `${slug}-portfolio-kit.zip`,
    files,
  }
}
