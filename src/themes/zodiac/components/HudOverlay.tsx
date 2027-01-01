import { useRef } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, FileText, Sparkles, Volume2, VolumeX } from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import { PORTFOLIO_NODES, getPortfolioNode } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"
import type { PortfolioData } from "../types/portfolio"

/**
 * Clean Minimal Portfolio HUD:
 * - Top: Sanjay V identity badge + SFX mute & Classic Resume View toggles
 * - Bottom: Accessible keyboard bar / mobile swipeable navigator across all 12 sections
 */
export function HudOverlay({ isMobile }: { isMobile: boolean }) {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const alignAll = useVaultStore((s) => s.alignAll)
  const muted = useVaultStore((s) => s.muted)

  const stepFocus = useVaultStore((s) => s.stepFocus)
  const openSection = useVaultStore((s) => s.openSection)
  const toggleAlignAll = useVaultStore((s) => s.toggleAlignAll)
  const toggleMuted = useVaultStore((s) => s.toggleMuted)
  const setClassicView = useVaultStore((s) => s.setClassicView)

  const touchStartX = useRef<number | null>(null)
  const focusedSpec = PORTFOLIO_NODES[focusedIndex]
  const previewSpec = hoveredId ? getPortfolioNode(hoveredId) : focusedSpec

  return (
    <>
      {/* Top Floating Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-2.5 sm:p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-full border border-ink-border bg-ink-panel/88 px-3 py-1.5 backdrop-blur-md sm:gap-3 sm:px-4">
          <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-jade" />
          <div className="min-w-0">
            <h1
              className="truncate text-xs font-bold tracking-wide text-parchment sm:text-base"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {data.name}
            </h1>
            <p className="truncate font-mono text-[11px] text-jade-bright">
              {data.title}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {!activeId && (
            <button
              type="button"
              onClick={toggleAlignAll}
              title="Align all 12 Zodiac Talismans"
              className={`inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-semibold backdrop-blur-md transition duration-300 ease-bento ${
                alignAll
                  ? "border-gold bg-gold/25 text-gold shadow-[0_0_16px_rgba(226,184,87,0.4)]"
                  : "border-ink-border bg-ink-panel/88 text-ink-text hover:border-gold hover:text-gold"
              }`}
            >
              <Sparkles size={13} />
              <span className="hidden sm:inline">{alignAll ? "Aligned XII" : "Align XII"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleMuted}
            title={muted ? "Unmute sound effects" : "Mute sound effects"}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-ink-border bg-ink-panel/88 font-mono text-xs text-ink-text backdrop-blur-md transition duration-300 ease-bento hover:border-gold hover:text-gold"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <InkThemeToggle className="h-11 w-11 sm:h-9 sm:w-9 rounded-full border border-ink-border bg-ink-panel/88 text-ink-text backdrop-blur-md hover:border-gold hover:text-gold" />

          <button
            type="button"
            onClick={() => setClassicView(true)}
            title="Classic Resume View"
            aria-label="Classic Resume View"
            className="inline-flex h-11 min-w-11 sm:h-9 sm:min-w-9 justify-center items-center gap-1.5 rounded-full border border-jade/55 bg-jade/15 px-2.5 font-mono text-[11px] font-semibold text-jade-bright backdrop-blur-md transition duration-300 ease-bento hover:bg-jade/25 sm:px-3.5 sm:text-xs"
          >
            <FileText size={14} />
            <span className="hidden sm:inline">Classic View</span>
          </button>
        </div>
      </header>

      {/* Bottom Portfolio Section Navigator */}
      {!activeId && (
        <div
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return
            const dx = e.changedTouches[0].clientX - touchStartX.current
            touchStartX.current = null
            if (Math.abs(dx) > 36) stepFocus(dx < 0 ? 1 : -1)
          }}
          className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-3"
        >
          {isMobile ? (
            <>
              <p className="rounded-full bg-ink-panel/85 px-3 py-0.5 font-mono text-[11px] text-ink-muted backdrop-blur-md">
                Swipe screen to spin · Tap stone or card to open
              </p>
              <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-2 rounded-2xl border border-gold/40 bg-ink-panel/92 px-3 py-2 backdrop-blur-md">
              <button
                type="button"
                onClick={() => stepFocus(-1)}
                aria-label="Previous section"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-deep text-parchment transition-colors duration-300 ease-bento hover:text-gold"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => openSection(focusedSpec.id)}
                className="flex min-w-0 flex-1 items-center justify-center gap-2.5 px-2 text-left"
              >
                <img
                  src={focusedSpec.imageUrl}
                  alt={focusedSpec.sectionTitle}
                  className="h-9 w-9 shrink-0 object-cover"
                  style={{
                    clipPath:
                      "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                  }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-parchment">
                    {focusedSpec.sectionTitle}
                  </p>
                  <p className="truncate font-mono text-[11px] text-jade-bright">
                    {focusedSpec.subtitle}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => stepFocus(1)}
                aria-label="Next section"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-deep text-parchment transition-colors duration-300 ease-bento hover:text-gold"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            </>
          ) : (
            <>
              <div className="pointer-events-none h-7 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewSpec.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="rounded-full border border-gold/40 bg-ink-void/90 px-4 py-1 text-center backdrop-blur-md"
                  >
                    <span className="text-xs font-bold text-parchment">
                      {previewSpec.sectionTitle}
                    </span>
                    <span className="mx-2 text-ink-muted">·</span>
                    <span className="font-mono text-[11px] text-jade-bright">
                      {previewSpec.animal} ({previewSpec.powerName})
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="pointer-events-auto flex max-w-5xl flex-wrap items-center justify-center gap-1 rounded-2xl border border-ink-border bg-ink-panel/88 px-2.5 py-1.5 backdrop-blur-md">
                {PORTFOLIO_NODES.map((node, idx) => {
                  const isSelected = idx === focusedIndex
                  const isHovered = hoveredId === node.id
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => openSection(node.id)}
                      title={`${node.sectionTitle} — ${node.subtitle}`}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] transition duration-300 ease-bento ${
                        isHovered || isSelected
                          ? "bg-gold/20 font-bold text-gold"
                          : "text-ink-muted hover:bg-ink-elevated hover:text-parchment"
                      }`}
                    >
                      <img
                        src={node.imageUrl}
                        alt=""
                        className="h-3.5 w-3.5 shrink-0 object-cover"
                        style={{
                          clipPath:
                            "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                        }}
                      />
                      <span>{node.sectionTitle}</span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {!isMobile && (
            <p className="font-mono text-[11px] text-ink-muted/85">
              Drag anywhere or scroll to rotate · Click any medallion or section below to inspect
            </p>
          )}
        </div>
      )}
    </>
  )
}
