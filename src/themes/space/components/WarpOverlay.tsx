import { useMemo } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Zap } from "lucide-react"

export function WarpOverlay({ active }: { active: boolean }) {
  const reduced = useReducedMotion()

  const streaks = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        angle: (i / 36) * 360,
        length: 120 + ((i * 37) % 160),
        delay: (i % 6) * 0.05,
      })),
    [],
  )

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="ds-fade-group pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-space-void/75 backdrop-blur-sm"
        >
          {!reduced &&
            streaks.map((s) => (
              <motion.div
                key={s.id}
                style={{
                  rotate: `${s.angle}deg`,
                  transformOrigin: "left center",
                  background:
                    "linear-gradient(90deg, rgba(56,189,248,0.95) 0%, rgba(255,255,255,0.85) 35%, rgba(255,255,255,0.28) 72%, rgba(255,255,255,0) 100%)",
                }}
                initial={{ scaleX: 0.1, opacity: 0 }}
                animate={{ scaleX: [0.2, 2.4, 3.2], opacity: [0, 1, 0] }}
                transition={{
                  duration: 0.9,
                  delay: s.delay,
                  repeat: Infinity,
                  ease: "easeIn",
                }}
                className="absolute left-1/2 top-1/2 h-[2px] w-44 rounded-full"
              />
            ))}

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.05, opacity: 0 }}
            className="relative rounded-xl border border-cyan/60 bg-hud-panel/95 px-6 py-4 text-center shadow-[0_0_60px_rgba(56,189,248,0.45)]"
          >
            <div className="flex items-center justify-center gap-2 font-mono text-xs tracking-widest text-amber">
              <Zap size={15} /> KONAMI OVERDRIVE
            </div>
            <p className="mt-1 font-mono text-lg font-bold tracking-wider text-white sm:text-xl">
              WARP JUMP ENGAGED
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-cyan">
              VELOCITY: WARP FACTOR 9.9 // ALL SYSTEMS NOMINAL
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
