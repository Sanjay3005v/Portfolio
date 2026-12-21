import { motion, AnimatePresence } from "framer-motion"
import { Sparkles } from "lucide-react"

const COLORS = ["var(--color-accent-blue)", "var(--color-accent-teal)", "var(--color-accent-yellow)", "var(--color-accent-purple)", "var(--color-accent-orange)"]

const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 900,
  y: (Math.random() - 0.5) * 600,
  rotate: Math.random() * 360,
  color: COLORS[i % COLORS.length],
  delay: Math.random() * 0.3,
}))

export function KonamiOverlay({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="absolute h-2 w-3 rounded-sm"
              style={{ background: p.color }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate }}
              transition={{ duration: 1.4, delay: p.delay, ease: "easeOut" }}
            />
          ))}

          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="flex items-center gap-2 rounded-lg border border-accent-yellow/60 bg-bg-elevated px-5 py-3 shadow-2xl"
          >
            <Sparkles size={18} className="text-accent-yellow" />
            <span className="text-sm text-accent-yellow">cheat code accepted — +10 commits of good karma</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
