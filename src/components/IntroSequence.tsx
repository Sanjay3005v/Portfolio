import { useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import portfolioData from "../data/portfolio.json"
import type { PortfolioData } from "../types/portfolio"
import { useVaultStore } from "../store/useVaultStore"
import { playSfx } from "../utils/sound"

const data = portfolioData as PortfolioData

export function IntroSequence() {
  const reduced = useReducedMotion()
  const showIntro = useVaultStore((s) => s.showIntro)
  const finishIntro = useVaultStore((s) => s.finishIntro)

  useEffect(() => {
    if (!showIntro) return
    if (reduced) {
      finishIntro()
      return
    }
    const gongTimer = setTimeout(() => playSfx("gong", 0.52), 360)
    const endTimer = setTimeout(() => finishIntro(), 3200)
    return () => {
      clearTimeout(gongTimer)
      clearTimeout(endTimer)
    }
  }, [showIntro, reduced, finishIntro])

  if (!showIntro) return null

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-ink-void px-6 text-center"
    >
      {/* Expanding calligraphic ink drop */}
      <motion.div
        initial={{ scale: 0.08, opacity: 0.9 }}
        animate={{ scale: 1.8, opacity: 0.28 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute h-[520px] w-[520px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(46,196,146,0.34) 0%, rgba(16,24,54,0.72) 45%, rgba(7,11,26,0) 75%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.45, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-lg"
      >
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-jade">
          TWELVE TALISMANS AWAKENING
        </p>
        <h1
          className="mt-3 text-5xl font-normal tracking-wider text-parchment sm:text-7xl"
          style={{ fontFamily: "var(--font-brush)" }}
        >
          ZODIAC VAULT
        </h1>
        <p
          className="mt-2 text-lg font-bold tracking-[0.18em] text-gold uppercase sm:text-xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {data.name}
        </p>
        <p className="mt-1 font-mono text-xs text-ink-muted">{data.title}</p>

        <button
          type="button"
          onClick={finishIntro}
          className="mt-8 rounded-full border border-gold/55 bg-ink-panel/90 px-5 py-2 font-mono text-xs font-semibold text-gold transition hover:border-gold hover:bg-gold/15"
        >
          Enter Vault [Skip Intro]
        </button>
      </motion.div>
    </motion.div>
  )
}
