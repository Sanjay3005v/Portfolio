import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Gamepad2 } from "lucide-react"
import { usePortfolioConfig } from "../../../data/portfolioStore"

type Props = {
  onDone: () => void
}

export function CartridgeBoot({ onDone }: Props) {
  const { config } = usePortfolioConfig()
  const upperName = config.profile.name.toUpperCase()
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(reduced ? 100 : 20)

  useEffect(() => {
    if (reduced) {
      const t = setTimeout(onDone, 200)
      return () => clearTimeout(t)
    }

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          return 100
        }
        return Math.min(100, p + 25)
      })
    }, 100)

    const finish = setTimeout(onDone, 780)

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        onDone()
      }
    }
    window.addEventListener("keydown", onKey)

    return () => {
      clearInterval(interval)
      clearTimeout(finish)
      window.removeEventListener("keydown", onKey)
    }
  }, [onDone, reduced])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-arcade-bg p-4"
    >
      <div className="crt-scanlines pointer-events-none fixed inset-0" />

      <div className="pixel-box crt-flicker relative w-full max-w-lg bg-arcade-panel p-6 text-center sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
          <Gamepad2 size={28} aria-hidden="true" />
        </div>

        <p className="mt-4 font-pixel text-[10px] tracking-widest text-pixel-cyan">
          8-BIT CARTRIDGE BOOT
        </p>
        <h1 className="mt-3 font-pixel text-base leading-relaxed text-pixel-gold sm:text-lg">
          {upperName} QUEST
        </h1>
        <p className="mt-1 font-mono text-xs text-pixel-dim">
          {config.profile.title.toUpperCase()}
        </p>

        {/* Retro cartridge loading bar */}
        <div className="mt-6 border-2 border-arcade-border bg-arcade-inset p-1.5">
          <div
            className="h-4 bg-pixel-green transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between font-pixel text-[9px] text-pixel-dim">
          <span>LOADING WORLD MAP...</span>
          <span className="text-pixel-gold">{progress}%</span>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="pixel-btn mt-6 inline-flex min-h-11 items-center justify-center bg-arcade-inset px-4 py-2 font-pixel text-[10px] text-pixel-cream transition hover:border-pixel-gold hover:text-pixel-gold focus-visible:outline-2 focus-visible:outline-pixel-gold sm:min-h-0"
        >
          PRESS START / SKIP [ESC]
        </button>
      </div>
    </motion.div>
  )
}
