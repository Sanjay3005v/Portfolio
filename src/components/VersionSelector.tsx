import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpRight,
  BarChart3,
  Brain,
  Check,
  CloudCheck,
  Code2,
  Database,
  FileText,
  Gamepad2,
  Gem,
  GitCommitHorizontal,
  Layers,
  Monitor,
  Music,
  Newspaper,
  Orbit,
  Package,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  TrainFront,
  Trees,
  Zap,
} from "lucide-react"
import { usePortfolioConfig } from "../data/portfolioStore"
import { RemixStudio, type RemixWorldOption } from "./RemixStudio"
import { ResumeModal } from "./ResumeModal"
import { InkThemeToggle } from "../ink/InkThemeToggle"

export type ThemeId =
  | "git"
  | "space"
  | "arcade"
  | "os"
  | "neural"
  | "metro"
  | "cyber"
  | "news"
  | "yggdrasil"
  | "blackhole"
  | "zodiac"
  | "ben10"
  | "gauntlet"
  | "formflux"
  | "spotify"

type Props = {
  onSelect: (id: ThemeId) => void
  onOpenPalette: () => void
}

type WorldCategory = "dev" | "cosmic" | "playful"
type WorldFilter = "all" | WorldCategory
type ViewportTier = "sm" | "md" | "lg"

type MosaicSlot = {
  c: number
  r: number
  w: number
  h: number
}

type MosaicBlueprint = {
  cols: number
  rows: number
  slots: MosaicSlot[]
}

type WorldCardConfig = {
  id: ThemeId
  title: string
  category: WorldCategory
  description: string
  footerLabel: string
  footerColorClass?: string
  isPaper?: boolean
  icon?: ReactNode
  headerBadge?: string
  renderVisual: (isCompact: boolean, isTall: boolean) => ReactNode
}

type SkillCategory = "backend" | "frontend" | "ai"

type SkillItem = {
  id: string
  name: string
  group: SkillCategory
  tag: string
  worldTitle: string
  theme: ThemeId
  note: string
}

const WORLD_FILTERS: { id: WorldFilter; label: string; icon?: ReactNode }[] = [
  { id: "all", label: "All Worlds (15)" },
  { id: "dev", label: "Dev & AI", icon: <Terminal size={14} aria-hidden="true" /> },
  { id: "cosmic", label: "Cosmic & Sci-Fi", icon: <Orbit size={14} aria-hidden="true" /> },
  { id: "playful", label: "Pop & Editorial", icon: <Gamepad2 size={14} aria-hidden="true" /> },
]

// Exact zero-gap mosaic blueprints per viewport tier and card count.
const SM_BLUEPRINTS_15: MosaicBlueprint[] = [
  {
    cols: 2,
    rows: 10,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 1, h: 2 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 1, r: 4, w: 2, h: 1 },
      { c: 1, r: 5, w: 1, h: 1 },
      { c: 2, r: 5, w: 1, h: 1 },
      { c: 1, r: 6, w: 1, h: 1 },
      { c: 2, r: 6, w: 1, h: 2 },
      { c: 1, r: 7, w: 1, h: 1 },
      { c: 1, r: 8, w: 2, h: 1 },
      { c: 1, r: 9, w: 1, h: 1 },
      { c: 2, r: 9, w: 1, h: 1 },
      { c: 1, r: 10, w: 1, h: 1 },
      { c: 2, r: 10, w: 1, h: 1 },
    ],
  },
  {
    cols: 2,
    rows: 10,
    slots: [
      { c: 1, r: 1, w: 1, h: 1 },
      { c: 2, r: 1, w: 1, h: 2 },
      { c: 1, r: 2, w: 1, h: 1 },
      { c: 1, r: 3, w: 2, h: 1 },
      { c: 1, r: 4, w: 1, h: 2 },
      { c: 2, r: 4, w: 1, h: 1 },
      { c: 2, r: 5, w: 1, h: 1 },
      { c: 1, r: 6, w: 2, h: 1 },
      { c: 1, r: 7, w: 1, h: 1 },
      { c: 2, r: 7, w: 1, h: 1 },
      { c: 1, r: 8, w: 2, h: 1 },
      { c: 1, r: 9, w: 1, h: 1 },
      { c: 2, r: 9, w: 1, h: 1 },
      { c: 1, r: 10, w: 1, h: 1 },
      { c: 2, r: 10, w: 1, h: 1 },
    ],
  },
]

const MD_BLUEPRINTS_15: MosaicBlueprint[] = [
  {
    cols: 4,
    rows: 5,
    slots: [
      { c: 1, r: 1, w: 1, h: 1 },
      { c: 2, r: 1, w: 1, h: 1 },
      { c: 3, r: 1, w: 1, h: 2 },
      { c: 4, r: 1, w: 1, h: 1 },
      { c: 1, r: 2, w: 1, h: 2 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 4, r: 2, w: 1, h: 2 },
      { c: 2, r: 3, w: 2, h: 1 },
      { c: 1, r: 4, w: 1, h: 1 },
      { c: 2, r: 4, w: 1, h: 1 },
      { c: 3, r: 4, w: 1, h: 2 },
      { c: 4, r: 4, w: 1, h: 1 },
      { c: 1, r: 5, w: 1, h: 1 },
      { c: 2, r: 5, w: 1, h: 1 },
      { c: 4, r: 5, w: 1, h: 1 },
    ],
  },
  {
    cols: 4,
    rows: 5,
    slots: [
      { c: 1, r: 1, w: 2, h: 2 },
      { c: 3, r: 1, w: 1, h: 1 },
      { c: 4, r: 1, w: 1, h: 1 },
      { c: 3, r: 2, w: 1, h: 2 },
      { c: 4, r: 2, w: 1, h: 1 },
      { c: 1, r: 3, w: 1, h: 1 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 4, r: 3, w: 1, h: 2 },
      { c: 1, r: 4, w: 1, h: 1 },
      { c: 2, r: 4, w: 1, h: 1 },
      { c: 3, r: 4, w: 1, h: 1 },
      { c: 1, r: 5, w: 1, h: 1 },
      { c: 2, r: 5, w: 1, h: 1 },
      { c: 3, r: 5, w: 1, h: 1 },
      { c: 4, r: 5, w: 1, h: 1 },
    ],
  },
]

const LG_BLUEPRINTS_15: MosaicBlueprint[] = [
  {
    cols: 6,
    rows: 4,
    slots: [
      { c: 1, r: 1, w: 1, h: 1 },
      { c: 2, r: 1, w: 2, h: 1 },
      { c: 4, r: 1, w: 1, h: 2 },
      { c: 5, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 2, h: 1 },
      { c: 3, r: 2, w: 1, h: 2 },
      { c: 5, r: 2, w: 1, h: 1 },
      { c: 6, r: 2, w: 1, h: 2 },
      { c: 1, r: 3, w: 1, h: 2 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 4, r: 3, w: 2, h: 1 },
      { c: 2, r: 4, w: 1, h: 1 },
      { c: 3, r: 4, w: 1, h: 1 },
      { c: 4, r: 4, w: 2, h: 1 },
      { c: 6, r: 4, w: 1, h: 1 },
    ],
  },
  {
    cols: 6,
    rows: 4,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 3, r: 1, w: 2, h: 1 },
      { c: 5, r: 1, w: 1, h: 2 },
      { c: 6, r: 1, w: 1, h: 1 },
      { c: 1, r: 2, w: 2, h: 1 },
      { c: 3, r: 2, w: 1, h: 2 },
      { c: 4, r: 2, w: 1, h: 1 },
      { c: 6, r: 2, w: 1, h: 2 },
      { c: 1, r: 3, w: 1, h: 2 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 4, r: 3, w: 1, h: 1 },
      { c: 5, r: 3, w: 1, h: 1 },
      { c: 2, r: 4, w: 2, h: 1 },
      { c: 4, r: 4, w: 1, h: 1 },
      { c: 5, r: 4, w: 2, h: 1 },
    ],
  },
]

