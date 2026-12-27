import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowRight,
  Atom,
  Brain,
  FileText,
  Gamepad2,
  Gem,
  GitBranch,
  Monitor,
  Newspaper,
  Rocket,
  Search,
  Shield,
  Shuffle,
  Sparkles,
  TrainFront,
  Watch,
  Zap,
} from "lucide-react"
import { profile } from "../data/profile"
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

type Props = {
  onSelect: (id: ThemeId) => void
  onOpenPalette: () => void
}

type MosaicSlot = {
  c: number
  r: number
  w: number
  h: number
}

type ThemeCardConfig = {
  id: ThemeId
  title: string
  description: string
  cta: string
  accent: string
  glowRgba: string
  cardClass: string
  titleClass: string
  descClass: string
  ctaClass: string
  icon: ReactNode
  renderPreview: (compact: boolean, tall: boolean) => ReactNode
}

// Three exact 6x4 (24-cell) 13-tile mosaic blueprints with zero gaps or orphans.
const MOSAIC_BLUEPRINTS: MosaicSlot[][] = [
  [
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
    { c: 2, r: 4, w: 2, h: 1 },
    { c: 4, r: 4, w: 3, h: 1 },
  ],
  [
    { c: 1, r: 1, w: 2, h: 2 },
    { c: 3, r: 1, w: 2, h: 1 },
    { c: 5, r: 1, w: 1, h: 2 },
    { c: 6, r: 1, w: 1, h: 1 },
    { c: 3, r: 2, w: 1, h: 2 },
    { c: 4, r: 2, w: 1, h: 1 },
    { c: 6, r: 2, w: 1, h: 2 },
    { c: 1, r: 3, w: 1, h: 2 },
    { c: 2, r: 3, w: 1, h: 1 },
    { c: 4, r: 3, w: 2, h: 1 },
    { c: 2, r: 4, w: 2, h: 1 },
    { c: 4, r: 4, w: 1, h: 1 },
    { c: 5, r: 4, w: 2, h: 1 },
  ],
  [
    { c: 1, r: 1, w: 1, h: 2 },
    { c: 2, r: 1, w: 2, h: 1 },
    { c: 4, r: 1, w: 2, h: 2 },
    { c: 6, r: 1, w: 1, h: 1 },
    { c: 2, r: 2, w: 1, h: 1 },
    { c: 3, r: 2, w: 1, h: 2 },
    { c: 6, r: 2, w: 1, h: 2 },
    { c: 1, r: 3, w: 2, h: 1 },
    { c: 4, r: 3, w: 1, h: 2 },
    { c: 5, r: 3, w: 1, h: 1 },
    { c: 1, r: 4, w: 1, h: 1 },
    { c: 2, r: 4, w: 2, h: 1 },
    { c: 5, r: 4, w: 2, h: 1 },
  ],
]

// Exact 2x9 (18-cell) 13-tile mosaic blueprints for narrow/mobile viewports (< 768px).
const MOBILE_MOSAIC_BLUEPRINTS: MosaicSlot[][] = [
  [
    { c: 1, r: 1, w: 2, h: 1 },
    { c: 1, r: 2, w: 1, h: 2 },
    { c: 2, r: 2, w: 1, h: 1 },
    { c: 2, r: 3, w: 1, h: 1 },
    { c: 1, r: 4, w: 1, h: 1 },
    { c: 2, r: 4, w: 1, h: 1 },
    { c: 1, r: 5, w: 2, h: 1 },
    { c: 1, r: 6, w: 1, h: 1 },
    { c: 2, r: 6, w: 1, h: 2 },
    { c: 1, r: 7, w: 1, h: 1 },
    { c: 1, r: 8, w: 2, h: 1 },
    { c: 1, r: 9, w: 1, h: 1 },
    { c: 2, r: 9, w: 1, h: 1 },
  ],
  [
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
  ],
]

