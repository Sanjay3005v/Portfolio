import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowRight,
  FileText,
  Gamepad2,
  GitBranch,
  Monitor,
  Rocket,
  Shuffle,
} from "lucide-react"
import { profile } from "../data/profile"
import { ResumeModal } from "./ResumeModal"

export type ThemeId = "git" | "space" | "arcade" | "os"

export function VersionSelector({ onSelect }: { onSelect: (id: ThemeId) => void }) {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState<ThemeId | null>(null)
  const [resumeOpen, setResumeOpen] = useState(false)

  function pickRandom() {
    const all: ThemeId[] = ["git", "space", "arcade", "os"]
    const choice = all[Math.floor(Math.random() * all.length)]
    onSelect(choice)
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060913] px-4 py-12 text-slate-100">
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {/* Clashing Quad-Theme Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Zone 1: Git Graph */}
        <div
          className={`absolute inset-0 bg-[#1e1e1e] transition-opacity duration-300 ${
            hovered === "git" ? "opacity-100" : hovered ? "opacity-45" : "opacity-90"
          }`}
          style={{ clipPath: "polygon(0 0, 29% 0, 19% 100%, 0 100%)" }}
        >
          <svg viewBox="0 0 300 800" className="h-full w-full opacity-40" preserveAspectRatio="none">
            <path
              d="M 65 0 L 65 800 M 65 200 C 130 240, 130 330, 65 390 M 65 490 C 145 530, 145 630, 65 690"
              stroke="#4ec9b0"
              strokeWidth="3"
              fill="none"
            />
            <circle cx="65" cy="200" r="7" fill="#569cd6" />
            <circle cx="115" cy="290" r="6" fill="#c586c0" />
            <circle cx="65" cy="390" r="7" fill="#4ec9b0" />
          </svg>
        </div>

        {/* Zone 2: Space Mission Control */}
        <div
          className={`absolute inset-0 bg-[#040712] transition-opacity duration-300 ${
            hovered === "space" ? "opacity-100" : hovered ? "opacity-45" : "opacity-90"
          }`}
          style={{ clipPath: "polygon(29% 0, 56% 0, 44% 100%, 19% 100%)" }}
        >
          <div
            className="absolute left-1/3 top-1/3 h-72 w-72 rounded-full opacity-30 blur-[85px]"
            style={{ background: "radial-gradient(circle, #38bdf8 0%, transparent 70%)" }}
          />
          <svg viewBox="0 0 300 800" className="h-full w-full opacity-45">
            <circle cx="155" cy="370" r="115" stroke="#1e3a5f" strokeDasharray="4 6" fill="none" />
            <circle cx="155" cy="370" r="180" stroke="#38bdf8" strokeOpacity="0.25" fill="none" />
            <circle cx="95" cy="140" r="2" fill="#e2e8f0" />
            <circle cx="205" cy="220" r="2.5" fill="#38bdf8" />
            <circle cx="135" cy="560" r="2" fill="#2dd4bf" />
          </svg>
        </div>

        {/* Zone 3: 8-Bit Arcade */}
        <div
          className={`absolute inset-0 bg-[#0d0f24] transition-opacity duration-300 ${
            hovered === "arcade" ? "opacity-100" : hovered ? "opacity-45" : "opacity-90"
          }`}
          style={{ clipPath: "polygon(56% 0, 81% 0, 69% 100%, 44% 100%)" }}
        >
          <div className="crt-scanlines absolute inset-0 opacity-60" />
          <span className="absolute left-[58%] top-28 h-2 w-2 bg-[#ffd541]" />
          <span className="absolute left-[66%] top-52 h-2 w-2 bg-[#ff4757]" />
          <span className="absolute left-[52%] top-72 h-2 w-2 bg-[#2ee6d6]" />
        </div>

        {/* Zone 4: SanjayOS */}
        <div
          className={`absolute inset-0 bg-[#070b18] transition-opacity duration-300 ${
            hovered === "os" ? "opacity-100" : hovered ? "opacity-45" : "opacity-90"
          }`}
          style={{ clipPath: "polygon(81% 0, 100% 0, 100% 100%, 69% 100%)" }}
        >
          <div
            className="absolute right-8 top-1/4 h-72 w-72 rounded-full opacity-25 blur-[90px]"
            style={{ background: "radial-gradient(circle, #a78bfa 0%, transparent 70%)" }}
          />
          <div className="absolute right-10 top-32 h-28 w-40 rounded-lg border border-slate-700/60 bg-slate-900/40" />
          <div className="absolute right-20 top-48 h-28 w-40 rounded-lg border border-sky-400/30 bg-slate-900/50" />
        </div>

        {/* Glowing clash seams */}
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <line x1="290" y1="0" x2="190" y2="1000" stroke="#4ec9b0" strokeWidth="2" strokeOpacity="0.6" />
          <line x1="560" y1="0" x2="440" y2="1000" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.6" />
          <line x1="810" y1="0" x2="690" y2="1000" stroke="#ffd541" strokeWidth="2" strokeOpacity="0.6" />
        </svg>

        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/60" />
      </div>

      {/* Foreground Content */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-6xl"
      >
        <div className="text-center">
          <p className="inline-block rounded-full border border-slate-700/80 bg-slate-950/80 px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-cyan backdrop-blur">
            {profile.name} // {profile.title}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white drop-shadow sm:text-4xl">
            Choose Your Portfolio Version
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-300">
            Four colliding worlds, one portfolio. Pick a theme below to enter —
            reloading always brings you back here.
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
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Git Commit Graph */}
          <motion.button
            type="button"
            onClick={() => onSelect("git")}
            onMouseEnter={() => setHovered("git")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group flex flex-col justify-between rounded-lg border border-border bg-bg-elevated/95 p-5 text-left font-mono shadow-2xl transition hover:border-accent-teal"
          >
            <div>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2 text-accent-teal">
                  <GitBranch size={17} />
                  <span className="text-xs font-semibold">main.tsx</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-red/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-yellow/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-green/80" />
                </div>
              </div>
              <p className="mt-3 text-[11px] text-accent-green">// git log --graph</p>
              <h2 className="mt-1 text-base font-bold text-text">Git Commit Graph</h2>
              <p className="mt-2 text-xs leading-relaxed text-text-dim">
                VS Code & terminal aesthetic with commit diffs and CLI easter eggs.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold text-accent-teal">
              <span>$ checkout git</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* Card 2: Space Mission Control */}
          <motion.button
            type="button"
            onClick={() => onSelect("space")}
            onMouseEnter={() => setHovered("space")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-cyan/40 bg-hud-panel/92 p-5 text-left shadow-[0_0_28px_rgba(56,189,248,0.16)] backdrop-blur-md transition hover:border-cyan"
          >
            <div className="hud-scanlines pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-cyan" />
            <span className="pointer-events-none absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-cyan" />
            <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-cyan" />
            <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-cyan" />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan/40 bg-cyan/10 text-cyan">
                  <Rocket size={17} />
                </div>
                <span className="rounded border border-cyan/35 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
                  STAR-CHART
                </span>
              </div>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-teal">
                SECTOR 01 // SOL
              </p>
              <h2 className="mt-1 text-base font-bold text-white">Space Mission</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Fly a probe across constellation routes, plus Autopilot Tour mode.
              </p>
            </div>
            <div className="relative z-10 mt-5 flex items-center justify-between border-t border-hud-border pt-3 font-mono text-xs font-semibold text-cyan">
              <span>LAUNCH CONSOLE</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* Card 3: 8-Bit Arcade Quest */}
          <motion.button
            type="button"
            onClick={() => onSelect("arcade")}
            onMouseEnter={() => setHovered("arcade")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group pixel-box flex flex-col justify-between bg-arcade-panel/95 p-5 text-left transition hover:border-pixel-gold"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
                  <Gamepad2 size={17} />
                </div>
                <span className="border border-pixel-red bg-pixel-red/15 px-2 py-0.5 font-pixel text-[8px] text-pixel-red">
                  WORLD 1-1
                </span>
              </div>
              <p className="mt-3 font-pixel text-[9px] text-pixel-gold">PRESS START</p>
              <h2 className="mt-1.5 font-pixel text-xs leading-snug text-pixel-cream">
                8-Bit Arcade
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-pixel-dim">
                Platformer world map, Boss HP battle, CRT toggle & chiptune SFX.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t-2 border-arcade-border pt-3 font-pixel text-[9px] text-pixel-green">
              <span>INSERT COIN</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>

          {/* Card 4: SanjayOS Desktop */}
          <motion.button
            type="button"
            onClick={() => onSelect("os")}
            onMouseEnter={() => setHovered("os")}
            onMouseLeave={() => setHovered(null)}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group flex flex-col justify-between rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 text-left shadow-2xl backdrop-blur-xl transition hover:border-violet-400"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-400/15 text-violet-400">
                  <Monitor size={17} />
                </div>
                <span className="rounded-full border border-violet-400/35 bg-violet-400/10 px-2 py-0.5 font-mono text-[10px] text-violet-300">
                  DESKTOP OS
                </span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-sky-400">SanjayOS v2.6</p>
              <h2 className="mt-1 text-base font-bold text-white">SanjayOS Desktop</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Draggable app windows, dock, Activity Monitor, and zsh terminal.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3 font-mono text-xs font-semibold text-violet-300">
              <span>Boot SanjayOS</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
