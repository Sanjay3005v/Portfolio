import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { FileText, Sparkles, X } from "lucide-react"
import { useGauntletStore } from "../store/useGauntletStore"

/**
 * Golden Cosmic Flash triggered strictly at `snapPhase === "impact"` (after the fingers visibly snap!)
 * + non-truncating completion banner anchored cleanly above the bottom dock.
 */
export function SnapFlashOverlay() {
  const reduced = useReducedMotion()
  const snapPhase = useGauntletStore((s) => s.snapPhase)
  const snapNoticeOpen = useGauntletStore((s) => s.snapNoticeOpen)
  const dismissSnapNotice = useGauntletStore((s) => s.dismissSnapNotice)
  const setClassicView = useGauntletStore((s) => s.setClassicView)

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
        {snapNoticeOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="fixed inset-x-0 bottom-24 z-30 mx-auto flex w-[min(94vw,520px)] items-center justify-between gap-3 rounded-2xl border border-gold/55 bg-ink-panel/95 px-4 py-3 backdrop-blur-md gauntlet-panel-shadow"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Sparkles size={18} className="shrink-0 text-gold" />
              <div className="min-w-0">
                <p
                  className="text-xs font-bold uppercase tracking-wider text-gold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  All 6 Infinity Stones Aligned
                </p>
                <p className="font-mono text-[11px] text-ink-muted">
                  Click any stone on the Gauntlet or open the full resume.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  dismissSnapNotice()
                  setClassicView(true)
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-gold px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink-void transition hover:brightness-110"
              >
                <FileText size={12} /> Resume
              </button>
              <button
                type="button"
                onClick={dismissSnapNotice}
                aria-label="Dismiss snap notice"
                className="rounded-lg p-1 text-ink-muted hover:text-parchment"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
