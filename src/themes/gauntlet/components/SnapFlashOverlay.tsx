import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Sparkles } from "lucide-react"
import { useGauntletStore } from "../store/useGauntletStore"

/**
 * Golden Cosmic Flash + top toast triggered at `snapPhase === "impact"` (after the fingers visibly snap).
 * The completion alignment tablet itself is rendered by `HudOverlay`.
 */
export function SnapFlashOverlay() {
  const reduced = useReducedMotion()
  const snapPhase = useGauntletStore((s) => s.snapPhase)

  return (
    <>
      <AnimatePresence>
        {snapPhase === "impact" && (
          <motion.div
            key="gauntlet-snap-flash"
            initial={{ opacity: 0 }}
            animate={reduced ? { opacity: 0.4 } : { opacity: [0, 0.85, 0.55, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.2 : 0.85, ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-40"
            style={{
              background:
                "radial-gradient(circle at center, rgba(255,250,210,0.88) 0%, rgba(250,204,21,0.52) 32%, rgba(168,85,247,0.28) 65%, rgba(8,5,16,0) 100%)",
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(snapPhase === "impact" || snapPhase === "aftermath") && (
          <motion.div
            key="gauntlet-snap-toast"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] sm:w-auto max-w-md rounded border border-light-primary dark:border-dark-primary bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-lg py-gutter-sm flex items-center justify-center gap-gutter-sm text-center backdrop-blur-md"
          >
            <Sparkles
              size={18}
              className="text-light-primary dark:text-dark-primary shrink-0"
              aria-hidden="true"
            />
            <span className="font-relic text-label-lg tracking-wide text-light-primary dark:text-dark-primary">
              SNAP TRIGGERED — ALL 6 DOMAINS CONVERGED
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
