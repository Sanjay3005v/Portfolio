import { useState } from "react"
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
  Music,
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
  | "spotify"

type Props = {
  onSelect: (id: ThemeId) => void
  onOpenPalette: () => void
}

export function VersionSelector({ onSelect, onOpenPalette }: Props) {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState<ThemeId | null>(null)
  const [resumeOpen, setResumeOpen] = useState(false)

  function pickRandom() {
    const all: ThemeId[] = [
      "git",
      "space",
      "arcade",
      "os",
      "neural",
      "metro",
      "cyber",
      "news",
      "yggdrasil",
      "blackhole",
      "zodiac",
      "ben10",
      "gauntlet",
      "spotify",
    ]
    onSelect(all[Math.floor(Math.random() * all.length)])
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ds-void px-4 py-12 text-ds-text">
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {/* Reactive Clashing Multi-Theme Background (composited as one group, zero harsh grid hairlines) */}
      <div className="ds-fade-group pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute inset-0 bg-[#1e1e1e] transition-opacity duration-300 ${
            hovered === "git" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(0 0, 26% 0, 14% 100%, 0 100%)" }}
        />
        <div
          className={`absolute inset-0 bg-space-void transition-opacity duration-300 ${
            hovered === "space" || hovered === "neural" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(26% 0, 52% 0, 40% 100%, 14% 100%)" }}
        />
        <div
          className={`absolute inset-0 bg-arcade-bg transition-opacity duration-300 ${
            hovered === "arcade" || hovered === "metro" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(52% 0, 77% 0, 65% 100%, 40% 100%)" }}
        >
          <div className="crt-scanlines absolute inset-0 opacity-45" />
        </div>
        <div
          className={`absolute inset-0 bg-[#0c041a] transition-opacity duration-300 ${
            hovered === "cyber" || hovered === "os" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(77% 0, 100% 0, 100% 100%, 65% 100%)" }}
        />

        <div className="ds-ease-scrim absolute inset-0" />
      </div>

      {/* Foreground Content */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="ds-fade-group relative z-10 w-full max-w-6xl"
      >
        <div className="text-center">
          <p className="inline-block rounded-full border border-ds-border bg-ds-surface/85 px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-cyan backdrop-blur">
            {profile.name} // {profile.title}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ds-text drop-shadow sm:text-4xl">
            Choose Your Portfolio Version
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-ds-text-dim">
            <mark className="ds-highlight bg-cyan/18 text-cyan font-medium">
              Thirteen interactive worlds
            </mark>
            , one portfolio. Share direct `?theme=` links or use Back/Forward anytime.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan/40 bg-ds-surface/90 px-3.5 py-1.5 font-mono text-xs text-cyan shadow-[var(--ds-shadow-cyan)] backdrop-blur transition hover:border-cyan hover:bg-cyan/15"
            >
              <Shuffle size={13} /> Surprise Me
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-ds-border bg-ds-surface/90 px-3.5 py-1.5 font-mono text-xs text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur transition hover:border-cyan/60"
            >
              <FileText size={13} /> Quick Resume / PDF
            </button>
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex items-center gap-1.5 rounded-full border border-ds-border bg-ds-surface/90 px-3.5 py-1.5 font-mono text-xs text-ds-text-dim shadow-[var(--ds-shadow-surface)] backdrop-blur transition hover:border-violet-400 hover:text-violet-400"
            >
              <Search size={13} /> Command Palette (Ctrl+K)
            </button>
            <InkThemeToggle className="h-9 w-9 rounded-full border border-ds-border bg-ds-surface/90 text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur hover:border-cyan hover:text-cyan" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* 1. Git Commit Graph */}
          <motion.button
            type="button"
            onClick={() => onSelect("git")}
            onMouseEnter={() => setHovered("git")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-lg border border-border bg-bg-elevated/95 p-4 text-left font-mono shadow-[0_14px_30px_-10px_rgba(30,45,42,0.75)] transition hover:border-accent-teal"
          >
            <div>
              {/* Mini SVG Live Preview */}
              <div className="mb-3 h-16 overflow-hidden rounded border border-border bg-bg-inset p-2">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <path d="M 24 6 L 24 42 M 24 14 C 55 14, 55 34, 24 34" stroke="#4ec9b0" strokeWidth="2.5" fill="none" />
                  <circle cx="24" cy="14" r="4" fill="#569cd6" />
                  <circle cx="47" cy="24" r="4" fill="#c586c0" />
                  <circle cx="24" cy="34" r="4" fill="#4ec9b0" />
                  <text x="65" y="17" fill="#d4d4d4" fontSize="8">feat: .net-10</text>
                  <text x="65" y="32" fill="#969696" fontSize="7">git log --graph</text>
                </svg>
              </div>
              <div className="flex items-center gap-2 text-accent-teal">
                <GitBranch size={15} />
                <h2 className="text-sm font-bold text-text">Git Commit Graph</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-text-dim">
                VS Code editor & terminal with diffs and CLI easter eggs.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 text-[11px] font-semibold text-accent-teal whitespace-nowrap">
              <span>$ checkout git</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 2. Space Mission Control */}
          <motion.button
            type="button"
            onClick={() => onSelect("space")}
            onMouseEnter={() => setHovered("space")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group relative flex flex-col justify-between whitespace-normal overflow-hidden rounded-xl border border-cyan/40 bg-hud-panel/92 p-4 text-left shadow-[var(--ds-shadow-cyan)] transition hover:border-cyan"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-hud-border bg-space-void p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <path d="M 24 34 Q 90 4 152 24" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
                  <circle cx="24" cy="34" r="6" fill="#38bdf8" />
                  <circle cx="152" cy="24" r="8" fill="#2dd4bf" />
                  <polygon points="94,13 84,9 87,14 84,19" fill="#fbbf24" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-cyan">
                <Rocket size={15} />
                <h2 className="text-sm font-bold text-ds-text">Space Mission</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Star-chart navigation console with probe trails & Autopilot Tour.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-cyan whitespace-nowrap">
              <span>LAUNCH CONSOLE</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 3. 8-Bit Arcade */}
          <motion.button
            type="button"
            onClick={() => onSelect("arcade")}
            onMouseEnter={() => setHovered("arcade")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group pixel-box flex flex-col justify-between whitespace-normal bg-arcade-panel/95 p-4 text-left transition hover:border-pixel-gold"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden border-2 border-arcade-border bg-arcade-inset p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <line x1="25" y1="32" x2="155" y2="32" stroke="#ffd541" strokeWidth="3" strokeDasharray="6 6" />
                  <rect x="18" y="24" width="14" height="14" fill="#4be36f" />
                  <rect x="82" y="20" width="18" height="18" fill="#ff4757" />
                  <rect x="148" y="24" width="14" height="14" fill="#ffd541" />
                  <rect x="52" y="14" width="10" height="12" fill="#2ee6d6" className="pixel-bob" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-pixel-gold">
                <Gamepad2 size={15} />
                <h2 className="font-pixel text-[11px] text-pixel-cream">8-Bit Arcade</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-pixel-dim">
                World map, Boss HP bar, CRT toggle & chiptune SFX.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-pixel text-[8px] text-pixel-green whitespace-nowrap">
              <span>INSERT COIN</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 4. SanjayOS */}
          <motion.button
            type="button"
            onClick={() => onSelect("os")}
            onMouseEnter={() => setHovered("os")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-2xl border border-ds-border bg-ds-surface/92 p-4 text-left shadow-[var(--ds-shadow-violet)] transition hover:border-violet-400"
          >
            <div>
              <div className="mb-3 flex h-16 items-center gap-2 overflow-hidden rounded-lg border border-ds-border bg-ds-void p-2">
                <div className="h-11 w-20 rounded border border-ds-border bg-ds-surface p-1">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="mt-1.5 h-1.5 w-12 rounded bg-sky-400/50" />
                </div>
                <div className="h-11 w-20 rounded border border-violet-400/40 bg-ds-surface p-1">
                  <div className="h-1.5 w-10 rounded bg-violet-400/60" />
                  <div className="mt-1.5 h-1.5 w-14 rounded bg-ds-border" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-violet-400">
                <Monitor size={15} />
                <h2 className="text-sm font-bold text-ds-text">SanjayOS Desktop</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Draggable app windows, dock, Activity Monitor & zsh terminal.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-violet-300 whitespace-nowrap">
              <span>Boot SanjayOS</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 5. AI Neural Graph */}
          <motion.button
            type="button"
            onClick={() => onSelect("neural")}
            onMouseEnter={() => setHovered("neural")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-violet-500/40 bg-[var(--neural-panel)] p-4 text-left shadow-[var(--ds-shadow-violet)] transition hover:border-violet-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-ds-border bg-[#060916] p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <line x1="30" y1="24" x2="90" y2="12" stroke="#a78bfa" strokeWidth="1.5" />
                  <line x1="30" y1="24" x2="90" y2="36" stroke="#2dd4bf" strokeWidth="1.5" />
                  <line x1="90" y1="12" x2="150" y2="24" stroke="#38bdf8" strokeWidth="1.5" />
                  <circle cx="30" cy="24" r="5" fill="#38bdf8" />
                  <circle cx="90" cy="12" r="5" fill="#a78bfa" />
                  <circle cx="90" cy="36" r="5" fill="#2dd4bf" />
                  <circle cx="150" cy="24" r="5" fill="#fbbf24" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-violet-400">
                <Brain size={15} />
                <h2 className="text-sm font-bold text-[var(--neural-ink)]">AI Neural / RAG</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Knowledge graph with interactive "Ask Sanjay-RAG" Q&A.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-violet-300 whitespace-nowrap">
              <span>Query Graph</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 6. Career Metro */}
          <motion.button
            type="button"
            onClick={() => onSelect("metro")}
            onMouseEnter={() => setHovered("metro")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-sky-500/35 bg-ds-surface/95 p-4 text-left shadow-[var(--ds-shadow-cyan)] transition hover:border-sky-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-ds-border bg-ds-inset p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <path d="M 16 28 L 80 28 L 120 14 L 164 14" stroke="#38bdf8" strokeWidth="3.5" fill="none" />
                  <path d="M 16 28 L 65 40 L 145 40" stroke="#fbbf24" strokeWidth="3" fill="none" />
                  <circle cx="16" cy="28" r="4.5" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
                  <circle cx="80" cy="28" r="4.5" fill="#090d16" stroke="#38bdf8" strokeWidth="2" />
                  <circle cx="145" cy="40" r="4.5" fill="#090d16" stroke="#fbbf24" strokeWidth="2" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-sky-400">
                <TrainFront size={15} />
                <h2 className="text-sm font-bold text-ds-text">Career Metro</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Subway transit map with color-coded lines & gliding train.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-sky-400 whitespace-nowrap">
              <span>Board Train</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 7. Cyberpunk Netrunner */}
          <motion.button
            type="button"
            onClick={() => onSelect("cyber")}
            onMouseEnter={() => setHovered("cyber")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal border border-fuchsia-500/45 bg-[var(--cyber-panel)] p-4 text-left shadow-[0_14px_34px_-12px_rgba(217,70,239,0.45)] transition hover:border-cyan-400"
          >
            <div>
              <div
                className="mb-3 h-16 overflow-hidden border border-fuchsia-500/35 bg-[#080312] p-2"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 80% 25%, rgba(0,240,255,0.18), transparent 65%)",
                }}
              >
                <span className="font-mono text-[9px] text-fuchsia-400">BREACH // 0x7F</span>
                <div className="mt-1 h-1.5 w-24 bg-cyan-400/70" />
              </div>
              <div className="flex items-center gap-2 text-fuchsia-400">
                <Zap size={15} />
                <h2 className="font-mono text-sm font-bold text-[var(--cyber-ink)]">Cyberpunk HUD</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                TRON Light Cycle arena & Netrunner data-shard breach filter.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-fuchsia-300 whitespace-nowrap">
              <span>JACK IN</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 8. The Sanjay Times (Newspaper) */}
          <motion.button
            type="button"
            onClick={() => onSelect("news")}
            onMouseEnter={() => setHovered("news")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal border-2 border-[#1c1917] bg-[#faf6ed] p-4 text-left text-[#1c1917] shadow-[var(--ds-shadow-ink)] transition hover:border-[#991b1b]"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden border border-[#1c1917] bg-[#f6f1e7] p-2">
                <p className="text-center font-serif text-[9px] font-black tracking-wider">
                  THE SANJAY TIMES
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <div className="h-6 bg-[#1c1917]/15" />
                  <div className="space-y-1">
                    <div className="h-1.5 w-full bg-[#1c1917]/30" />
                    <div className="h-1.5 w-4/5 bg-[#1c1917]/20" />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[#991b1b]">
                <Newspaper size={15} />
                <h2 className="font-serif text-sm font-extrabold text-[#1c1917]">
                  The Sanjay Times
                </h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#44403c]">
                Classic broadsheet newspaper with lead feature, box scores &amp; classifieds.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-bold text-[#991b1b] whitespace-nowrap">
              <span>READ EDITION</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 9. Yggdrasil World Tree */}
          <motion.button
            type="button"
            onClick={() => onSelect("yggdrasil")}
            onMouseEnter={() => setHovered("yggdrasil")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-emerald-400/40 bg-[var(--ygg-panel)] p-4 text-left shadow-[var(--ds-shadow-emerald)] transition hover:border-emerald-400"
          >
            <div>
              <div className="relative mb-3 h-16 overflow-hidden rounded border border-emerald-400/25 bg-[#020a09]">
                <img
                  src="/yggdrasil-tree.jpg"
                  alt="Yggdrasil World Tree"
                  className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center gap-2 text-emerald-500">
                <Sparkles size={15} />
                <h2 className="text-sm font-bold text-[var(--ygg-ink)]">Yggdrasil Tree</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Fullscreen MCU cosmic World Tree with Bifrost orb &amp; Nine Realms.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-emerald-300 whitespace-nowrap">
              <span>OPEN BIFROST</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 10. Black Hole Atom */}
          <motion.button
            type="button"
            onClick={() => onSelect("blackhole")}
            onMouseEnter={() => setHovered("blackhole")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-orange-400/40 bg-[var(--bh-panel)] p-4 text-left shadow-[var(--ds-shadow-orange)] transition hover:border-orange-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-orange-400/25 bg-[#020308] p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <ellipse cx="90" cy="24" rx="58" ry="14" transform="rotate(-20 90 24)" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.6" />
                  <ellipse cx="90" cy="24" rx="58" ry="14" transform="rotate(20 90 24)" fill="none" stroke="#fb923c" strokeWidth="1" opacity="0.6" />
                  <circle cx="90" cy="24" r="9" fill="#000000" stroke="#fb923c" strokeWidth="2" />
                  <circle cx="42" cy="36" r="3" fill="#38bdf8" />
                  <circle cx="138" cy="14" r="3" fill="#fb923c" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-orange-400">
                <Atom size={15} />
                <h2 className="text-sm font-bold text-[var(--bh-ink)]">Black Hole Atom</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Fullscreen singularity with revolving electron nodes &amp; top-side HUD.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-orange-300 whitespace-nowrap">
              <span>ENTER HORIZON</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 11. Zodiac Vault (3D) */}
          <motion.button
            type="button"
            onClick={() => onSelect("zodiac")}
            onMouseEnter={() => setHovered("zodiac")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-amber-500/40 bg-[var(--zodiac-panel)] p-4 text-left shadow-[0_14px_30px_-10px_rgba(245,158,11,0.28)] transition hover:border-amber-500"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-amber-500/25 bg-[var(--zodiac-preview)] p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <polygon points="90,5 110,16 110,32 90,43 70,32 70,16" fill="#1b1f2a" stroke="#f59e0b" strokeWidth="1.8" />
                  <circle cx="90" cy="24" r="9" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
                  <circle cx="90" cy="24" r="3" fill="#f59e0b" />
                  <text x="16" y="27" fill="var(--zodiac-accent)" fontSize="7" fontFamily="monospace">XII</text>
                  <text x="132" y="27" fill="var(--color-ds-text-dim)" fontSize="7" fontFamily="monospace">3D VAULT</text>
                </svg>
              </div>
              <div className="flex items-center gap-2 text-[var(--zodiac-accent)]">
                <Shield size={15} />
                <h2 className="text-sm font-bold text-[var(--zodiac-ink)]">Zodiac Vault</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                3D Jackie Chan Adventures talismans vault with interactive powers &amp; scrolls.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-[var(--zodiac-accent)] whitespace-nowrap">
              <span>OPEN VAULT</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 12. Ben 10 Omnitrix (3D) */}
          <motion.button
            type="button"
            onClick={() => onSelect("ben10")}
            onMouseEnter={() => setHovered("ben10")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-emerald-500/45 bg-[var(--ben10-panel)] p-4 text-left shadow-[0_14px_30px_-10px_rgba(34,197,94,0.25)] transition hover:border-emerald-500"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-emerald-500/25 bg-[var(--ben10-preview)] p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <circle cx="90" cy="24" r="17" fill="#111827" stroke="#39ff14" strokeWidth="2" />
                  <polygon points="80,12 100,12 90,24 100,36 80,36 90,24" fill="#39ff14" opacity="0.9" />
                  <text x="14" y="27" fill="var(--ben10-accent)" fontSize="7" fontFamily="monospace">OS 10</text>
                  <text x="128" y="27" fill="var(--color-ds-text-dim)" fontSize="7" fontFamily="monospace">3D DIAL</text>
                </svg>
              </div>
              <div className="flex items-center gap-2 text-[var(--ben10-accent)]">
                <Watch size={15} />
                <h2 className="text-sm font-bold text-[var(--ben10-ink)]">Ben 10 Omnitrix</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                3D Classic Omnitrix watch with twisting alien dial &amp; DNA transformation slates.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-[var(--ben10-accent)] whitespace-nowrap">
              <span>DIAL OMNITRIX</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 13. Infinity Gauntlet (3D) */}
          <motion.button
            type="button"
            onClick={() => onSelect("gauntlet")}
            onMouseEnter={() => setHovered("gauntlet")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-yellow-500/45 bg-[var(--gauntlet-panel)] p-4 text-left shadow-[0_14px_30px_-10px_rgba(234,179,8,0.28)] transition hover:border-yellow-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-yellow-500/25 bg-[var(--gauntlet-preview)] p-1">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <circle cx="48" cy="24" r="6" fill="#22c55e" />
                  <circle cx="69" cy="18" r="6" fill="#a855f7" />
                  <circle cx="90" cy="16" r="6" fill="#3b82f6" />
                  <circle cx="111" cy="18" r="6" fill="#ef4444" />
                  <circle cx="132" cy="24" r="6" fill="#f97316" />
                  <circle cx="90" cy="34" r="7.5" fill="#facc15" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-[var(--gauntlet-accent)]">
                <Gem size={15} />
                <h2 className="text-sm font-bold text-[var(--gauntlet-ink)]">Infinity Gauntlet</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ds-text-dim">
                Interactive 3D Uru Gauntlet with six Infinity Stones &amp; Snap shockwave.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-[var(--gauntlet-accent)] whitespace-nowrap">
              <span>WIELD GAUNTLET</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* 14. Spotify Web Player */}
          <motion.button
            type="button"
            onClick={() => onSelect("spotify")}
            onMouseEnter={() => setHovered("spotify")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -4 }}
            className="group flex flex-col justify-between whitespace-normal rounded-xl border border-[#1db954]/45 bg-[#121212] p-4 text-left shadow-[0_14px_30px_-10px_rgba(29,185,84,0.28)] transition hover:border-[#1ed760]"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-white/10 bg-black p-2">
                <svg viewBox="0 0 180 48" className="h-full w-full">
                  <rect x="6" y="4" width="38" height="40" rx="4" fill="#181818" />
                  <rect x="50" y="4" width="124" height="40" rx="4" fill="#181818" />
                  <circle cx="25" cy="24" r="10" fill="#1ed760" />
                  <rect x="60" y="12" width="60" height="6" rx="3" fill="#ffffff" />
                  <rect x="60" y="24" width="90" height="4" rx="2" fill="#b3b3b3" />
                  <rect x="60" y="32" width="42" height="4" rx="2" fill="#1ed760" />
                </svg>
              </div>
              <div className="flex items-center gap-2 text-[#1ed760]">
                <Music size={15} />
                <h2 className="text-sm font-bold text-white">Spotify Web Player</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#b3b3b3]">
                Desktop &amp; Mobile Spotify UI with playlists for projects, skills &amp; live player.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between pt-2.5 font-mono text-[11px] font-semibold text-[#1ed760] whitespace-nowrap">
              <span>PLAY PORTFOLIO</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
