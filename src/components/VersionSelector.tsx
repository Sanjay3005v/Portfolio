import { motion } from "framer-motion"
import { ArrowRight, Gamepad2, GitBranch, Rocket } from "lucide-react"
import { profile } from "../data/profile"

export type ThemeId = "git" | "space" | "arcade"

type ThemeOption = {
  id: ThemeId
  title: string
  badge: string
  description: string
  accent: string
  border: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

const OPTIONS: ThemeOption[] = [
  {
    id: "git",
    title: "Git Commit Graph",
    badge: "git log --graph",
    description:
      "VS Code & terminal aesthetic. Explore every resume section as a live git commit node with diff logs and CLI easter eggs.",
    accent: "#4ec9b0",
    border: "hover:border-accent-teal/80",
    icon: GitBranch,
  },
  {
    id: "space",
    title: "Space Mission Control",
    badge: "STAR-CHART v2.6",
    description:
      "Spacecraft navigation console. Pilot a probe across constellation routes to dock at planets, nebulae, and orbital stations.",
    accent: "#38bdf8",
    border: "hover:border-cyan/80",
    icon: Rocket,
  },
  {
    id: "arcade",
    title: "8-Bit Arcade Quest",
    badge: "WORLD MAP 1-1",
    description:
      "Retro platformer level-select screen. Walk an 8-bit character across worlds, defeat the Boss Level, and toggle CRT mode.",
    accent: "#ffd541",
    border: "hover:border-pixel-gold/80",
    icon: Gamepad2,
  },
]

export function VersionSelector({ onSelect }: { onSelect: (id: ThemeId) => void }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#070b16] px-4 py-12 text-slate-100">
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full opacity-20 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, #38bdf8 0%, #4ec9b0 45%, transparent 75%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-4xl"
      >
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-cyan">
            {profile.name} // {profile.title}
          </p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Choose Your Portfolio Experience
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
            Same resume, projects, and live stats — rendered in three interactive
            worlds. Pick a version below to launch.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {OPTIONS.map((opt, idx) => {
            const Icon = opt.icon
            return (
              <motion.button
                key={opt.id}
                type="button"
                onClick={() => onSelect(opt.id)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.07 }}
                whileHover={{ y: -4 }}
                className={`group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/75 p-5 text-left backdrop-blur transition ${opt.border}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg border"
                      style={{
                        borderColor: `${opt.accent}55`,
                        backgroundColor: `${opt.accent}18`,
                        color: opt.accent,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[10px]"
                      style={{
                        backgroundColor: `${opt.accent}18`,
                        color: opt.accent,
                      }}
                    >
                      {opt.badge}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-semibold text-white">
                    {opt.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {opt.description}
                  </p>
                </div>

                <div
                  className="mt-5 flex items-center gap-1.5 font-mono text-xs font-semibold transition-transform group-hover:translate-x-1"
                  style={{ color: opt.accent }}
                >
                  <span>Launch version</span>
                  <ArrowRight size={14} />
                </div>
              </motion.button>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
