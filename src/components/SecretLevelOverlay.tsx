import { useMemo } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Sparkles, Trophy } from "lucide-react"

const COLORS = ["#ffd541", "#ff4757", "#2ee6d6", "#4be36f", "#ff6ec7"]

export function SecretLevelOverlay({ active }: { active: boolean }) {
  const reduced = useReducedMotion()

  const pixels = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        dx: ((i * 53) % 360) - 180,
        dy: ((i * 71) % 280) - 140,
        color: COLORS[i % COLORS.length],
        delay: (i % 5) * 0.04,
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
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-arcade-bg/80 p-4"
        >
          {!reduced &&
            pixels.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: p.dx * 1.8,
                  y: p.dy * 1.8,
                  scale: [1, 1.4, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 1.4, delay: p.delay, repeat: 1 }}
                style={{ backgroundColor: p.color }}
                className="absolute h-3 w-3"
              />
            ))}

          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="pixel-box relative max-w-md bg-arcade-panel p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
              <Trophy size={24} />
            </div>
            <p className="mt-3 flex items-center justify-center gap-1.5 font-pixel text-[10px] text-pixel-pink">
              <Sparkles size={13} /> KONAMI CODE ACCEPTED!
            </p>
            <h2 className="mt-2 font-pixel text-sm text-pixel-gold">
              SECRET LEVEL: WORLD 9-9
            </h2>
            <p className="mt-2 font-mono text-xs leading-relaxed text-pixel-cream">
              +30 LIVES GRANTED // 999999 BONUS PTS! Thanks for exploring
              Sanjay V's 8-bit portfolio.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
