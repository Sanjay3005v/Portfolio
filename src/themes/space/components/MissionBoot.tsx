import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Radar, Rocket } from "lucide-react"
import { usePortfolioConfig } from "../../../data/portfolioStore"

type Props = {
  onDone: () => void
}

export function MissionBoot({ onDone }: Props) {
  const { config } = usePortfolioConfig()
  const upperName = config.profile.name.toUpperCase()
  const diagnosticLines = [
    "SYS.BOOT // NAV-CORE v2.6.0 INITIALIZING...",
    "CALIBRATING PARALLAX STARFIELD & NEBULA SENSORS [OK]",
    "LOADING CONSTELLATION TELEMETRY: 8 SECTORS MAPPED [OK]",
    "DOCKING CLAMPS & COMMS ARRAY STANDBY [OK]",
    `SYSTEMS ONLINE // WELCOME ABOARD, ${upperName}`,
  ]
  const reduced = useReducedMotion()
  const [visibleCount, setVisibleCount] = useState(reduced ? diagnosticLines.length : 1)

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(onDone, 200)
      return () => clearTimeout(t)
    }

    const stepTimers = diagnosticLines.slice(1).map((_, idx) =>
      setTimeout(() => setVisibleCount(idx + 2), (idx + 1) * 140),
    )
    const finishTimer = setTimeout(onDone, 820)

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        onDone()
      }
    }
    window.addEventListener("keydown", onKey)

    return () => {
      stepTimers.forEach(clearTimeout)
      clearTimeout(finishTimer)
      window.removeEventListener("keydown", onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, reduced])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-space-void/95 p-4 backdrop-blur-md"
    >
      <div className="hud-scanlines pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-xl rounded-lg border border-hud-border bg-hud-panel/92 p-6 shadow-[var(--ds-shadow-surface)] sm:p-8">
        {/* Corner brackets */}
        <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-cyan" />
        <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-cyan" />
        <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-cyan" />
        <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-cyan" />

        <div className="flex items-center justify-between gap-4 border-b border-hud-border pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-cyan/40 bg-hud-inset">
              <svg
                className="radar-arm absolute inset-1 h-10 w-10 text-cyan/80"
                viewBox="0 0 40 40"
                aria-hidden="true"
              >
                <path
                  d="M 20 3 A 17 17 0 0 1 37 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <Radar size={20} className="text-cyan" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-xs tracking-widest text-cyan">
                Mission control · startup
              </p>
              <h1 className="text-lg font-semibold tracking-tight text-text">
                {upperName} STAR-CHART CONSOLE
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onDone}
            className="min-h-11 rounded border border-hud-border bg-hud-inset px-3 py-1 font-mono text-[11px] text-text-dim transition duration-300 ease-bento hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan sm:min-h-0"
          >
            SKIP [ESC]
          </button>
        </div>

        <div className="mt-5 space-y-2.5 font-mono text-xs sm:text-sm">
          {diagnosticLines.slice(0, visibleCount).map((line, i) => {
            const isLast = i === diagnosticLines.length - 1
            return (
              <motion.div
                key={line}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.16 }}
                className={`flex items-center gap-2 ${
                  isLast ? "pt-1 font-semibold text-teal" : "text-text-dim"
                }`}
              >
                <span className="text-cyan">&gt;</span>
                <span>{line}</span>
              </motion.div>
            )
          })}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-hud-border pt-3 font-mono text-[11px] text-text-dim">
          <span className="flex items-center gap-1.5 text-emerald">
            <Rocket size={13} aria-hidden="true" /> TELEMETRY LINK READY
          </span>
          <span>{Math.min(100, Math.round((visibleCount / diagnosticLines.length) * 100))}%</span>
        </div>
      </div>
    </motion.div>
  )
}
