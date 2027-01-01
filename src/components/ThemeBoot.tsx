import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Atom, Brain, Disc, Monitor, Newspaper, Sparkles, TrainFront } from "lucide-react"
import { usePortfolioConfig } from "../data/portfolioStore"

export type BootVariant = "os" | "neural" | "metro" | "cyber" | "news" | "yggdrasil" | "blackhole"

const CONFIG: Record<
  BootVariant,
  {
    title: string
    subtitle: string
    lines: string[]
    bg: string
    card: string
    accent: string
    ringColor: string
    barGradient: string
    text: string
    icon: React.ComponentType<{ size?: number }>
  }
> = {
  os: {
    title: "SanjayOS v2.6",
    subtitle: "KERNEL & WINDOW MANAGER",
    lines: [
      "Mounting desktop volume /Users/sanjay-v...",
      "Starting Window Manager & Dock services [OK]",
      "Loading 9 portfolio apps & Activity Monitor [OK]",
    ],
    bg: "bg-[#060913]",
    card: "rounded-2xl border border-ds-border bg-ds-surface/95 shadow-[var(--ds-shadow-surface)]",
    accent: "text-sky-400",
    ringColor: "#38bdf8",
    barGradient: "linear-gradient(90deg, #0284c7 0%, #38bdf8 60%, #7dd3fc 100%)",
    text: "text-slate-200",
    icon: Monitor,
  },
  neural: {
    title: "SANJAY-RAG // VECTOR CORE",
    subtitle: "SEMANTIC RETRIEVAL ENGINE",
    lines: [
      "Awakening 8 high-dimensional resume vectors...",
      "Calibrating Multi-LLM fallback & cosine index [OK]",
      "Neural Copilot synchronized — ready for queries [OK]",
    ],
    bg: "bg-[#060312]",
    card: "rounded-2xl border border-purple-500/45 bg-[#0d0720]/95 shadow-[0_0_65px_rgba(168,85,247,0.3)]",
    accent: "text-purple-300",
    ringColor: "#c084fc",
    barGradient:
      "linear-gradient(90deg, #9333ea 0%, #a855f7 28%, #d946ef 56%, #7dd3fc 84%, #38bdf8 100%)",
    text: "text-slate-100",
    icon: Brain,
  },
  metro: {
    title: "SANJAY METRO TRANSIT",
    subtitle: "CENTRAL DISPATCH CONTROL",
    lines: [
      "Energizing Backend, Frontend, AI & Express rails...",
      "All 8 stations locked — signals GREEN [OK]",
      "Express train departing Central Bio [OK]",
    ],
    bg: "bg-[#f3f1ea]",
    card: "rounded-2xl border-2 border-slate-900 bg-white shadow-[10px_10px_0_rgba(15,23,42,0.88)]",
    accent: "text-[#0066cc]",
    ringColor: "#0066cc",
    barGradient: "linear-gradient(90deg, #004ea8 0%, #0066cc 60%, #38bdf8 100%)",
    text: "text-slate-900",
    icon: TrainFront,
  },
  cyber: {
    title: "TRON GRID // ARENA BOOT",
    subtitle: "LIGHT CYCLE PROTOCOL",
    lines: [
      "Decompiling orthogonal neon grid sectors...",
      "Charging Identity Disc & Light Cycle ribbons [OK]",
      "Entering the Grid — welcome, User [OK]",
    ],
    bg: "bg-[#05010d]",
    card: "border-2 border-[#00f0ff] bg-[#0b021a]/95 shadow-[0_0_60px_rgba(0,240,255,0.3)]",
    accent: "text-[#00f0ff]",
    ringColor: "#fcee0a",
    barGradient:
      "linear-gradient(90deg, #00f0ff 0%, #38f7b8 25%, #fcee0a 52%, #ff5277 78%, #ff007f 100%)",
    text: "text-slate-100",
    icon: Disc,
  },
  news: {
    title: "THE SANJAY TIMES",
    subtitle: "MORNING PRINTING PRESS",
    lines: [
      "Typesetting Vol. XXVI Special Engineering Edition...",
      "Inking Broadsheet Spread & Wire Dispatches [OK]",
      "Hot off the press — ready to read [OK]",
    ],
    bg: "bg-[#f6f1e7]",
    card: "border-2 border-[#1c1917] bg-[#faf6ed] shadow-[8px_8px_0_rgba(28,25,23,0.88)]",
    accent: "text-[#991b1b]",
    ringColor: "#991b1b",
    barGradient: "linear-gradient(90deg, #7f1d1d 0%, #991b1b 60%, #dc2626 100%)",
    text: "text-[#1c1917]",
    icon: Newspaper,
  },
  yggdrasil: {
    title: "YGGDRASIL // WORLD TREE",
    subtitle: "COSMIC BIFROST ALIGNMENT",
    lines: [
      "Weaving emerald timeline roots into the void...",
      "Igniting violet nebula canopy & starlight sap [OK]",
      "Realms aligned — stepping onto the World Tree [OK]",
    ],
    bg: "bg-[#020a09]",
    card: "rounded-2xl border border-emerald-400/45 bg-[#051412]/95 shadow-[0_0_65px_rgba(16,185,129,0.28)]",
    accent: "text-emerald-300",
    ringColor: "#34d399",
    barGradient:
      "linear-gradient(90deg, #10b981 0%, #2dd4bf 32%, #5eead4 58%, #a78bfa 84%, #c084fc 100%)",
    text: "text-slate-100",
    icon: Sparkles,
  },
  blackhole: {
    title: "SINGULARITY // EVENT HORIZON",
    subtitle: "GRAVITATIONAL COLLAPSE",
    lines: [
      "Compressing spacetime into the singularity...",
      "Igniting superheated accretion disk & photon ring [OK]",
      "Atomic electron shells stabilized — enter orbit [OK]",
    ],
    bg: "bg-[#020308]",
    card: "rounded-2xl border border-orange-400/50 bg-[#060711]/95 shadow-[0_0_80px_rgba(251,146,60,0.32)]",
    accent: "text-orange-400",
    ringColor: "#fb923c",
    barGradient:
      "linear-gradient(90deg, #fcd34d 0%, #fbbf24 26%, #fb923c 55%, #f97316 78%, #38bdf8 100%)",
    text: "text-slate-100",
    icon: Atom,
  },
}

