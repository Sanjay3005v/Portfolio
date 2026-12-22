import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Atom, Brain, Disc, Monitor, Newspaper, Sparkles, TrainFront } from "lucide-react"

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
    bar: string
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
    card: "rounded-2xl border border-slate-700 bg-slate-900/95 shadow-2xl",
    accent: "text-sky-400",
    ringColor: "#38bdf8",
    bar: "bg-sky-400",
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
    bar: "bg-gradient-to-r from-purple-500 via-fuchsia-400 to-sky-400",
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
    card: "rounded-2xl border-2 border-slate-900 bg-white shadow-[10px_10px_0_#0f172a]",
    accent: "text-[#0066cc]",
    ringColor: "#0066cc",
    bar: "bg-[#0066cc]",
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
    bar: "bg-gradient-to-r from-[#00f0ff] via-[#fcee0a] to-[#ff007f]",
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
    card: "border-2 border-[#1c1917] bg-[#faf6ed] shadow-[8px_8px_0_#1c1917]",
    accent: "text-[#991b1b]",
    ringColor: "#991b1b",
    bar: "bg-[#991b1b]",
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
    bar: "bg-gradient-to-r from-emerald-500 via-teal-300 to-purple-400",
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
    bar: "bg-gradient-to-r from-amber-300 via-orange-500 to-sky-400",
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
  const reduced = useReducedMotion()
  const c = CONFIG[variant]
  const Icon = c.icon
  const [progress, setProgress] = useState(reduced ? 100 : 12)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(() => onDoneRef.current(), 300)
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
    }, 180)

    const finish = setTimeout(() => onDoneRef.current(), 1550)

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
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
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 ${c.bg}`}
    >
      {/* Dramatic animated radial aura for the last 5 themes (excluding newspaper) */}
      {isDramatic && !reduced && (
        <motion.div
          animate={{ scale: [0.92, 1.15, 0.92], opacity: [0.22, 0.45, 0.22] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute h-[460px] w-[460px] rounded-full blur-[110px]"
          style={{
            background: `radial-gradient(circle, ${c.ringColor} 0%, transparent 70%)`,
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
              <h2 className={`text-base font-bold ${c.text}`}>{c.title}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDoneRef.current()}
            className={`cursor-pointer rounded border border-current px-2.5 py-1 font-mono text-[10px] font-bold opacity-85 transition hover:opacity-100 ${c.accent}`}
          >
            SKIP [ESC]
          </button>
        </div>

        <div className="mt-5 space-y-2 font-mono text-xs">
          {c.lines.map((line, i) => {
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
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/35">
            <div
              className={`h-full transition-all duration-200 ${c.bar}`}
              style={{ width: `${progress}%` }}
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
