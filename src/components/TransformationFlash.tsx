import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useOmnitrixStore } from "../store/useOmnitrixStore"

/**
 * Iconic Ben 10 radial green DNA flash & expanding shockwave crest on dial slam-down.
 */
export function TransformationFlash() {
  const reduced = useReducedMotion()
  const phase = useOmnitrixStore((s) => s.phase)

  return (
    <AnimatePresence>
      {phase === "transforming" && (
        <motion.div
          key="omnitrix-flash"
          initial={{ opacity: 0 }}
          animate={reduced ? { opacity: 0.45 } : { opacity: [0, 0.95, 0.85, 0.15] }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.14 : 0.56, ease: "easeOut" }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at center, rgba(220,255,210,0.95) 0%, rgba(57,255,20,0.72) 38%, rgba(16,120,24,0.45) 70%, rgba(5,10,7,0.9) 100%)",
          }}
        >
          {!reduced && (
            <motion.svg
              viewBox="0 0 120 120"
              initial={{ scale: 0.3, opacity: 0.95, rotate: -15 }}
              animate={{ scale: 3.4, opacity: 0, rotate: 12 }}
              transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
              className="h-44 w-44"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#eaffdf"
                strokeWidth="4"
              />
              <polygon
                points="28,20 92,20 66,60 92,100 28,100 54,60"
                fill="rgba(255,255,255,0.65)"
              />
            </motion.svg>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
