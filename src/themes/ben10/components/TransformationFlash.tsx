import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useOmnitrixStore } from "../store/useOmnitrixStore"

/**
 * Classic 2005 Ben 10 Moving Transformation Background & DNA Hourglass Shockwave:
 * - Plays the actual Classic Ben 10 cellular green-and-black moving transformation video loop
 * - Overlays a blinding lime-green DNA flash & expanding Omnitrix hourglass crest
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
          animate={reduced ? { opacity: 0.5 } : { opacity: [0, 1, 0.96, 0.18] }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.16 : 0.95, ease: "easeOut" }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#041206]"
        >
          {!reduced && (
            <video
              src="/video/ben10-transform-bg.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-95"
            />
          )}

          {/* Blinding radial green DNA flash */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(235,255,220,0.85) 0%, rgba(74,255,28,0.48) 38%, rgba(16,130,24,0.22) 72%, rgba(4,12,6,0.5) 100%)",
            }}
          />

          {!reduced && (
            <>
              {/* Expanding DNA Energy Ring */}
              <motion.div
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 3.8, opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-48 w-48 rounded-full border-4 border-[#d9ffcb] shadow-[0_0_65px_rgba(57,255,20,0.95)]"
                aria-hidden="true"
              />

              {/* Classic Omnitrix Hourglass Crest */}
              <motion.svg
                viewBox="0 0 120 120"
                initial={{ scale: 0.28, opacity: 1, rotate: -18 }}
                animate={{ scale: 4.0, opacity: 0, rotate: 14 }}
                transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
                className="absolute h-44 w-44"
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
                  fill="rgba(255,255,255,0.82)"
                />
              </motion.svg>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
