import { motion } from "framer-motion"

const COLORS = [
  "var(--color-accent-yellow)",
  "var(--color-accent-teal)",
  "var(--color-accent-blue)",
  "var(--color-accent-purple)",
  "var(--color-accent-orange)",
]

const PIECES = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  x: (Math.random() - 0.5) * 320,
  y: Math.random() * -220 - 40,
  rotate: Math.random() * 360,
  delay: Math.random() * 0.25,
  color: COLORS[i % COLORS.length],
}))

export function ConfettiBurst() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center overflow-visible" aria-hidden>
      {PIECES.map((p) => (
        <motion.span
          key={p.id}
          className="absolute h-1.5 w-2.5 rounded-[1px]"
          style={{ background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 1.1, delay: p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  )
}