const SM_BLUEPRINTS_5: MosaicBlueprint[] = [
  {
    cols: 2,
    rows: 4,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 1, h: 2 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 1, r: 4, w: 2, h: 1 },
    ],
  },
]

const MD_BLUEPRINTS_5: MosaicBlueprint[] = [
  {
    cols: 4,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 3, r: 1, w: 1, h: 2 },
      { c: 4, r: 1, w: 1, h: 1 },
      { c: 1, r: 2, w: 2, h: 1 },
      { c: 4, r: 2, w: 1, h: 1 },
    ],
  },
]

const LG_BLUEPRINTS_5: MosaicBlueprint[] = [
  {
    cols: 6,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 3, r: 1, w: 2, h: 2 },
      { c: 5, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 2, h: 1 },
      { c: 5, r: 2, w: 2, h: 1 },
    ],
  },
]

const SM_BLUEPRINTS_6: MosaicBlueprint[] = [
  {
    cols: 2,
    rows: 4,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 1, h: 2 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 2, r: 3, w: 1, h: 1 },
      { c: 1, r: 4, w: 1, h: 1 },
      { c: 2, r: 4, w: 1, h: 1 },
    ],
  },
]

const MD_BLUEPRINTS_6: MosaicBlueprint[] = [
  {
    cols: 4,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 3, r: 1, w: 1, h: 2 },
      { c: 4, r: 1, w: 1, h: 1 },
      { c: 1, r: 2, w: 1, h: 1 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 4, r: 2, w: 1, h: 1 },
    ],
  },
]

const LG_BLUEPRINTS_6: MosaicBlueprint[] = [
  {
    cols: 6,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 2 },
      { c: 3, r: 1, w: 2, h: 1 },
      { c: 5, r: 1, w: 2, h: 1 },
      { c: 3, r: 2, w: 1, h: 1 },
      { c: 4, r: 2, w: 1, h: 1 },
      { c: 5, r: 2, w: 2, h: 1 },
    ],
  },
]

const SM_BLUEPRINTS_4: MosaicBlueprint[] = [
  {
    cols: 2,
    rows: 3,
    slots: [
      { c: 1, r: 1, w: 2, h: 1 },
      { c: 1, r: 2, w: 1, h: 1 },
      { c: 2, r: 2, w: 1, h: 1 },
      { c: 1, r: 3, w: 2, h: 1 },
    ],
  },
]

const MD_BLUEPRINTS_4: MosaicBlueprint[] = [
  {
    cols: 4,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 2 },
      { c: 3, r: 1, w: 2, h: 1 },
      { c: 3, r: 2, w: 1, h: 1 },
      { c: 4, r: 2, w: 1, h: 1 },
    ],
  },
]

const LG_BLUEPRINTS_4: MosaicBlueprint[] = [
  {
    cols: 6,
    rows: 2,
    slots: [
      { c: 1, r: 1, w: 2, h: 2 },
      { c: 3, r: 1, w: 2, h: 1 },
      { c: 5, r: 1, w: 2, h: 2 },
      { c: 3, r: 2, w: 2, h: 1 },
    ],
  },
]

function visualBoxSize(tall: boolean): string {
  return tall ? "flex-1 min-h-24" : "h-12 sm:h-14 shrink-0"
}

