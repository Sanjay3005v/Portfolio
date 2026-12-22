import { useEffect, useState } from "react"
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
    bar: "bg-sky-400",
    text: "text-slate-200",
    icon: Monitor,
  },
  neural: {
    title: "SANJAY-RAG // VECTOR CORE",
    subtitle: "SEMANTIC RETRIEVAL ENGINE",
    lines: [
      "Loading 8 resume embedding clusters...",
      "Calibrating Multi-LLM fallback & cosine index [OK]",
      "Neural Copilot ready for semantic queries [OK]",
    ],
    bg: "bg-[#070412]",
    card: "rounded-2xl border border-purple-500/40 bg-[#0d0720]/95 shadow-[0_0_50px_rgba(147,51,234,0.25)]",
    accent: "text-purple-300",
    bar: "bg-purple-400",
    text: "text-slate-200",
    icon: Brain,
  },
  metro: {
    title: "SANJAY METRO TRANSIT",
    subtitle: "CENTRAL DISPATCH CONTROL",
    lines: [
      "Checking Backend, Frontend, AI & Express rails...",
      "All 8 stations reporting ON TIME [OK]",
      "Express train boarding at Central Bio [OK]",
    ],
    bg: "bg-[#f3f1ea]",
    card: "rounded-2xl border-2 border-slate-900 bg-white shadow-[8px_8px_0_#0f172a]",
    accent: "text-[#0066cc]",
    bar: "bg-[#0066cc]",
    text: "text-slate-800",
    icon: TrainFront,
  },
  cyber: {
    title: "TRON GRID // ARENA BOOT",
    subtitle: "LIGHT CYCLE PROTOCOL",
    lines: [
      "Compiling orthogonal neon grid sectors...",
      "Arming Identity Disc & Light Cycle trails [OK]",
      "Breach HUD online — welcome, User [OK]",
    ],
    bg: "bg-[#05010d]",
    card: "border-2 border-[#00f0ff] bg-[#0b021a]/95 shadow-[0_0_45px_rgba(0,240,255,0.25)]",
    accent: "text-[#00f0ff]",
    bar: "bg-[#fcee0a]",
    text: "text-slate-200",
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
    bar: "bg-[#991b1b]",
    text: "text-[#1c1917]",
    icon: Newspaper,
  },
  yggdrasil: {
    title: "YGGDRASIL // WORLD TREE",
    subtitle: "COSMIC BIFROST ALIGNMENT",
    lines: [
      "Weaving timeline branches across the Realms...",
      "Igniting Bifrost & Asgardian starlight core [OK]",
      "Nine Realms connected — welcome, Traveler [OK]",
    ],
    bg: "bg-[#03060f]",
    card: "rounded-2xl border border-amber-400/45 bg-[#070d1e]/95 shadow-[0_0_50px_rgba(251,191,36,0.2)]",
    accent: "text-amber-300",
    bar: "bg-emerald-400",
    text: "text-slate-100",
    icon: Sparkles,
  },
  blackhole: {
    title: "SINGULARITY // ATOMIC ORBIT",
    subtitle: "EVENT HORIZON STABILIZATION",
    lines: [
      "Igniting accretion disk & gravitational lens...",
      "Spinning 8 electron orbitals around the core [OK]",
      "Quantum state locked — click any electron [OK]",
    ],
    bg: "bg-[#020308]",
    card: "rounded-2xl border border-orange-400/45 bg-[#080914]/95 shadow-[0_0_60px_rgba(251,146,60,0.22)]",
    accent: "text-orange-400",
    bar: "bg-orange-400",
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
  const [progress, setProgress] = useState(reduced ? 100 : 18)

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(onDone, 280)
      return () => clearTimeout(t)
    }

    const iv = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(iv)
          return 100
        }
        return Math.min(100, p + 22)
      })
    }, 240)

    const finish = setTimeout(onDone, 1550)

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        onDone()
      }
    }
    window.addEventListener("keydown", onKey)

    return () => {
      clearInterval(iv)
      clearTimeout(finish)
      window.removeEventListener("keydown", onKey)
    }
  }, [onDone, reduced])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${c.bg}`}
    >
      <div className={`w-full max-w-md p-6 ${c.card}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg border border-current ${c.accent}`}>
              <Icon size={20} />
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
            onClick={onDone}
            className={`rounded border border-current px-2 py-0.5 font-mono text-[10px] font-bold opacity-80 hover:opacity-100 ${c.accent}`}
          >
            SKIP
          </button>
        </div>

        <div className="mt-4 space-y-1.5 font-mono text-xs">
          {c.lines.map((line, i) => (
            <p key={line} className={`${c.text} ${progress < (i + 1) * 30 ? "opacity-35" : "opacity-95"}`}>
              &gt; {line}
            </p>
          ))}
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-black/20">
          <div
            className={`h-full transition-all duration-200 ${c.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}