export function ThemeBoot({
  variant,
  onDone,
}: {
  variant: BootVariant
  onDone: () => void
}) {
  const { config } = usePortfolioConfig()
  const ownerName = config.profile.name
  const firstName = ownerName.split(/\s+/)[0] || ownerName
  const upperName = ownerName.toUpperCase()
  const slugName = ownerName.toLowerCase().replace(/\s+/g, "-")

  const reduced = useReducedMotion()
  const c = CONFIG[variant]
  const resolvedTitle =
    variant === "os"
      ? `${firstName}OS v2.6`
      : variant === "neural"
        ? `${upperName}-RAG // VECTOR CORE`
        : variant === "metro"
          ? `${upperName} METRO TRANSIT`
          : variant === "news"
            ? `THE ${upperName} TIMES`
            : c.title
  const resolvedLines =
    variant === "os"
      ? c.lines.map((l) => l.replace("sanjay-v", slugName))
      : c.lines

  const Icon = c.icon
  const [progress, setProgress] = useState(reduced ? 100 : 24)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(() => onDoneRef.current(), 200)
      return () => clearTimeout(t)
    }

    const iv = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(iv)
          return 100
        }
        return Math.min(100, p + 15)
      })
    }, 95)

    const finish = setTimeout(() => onDoneRef.current(), 780)

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        onDoneRef.current()
      }
    }
    window.addEventListener("keydown", onKey)

    return () => {
      clearInterval(iv)
      clearTimeout(finish)
      window.removeEventListener("keydown", onKey)
    }
  }, [reduced])

  const isDramatic = variant !== "os" && variant !== "news"

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className={`ds-fade-group fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 ${c.bg}`}
    >
      {/* Compositor-only radial aura (eased multi-stop gradient, zero heavy blur repaints) */}
      {isDramatic && !reduced && (
        <motion.div
          animate={{ scale: [0.92, 1.15, 0.92], opacity: [0.24, 0.48, 0.24] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute h-[580px] w-[580px] rounded-full will-change-transform"
          style={{
            background: `radial-gradient(circle, ${c.ringColor}66 0%, ${c.ringColor}2e 26%, ${c.ringColor}0f 52%, transparent 72%)`,
          }}
        />
      )}

      <div className={`relative z-10 w-full max-w-md p-6 ${c.card}`}>
        {/* Dramatic animated orbital / pulse emblem */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              {isDramatic && !reduced && (
                <>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed opacity-75"
                    style={{ borderColor: c.ringColor }}
                  />
                  <motion.span
                    animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
                    transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut" }}
                    className="absolute inset-1 rounded-full border"
                    style={{ borderColor: c.ringColor }}
                  />
                </>
              )}
              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-current ${c.accent}`}
                style={variant === "blackhole" ? { backgroundColor: "#000000" } : undefined}
              >
                <Icon size={20} />
              </div>
            </div>

            <div>
              <p className={`font-mono text-[10px] font-bold uppercase tracking-widest ${c.accent}`}>
                {c.subtitle}
              </p>
              <h2 className={`text-base font-bold ${c.text}`}>{resolvedTitle}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDoneRef.current()}
            className={`min-h-11 cursor-pointer rounded border border-current px-3 py-1 font-mono text-[10px] font-bold opacity-85 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-current sm:min-h-0 ${c.accent}`}
          >
            SKIP [ESC]
          </button>
        </div>

        <div className="mt-5 space-y-2 font-mono text-xs">
          {resolvedLines.map((line, i) => {
            const active = progress >= (i + 1) * 28
            return (
              <motion.p
                key={line}
                initial={reduced ? undefined : { opacity: 0.25, x: -6 }}
                animate={{ opacity: active ? 1 : 0.35, x: active ? 0 : -4 }}
                transition={{ duration: 0.2 }}
                className={c.text}
              >
                <span className={c.accent}>&gt;</span> {line}
              </motion.p>
            )
          })}
        </div>

        <div className="mt-5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/35">
            <div
              className="h-full w-full origin-left transition-transform duration-200 will-change-transform"
              style={{
                transform: `scaleX(${progress / 100})`,
                backgroundImage: c.barGradient,
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] opacity-75">
            <span className={c.text}>INITIALIZING...</span>
            <span className={c.accent}>{progress}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