const WORLD_CARDS: WorldCardConfig[] = [
  {
    id: "news",
    title: "The Sanjay Times",
    category: "playful",
    isPaper: true,
    description: "Classic print broadsheet with press-day headline & column layout.",
    footerLabel: "READ EDITION",
    icon: <Newspaper size={15} className="text-world-paper-accent shrink-0" aria-hidden="true" />,
    renderVisual: (compact, tall) => (
      <div
        className={`relative overflow-hidden rounded border border-on-world-paper/25 bg-[#f6f1e7] px-2 py-1 text-[#1c1917] flex flex-col justify-center ${visualBoxSize(tall)}`}
      >
        <p className="text-center font-serif text-[8.5px] sm:text-[9.5px] font-black tracking-wider border-b border-[#1c1917]/25 pb-0.5 leading-none">
          THE SANJAY TIMES
        </p>
        <div className={`mt-1 grid ${compact ? "grid-cols-1" : "grid-cols-2"} gap-1.5 items-center`}>
          {!compact && (
            <div
              className={`rounded-[2px] bg-[#1c1917]/15 transition-colors duration-300 group-hover:bg-[#991b1b]/20 ${
                tall ? "h-12" : "h-4 sm:h-5"
              }`}
            />
          )}
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-[1px] bg-[#1c1917]/30 bento-type" />
            <div className="h-1.5 w-4/5 rounded-[1px] bg-[#991b1b]/45 transition-all duration-300 group-hover:w-full" />
            {tall && <div className="h-1.5 w-3/4 rounded-[1px] bg-[#1c1917]/20" />}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "space",
    title: "Space Mission",
    category: "cosmic",
    description: "Star-chart navigation console with probe trails and telemetry.",
    footerLabel: "LAUNCH PROBE",
    footerColorClass: "text-light-secondary dark:text-dark-secondary",
    icon: (
      <Rocket
        size={16}
        className="text-light-secondary dark:text-dark-secondary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center px-2 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 140 80" className="w-full h-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path
            d="M16 66 Q 70 10 124 30"
            fill="none"
            stroke="#7BD0FF"
            strokeWidth="1.75"
            className="bento-dash"
          />
          <circle cx="16" cy="66" r="4.5" fill="#7BD0FF" />
          <circle cx="124" cy="30" r="5.5" fill="#34D399" className="bento-pulse" />
          <polygon points="70,28 82,34 72,40" fill="#F59E0B" className="bento-pulse" />
        </svg>
      </div>
    ),
  },
  {
    id: "git",
    title: "Git Commit Graph",
    category: "dev",
    description: "VS Code editor & terminal with diffs and CLI easter eggs.",
    footerLabel: "git log --graph",
    footerColorClass: "text-world-emerald",
    icon: <GitCommitHorizontal size={16} className="text-world-emerald shrink-0" aria-hidden="true" />,
    renderVisual: (compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 flex items-center justify-between gap-2 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 64 48" className="w-11 h-9 shrink-0" aria-hidden="true">
          <line x1="16" y1="8" x2="16" y2="40" stroke="#34D399" strokeWidth="2" />
          <path
            d="M16 14 C 34 14, 34 24, 48 24 C 34 24, 34 34, 16 34"
            fill="none"
            stroke="#7BD0FF"
            strokeWidth="2"
            className="bento-dash"
          />
          <circle cx="16" cy="14" r="3.5" fill="#34D399" />
          <circle cx="48" cy="24" r="3.5" fill="#7BD0FF" className="bento-pulse" />
          <circle cx="16" cy="34" r="3.5" fill="#34D399" />
        </svg>
        {!compact && (
          <div className="flex flex-col gap-0.5 min-w-0 text-right">
            <span className="font-bento-mono text-[11px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface truncate">
              feat: .net-10
            </span>
            <span className="font-bento-mono text-[10px] sm:text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              HEAD → main
            </span>
          </div>
        )}
      </div>
    ),
  },
  {
    id: "blackhole",
    title: "Black Hole Atom",
    category: "cosmic",
    description: "Fullscreen singularity with revolving electron nodes & top-side HUD.",
    footerLabel: "ENTER HORIZON",
    footerColorClass: "text-light-primary dark:text-dark-primary",
    icon: (
      <Sparkles
        size={16}
        className="text-light-primary dark:text-dark-primary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center p-1 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 220 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <g className="bento-spin">
            <ellipse
              cx="110"
              cy="50"
              rx="78"
              ry="22"
              transform="rotate(-18 110 50)"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <ellipse
              cx="110"
              cy="50"
              rx="78"
              ry="22"
              transform="rotate(18 110 50)"
              fill="none"
              stroke="#7BD0FF"
              strokeWidth="2"
            />
          </g>
          <circle cx="110" cy="50" r="12" fill="#0D0E12" stroke="#F59E0B" strokeWidth="3" className="bento-pulse" />
          <circle cx="176" cy="28" r="4.5" fill="#F59E0B" className="bento-pulse" />
          <circle cx="46" cy="72" r="4.5" fill="#7BD0FF" className="bento-pulse" />
        </svg>
      </div>
    ),
  },
  {
    id: "yggdrasil",
    title: "Yggdrasil Tree",
    category: "cosmic",
    description: "MCU cosmic World Tree with Bifrost realm orbs.",
    footerLabel: "OPEN BIFROST",
    footerColorClass: "text-world-emerald",
    icon: <Trees size={16} className="text-world-emerald shrink-0" aria-hidden="true" />,
    renderVisual: (_compact, tall) => (
      <div
        className={`relative rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest ${visualBoxSize(tall)}`}
      >
        <img
          src="/yggdrasil-tree.jpg"
          alt="Cosmic Yggdrasil World Tree glowing in emerald and cyan nebula light"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div
          aria-hidden="true"
          className="bento-scan pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-world-emerald/30 to-transparent"
        />
      </div>
    ),
  },
  {
    id: "ben10",
    title: "Ben 10 Omnitrix",
    category: "playful",
    description: "Dial alien core modules to inspect projects & engineering traits.",
    footerLabel: "DIAL OMNITRIX",
    footerColorClass: "text-world-emerald",
    icon: <Orbit size={16} className="text-world-emerald shrink-0" aria-hidden="true" />,
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center p-1 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 64 64" className="h-full max-h-24 w-auto" aria-hidden="true">
          <g className="bento-spin">
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke="#34D399"
              strokeWidth="2.2"
              strokeDasharray="7 3"
            />
            <polygon points="20,18 44,18 32,32" fill="#34D399" />
            <polygon points="20,46 44,46 32,32" fill="#34D399" />
          </g>
        </svg>
      </div>
    ),
  },
  {
    id: "neural",
    title: "AI Neural / RAG",
    category: "dev",
    description: 'Knowledge graph with interactive "Ask Sanjay" RAG chat.',
    footerLabel: "QUERY GRAPH",
    footerColorClass: "text-world-violet",
    icon: <Brain size={16} className="text-world-violet shrink-0" aria-hidden="true" />,
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center px-2 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 120 84" className="w-full h-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <line x1="24" y1="42" x2="60" y2="14" stroke="#A78BFA" strokeWidth="1.5" className="bento-dash" />
          <line x1="24" y1="42" x2="60" y2="70" stroke="#34D399" strokeWidth="1.5" className="bento-dash" />
          <line x1="60" y1="14" x2="96" y2="42" stroke="#7BD0FF" strokeWidth="1.5" className="bento-dash" />
          <line x1="60" y1="70" x2="96" y2="42" stroke="#F59E0B" strokeWidth="1.5" className="bento-dash" />
          <circle cx="24" cy="42" r="4.5" fill="#7BD0FF" />
          <circle cx="60" cy="14" r="4.5" fill="#A78BFA" className="bento-pulse" />
          <circle cx="60" cy="70" r="4.5" fill="#34D399" className="bento-pulse" style={{ animationDelay: "0.35s" }} />
          <circle cx="96" cy="42" r="4.5" fill="#F59E0B" />
        </svg>
      </div>
    ),
  },
  {
    id: "zodiac",
    title: "Zodiac Vault",
    category: "playful",
    description: "Twelve celestial talismans unlocking verified skills & builds.",
    footerLabel: "OPEN VAULT",
    footerColorClass: "text-light-primary dark:text-dark-primary",
    icon: (
      <ShieldCheck
        size={16}
        className="text-light-primary dark:text-dark-primary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-around px-2 ${visualBoxSize(tall)}`}
      >
        <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          XII
        </span>
        <svg viewBox="0 0 48 48" className="h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true">
          <polygon
            points="24,4 42,14 42,34 24,44 6,34 6,14"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2"
            className="bento-pulse"
          />
          <circle cx="24" cy="24" r="7" fill="none" stroke="#FFC174" strokeWidth="1.5" strokeDasharray="3 2" className="bento-spin" />
          <circle cx="24" cy="24" r="2.5" fill="#F59E0B" />
        </svg>
      </div>
    ),
  },
  {
    id: "gauntlet",
    title: "Infinity Gauntlet",
    category: "cosmic",
    description: "Interactive 3D Uru Gauntlet with six Infinity Stones & Snap shockwave.",
    footerLabel: "WIELD GAUNTLET",
    footerColorClass: "text-light-primary dark:text-dark-primary",
    headerBadge: "?theme=gauntlet",
    icon: (
      <Gem
        size={16}
        className="text-light-primary dark:text-dark-primary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center p-1 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 200 56" className="w-full h-full max-h-20" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <circle cx="44" cy="24" r="6" fill="#A78BFA" className="bento-pulse" style={{ animationDelay: "0s" }} />
          <circle cx="68" cy="18" r="6" fill="#7BD0FF" className="bento-pulse" style={{ animationDelay: "0.2s" }} />
          <circle cx="92" cy="16" r="6" fill="#FF5449" className="bento-pulse" style={{ animationDelay: "0.4s" }} />
          <circle cx="116" cy="18" r="6" fill="#F59E0B" className="bento-pulse" style={{ animationDelay: "0.6s" }} />
          <circle cx="140" cy="24" r="6" fill="#34D399" className="bento-pulse" style={{ animationDelay: "0.8s" }} />
          <circle cx="92" cy="38" r="8" fill="#FFC174" className="bento-pulse" style={{ animationDelay: "1s" }} />
        </svg>
      </div>
    ),
  },
  {
    id: "cyber",
    title: "Cyberpunk Hack",
    category: "dev",
    description: "Neon breach console with interactive terminal decrypt & grid FX.",
    footerLabel: "JACK IN",
    footerColorClass: "text-world-magenta",
    icon: <Zap size={16} className="text-world-magenta shrink-0" aria-hidden="true" />,
    renderVisual: (_compact, tall) => (
      <div
        className={`relative overflow-hidden rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1 flex flex-col justify-center gap-1 ${visualBoxSize(tall)}`}
      >
        <span className="font-bento-mono text-[11px] sm:text-mono-sm text-world-magenta truncate leading-tight">
          BREACH // 0x7F
        </span>
        <div className="h-1.5 w-14 rounded-sm bg-light-secondary dark:bg-dark-secondary transition-all duration-300 group-hover:w-full" />
        {tall && (
          <span className="font-bento-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate leading-tight">
            .NET_10_CORE • GRANTED
          </span>
        )}
        <div
          aria-hidden="true"
          className="bento-scan pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-world-magenta/20 to-transparent"
        />
      </div>
    ),
  },
  {
    id: "arcade",
    title: "8-Bit Arcade",
    category: "playful",
    description: "World map, Boss HP bar, CRT toggle & chiptune SFX.",
    footerLabel: "PRESS START",
    footerColorClass: "text-light-primary dark:text-dark-primary",
    headerBadge: "?theme=arcade",
    icon: (
      <Gamepad2
        size={16}
        className="text-light-primary dark:text-dark-primary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center px-3 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 240 48" className="w-full h-full max-h-14" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <line
            x1="20"
            y1="28"
            x2="220"
            y2="28"
            stroke="#F59E0B"
            strokeWidth="2.5"
            className="bento-dash"
          />
          <rect x="16" y="20" width="14" height="14" fill="#34D399" />
          <rect x="64" y="10" width="14" height="14" fill="#7BD0FF" className="bento-bob" />
          <rect x="112" y="16" width="18" height="18" fill="#FF5449" className="bento-pulse" />
          <rect x="166" y="18" width="14" height="14" fill="#A78BFA" className="bento-bob" style={{ animationDelay: "0.25s" }} />
          <rect x="208" y="20" width="14" height="14" fill="#F59E0B" />
        </svg>
      </div>
    ),
  },
  {
    id: "metro",
    title: "Career Metro",
    category: "dev",
    description: "Subway transit map with color-coded lines & gliding train.",
    footerLabel: "RIDE LINE",
    footerColorClass: "text-light-secondary dark:text-dark-secondary",
    headerBadge: "?theme=metro",
    icon: (
      <TrainFront
        size={16}
        className="text-light-secondary dark:text-dark-secondary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center px-3 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 180 48" className="w-full h-full max-h-14" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M 16 24 L 80 24 L 120 14 L 164 14" stroke="#7BD0FF" strokeWidth="3" fill="none" />
          <path d="M 16 24 L 65 38 L 152 38" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
          <rect x="24" y="19" width="16" height="10" rx="3" fill="#F59E0B" className="bento-train" />
          <circle cx="16" cy="24" r="4.5" fill="#0D0E12" stroke="#7BD0FF" strokeWidth="2" />
          <circle cx="80" cy="24" r="4.5" fill="#0D0E12" stroke="#E3E2E7" strokeWidth="2" />
          <circle cx="152" cy="38" r="4.5" fill="#0D0E12" stroke="#F59E0B" strokeWidth="2" />
        </svg>
      </div>
    ),
  },
  {
    id: "os",
    title: "SanjayOS Desktop",
    category: "dev",
    description: "Draggable windows & dock.",
    footerLabel: "BOOT OS",
    footerColorClass: "text-light-secondary dark:text-dark-secondary",
    icon: (
      <Monitor
        size={16}
        className="text-light-secondary dark:text-dark-secondary shrink-0"
        aria-hidden="true"
      />
    ),
    renderVisual: (_compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-1.5 grid grid-cols-2 gap-1.5 ${visualBoxSize(tall)}`}
      >
        <div className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant p-1 flex flex-col gap-1 transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-dark-error" />
            <span className="w-1.5 h-1.5 rounded-full bg-dark-primary-container" />
            <span className="w-1.5 h-1.5 rounded-full bg-world-emerald" />
          </div>
          <div className="h-1.5 w-1/2 rounded-sm bg-light-secondary/60 dark:bg-dark-secondary/60 transition-all duration-300 group-hover:w-full" />
        </div>
        <div className="rounded-sm border border-light-outline-variant dark:border-dark-outline-variant p-1 flex flex-col gap-1 transition-transform duration-300 group-hover:translate-y-0.5">
          <div className="h-1.5 w-2/3 rounded-sm bg-world-violet/60 transition-all duration-300 group-hover:w-full" />
          <div className="h-1 w-full rounded-sm bg-light-outline-variant dark:bg-dark-outline-variant" />
        </div>
      </div>
    ),
  },
  {
    id: "formflux",
    title: "FORM//FLUX",
    category: "dev",
    description: "Code that types itself into 6 animated 3D ASCII sculptures.",
    footerLabel: "RENDER GLYPHS",
    footerColorClass: "text-world-magenta",
    headerBadge: "?theme=formflux",
    icon: <Code2 size={16} className="text-world-magenta shrink-0" aria-hidden="true" />,
    renderVisual: (compact, tall) => (
      <div
        className={`relative overflow-hidden rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 flex items-center justify-between gap-2 ${visualBoxSize(tall)}`}
      >
        <div className="flex flex-col font-bento-mono text-[9px] leading-[1.05] text-world-magenta select-none">
          <span>..:=+*#%@</span>
          <span>def pose(t):</span>
          <span>{"  {rose}"}</span>
        </div>
        {!compact && (
          <div className="flex flex-col items-end font-bento-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="text-light-on-surface dark:text-dark-on-surface">6 SCULPTURES</span>
            <span className="text-[9px] opacity-80">GLSL GLYPHS</span>
          </div>
        )}
      </div>
    ),
  },
  {
    id: "spotify",
    title: "Spotify Web Player",
    category: "playful",
    description: "Desktop & mobile Spotify UI with project playlists, 2026 Wrapped & live synth.",
    footerLabel: "PLAY PORTFOLIO",
    footerColorClass: "text-world-emerald",
    headerBadge: "?theme=spotify",
    icon: <Music size={16} className="text-world-emerald shrink-0" aria-hidden="true" />,
    renderVisual: (compact, tall) => (
      <div
        className={`rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2.5 py-1.5 flex items-center justify-between gap-2 ${visualBoxSize(tall)}`}
      >
        <svg viewBox="0 0 120 44" className="w-full h-full max-h-14" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <circle cx="22" cy="22" r="14" fill="#1ed760" className="bento-pulse" />
          <polygon points="18,16 30,22 18,28" fill="#0d0e12" />
          {!compact && (
            <>
              <rect x="44" y="12" width="46" height="5" rx="2.5" fill="#E3E2E7" opacity="0.85" />
              <rect x="44" y="22" width="66" height="4" rx="2" fill="#98a8cf" opacity="0.6" />
              <rect x="44" y="30" width="38" height="4" rx="2" fill="#1ed760" className="bento-type" />
            </>
          )}
        </svg>
      </div>
    ),
  },
]

const SKILL_FILTERS: { id: "all" | SkillCategory; label: string }[] = [
  { id: "all", label: "All Stack" },
  { id: "backend", label: ".NET & Data" },
  { id: "frontend", label: "Frontend & 3D" },
  { id: "ai", label: "AI & Cloud" },
]

const SKILLS: SkillItem[] = [
  // .NET & Backend
  {
    id: "csharp-dotnet",
    name: "C# / .NET Core 10",
    group: "backend",
    tag: "CORE BACKEND",
    worldTitle: "Git Commit Graph",
    theme: "git",
    note: "Full-stack .NET 10 APIs, clean architecture, and high-reliability backend services.",
  },
  {
    id: "rest-api",
    name: "REST API",
    group: "backend",
    tag: "API DESIGN",
    worldTitle: "Career Metro",
    theme: "metro",
    note: "Versioned REST endpoints, OpenAPI/Swagger contracts, and middleware pipelines.",
  },
  {
    id: "python",
    name: "Python",
    group: "backend",
    tag: "AI & SCRIPTING",
    worldTitle: "AI Neural / RAG",
    theme: "neural",
    note: "Generative AI tooling, RAG orchestration, and backend automation scripts.",
  },
  {
    id: "java",
    name: "Java",
    group: "backend",
    tag: "CORE OOP",
    worldTitle: "Zodiac Vault",
    theme: "zodiac",
    note: "Strong Core Java & OOP foundations paired with DSA problem-solving.",
  },
  // Frontend & 3D
  {
    id: "react",
    name: "React 19",
    group: "frontend",
    tag: "UI SYSTEMS",
    worldTitle: "SanjayOS Desktop",
    theme: "os",
    note: "Interactive windowed shells, hooks, and modular component architectures.",
  },
  {
    id: "angular",
    name: "Angular 22",
    group: "frontend",
    tag: "ENTERPRISE UI",
    worldTitle: "Career Metro",
    theme: "metro",
    note: "Scalable enterprise SPAs, reactive forms, and typed service layers.",
  },
  {
    id: "typescript",
    name: "TypeScript 6.0",
    group: "frontend",
    tag: "TYPE SAFETY",
    worldTitle: "Cyberpunk Hack",
    theme: "cyber",
    note: "Strict discriminated unions, typed state machines, and zero-any modules.",
  },
  {
    id: "threejs",
    name: "Three.js / WebGL",
    group: "frontend",
    tag: "3D INTERACTION",
    worldTitle: "Infinity Gauntlet",
    theme: "gauntlet",
    note: "Interactive 3D Uru Gauntlet, orbital particle systems, and WebGL2 shaders.",
  },
  // AI & RAG
  {
    id: "agentic-ai",
    name: "Agentic AI",
    group: "ai",
    tag: "MULTI-LLM",
    worldTitle: "AI Neural / RAG",
    theme: "neural",
    note: "Agentic workflows with multi-LLM fallback reliability and tool orchestration.",
  },
  {
    id: "rag",
    name: "RAG Pipelines",
    group: "ai",
    tag: "RETRIEVAL",
    worldTitle: "AI Neural / RAG",
    theme: "neural",
    note: "Retrieval-augmented generation pipelines with grounded context and citations.",
  },
  {
    id: "claude-openai",
    name: "OpenAI / Claude Code",
    group: "ai",
    tag: "CERTIFIED 2026",
    worldTitle: "Black Hole Atom",
    theme: "blackhole",
    note: "Anthropic Certified Claude Developer – Foundation (2026) & multi-provider LLMs.",
  },
  {
    id: "langchain",
    name: "LangChain",
    group: "ai",
    tag: "ORCHESTRATION",
    worldTitle: "Space Mission",
    theme: "space",
    note: "Composable LLM chains, prompt routing, and structured output parsing.",
  },
  // Data & Storage
  {
    id: "sqlserver",
    name: "SQL Server 2022",
    group: "backend",
    tag: "RELATIONAL DB",
    worldTitle: "Zodiac Vault",
    theme: "zodiac",
    note: "Relational schema design, indexing, and production query optimization.",
  },
  {
    id: "mysql",
    name: "MySQL",
    group: "backend",
    tag: "RELATIONAL DB",
    worldTitle: "8-Bit Arcade",
    theme: "arcade",
    note: "Structured transactional tables, joins, and normalized data modeling.",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    group: "backend",
    tag: "DOCUMENT DB",
    worldTitle: "Ben 10 Omnitrix",
    theme: "ben10",
    note: "Flexible document schemas for fast iteration and nested payloads.",
  },
  // Cloud & Tooling
  {
    id: "azure",
    name: "Azure (AZ-900)",
    group: "ai",
    tag: "CERTIFIED 2026",
    worldTitle: "Yggdrasil Tree",
    theme: "yggdrasil",
    note: "Microsoft Azure Fundamentals (2026) — cloud deployment and app services.",
  },
  {
    id: "gcp",
    name: "Google Cloud",
    group: "ai",
    tag: "CLOUD",
    worldTitle: "Space Mission",
    theme: "space",
    note: "Cloud hosting, APIs, and scalable service integrations.",
  },
  {
    id: "postman-swagger",
    name: "Postman & Swagger",
    group: "ai",
    tag: "API TOOLING",
    worldTitle: "Git Commit Graph",
    theme: "git",
    note: "Automated API collection testing and interactive OpenAPI documentation.",
  },
]

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildRandomizedSlots(blueprints: MosaicBlueprint[]): MosaicSlot[] {
  const bp = blueprints[Math.floor(Math.random() * blueprints.length)]
  const flipH = Math.random() > 0.5
  const flipV = Math.random() > 0.5
  const transformed = bp.slots.map((s) => ({
    c: flipH ? bp.cols - s.c - s.w + 2 : s.c,
    r: flipV ? bp.rows - s.r - s.h + 2 : s.r,
    w: s.w,
    h: s.h,
  }))
  return shuffleArray(transformed)
}

type TierSlots = Record<ViewportTier, MosaicSlot[]>

type FilterLayouts = Record<WorldFilter, TierSlots>

function createRandomizedLayouts(): { order: WorldCardConfig[]; layouts: FilterLayouts } {
  return {
    order: shuffleArray(WORLD_CARDS),
    layouts: {
      all: {
        sm: buildRandomizedSlots(SM_BLUEPRINTS_15),
        md: buildRandomizedSlots(MD_BLUEPRINTS_15),
        lg: buildRandomizedSlots(LG_BLUEPRINTS_15),
      },
      dev: {
        sm: buildRandomizedSlots(SM_BLUEPRINTS_6),
        md: buildRandomizedSlots(MD_BLUEPRINTS_6),
        lg: buildRandomizedSlots(LG_BLUEPRINTS_6),
      },
      cosmic: {
        sm: buildRandomizedSlots(SM_BLUEPRINTS_4),
        md: buildRandomizedSlots(MD_BLUEPRINTS_4),
        lg: buildRandomizedSlots(LG_BLUEPRINTS_4),
      },
      playful: {
        sm: buildRandomizedSlots(SM_BLUEPRINTS_5),
        md: buildRandomizedSlots(MD_BLUEPRINTS_5),
        lg: buildRandomizedSlots(LG_BLUEPRINTS_5),
      },
    },
  }
}

function detectViewportTier(): ViewportTier {
  if (typeof window === "undefined") return "lg"
  if (window.matchMedia("(min-width: 1024px)").matches) return "lg"
  if (window.matchMedia("(min-width: 768px)").matches) return "md"
  return "sm"
}

const VISITED_STORAGE_KEY = "portfolio-visited-worlds"

function loadVisitedWorlds(): Set<ThemeId> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = window.localStorage.getItem(VISITED_STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw) as ThemeId[]) : new Set()
  } catch {
    return new Set()
  }
}

/** Wraps a card's decorative visual in a tiny app-window chrome (traffic-light dots + a
 * believable address bar) so it reads as a preview of a real interactive world rather than
 * an abstract, disconnected doodle. */
function WorldPreviewFrame({
  id,
  isCompact,
  children,
}: {
  id: ThemeId
  isCompact: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1 min-h-0 flex-1">
      <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-light-outline dark:bg-dark-outline" />
        <span className="w-1.5 h-1.5 rounded-full bg-light-outline dark:bg-dark-outline" />
        <span className="w-1.5 h-1.5 rounded-full bg-light-outline dark:bg-dark-outline" />
        {!isCompact && (
          <span className="ml-1 font-bento-mono text-[9px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            ?theme={id}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

const GROUP_CATEGORY: Record<string, SkillCategory> = {
  languages: "backend",
  database: "backend",
  api_tools: "backend",
  frontend: "frontend",
  ai_skills: "ai",
  cloud: "ai",
  soft_skills: "ai",
}

const DEFAULT_GROUP_THEMES: Record<string, { theme: ThemeId; worldTitle: string; tag: string }> = {
  languages: { theme: "git", worldTitle: "Git Commit Graph", tag: "CORE LANGUAGES" },
  database: { theme: "zodiac", worldTitle: "Zodiac Vault", tag: "DATA & STORAGE" },
  api_tools: { theme: "metro", worldTitle: "Career Metro", tag: "API & BACKEND" },
  frontend: { theme: "os", worldTitle: "SanjayOS Desktop", tag: "UI & 3D" },
  ai_skills: { theme: "neural", worldTitle: "AI Neural / RAG", tag: "AI & RAG" },
  cloud: { theme: "yggdrasil", worldTitle: "Yggdrasil Tree", tag: "CLOUD & DEPLOY" },
  soft_skills: { theme: "spotify", worldTitle: "Spotify Web Player", tag: "LEADERSHIP" },
}

export function VersionSelector({ onSelect, onOpenPalette }: Props) {
  const reduced = useReducedMotion()
  const { config, customized } = usePortfolioConfig()
  const { profile, achievements } = config
  const [{ order, layouts }] = useState(createRandomizedLayouts)
  const [tier, setTier] = useState<ViewportTier>(detectViewportTier)
  const [worldFilter, setWorldFilter] = useState<WorldFilter>("all")
  const [skillFilter, setSkillFilter] = useState<"all" | SkillCategory>("all")
  const [selectedSkillId, setSelectedSkillId] = useState<string>(SKILLS[0].id)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [remixOpen, setRemixOpen] = useState(false)
  const [visited, setVisited] = useState<Set<ThemeId>>(loadVisitedWorlds)

  function markVisited(id: ThemeId) {
    setVisited((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev).add(id)
      try {
        window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify([...next]))
      } catch {
        // localStorage unavailable (private mode) — visited state just won't persist
      }
      return next
    })
    onSelect(id)
  }

  function handleCardPointerMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`)
  }

  useEffect(() => {
    const mqLg = window.matchMedia("(min-width: 1024px)")
    const mqMd = window.matchMedia("(min-width: 768px)")
    const updateTier = () => setTier(detectViewportTier())
    mqLg.addEventListener("change", updateTier)
    mqMd.addEventListener("change", updateTier)
    return () => {
      mqLg.removeEventListener("change", updateTier)
      mqMd.removeEventListener("change", updateTier)
    }
  }, [])

  const liveSkills = useMemo<SkillItem[]>(() => {
    const mapped: SkillItem[] = []
    const seen = new Set<string>()
    for (const group of config.skillGroups) {
      const cat: SkillCategory = GROUP_CATEGORY[group.label] ?? "ai"
      const fallbackMeta = DEFAULT_GROUP_THEMES[group.label] ?? {
        theme: "git" as ThemeId,
        worldTitle: "Git Commit Graph",
        tag: group.label.replace(/_/g, " ").toUpperCase(),
      }
      for (const rawItem of group.items) {
        const lower = rawItem.toLowerCase()
        const known = SKILLS.find(
          (s) =>
            s.name.toLowerCase() === lower ||
            s.name.toLowerCase().includes(lower) ||
            lower.includes(s.id.split("-")[0]),
        )
        const id = known?.id ?? `custom-${group.label}-${rawItem.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
        if (seen.has(id)) continue
        seen.add(id)
        mapped.push(
          known
            ? { ...known, name: rawItem, group: cat }
            : {
                id,
                name: rawItem,
                group: cat,
                tag: fallbackMeta.tag,
                worldTitle: fallbackMeta.worldTitle,
                theme: fallbackMeta.theme,
                note: `${rawItem} — featured in ${group.title || group.label.replace(/_/g, " ")} (${group.comment.replace(/^\/\/\s*/, "")}).`,
              },
        )
      }
    }
    return mapped.length > 0 ? mapped : SKILLS
  }, [config.skillGroups])

  const selectedSkill = useMemo(
    () => liveSkills.find((s) => s.id === selectedSkillId) ?? liveSkills[0],
    [liveSkills, selectedSkillId],
  )

  const customSkillGroups = useMemo(
    () =>
      config.skillGroups.filter(
        (g) => !["languages", "database", "cloud", "api_tools", "frontend", "ai_skills", "soft_skills"].includes(g.label),
      ),
    [config.skillGroups],
  )

  const visibleWorlds = useMemo(() => {
    const filtered =
      worldFilter === "all" ? order : order.filter((card) => card.category === worldFilter)
    const activeTierLayouts = layouts[worldFilter]
    return filtered.map((card, index) => ({
      card,
      smSlot: activeTierLayouts.sm[index],
      mdSlot: activeTierLayouts.md[index],
      lgSlot: activeTierLayouts.lg[index],
      activeSlot: activeTierLayouts[tier][index],
      index,
    }))
  }, [order, layouts, worldFilter, tier])

  const remixWorlds = useMemo<RemixWorldOption[]>(
    () =>
      WORLD_CARDS.map((w) => ({
        id: w.id,
        title: w.title,
        subtitle: w.description,
        tag: w.footerLabel,
      })),
    [],
  )

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "PV"

  function pickRandom() {
    const pick = WORLD_CARDS[Math.floor(Math.random() * WORLD_CARDS.length)]
    onSelect(pick.id)
  }

  function renderSkillPills(items: SkillItem[]) {
    return items.map((skill) => {
      const active = selectedSkill.id === skill.id
      return (
        <button
          key={skill.id}
          type="button"
          onClick={() => setSelectedSkillId(skill.id)}
          className={
            active
              ? "min-h-11 sm:min-h-0 px-gutter-sm py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-bento-mono text-mono-sm focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
              : "min-h-11 sm:min-h-0 px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary font-bento-mono text-mono-sm transition-colors duration-300 ease-bento"
          }
        >
          {skill.name}
        </button>
      )
    })
  }

  function skillsForLabels(labels: string[], fallbackCat?: SkillCategory): SkillItem[] {
    const out: SkillItem[] = []
    for (const g of config.skillGroups) {
      if (!labels.includes(g.label)) continue
      for (const item of g.items) {
        const match = liveSkills.find((s) => s.name === item)
        if (match) out.push(match)
      }
    }
    if (out.length === 0 && fallbackCat) {
      return liveSkills.filter((s) => s.group === fallbackCat)
    }
    return out
  }

  if (remixOpen) {
    return (
      <RemixStudio
        onClose={() => setRemixOpen(false)}
        onLaunchTheme={onSelect}
        worlds={remixWorlds}
      />
    )
  }

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background font-body antialiased selection:bg-dark-primary-container selection:text-dark-on-primary-container">
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {/* Sticky Top Command Bar */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin py-gutter-sm sm:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm sm:gap-gutter-md">
          {/* Identity */}
          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container flex items-center justify-center font-headline text-title-md shrink-0">
              {initials}
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-tight">
                {profile.name}
              </span>
              <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {profile.title}
              </span>
            </div>
          </div>

          {/* Global Actions */}
          <nav aria-label="Portfolio tools" className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs sm:py-gutter-sm rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container hover:opacity-90 focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
            >
              <Shuffle size={15} aria-hidden="true" />
              <span className="font-label text-label-sm sm:text-label-lg">Surprise Me</span>
            </button>

            <button
              type="button"
              onClick={() => setRemixOpen(true)}
              className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs sm:py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
            >
              <SlidersHorizontal size={15} className="text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <span className="font-label text-label-sm sm:text-label-lg">Remix Studio</span>
              {customized && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Custom Remix Active" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs sm:py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
            >
              <FileText size={15} aria-hidden="true" />
              <span className="font-label text-label-sm sm:text-label-lg">
                <span className="hidden sm:inline">Quick </span>Resume
                <span className="hidden sm:inline"> / PDF</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs sm:py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
            >
              <Search size={15} aria-hidden="true" />
              <span className="font-label text-label-sm sm:text-label-lg hidden sm:inline">
                Command Palette
              </span>
              <span className="font-label text-label-sm sm:hidden">Search</span>
              <kbd className="hidden sm:inline-flex font-bento-mono text-mono-sm px-gutter-xs rounded-sm bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ctrl+K
              </kbd>
            </button>

            <InkThemeToggle className="w-11 h-11 sm:w-9 sm:h-9 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container" />
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin pt-gutter-lg sm:pt-gutter-xl pb-24 flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        {/* Hero Title & Category Filters */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md sm:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Choose Your Portfolio Version
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Fifteen interactive worlds, one portfolio. Share direct{" "}
              <code className="whitespace-nowrap font-bento-mono text-mono-sm px-gutter-xs py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant">
                ?theme=
              </code>{" "}
              links or use Back/Forward anytime.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs" aria-label="Verified stats">
              {achievements.map((a) => (
                <span
                  key={a.label}
                  className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="font-bento-mono text-mono-sm font-semibold text-light-primary dark:text-dark-primary">
                    {a.value}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {a.label}
                  </span>
                </span>
              ))}
              {visited.size > 0 && (
                <span className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded-full bg-world-emerald/10 border border-world-emerald/30">
                  <Check size={11} strokeWidth={3} className="text-world-emerald" aria-hidden="true" />
                  <span className="font-label text-label-sm text-world-emerald">
                    {visited.size} of {WORLD_CARDS.length} worlds explored
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm" role="group" aria-label="Filter worlds by category">
            {WORLD_FILTERS.map((filter) => {
              const active = worldFilter === filter.id
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setWorldFilter(filter.id)}
                  className={
                    active
                      ? "inline-flex min-h-11 sm:min-h-0 items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border border-transparent focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
                      : "inline-flex min-h-11 sm:min-h-0 items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
                  }
                >
                  {filter.icon}
                  <span className="font-label text-label-sm">{filter.label}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Zero-Gap Randomized Bento Grid across Mobile (2 cols), Tablet (4 cols), Desktop (6 cols) */}
        <section
          aria-label="Interactive portfolio worlds"
          className="bento-mosaic-grid grid grid-cols-2 auto-rows-[170px] gap-gutter-sm md:grid-cols-4 md:auto-rows-[176px] md:gap-gutter-bento lg:grid-cols-6 lg:auto-rows-[184px]"
        >
          {visibleWorlds.map(({ card, smSlot, mdSlot, lgSlot, activeSlot, index }) => {
            const isCompact = activeSlot.w === 1 && activeSlot.h === 1
            const isWide = activeSlot.w >= 2
            const isTall = activeSlot.h >= 2
            const surfaceClass = card.isPaper
              ? "bg-world-paper text-on-world-paper"
              : "bg-light-surface-container-low dark:bg-dark-surface-container-low"

            const slotStyle = {
              "--bento-sm-c": smSlot.c,
              "--bento-sm-r": smSlot.r,
              "--bento-sm-w": smSlot.w,
              "--bento-sm-h": smSlot.h,
              "--bento-md-c": mdSlot.c,
              "--bento-md-r": mdSlot.r,
              "--bento-md-w": mdSlot.w,
              "--bento-md-h": mdSlot.h,
              "--bento-lg-c": lgSlot.c,
              "--bento-lg-r": lgSlot.r,
              "--bento-lg-w": lgSlot.w,
              "--bento-lg-h": lgSlot.h,
            } as CSSProperties

            const isVisited = visited.has(card.id)

            return (
              <motion.a
                key={`${worldFilter}-${card.id}`}
                href={`?theme=${card.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  markVisited(card.id)
                }}
                onMouseMove={handleCardPointerMove}
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: reduced ? 0 : index * 0.02 }}
                style={slotStyle}
                className={`bento-mosaic-slot ${surfaceClass} group relative rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary flex flex-col justify-between overflow-hidden transition-colors duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                  isCompact ? "p-3 gap-2" : "p-3 sm:p-4 gap-2"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="bento-glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-bento group-hover:opacity-100"
                />

                <header className="relative flex items-start justify-between gap-1.5 min-w-0 shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {card.icon}
                    <h2
                      className={`font-title leading-tight min-w-0 ${
                        isCompact || !isWide ? "text-[13.5px] sm:text-sm" : "text-title-md"
                      } ${
                        card.isPaper
                          ? "text-on-world-paper"
                          : "text-light-on-surface dark:text-dark-on-surface"
                      }`}
                    >
                      {card.title}
                    </h2>
                    {isVisited && (
                      <span
                        title="Already explored"
                        className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-world-emerald/20 text-world-emerald shrink-0"
                      >
                        <Check size={9} strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {card.headerBadge && isWide ? (
                    <span className="font-bento-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {card.headerBadge}
                    </span>
                  ) : (
                    <ArrowUpRight
                      size={15}
                      className={`shrink-0 transition-colors duration-300 ease-bento ${
                        card.isPaper
                          ? "text-on-world-paper opacity-60 group-hover:opacity-100"
                          : "text-light-on-surface-variant dark:text-dark-on-surface-variant group-hover:text-light-primary dark:group-hover:text-dark-primary"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </header>

                <WorldPreviewFrame id={card.id} isCompact={isCompact}>
                  {card.renderVisual(isCompact, isTall)}
                </WorldPreviewFrame>

                {isCompact ? (
                  <footer className="flex items-center justify-between gap-1">
                    <span
                      className={`font-bento-mono text-[11px] tracking-wide truncate ${
                        card.isPaper
                          ? "text-world-paper-accent"
                          : card.footerColorClass ??
                            "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      {card.footerLabel}
                    </span>
                  </footer>
                ) : (
                  <p
                    className={`font-body text-body-sm line-clamp-2 text-pretty ${
                      card.isPaper
                        ? "text-on-world-paper/80"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {card.description}
                  </p>
                )}
              </motion.a>
            )
          })}
        </section>

        {/* Dedicated Remix Studio Callout */}
        <section
          aria-label="Remix Studio"
          className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-md sm:p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                size={18}
                className="text-light-primary dark:text-dark-primary shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Want this portfolio with your own details?
              </h2>
              {customized && (
                <span className="px-2 py-0.5 rounded-sm font-bento-mono text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  CUSTOMIZED
                </span>
              )}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Open <strong className="text-light-on-surface dark:text-dark-on-surface">Remix Studio</strong> to swap in your name, bio, skills, flagship architecture, side projects, and career — preview live across all 15 worlds and download a ready-to-deploy code ZIP.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRemixOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 shrink-0 transition-opacity"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>{customized ? "Continue Editing in Remix Studio" : "Open Remix Studio"}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </section>

        {/* Interactive Skills Matrix Bento View */}
        <section
          id="skills-matrix"
          aria-label="Interactive Skills Matrix Bento View"
          className="pt-gutter-lg sm:pt-gutter-xl border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-sm">
                <Package
                  size={20}
                  className="text-light-primary dark:text-dark-primary shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Interactive Skills Matrix
                </h2>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Select any technology pill to inspect production focus and jump to the portfolio world showcasing it.
              </p>
            </div>

            {/* Matrix Category Filters */}
            <div className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm" role="group" aria-label="Filter skills matrix">
              {SKILL_FILTERS.map((filter) => {
                const active = skillFilter === filter.id
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSkillFilter(filter.id)}
                    className={
                      active
                        ? "inline-flex min-h-11 sm:min-h-0 items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container border border-transparent focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
                        : "inline-flex min-h-11 sm:min-h-0 items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors duration-300 ease-bento"
                    }
                  >
                    <span className="font-label text-label-sm">{filter.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 12-Column Zero-Gap Bento Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-gutter-sm sm:gap-gutter-bento items-stretch">
            {/* Skill Bento 1: .NET & Backend Core */}
            {(skillFilter === "all" || skillFilter === "backend") && (
              <article className="md:col-span-3 lg:col-span-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Server size={18} className="text-world-emerald shrink-0" aria-hidden="true" />
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      .NET &amp; Backend
                    </h3>
                  </div>
                  <span className="font-bento-mono text-mono-sm text-world-emerald">CORE STACK</span>
                </header>

                <div className="flex flex-wrap gap-gutter-sm">
                  {renderSkillPills(skillsForLabels(["languages", "api_tools"], "backend"))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Verified Delivery
                  </span>
                  <span className="font-bento-mono text-mono-sm text-world-emerald">
                    {config.project.tag} • {config.project.diffs.length} Core Modules
                  </span>
                </div>
              </article>
            )}

            {/* Skill Bento 2: Live Skill Inspector (always visible) */}
            <article
              className={`rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-primary dark:border-dark-primary p-gutter-lg flex flex-col justify-between gap-gutter-md ${
                skillFilter === "frontend"
                  ? "md:col-span-3 lg:col-span-6"
                  : "md:col-span-3 lg:col-span-4"
              }`}
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <BarChart3
                    size={18}
                    className="text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {selectedSkill.name}
                  </h3>
                </div>
                <span className="font-bento-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0">
                  {selectedSkill.tag}
                </span>
              </header>

              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedSkill.note}
              </p>

              <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  FEATURED WORLD
                </span>
                <a
                  href={`?theme=${selectedSkill.theme}`}
                  onClick={(e) => {
                    e.preventDefault()
                    onSelect(selectedSkill.theme)
                  }}
                  className="inline-flex items-center gap-gutter-xs font-bento-mono text-mono-sm text-light-secondary dark:text-dark-secondary hover:underline"
                >
                  <span>{selectedSkill.worldTitle}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </footer>
            </article>

            {/* Skill Bento 3: Frontend & Interactive 3D */}
            {(skillFilter === "all" || skillFilter === "frontend") && (
              <article
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md ${
                  skillFilter === "frontend"
                    ? "md:col-span-3 lg:col-span-6"
                    : "md:col-span-3 lg:col-span-4"
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Layers
                      size={18}
                      className="text-light-secondary dark:text-dark-secondary shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Frontend &amp; 3D
                    </h3>
                  </div>
                  <span className="font-bento-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                    REACT • ANGULAR
                  </span>
                </header>

                <div className="flex flex-wrap gap-gutter-sm">
                  {renderSkillPills(skillsForLabels(["frontend"], "frontend"))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-gutter-sm">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Verified Output
                  </span>
                  <span className="font-bento-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                    {WORLD_CARDS.length} Worlds • {config.sideProjects.length} Builds
                  </span>
                </div>
              </article>
            )}

            {/* Skill Bento 4: AI & RAG Systems */}
            {(skillFilter === "all" || skillFilter === "ai") && (
              <article
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md ${
                  skillFilter === "ai"
                    ? "md:col-span-3 lg:col-span-4"
                    : "md:col-span-3 lg:col-span-5"
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Brain size={18} className="text-world-violet shrink-0" aria-hidden="true" />
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      AI &amp; RAG Systems
                    </h3>
                  </div>
                  <span className="font-bento-mono text-mono-sm text-world-violet">MULTI-LLM</span>
                </header>

                <div className="flex flex-wrap gap-gutter-sm">
                  {renderSkillPills(skillsForLabels(["ai_skills"], "ai"))}
                </div>
              </article>
            )}

            {/* Skill Bento 5: Data & Storage */}
            {(skillFilter === "all" || skillFilter === "backend") && (
              <article
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md ${
                  skillFilter === "backend"
                    ? "md:col-span-6 lg:col-span-4"
                    : "md:col-span-3 lg:col-span-3"
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Database
                      size={18}
                      className="text-light-primary dark:text-dark-primary shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Data &amp; Storage
                    </h3>
                  </div>
                </header>

                <div className="flex flex-wrap gap-gutter-sm">
                  {renderSkillPills(skillsForLabels(["database"], "backend"))}
                </div>
              </article>
            )}

            {/* Skill Bento 6: Cloud & Tooling */}
            {(skillFilter === "all" || skillFilter === "ai") && (
              <article
                className={`rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md ${
                  skillFilter === "ai"
                    ? "md:col-span-6 lg:col-span-4"
                    : "md:col-span-3 lg:col-span-4"
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <CloudCheck size={18} className="text-world-magenta shrink-0" aria-hidden="true" />
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Cloud &amp; Tooling
                    </h3>
                  </div>
                  <span className="font-bento-mono text-mono-sm text-world-magenta">
                    {config.certifications.length} CERTS
                  </span>
                </header>

                <div className="flex flex-wrap gap-gutter-sm">
                  {renderSkillPills(skillsForLabels(["cloud", "soft_skills"], "ai"))}
                </div>
              </article>
            )}

            {/* Custom Skill Groups added via Remix Studio */}
            {skillFilter === "all" &&
              customSkillGroups.map((group) => (
                <article
                  key={group.label}
                  className="md:col-span-3 lg:col-span-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[var(--bento-shadow-resting)] hover:shadow-[var(--bento-shadow-hover)] transition-shadow duration-300 ease-bento p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <Package size={18} className="text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {group.title || group.label.replace(/_/g, " ")}
                      </h3>
                    </div>
                    <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      CUSTOM
                    </span>
                  </header>
                  <div className="flex flex-wrap gap-gutter-sm">
                    {renderSkillPills(skillsForLabels([group.label]))}
                  </div>
                </article>
              ))}
          </div>
        </section>
      </main>
    </div>
  )
}
