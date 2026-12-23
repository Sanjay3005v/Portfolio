import { AnimatePresence, motion } from "framer-motion"
import { useVaultStore } from "../store/useVaultStore"

/**
 * Full-viewport Ink-Brush Wipe & Tiger Fire Claw Slash overlays synchronized with 3D powers.
 */
export function ScreenEffectsOverlay() {
  const mode = useVaultStore((s) => s.screenOverlay)
  const color = useVaultStore((s) => s.screenOverlayColor)

  return (
    <AnimatePresence>
      {mode === "ink" && (
        <motion.div
          key="ink-wipe"
          initial={{ clipPath: "circle(0% at 50% 50%)", opacity: 0.9 }}
          animate={{ clipPath: "circle(140% at 50% 50%)", opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            background: `radial-gradient(circle, ${color}55 0%, rgba(7,11,26,0.92) 48%, rgba(7,11,26,0) 78%)`,
          }}
        />
      )}

      {mode === "claws" && (
        <motion.div
          key="tiger-claws"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          {[-14, 0, 14].map((offset, idx) => (
            <motion.div
              key={idx}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1.25, opacity: 0 }}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: "easeOut" }}
              style={{
                top: `calc(50% + ${offset}vh)`,
                background: `linear-gradient(90deg, transparent 0%, ${color} 35%, #fef08a 60%, transparent 100%)`,
              }}
              className="absolute -left-20 h-3 w-[125vw] origin-left -rotate-18 shadow-[0_0_24px_#f97316]"
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
