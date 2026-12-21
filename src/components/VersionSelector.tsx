import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Gamepad2, GitBranch, Rocket } from "lucide-react"
import { profile } from "../data/profile"

export type ThemeId = "git" | "space" | "arcade"

export function VersionSelector({ onSelect }: { onSelect: (id: ThemeId) => void }) {
  const reduced = useReducedMotion()

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070b16] px-4 py-12 text-slate-100">
      {/* Clashing Tri-Theme Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Zone 1: Git Graph (left diagonal) */}
        <div
          className="absolute inset-0 bg-[#1e1e1e]"
          style={{ clipPath: "polygon(0 0, 42% 0, 28% 100%, 0 100%)" }}
        >
          <svg
            viewBox="0 0 400 800"
            className="h-full w-full opacity-35"
            preserveAspectRatio="none"
          >
            <path
              d="M 80 0 L 80 800 M 80 180 C 160 220, 160 320, 80 380 M 80 460 C 180 510, 180 620, 80 680"
              stroke="#4ec9b0"
              strokeWidth="3"
              fill="none"
            />
            <circle cx="80" cy="180" r="7" fill="#569cd6" />
            <circle cx="140" cy="275" r="6" fill="#c586c0" />
            <circle cx="80" cy="380" r="7" fill="#4ec9b0" />
            <circle cx="155" cy="565" r="6" fill="#dcdcaa" />
          </svg>
        </div>

        {/* Zone 2: Space Mission Control (center diagonal) */}
        <div
          className="absolute inset-0 bg-[#040712]"
          style={{ clipPath: "polygon(42% 0, 74% 0, 58% 100%, 28% 100%)" }}
        >
          <div
            className="absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full opacity-30 blur-[90px]"
            style={{ background: "radial-gradient(circle, #38bdf8 0%, transparent 70%)" }}
          />
          <svg viewBox="0 0 400 800" className="h-full w-full opacity-45">
            <circle cx="200" cy="380" r="140" stroke="#1e3a5f" strokeDasharray="4 6" fill="none" />
            <circle cx="200" cy="380" r="220" stroke="#38bdf8" strokeOpacity="0.25" fill="none" />
            <circle cx="120" cy="140" r="2" fill="#e2e8f0" />
            <circle cx="260" cy="210" r="2.5" fill="#38bdf8" />
            <circle cx="170" cy="540" r="2" fill="#2dd4bf" />
            <circle cx="280" cy="640" r="2" fill="#e2e8f0" />
          </svg>
        </div>

        {/* Zone 3: 8-Bit Arcade (right diagonal) */}
        <div
          className="absolute inset-0 bg-[#0d0f24]"
          style={{ clipPath: "polygon(74% 0, 100% 0, 100% 100%, 58% 100%)" }}
        >
          <div className="crt-scanlines absolute inset-0 opacity-60" />
          <div
            className="absolute bottom-0 right-0 h-32 w-full opacity-45"
            style={{
              background:
                "repeating-linear-gradient(90deg, #151938 0px, #151938 32px, #1b2048 32px, #1b2048 64px)",
              clipPath:
                "polygon(0% 100%, 0% 55%, 18% 55%, 18% 25%, 36% 25%, 36% 60%, 58% 60%, 58% 15%, 78% 15%, 78% 48%, 100% 48%, 100% 100%)",
            }}
          />
          <span className="absolute right-16 top-24 h-2 w-2 bg-[#ffd541]" />
          <span className="absolute right-36 top-44 h-1.5 w-1.5 bg-[#ff4757]" />
          <span className="absolute right-24 top-64 h-2 w-2 bg-[#2ee6d6]" />
        </div>

        {/* Glowing clash seams between the three themes */}
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <line
            x1="420"
            y1="0"
            x2="280"
            y2="1000"
            stroke="#4ec9b0"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <line
            x1="740"
            y1="0"
            x2="580"
            y2="1000"
            stroke="#ffd541"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
        </svg>

        {/* Soft readability vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/55" />
      </div>

      {/* Foreground Content */}
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-5xl"
      >
        <div className="text-center">
          <p className="inline-block rounded-full border border-slate-700/80 bg-slate-950/75 px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-cyan backdrop-blur">
            {profile.name} // {profile.title}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white drop-shadow sm:text-4xl">
            Choose Your Portfolio Version
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-slate-300">
            Three colliding worlds, one portfolio. Pick a theme below to enter —
            reloading the page always brings you back here.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Git Commit Graph (VS Code / Terminal Theme) */}
          <motion.button
            type="button"
            onClick={() => onSelect("git")}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group flex flex-col justify-between rounded-lg border border-border bg-bg-elevated/95 p-5 text-left font-mono shadow-2xl transition hover:border-accent-teal"
          >
            <div>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2 text-accent-teal">
                  <GitBranch size={18} />
                  <span className="text-xs font-semibold">main.tsx</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-red/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-yellow/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent-green/80" />
                </div>
              </div>

              <p className="mt-3 text-[11px] text-accent-green">
                // git log --graph --all
              </p>
              <h2 className="mt-1 text-lg font-bold text-text">
                Git Commit Graph
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-text-dim">
                VS Code editor & terminal aesthetic. Browse commits, code diffs,
                and CLI easter eggs.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold text-accent-teal">
              <span>$ checkout git-graph</span>
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </motion.button>

          {/* Card 2: Space Mission Control (HUD Star-Chart Theme) */}
          <motion.button
            type="button"
            onClick={() => onSelect("space")}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-cyan/40 bg-hud-panel/92 p-5 text-left shadow-[0_0_30px_rgba(56,189,248,0.16)] backdrop-blur-md transition hover:border-cyan"
          >
            <div className="hud-scanlines pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-cyan" />
            <span className="pointer-events-none absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-cyan" />
            <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-cyan" />
            <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-cyan" />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan/40 bg-cyan/10 text-cyan">
                  <Rocket size={18} />
                </div>
                <span className="rounded border border-cyan/35 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
                  STAR-CHART v2.6
                </span>
              </div>

              <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-teal">
                SECTOR 01 // SOL-PRIME
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">
                Space Mission Control
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Spacecraft navigation console. Fly a probe along bezier star
                routes and dock at planets.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex items-center justify-between border-t border-hud-border pt-3 font-mono text-xs font-semibold text-cyan">
              <span>LAUNCH NAV-CONSOLE</span>
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </motion.button>

          {/* Card 3: 8-Bit Arcade Quest (Retro Pixel Theme) */}
          <motion.button
            type="button"
            onClick={() => onSelect("arcade")}
            whileHover={reduced ? undefined : { y: -5 }}
            className="group pixel-box flex flex-col justify-between bg-arcade-panel/95 p-5 text-left transition hover:border-pixel-gold"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
                  <Gamepad2 size={18} />
                </div>
                <span className="border border-pixel-red bg-pixel-red/15 px-2 py-0.5 font-pixel text-[8px] text-pixel-red">
                  WORLD 1-1
                </span>
              </div>

              <p className="mt-3 font-pixel text-[9px] text-pixel-gold">
                PRESS START
              </p>
              <h2 className="mt-1.5 font-pixel text-sm leading-snug text-pixel-cream">
                8-Bit Arcade Quest
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-pixel-dim">
                Classic platformer world map. Walk your pixel hero, battle the
                Boss Level, and toggle CRT mode.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t-2 border-arcade-border pt-3 font-pixel text-[9px] text-pixel-green">
              <span>INSERT COIN</span>
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