const THEME_CARDS: ThemeCardConfig[] = [
  {
    id: "git",
    title: "Git Commit Graph",
    description: "VS Code editor & terminal with diffs and CLI easter eggs.",
    cta: "$ checkout git",
    accent: "#4ec9b0",
    glowRgba: "rgba(78, 201, 176, 0.22)",
    cardClass:
      "rounded-xl border border-border bg-bg-elevated/95 font-mono shadow-[0_14px_30px_-10px_rgba(30,45,42,0.75)] hover:border-accent-teal",
    titleClass: "text-sm font-bold text-text",
    descClass: "text-[11px] leading-relaxed text-text-dim",
    ctaClass: "text-[11px] font-semibold text-accent-teal",
    icon: <GitBranch size={15} className="text-accent-teal" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-border bg-bg-inset p-1.5 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <path
            d="M 24 6 L 24 42 M 24 14 C 55 14, 55 34, 24 34"
            stroke="#4ec9b0"
            strokeWidth="2.5"
            fill="none"
            className="bento-dash"
          />
          <circle cx="24" cy="14" r="4" fill="#569cd6" />
          <circle cx="47" cy="24" r="4" fill="#c586c0" className="bento-pulse" />
          <circle cx="24" cy="34" r="4" fill="#4ec9b0" />
          <text x="65" y="18" fill="#d4d4d4" fontSize="8">
            feat: .net-10
          </text>
          <text x="65" y="33" fill="#969696" fontSize="7">
            git log --graph
          </text>
        </svg>
      </div>
    ),
  },
  {
    id: "space",
    title: "Space Mission",
    description: "Star-chart navigation console with probe trails & Autopilot Tour.",
    cta: "LAUNCH CONSOLE",
    accent: "#38bdf8",
    glowRgba: "rgba(56, 189, 248, 0.22)",
    cardClass:
      "rounded-2xl border border-cyan/40 bg-hud-panel/92 shadow-[var(--ds-shadow-cyan)] hover:border-cyan",
    titleClass: "text-sm font-bold text-ds-text",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-cyan",
    icon: <Rocket size={15} className="text-cyan" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-hud-border bg-space-void p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <path
            d="M 24 34 Q 90 4 152 24"
            stroke="#38bdf8"
            strokeWidth="1.5"
            fill="none"
            className="bento-dash"
          />
          <circle cx="24" cy="34" r="6" fill="#38bdf8" />
          <circle cx="152" cy="24" r="8" fill="#2dd4bf" />
          <polygon points="94,13 84,9 87,14 84,19" fill="#fbbf24" className="bento-pulse" />
        </svg>
      </div>
    ),
  },
  {
    id: "arcade",
    title: "8-Bit Arcade",
    description: "World map, Boss HP bar, CRT toggle & chiptune SFX.",
    cta: "INSERT COIN",
    accent: "#ffd541",
    glowRgba: "rgba(255, 213, 65, 0.2)",
    cardClass:
      "pixel-box bg-arcade-panel/95 hover:border-pixel-gold",
    titleClass: "font-pixel text-[11px] text-pixel-cream",
    descClass: "text-[11px] leading-relaxed text-pixel-dim",
    ctaClass: "font-pixel text-[8px] text-pixel-green",
    icon: <Gamepad2 size={15} className="text-pixel-gold" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden border-2 border-arcade-border bg-arcade-inset p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <line
            x1="25"
            y1="32"
            x2="155"
            y2="32"
            stroke="#ffd541"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <rect x="18" y="24" width="14" height="14" fill="#4be36f" />
          <rect x="82" y="20" width="18" height="18" fill="#ff4757" />
          <rect x="148" y="24" width="14" height="14" fill="#ffd541" />
          <rect x="52" y="14" width="10" height="12" fill="#2ee6d6" className="pixel-bob" />
        </svg>
      </div>
    ),
  },
  {
    id: "os",
    title: "SanjayOS Desktop",
    description: "Draggable app windows, dock, Activity Monitor & zsh terminal.",
    cta: "Boot SanjayOS",
    accent: "#a78bfa",
    glowRgba: "rgba(167, 139, 250, 0.22)",
    cardClass:
      "rounded-2xl border border-ds-border bg-ds-surface/92 shadow-[var(--ds-shadow-violet)] hover:border-violet-400",
    titleClass: "text-sm font-bold text-ds-text",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-violet-300",
    icon: <Monitor size={15} className="text-violet-400" />,
    renderPreview: (compact, tall) => (
      <div
        className={`flex items-center justify-center gap-2 overflow-hidden rounded-lg border border-ds-border bg-ds-void p-2 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <div className="h-full w-20 rounded border border-ds-border bg-ds-surface p-1">
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </div>
          <div className="mt-1.5 h-1.5 w-10 rounded bg-sky-400/50 transition-all duration-300 group-hover:w-14" />
        </div>
        {!compact && (
          <div className="h-full w-20 rounded border border-violet-400/40 bg-ds-surface p-1">
            <div className="h-1.5 w-10 rounded bg-violet-400/60" />
            <div className="mt-1.5 h-1.5 w-14 rounded bg-ds-border" />
          </div>
        )}
      </div>
    ),
  },
  {
    id: "neural",
    title: "AI Neural / RAG",
    description: 'Knowledge graph with interactive "Ask Sanjay-RAG" Q&A.',
    cta: "Query Graph",
    accent: "#a78bfa",
    glowRgba: "rgba(167, 139, 250, 0.22)",
    cardClass:
      "rounded-2xl border border-violet-500/40 bg-[var(--neural-panel)] shadow-[var(--ds-shadow-violet)] hover:border-violet-400",
    titleClass: "text-sm font-bold text-[var(--neural-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-violet-300",
    icon: <Brain size={15} className="text-violet-400" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-ds-border bg-[#060916] p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <line x1="30" y1="24" x2="90" y2="12" stroke="#a78bfa" strokeWidth="1.5" className="bento-dash" />
          <line x1="30" y1="24" x2="90" y2="36" stroke="#2dd4bf" strokeWidth="1.5" className="bento-dash" />
          <line x1="90" y1="12" x2="150" y2="24" stroke="#38bdf8" strokeWidth="1.5" className="bento-dash" />
          <circle cx="30" cy="24" r="5" fill="#38bdf8" />
          <circle cx="90" cy="12" r="5" fill="#a78bfa" className="bento-pulse" />
          <circle cx="90" cy="36" r="5" fill="#2dd4bf" />
          <circle cx="150" cy="24" r="5" fill="#fbbf24" />
        </svg>
      </div>
    ),
  },
  {
    id: "metro",
    title: "Career Metro",
    description: "Subway transit map with color-coded lines & gliding train.",
    cta: "Board Train",
    accent: "#38bdf8",
    glowRgba: "rgba(56, 189, 248, 0.22)",
    cardClass:
      "rounded-2xl border border-sky-500/35 bg-ds-surface/95 shadow-[var(--ds-shadow-cyan)] hover:border-sky-400",
    titleClass: "text-sm font-bold text-ds-text",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-sky-400",
    icon: <TrainFront size={15} className="text-sky-400" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-ds-border bg-ds-inset p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <path d="M 16 24 L 80 24 L 120 14 L 164 14" stroke="#38bdf8" strokeWidth="3.5" fill="none" />
          <path d="M 16 24 L 65 38 L 145 38" stroke="#fbbf24" strokeWidth="3" fill="none" />
          <rect x="44" y="19" width="16" height="10" rx="3" fill="#fbbf24" className="bento-train" />
          <circle cx="16" cy="24" r="4.5" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="80" cy="24" r="4.5" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="145" cy="38" r="4.5" fill="#090d16" stroke="#fbbf24" strokeWidth="2" />
        </svg>
      </div>
    ),
  },
  {
    id: "cyber",
    title: "Cyberpunk HUD",
    description: "TRON Light Cycle arena & Netrunner data-shard breach filter.",
    cta: "JACK IN",
    accent: "#e879f9",
    glowRgba: "rgba(217, 70, 239, 0.24)",
    cardClass:
      "rounded-lg border border-fuchsia-500/45 bg-[var(--cyber-panel)] shadow-[0_14px_34px_-12px_rgba(217,70,239,0.45)] hover:border-cyan-400",
    titleClass: "font-mono text-sm font-bold text-[var(--cyber-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-fuchsia-300",
    icon: <Zap size={15} className="text-fuchsia-400" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden border border-fuchsia-500/35 bg-[#080312] p-2 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 25%, rgba(0,240,255,0.18), transparent 65%)",
        }}
      >
        <span className="font-mono text-[9px] text-fuchsia-400">BREACH // 0x7F</span>
        <div className="mt-1.5 h-1.5 w-16 bg-cyan-400/75 transition-all duration-300 group-hover:w-full" />
      </div>
    ),
  },
  {
    id: "news",
    title: "The Sanjay Times",
    description: "Classic broadsheet newspaper with lead feature, box scores & classifieds.",
    cta: "READ EDITION",
    accent: "#991b1b",
    glowRgba: "rgba(153, 27, 27, 0.22)",
    cardClass:
      "rounded-sm border-2 border-[#1c1917] bg-[#faf6ed] text-[#1c1917] shadow-[var(--ds-shadow-ink)] hover:border-[#991b1b]",
    titleClass: "font-serif text-sm font-extrabold text-[#1c1917]",
    descClass: "text-[11px] leading-relaxed text-[#44403c]",
    ctaClass: "font-mono text-[11px] font-bold text-[#991b1b]",
    icon: <Newspaper size={15} className="text-[#991b1b]" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden border border-[#1c1917] bg-[#f6f1e7] p-1.5 text-[#1c1917] ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <p className="text-center font-serif text-[9px] font-black tracking-wider">
          THE SANJAY TIMES
        </p>
        {!compact && (
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            <div className="h-5 bg-[#1c1917]/15" />
            <div className="space-y-1">
              <div className="h-1.5 w-full bg-[#1c1917]/30" />
              <div className="h-1.5 w-4/5 bg-[#1c1917]/20" />
            </div>
          </div>
        )}
      </div>
    ),
  },
  {
    id: "yggdrasil",
    title: "Yggdrasil Tree",
    description: "Fullscreen MCU cosmic World Tree with Bifrost orb & Nine Realms.",
    cta: "OPEN BIFROST",
    accent: "#34d399",
    glowRgba: "rgba(52, 211, 153, 0.22)",
    cardClass:
      "rounded-2xl border border-emerald-400/40 bg-[var(--ygg-panel)] shadow-[var(--ds-shadow-emerald)] hover:border-emerald-400",
    titleClass: "text-sm font-bold text-[var(--ygg-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-emerald-300",
    icon: <Sparkles size={15} className="text-emerald-500" />,
    renderPreview: (compact, tall) => (
      <div
        className={`relative overflow-hidden rounded-lg border border-emerald-400/25 bg-[#020a09] ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <img
          src="/yggdrasil-tree.jpg"
          alt="Yggdrasil World Tree"
          width={360}
          height={160}
          className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-110"
        />
      </div>
    ),
  },
  {
    id: "blackhole",
    title: "Black Hole Atom",
    description: "Fullscreen singularity with revolving electron nodes & top-side HUD.",
    cta: "ENTER HORIZON",
    accent: "#fb923c",
    glowRgba: "rgba(251, 146, 60, 0.22)",
    cardClass:
      "rounded-2xl border border-orange-400/40 bg-[var(--bh-panel)] shadow-[var(--ds-shadow-orange)] hover:border-orange-400",
    titleClass: "text-sm font-bold text-[var(--bh-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-orange-300",
    icon: <Atom size={15} className="text-orange-400" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-orange-400/25 bg-[#020308] p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <g className="bento-spin" style={{ transformOrigin: "90px 24px" }}>
            <ellipse
              cx="90"
              cy="24"
              rx="58"
              ry="14"
              transform="rotate(-20 90 24)"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.1"
              opacity="0.7"
            />
            <ellipse
              cx="90"
              cy="24"
              rx="58"
              ry="14"
              transform="rotate(20 90 24)"
              fill="none"
              stroke="#fb923c"
              strokeWidth="1.1"
              opacity="0.7"
            />
          </g>
          <circle cx="90" cy="24" r="9" fill="#000000" stroke="#fb923c" strokeWidth="2" />
          <circle cx="42" cy="36" r="3" fill="#38bdf8" />
          <circle cx="138" cy="14" r="3" fill="#fb923c" />
        </svg>
      </div>
    ),
  },
  {
    id: "zodiac",
    title: "Zodiac Vault",
    description: "3D Jackie Chan Adventures talismans vault with interactive powers & scrolls.",
    cta: "OPEN VAULT",
    accent: "#f59e0b",
    glowRgba: "rgba(245, 158, 11, 0.22)",
    cardClass:
      "rounded-2xl border border-amber-500/40 bg-[var(--zodiac-panel)] shadow-[0_14px_30px_-10px_rgba(245,158,11,0.28)] hover:border-amber-500",
    titleClass: "text-sm font-bold text-[var(--zodiac-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-[var(--zodiac-accent)]",
    icon: <Shield size={15} className="text-[var(--zodiac-accent)]" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-amber-500/25 bg-[var(--zodiac-preview)] p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <polygon
            points="90,5 110,16 110,32 90,43 70,32 70,16"
            fill="#1b1f2a"
            stroke="#f59e0b"
            strokeWidth="1.8"
            className="bento-pulse"
            style={{ transformOrigin: "90px 24px" }}
          />
          <circle cx="90" cy="24" r="9" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="90" cy="24" r="3" fill="#f59e0b" />
          <text x="16" y="27" fill="var(--zodiac-accent)" fontSize="7" fontFamily="monospace">
            XII
          </text>
          <text x="132" y="27" fill="var(--color-ds-text-dim)" fontSize="7" fontFamily="monospace">
            3D VAULT
          </text>
        </svg>
      </div>
    ),
  },
  {
    id: "ben10",
    title: "Ben 10 Omnitrix",
    description: "3D Classic Omnitrix watch with twisting alien dial & DNA transformation slates.",
    cta: "DIAL OMNITRIX",
    accent: "#39ff14",
    glowRgba: "rgba(34, 197, 94, 0.22)",
    cardClass:
      "rounded-2xl border border-emerald-500/45 bg-[var(--ben10-panel)] shadow-[0_14px_30px_-10px_rgba(34,197,94,0.25)] hover:border-emerald-500",
    titleClass: "text-sm font-bold text-[var(--ben10-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-[var(--ben10-accent)]",
    icon: <Watch size={15} className="text-[var(--ben10-accent)]" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-emerald-500/25 bg-[var(--ben10-preview)] p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <g className="bento-spin" style={{ transformOrigin: "90px 24px" }}>
            <circle
              cx="90"
              cy="24"
              r="17"
              fill="#111827"
              stroke="#39ff14"
              strokeWidth="2"
              strokeDasharray="6 3"
            />
            <polygon points="80,12 100,12 90,24 100,36 80,36 90,24" fill="#39ff14" opacity="0.9" />
          </g>
          <text x="14" y="27" fill="var(--ben10-accent)" fontSize="7" fontFamily="monospace">
            OS 10
          </text>
          <text x="128" y="27" fill="var(--color-ds-text-dim)" fontSize="7" fontFamily="monospace">
            3D DIAL
          </text>
        </svg>
      </div>
    ),
  },
  {
    id: "gauntlet",
    title: "Infinity Gauntlet",
    description: "Interactive 3D Uru Gauntlet with six Infinity Stones & Snap shockwave.",
    cta: "WIELD GAUNTLET",
    accent: "#facc15",
    glowRgba: "rgba(234, 179, 8, 0.24)",
    cardClass:
      "rounded-2xl border border-yellow-500/45 bg-[var(--gauntlet-panel)] shadow-[0_14px_30px_-10px_rgba(234,179,8,0.28)] hover:border-yellow-400",
    titleClass: "text-sm font-bold text-[var(--gauntlet-ink)]",
    descClass: "text-[11px] leading-relaxed text-ds-text-dim",
    ctaClass: "font-mono text-[11px] font-semibold text-[var(--gauntlet-accent)]",
    icon: <Gem size={15} className="text-[var(--gauntlet-accent)]" />,
    renderPreview: (compact, tall) => (
      <div
        className={`overflow-hidden rounded-lg border border-yellow-500/25 bg-[var(--gauntlet-preview)] p-1 ${
          compact ? "h-10" : tall ? "h-24" : "h-14"
        }`}
      >
        <svg viewBox="0 0 180 48" className="h-full w-full">
          <circle cx="48" cy="24" r="6" fill="#22c55e" className="bento-pulse" style={{ animationDelay: "0s" }} />
          <circle cx="69" cy="18" r="6" fill="#a855f7" className="bento-pulse" style={{ animationDelay: "0.2s" }} />
          <circle cx="90" cy="16" r="6" fill="#3b82f6" className="bento-pulse" style={{ animationDelay: "0.4s" }} />
          <circle cx="111" cy="18" r="6" fill="#ef4444" className="bento-pulse" style={{ animationDelay: "0.6s" }} />
          <circle cx="132" cy="24" r="6" fill="#f97316" className="bento-pulse" style={{ animationDelay: "0.8s" }} />
          <circle cx="90" cy="34" r="7.5" fill="#facc15" className="bento-pulse" style={{ animationDelay: "1s" }} />
        </svg>
      </div>
    ),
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

function createRandomLayout() {
  const desktopBp = MOSAIC_BLUEPRINTS[Math.floor(Math.random() * MOSAIC_BLUEPRINTS.length)]
  const mobileBp =
    MOBILE_MOSAIC_BLUEPRINTS[Math.floor(Math.random() * MOBILE_MOSAIC_BLUEPRINTS.length)]
  const flipH = Math.random() > 0.5
  const flipV = Math.random() > 0.5

  const desktopSlots = desktopBp.map((s) => ({
    c: flipH ? 7 - s.c - s.w + 1 : s.c,
    r: flipV ? 5 - s.r - s.h + 1 : s.r,
    w: s.w,
    h: s.h,
  }))
  const mobileSlots = mobileBp.map((s) => ({
    c: flipH ? 3 - s.c - s.w + 1 : s.c,
    r: flipV ? 10 - s.r - s.h + 1 : s.r,
    w: s.w,
    h: s.h,
  }))

  const cards = shuffleArray(THEME_CARDS)
  return cards.map((card, index) => ({
    card,
    desktopSlot: desktopSlots[index],
    mobileSlot: mobileSlots[index],
    index,
  }))
}

export function VersionSelector({ onSelect, onOpenPalette }: Props) {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState<ThemeId | null>(null)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [layout] = useState(createRandomLayout)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  )
  const gridRef = useRef<HTMLDivElement>(null)
  const spotlightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const activeTheme = useMemo(
    () => THEME_CARDS.find((t) => t.id === hovered) ?? null,
    [hovered]
  )

  function pickRandom() {
    const pick = THEME_CARDS[Math.floor(Math.random() * THEME_CARDS.length)]
    onSelect(pick.id)
  }

  function handleGridMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced || !gridRef.current || !spotlightRef.current) return
    const rect = gridRef.current.getBoundingClientRect()
    spotlightRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`)
    spotlightRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`)
    spotlightRef.current.style.opacity = "1"
  }

  function handleGridMouseLeave() {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0"
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ds-void px-4 py-10 text-ds-text">
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {/* Subtle world-palette tint only when hovering a specific world */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-500"
        style={{
          opacity: activeTheme ? 1 : 0,
          background: activeTheme
            ? `radial-gradient(circle at 50% 28%, ${activeTheme.glowRgba}, transparent 62%)`
            : undefined,
        }}
      />

      {/* Foreground Content */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="ds-fade-group relative z-10 w-full max-w-6xl"
      >
        <div className="text-center">
          <p className="font-mono text-xs text-ds-text-dim">
            <span className="font-semibold text-ds-text">{profile.name}</span> · {profile.title}
          </p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-ds-text sm:text-4xl">
            Choose Your Portfolio Version
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ds-text-dim">
            Thirteen interactive worlds, one portfolio. Share direct{" "}
            <code className="font-mono text-xs text-ds-text">?theme=</code> links or use
            Back/Forward anytime.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-cyan/50 bg-ds-surface px-4 py-2 font-mono text-xs text-cyan transition hover:border-cyan hover:bg-cyan/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:min-h-9 sm:py-1.5"
            >
              <Shuffle size={13} /> Surprise Me
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-ds-border bg-ds-surface px-4 py-2 font-mono text-xs text-ds-text transition hover:border-cyan/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:min-h-9 sm:py-1.5"
            >
              <FileText size={13} /> Quick Resume / PDF
            </button>
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-ds-border bg-ds-surface px-4 py-2 font-mono text-xs text-ds-text-dim transition hover:border-violet-400 hover:text-violet-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:min-h-9 sm:py-1.5"
            >
              <Search size={13} /> Command Palette (Ctrl+K)
            </button>
            <InkThemeToggle className="h-11 w-11 rounded-lg border border-ds-border bg-ds-surface text-ds-text hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:h-9 sm:w-9" />
          </div>
        </div>

        {/* Randomized 6x4 Bento Mosaic Grid */}
        <div
          ref={gridRef}
          onMouseMove={handleGridMouseMove}
          onMouseLeave={handleGridMouseLeave}
          className="bento-mosaic-grid relative mt-8 grid grid-cols-2 auto-rows-[136px] gap-3 md:grid-cols-6 md:auto-rows-[138px] md:gap-3.5"
        >
          {/* Shared Cursor Spotlight */}
          <div
            ref={spotlightRef}
            className="pointer-events-none absolute -inset-4 rounded-3xl opacity-0 transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.07), transparent 70%)",
            }}
          />

          {layout.map(({ card, desktopSlot, mobileSlot, index }) => {
            const slot = isMobile ? mobileSlot : desktopSlot
            const isCompact = slot.w === 1 && slot.h === 1
            const isTall = slot.h === 2
            const slotStyle = {
              "--bento-c": slot.c,
              "--bento-r": slot.r,
              "--bento-w": slot.w,
              "--bento-h": slot.h,
            } as CSSProperties

            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => onSelect(card.id)}
                onMouseEnter={() => setHovered(card.id)}
                onMouseMove={(e) => {
                  if (reduced) return
                  const rect = e.currentTarget.getBoundingClientRect()
                  const x = (e.clientX - rect.left) / rect.width - 0.5
                  const y = (e.clientY - rect.top) / rect.height - 0.5
                  e.currentTarget.style.transform = `perspective(750px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-3px)`
                }}
                onMouseLeave={(e) => {
                  setHovered(null)
                  e.currentTarget.style.transform = ""
                }}
                initial={reduced ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, delay: reduced ? 0 : index * 0.03 }}
                style={slotStyle}
                className={`bento-mosaic-slot group relative flex flex-col justify-between overflow-hidden p-3 text-left whitespace-normal transition-[border-color,box-shadow,opacity,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan md:p-4 ${card.cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0">{card.icon}</span>
                    <h2 className={`truncate ${card.titleClass}`}>{card.title}</h2>
                  </div>
                  <ArrowRight
                    size={13}
                    className="shrink-0 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                    style={{ color: card.accent }}
                  />
                </div>

                <div className="my-auto py-1">
                  {card.renderPreview(isCompact, isTall)}
                </div>

                <div className="flex items-end justify-between gap-2">
                  {!isCompact ? (
                    <p
                      className={`${
                        isMobile && !isTall ? "line-clamp-1" : "line-clamp-2"
                      } ${card.descClass}`}
                    >
                      {card.description}
                    </p>
                  ) : (
                    <span className={`whitespace-nowrap ${card.ctaClass}`}>{card.cta}</span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
