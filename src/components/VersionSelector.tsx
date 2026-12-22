import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowRight,
  Atom,
  Brain,
  FileText,
  Gamepad2,
  GitBranch,
  Monitor,
  Newspaper,
  Rocket,
  Search,
  Shuffle,
  Sparkles,
  TrainFront,
  Zap,
} from "lucide-react"
import { profile } from "../data/profile"
import { ResumeModal } from "./ResumeModal"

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
    ]
    onSelect(all[Math.floor(Math.random() * all.length)])
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060913] px-4 py-12 text-slate-100">
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {/* Reactive Clashing Multi-Theme Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute inset-0 bg-[#1e1e1e] transition-opacity duration-300 ${
            hovered === "git" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(0 0, 26% 0, 14% 100%, 0 100%)" }}
        />
        <div
          className={`absolute inset-0 bg-[#040712] transition-opacity duration-300 ${
            hovered === "space" || hovered === "neural" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(26% 0, 52% 0, 40% 100%, 14% 100%)" }}
        />
        <div
          className={`absolute inset-0 bg-[#0d0f24] transition-opacity duration-300 ${
            hovered === "arcade" || hovered === "metro" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(52% 0, 77% 0, 65% 100%, 40% 100%)" }}
        >
          <div className="crt-scanlines absolute inset-0 opacity-50" />
        </div>
        <div
          className={`absolute inset-0 bg-[#0c041a] transition-opacity duration-300 ${
            hovered === "cyber" || hovered === "os" ? "opacity-100" : hovered ? "opacity-40" : "opacity-85"
          }`}
          style={{ clipPath: "polygon(77% 0, 100% 0, 100% 100%, 65% 100%)" }}
        />

        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <line x1="260" y1="0" x2="140" y2="1000" stroke="#4ec9b0" strokeWidth="2" strokeOpacity="0.55" />
          <line x1="520" y1="0" x2="400" y2="1000" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.55" />
          <line x1="770" y1="0" x2="650" y2="1000" stroke="#ec4899" strokeWidth="2" strokeOpacity="0.55" />
        </svg>

        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/65" />
      </div>

      {/* Foreground Content */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 w-full max-w-6xl"
      >
        <div className="text-center">
          <p className="inline-block rounded-full border border-slate-700/80 bg-slate-950/80 px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-cyan backdrop-blur">
            {profile.name} // {profile.title}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white drop-shadow sm:text-4xl">
            Choose Your Portfolio Version
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Ten interactive worlds, one portfolio. Reloading always brings you
            back here.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan/40 bg-slate-900/85 px-3.5 py-1.5 font-mono text-xs text-cyan backdrop-blur transition hover:border-cyan hover:bg-cyan/15"
            >
              <Shuffle size={13} /> Surprise Me
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/85 px-3.5 py-1.5 font-mono text-xs text-slate-200 backdrop-blur transition hover:border-slate-400"
            >
              <FileText size={13} /> Quick Resume / PDF
            </button>
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/85 px-3.5 py-1.5 font-mono text-xs text-slate-300 backdrop-blur transition hover:border-violet-400 hover:text-violet-300"
            >
              <Search size={13} /> Command Palette (Ctrl+K)
            </button>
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
            className="group flex flex-col justify-between rounded-lg border border-border bg-bg-elevated/95 p-4 text-left font-mono shadow-xl transition hover:border-accent-teal"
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
                  <text x="65" y="32" fill="#808080" fontSize="7">git log --graph</text>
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
            <div className="mt-4 flex items-center justify-between border-t border-border pt-2.5 text-[11px] font-semibold text-accent-teal">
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
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-cyan/40 bg-hud-panel/92 p-4 text-left shadow-xl transition hover:border-cyan"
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
                <h2 className="text-sm font-bold text-white">Space Mission</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Star-chart navigation console with probe trails & Autopilot Tour.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-hud-border pt-2.5 font-mono text-[11px] font-semibold text-cyan">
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
            className="group pixel-box flex flex-col justify-between bg-arcade-panel/95 p-4 text-left transition hover:border-pixel-gold"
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
            <div className="mt-4 flex items-center justify-between border-t-2 border-arcade-border pt-2.5 font-pixel text-[8px] text-pixel-green">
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
            className="group flex flex-col justify-between rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 text-left shadow-xl transition hover:border-violet-400"
          >
            <div>
              <div className="mb-3 flex h-16 items-center gap-2 overflow-hidden rounded-lg border border-slate-800 bg-[#060913] p-2">
                <div className="h-11 w-20 rounded border border-slate-700 bg-slate-900 p-1">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="mt-1.5 h-1.5 w-12 rounded bg-sky-400/50" />
                </div>
                <div className="h-11 w-20 rounded border border-violet-400/40 bg-slate-900 p-1">
                  <div className="h-1.5 w-10 rounded bg-violet-400/60" />
                  <div className="mt-1.5 h-1.5 w-14 rounded bg-slate-700" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-violet-400">
                <Monitor size={15} />
                <h2 className="text-sm font-bold text-white">SanjayOS Desktop</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Draggable app windows, dock, Activity Monitor & zsh terminal.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-[11px] font-semibold text-violet-300">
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
            className="group flex flex-col justify-between rounded-xl border border-violet-500/40 bg-[#0b0e1e]/95 p-4 text-left shadow-xl transition hover:border-violet-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-slate-800 bg-[#060916] p-1">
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
              <div className="flex items-center gap-2 text-violet-300">
                <Brain size={15} />
                <h2 className="text-sm font-bold text-white">AI Neural / RAG</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Knowledge graph with interactive "Ask Sanjay-RAG" Q&A.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-[11px] font-semibold text-violet-300">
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
            className="group flex flex-col justify-between rounded-xl border border-sky-500/35 bg-[#0b1120]/95 p-4 text-left shadow-xl transition hover:border-sky-400"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden rounded border border-slate-800 bg-[#090d16] p-1">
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
                <h2 className="text-sm font-bold text-white">Career Metro</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Subway transit map with color-coded lines & gliding train.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-[11px] font-semibold text-sky-400">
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
            className="group flex flex-col justify-between border border-fuchsia-500/45 bg-[#100622]/95 p-4 text-left shadow-xl transition hover:border-cyan-400"
          >
            <div>
              <div
                className="mb-3 h-16 overflow-hidden border border-fuchsia-500/35 bg-[#080312] p-2"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(236,72,153,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.22) 1px, transparent 1px)",
                  backgroundSize: "14px 14px",
                }}
              >
                <span className="font-mono text-[9px] text-fuchsia-400">BREACH // 0x7F</span>
                <div className="mt-1 h-1.5 w-24 bg-cyan-400/70" />
              </div>
              <div className="flex items-center gap-2 text-fuchsia-400">
                <Zap size={15} />
                <h2 className="font-mono text-sm font-bold text-cyan-300">Cyberpunk HUD</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Synthwave neon grid & Netrunner data-shard breach filter.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-fuchsia-500/30 pt-2.5 font-mono text-[11px] font-semibold text-fuchsia-300">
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
            className="group flex flex-col justify-between border-2 border-[#1c1917] bg-[#faf6ed] p-4 text-left text-[#1c1917] shadow-xl transition hover:border-[#991b1b]"
          >
            <div>
              <div className="mb-3 h-16 overflow-hidden border border-[#1c1917] bg-[#f6f1e7] p-2">
                <p className="border-b border-[#1c1917] text-center font-serif text-[9px] font-black tracking-wider">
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
            <div className="mt-4 flex items-center justify-between border-t border-[#1c1917]/30 pt-2.5 font-mono text-[11px] font-bold text-[#991b1b]">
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
            className="group flex flex-col justify-between rounded-xl border border-amber-400/40 bg-[#050a17]/95 p-4 text-left shadow-xl transition hover:border-emerald-400"
          >
            <div>
              <div className="relative mb-3 h-16 overflow-hidden rounded border border-amber-400/25 bg-[#020a09]">
                <img
                  src="/yggdrasil-tree.jpg"
                  alt="Yggdrasil World Tree"
                  className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center gap-2 text-amber-300">
                <Sparkles size={15} />
                <h2 className="text-sm font-bold text-white">Yggdrasil Tree</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                MCU cosmic World Tree with Bifrost orb &amp; draggable Nine Realms.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-amber-400/20 pt-2.5 font-mono text-[11px] font-semibold text-emerald-300">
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
            className="group flex flex-col justify-between rounded-xl border border-orange-400/40 bg-[#04050b]/95 p-4 text-left shadow-xl transition hover:border-orange-400"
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
                <h2 className="text-sm font-bold text-white">Black Hole Atom</h2>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Fullscreen singularity with revolving electron nodes &amp; top-side HUD.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-orange-400/20 pt-2.5 font-mono text-[11px] font-semibold text-orange-300">
              <span>ENTER HORIZON</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
