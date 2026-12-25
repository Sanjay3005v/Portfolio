import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useOmnitrixStore } from "../store/useOmnitrixStore"

const SPEED_RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]

/**
 * Classic 2005 Ben 10 Moving Transformation Background & DNA Hourglass Shockwave:
 * - Animated green-and-black diagonal speed rays & pulsing energy rings
 * - Radiant lime-green DNA flash with expanding white-hot Omnitrix hourglass crest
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
          animate={reduced ? { opacity: 0.48 } : { opacity: [0, 1, 0.94, 0.12] }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.14 : 0.74, ease: "easeOut" }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
          style={{
            background:
              "radial-gradient(circle at center, rgba(235,255,220,0.96) 0%, rgba(74,255,28,0.82) 34%, rgba(16,130,24,0.68) 66%, rgba(4,12,6,0.95) 100%)",
          }}
        >
          {!reduced && (
            <>
              {/* Moving Classic Green & Black Radial Speed Rays */}
              <motion.div
                initial={{ rotate: 0, scale: 0.7, opacity: 0.85 }}
                animate={{ rotate: 42, scale: 1.45, opacity: 0 }}
                transition={{ duration: 0.72, ease: "easeOut" }}
                className="absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                {SPEED_RAYS.map((deg) => (
                  <span
                    key={deg}
                    className="absolute h-[160vmax] w-6 sm:w-10"
                    style={{
                      transform: `rotate(${deg}deg)`,
                      background:
                        "linear-gradient(180deg, rgba(57,255,20,0) 0%, rgba(160,255,120,0.45) 42%, rgba(255,255,255,0.85) 50%, rgba(160,255,120,0.45) 58%, rgba(57,255,20,0) 100%)",
                    }}
                  />
                ))}
              </motion.div>

              {/* Expanding DNA Energy Ring */}
              <motion.div
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 3.6, opacity: 0 }}
                transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                className="absolute h-48 w-48 rounded-full border-4 border-[#d9ffcb] shadow-[0_0_60px_rgba(57,255,20,0.95)]"
                aria-hidden="true"
              />

              {/* Classic Omnitrix Hourglass Crest */}
              <motion.svg
                viewBox="0 0 120 120"
                initial={{ scale: 0.28, opacity: 1, rotate: -18 }}
                animate={{ scale: 3.8, opacity: 0, rotate: 14 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-44 w-44"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#eaffdf"
                  strokeWidth="4.5"
                />
                <polygon
                  points="28,20 92,20 66,60 92,100 28,100 54,60"
                  fill="rgba(255,255,255,0.78)"
                />
              </motion.svg>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
