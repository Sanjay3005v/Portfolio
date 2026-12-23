import { FileText, Info, Sparkles, Volume2, VolumeX } from "lucide-react"
import portfolioData from "../data/portfolio.json"
import { INFINITY_STONES, getStoneSpec } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import type { PortfolioData } from "../types/portfolio"

const data = portfolioData as PortfolioData

function StoneGemIcon({
  color,
  glowColor,
  active,
}: {
  color: string
  glowColor: string
  active: boolean
}) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <polygon
        points="12,2 20,12 12,22 4,12"
        fill={color}
        stroke={active ? "#ffffff" : glowColor}
        strokeWidth={active ? "1.8" : "1.2"}
      />
      <polygon points="12,5 16,12 12,19 8,12" fill="#ffffff" fillOpacity="0.28" />
    </svg>
  )
}

/**
 * Infinity Gauntlet HUD Overlay:
 * - Top: Sanjay V identity badge + Stone progress + SFX mute, Credits, Classic Resume View
 * - Bottom: Clean gradient scrim + hovered stone callout + 6-Stone Selector Dock + "The Snap" trigger
 */
export function HudOverlay({ isMobile }: { isMobile: boolean }) {
  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const collectedStones = useGauntletStore((s) => s.collectedStones)
  const muted = useGauntletStore((s) => s.muted)

  const selectStone = useGauntletStore((s) => s.selectStone)
  const triggerSnap = useGauntletStore((s) => s.triggerSnap)
  const toggleMuted = useGauntletStore((s) => s.toggleMuted)
  const setClassicView = useGauntletStore((s) => s.setClassicView)
  const setCreditsOpen = useGauntletStore((s) => s.setCreditsOpen)

  const hoveredStone = hoveredStoneId ? getStoneSpec(hoveredStoneId) : null

  return (
    <>
      {/* Top Floating Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-2.5 sm:p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-full border border-ink-border bg-ink-panel/90 px-3 py-1.5 backdrop-blur-md sm:gap-3 sm:px-4">
          <StoneGemIcon color="#facc15" glowColor="#fde047" active />
          <div className="min-w-0">
            <h1
              className="truncate text-xs font-bold tracking-wide text-parchment sm:text-base"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {data.name}
            </h1>
            <p className="truncate font-mono text-[9px] text-gold sm:text-[10px]">
              {data.title} · {collectedStones.length}/6 Stones
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleMuted}
            title={muted ? "Unmute Cosmic SFX" : "Mute Cosmic SFX"}
            aria-label={muted ? "Unmute Cosmic SFX" : "Mute Cosmic SFX"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-border bg-ink-panel/90 font-mono text-xs text-ink-text backdrop-blur-md transition hover:border-gold hover:text-gold"
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            title="Attribution & Credits"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-border bg-ink-panel/90 font-mono text-xs text-ink-text backdrop-blur-md transition hover:border-gold hover:text-gold sm:w-auto sm:gap-1.5 sm:px-3"
          >
            <Info size={14} />
            <span className="hidden sm:inline">Credits</span>
          </button>

          <button
            type="button"
            onClick={() => setClassicView(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gold/55 bg-gold/15 px-3 font-mono text-[11px] font-semibold text-gold backdrop-blur-md transition hover:bg-gold/25 sm:px-3.5 sm:text-xs"
          >
            <FileText size={14} />
            <span>Classic View</span>
          </button>
        </div>
      </header>

      {/* Bottom 6-Stone Dock with dark readability scrim */}
      {!activeStoneId && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 bg-gradient-to-t from-ink-void/95 via-ink-void/65 to-transparent px-3 pb-3 pt-6">
          {/* Show live stone callout only when user hovers a stone */}
          {hoveredStone && (
            <div className="pointer-events-none flex items-center gap-2 rounded-full border border-gold/45 bg-ink-void/92 px-4 py-1 text-center backdrop-blur-md">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: hoveredStone.color,
                  boxShadow: `0 0 8px ${hoveredStone.glowColor}`,
                }}
              />
              <span className="text-xs font-bold text-parchment">{hoveredStone.name}</span>
              <span className="text-ink-muted">·</span>
              <span className="font-mono text-[11px] text-gold">{hoveredStone.chapterTitle}</span>
            </div>
          )}

          {/* 6 Infinity Stones + Snap Action */}
          <div className="pointer-events-auto flex max-w-4xl flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-ink-border bg-ink-panel/92 px-2.5 py-2 backdrop-blur-md">
            {INFINITY_STONES.map((stone) => {
              const isCollected = collectedStones.includes(stone.id)
              const isHovered = hoveredStoneId === stone.id
              return (
                <button
                  key={stone.id}
                  type="button"
                  onClick={() => selectStone(stone.id)}
                  title={`${stone.name} (${stone.socketLabel}) — ${stone.chapterTitle}`}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                    isHovered
                      ? "border-gold/80 bg-ink-elevated text-parchment"
                      : isCollected
                        ? "border-gold/40 bg-ink-deep/90 text-parchment hover:border-gold"
                        : "border-transparent text-ink-muted hover:bg-ink-elevated hover:text-parchment"
                  }`}
                >
                  <StoneGemIcon
                    color={stone.color}
                    glowColor={stone.glowColor}
                    active={isCollected || isHovered}
                  />
                  <span>{isMobile ? stone.name.replace(" Stone", "") : stone.name}</span>
                </button>
              )
            })}

            <button
              type="button"
              onClick={triggerSnap}
              title="Snap the Infinity Gauntlet (S)"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/70 bg-gold/20 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-gold transition hover:bg-gold hover:text-ink-void active:scale-95"
            >
              <Sparkles size={12} />
              <span>Snap</span>
            </button>
          </div>

          <p className="rounded-full bg-ink-void/75 px-3 py-0.5 font-mono text-[10px] text-ink-muted">
            {isMobile
              ? "Drag to inspect Gauntlet · Tap any Infinity Stone or Snap"
              : "Click any glowing Infinity Stone on the Gauntlet (or below) · Drag to rotate · Press S to Snap"}
          </p>
        </div>
      )}
    </>
  )
}
