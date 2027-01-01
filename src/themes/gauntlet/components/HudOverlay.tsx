import { useState } from "react"
import { BookOpen, FileText, Layers, Search, Sparkles, Volume2, VolumeX, X } from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import { INFINITY_STONES, getStoneSpec, type StoneId } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"
import type { PortfolioData } from "../types/portfolio"

const STONE_STYLES: Record<StoneId, { diamond: string; hoverBorder: string; activeBorder: string }> = {
  mind: {
    diamond: "bg-light-primary-container dark:bg-dark-primary-container",
    hoverBorder: "hover:border-light-primary dark:hover:border-dark-primary",
    activeBorder: "border-light-primary dark:border-dark-primary",
  },
  power: {
    diamond: "bg-world-violet",
    hoverBorder: "hover:border-world-violet",
    activeBorder: "border-world-violet",
  },
  space: {
    diamond: "bg-light-secondary dark:bg-dark-secondary",
    hoverBorder: "hover:border-light-secondary dark:hover:border-dark-secondary",
    activeBorder: "border-light-secondary dark:border-dark-secondary",
  },
  reality: {
    diamond: "bg-world-magenta",
    hoverBorder: "hover:border-world-magenta",
    activeBorder: "border-world-magenta",
  },
  time: {
    diamond: "bg-world-emerald",
    hoverBorder: "hover:border-world-emerald",
    activeBorder: "border-world-emerald",
  },
  soul: {
    diamond: "bg-light-primary dark:bg-dark-primary",
    hoverBorder: "hover:border-light-primary dark:hover:border-dark-primary",
    activeBorder: "border-light-primary dark:border-dark-primary",
  },
}

/**
 * Cosmic HUD Shell for the Infinity Gauntlet experience:
 * - Top Relic Bar: Nidavellir identity plaque + audio, theme polarity & Classic View controls
 * - Center spacer on mobile/tablet so the live 3D Gauntlet remains framed and interactive
 * - Bottom Relic Altar: Lore alignment tablet, 6 Infinity Stones + SNAP dock, and Ctrl+K / Switch Version
 */
export function HudOverlay() {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const [tabletDismissed, setTabletDismissed] = useState(false)

  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const collectedStones = useGauntletStore((s) => s.collectedStones)
  const snapNoticeOpen = useGauntletStore((s) => s.snapNoticeOpen)
  const muted = useGauntletStore((s) => s.muted)

  const setHoveredStone = useGauntletStore((s) => s.setHoveredStone)
  const selectStone = useGauntletStore((s) => s.selectStone)
  const triggerSnap = useGauntletStore((s) => s.triggerSnap)
  const dismissSnapNotice = useGauntletStore((s) => s.dismissSnapNotice)
  const toggleMuted = useGauntletStore((s) => s.toggleMuted)
  const setClassicView = useGauntletStore((s) => s.setClassicView)

  const hoveredStone = hoveredStoneId ? getStoneSpec(hoveredStoneId) : null
  const showLoreTablet = !activeStoneId && (Boolean(hoveredStone) || snapNoticeOpen || !tabletDismissed)

  function openPalette() {
    window.dispatchEvent(new CustomEvent("open-command-palette"))
  }

  function switchVersion() {
    window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
  }

  function dismissTablet() {
    setTabletDismissed(true)
    dismissSnapNotice()
  }

  return (
    <div className="pointer-events-none relative z-10 min-h-svh flex flex-col justify-between p-gutter-md sm:p-page-margin gap-gutter-md sm:gap-gutter-lg max-w-screen-2xl mx-auto">
      {/* Top Relic Bar */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md">
        {/* Nidavellir Identity Plaque */}
        <div className="pointer-events-auto w-full sm:w-auto flex items-center gap-gutter-sm sm:gap-gutter-md px-gutter-md py-gutter-sm rounded border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md">
          <div className="w-8 h-8 rounded-sm border border-light-primary/60 dark:border-dark-primary/60 bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center shrink-0">
            <span className="w-3 h-3 rotate-45 bg-light-primary-container dark:bg-dark-primary-container block" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-relic text-title-md tracking-wider uppercase text-light-primary dark:text-dark-primary truncate">
                {data.name}
              </span>
              <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                {collectedStones.length}/6 STONES
              </span>
            </div>
            <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {data.title} • Uru Edition
            </span>
          </div>
        </div>

        {/* Top-Right Cosmic Controls */}
        <nav
          aria-label="Gauntlet controls"
          className="pointer-events-auto w-full sm:w-auto flex items-center justify-between sm:justify-end gap-gutter-sm"
        >
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={toggleMuted}
              title={muted ? "Unmute Cosmic SFX" : "Mute Cosmic SFX"}
              aria-label={muted ? "Unmute Cosmic SFX" : "Mute Cosmic SFX"}
              className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container backdrop-blur-md transition-colors ease-bento duration-300"
            >
              {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
            </button>

            <InkThemeToggle className="w-11 h-11 sm:w-9 sm:h-9 rounded border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container backdrop-blur-md" />
          </div>

          <button
            type="button"
            onClick={() => setClassicView(true)}
            className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-primary/60 dark:border-dark-primary/60 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container backdrop-blur-md transition-colors ease-bento duration-300"
          >
            <BookOpen size={16} aria-hidden="true" />
            <span className="font-relic text-label-lg tracking-wider">Classic View</span>
          </button>
        </nav>
      </header>

      {/* Mobile & Tablet 3D Gauntlet Stage Spacer (lets live Three.js canvas sit cleanly in center) */}
      <div className="lg:hidden flex-1 min-h-[260px] pointer-events-none" aria-hidden="true" />

      {/* Bottom Relic Altar & Stone Console */}
      {!activeStoneId && (
        <footer className="flex flex-col items-center gap-gutter-sm sm:gap-gutter-md pb-gutter-xs">
          {/* Alignment / Active Stone Lore Tablet */}
          {showLoreTablet && (
            <section
              aria-label="Infinity Stone alignment status"
              className="pointer-events-auto w-full max-w-2xl rounded-md border border-light-primary/50 dark:border-dark-primary/50 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 px-gutter-lg py-gutter-md backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
            >
              <div className="flex items-start gap-gutter-md min-w-0">
                {hoveredStone ? (
                  <span
                    className={`w-3.5 h-3.5 rotate-45 shrink-0 mt-1.5 ${STONE_STYLES[hoveredStone.id].diamond}`}
                    aria-hidden="true"
                  />
                ) : (
                  <Sparkles
                    size={20}
                    className="text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <h1 className="font-relic text-title-md tracking-wider text-light-primary dark:text-dark-primary text-balance">
                    {hoveredStone
                      ? `${hoveredStone.name.toUpperCase()} — ${hoveredStone.chapterTitle.toUpperCase()}`
                      : "ALL 6 INFINITY STONES ALIGNED"}
                  </h1>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {hoveredStone
                      ? hoveredStone.chapterSummary
                      : `Select any Infinity Stone below to inspect ${data.name}'s engineering domain or open the full resume.`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    dismissSnapNotice()
                    setClassicView(true)
                  }}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:opacity-90 transition-colors ease-bento duration-300"
                >
                  <FileText size={16} aria-hidden="true" />
                  <span className="font-relic text-label-lg tracking-wide">Resume</span>
                </button>

                <button
                  type="button"
                  onClick={dismissTablet}
                  aria-label="Dismiss alignment banner"
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors ease-bento duration-300"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          {/* Infinity Stone Dock + Right Utility Cluster */}
          <div className="w-full max-w-7xl flex flex-col lg:flex-row items-center justify-center gap-gutter-sm">
            {/* 6 Infinity Stones + SNAP */}
            <div
              role="group"
              aria-label="Infinity Stones"
              className="pointer-events-auto w-full lg:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-sm rounded-md border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md"
            >
              {INFINITY_STONES.map((stone) => {
                const style = STONE_STYLES[stone.id]
                const isCollected = collectedStones.includes(stone.id)
                const isHovered = hoveredStoneId === stone.id
                return (
                  <button
                    key={stone.id}
                    type="button"
                    onClick={() => selectStone(stone.id)}
                    onMouseEnter={() => setHoveredStone(stone.id)}
                    onMouseLeave={() => setHoveredStone(null)}
                    onFocus={() => setHoveredStone(stone.id)}
                    onBlur={() => setHoveredStone(null)}
                    title={`${stone.name} (${stone.socketLabel}) — ${stone.chapterTitle}`}
                    className={`inline-flex min-h-11 sm:min-h-0 items-center justify-center sm:justify-start gap-gutter-xs px-gutter-sm py-gutter-xs rounded border text-light-on-surface dark:text-dark-on-surface transition-colors ease-bento duration-300 ${
                      isHovered
                        ? `${style.activeBorder} bg-light-surface-container dark:bg-dark-surface-container`
                        : isCollected
                          ? `border-light-primary/45 dark:border-dark-primary/45 bg-light-surface-container-low dark:bg-dark-surface-container-low ${style.hoverBorder}`
                          : `border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low ${style.hoverBorder}`
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rotate-45 shrink-0 ${style.diamond}`}
                      aria-hidden="true"
                    />
                    <span className="font-relic text-label-sm tracking-wide">{stone.name}</span>
                  </button>
                )
              })}

              <button
                type="button"
                onClick={triggerSnap}
                title="Snap the Infinity Gauntlet (S)"
                className="col-span-2 sm:w-auto inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-light-primary dark:border-dark-primary hover:opacity-90 active:scale-95 transition-all ease-bento duration-300"
              >
                <Sparkles size={15} aria-hidden="true" />
                <span className="font-relic text-label-lg tracking-widest">SNAP</span>
              </button>
            </div>

            {/* Command Palette & Switch Version */}
            <div className="pointer-events-auto w-full sm:w-auto flex items-center justify-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={openPalette}
                title="Command Palette (Ctrl+K)"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary backdrop-blur-md transition-colors ease-bento duration-300"
              >
                <Search size={15} className="text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-relic text-label-sm sm:hidden tracking-wide">Search</span>
                <kbd className="hidden sm:inline font-bento-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  Ctrl+K
                </kbd>
              </button>

              <button
                type="button"
                onClick={switchVersion}
                title="Switch portfolio version"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary backdrop-blur-md transition-colors ease-bento duration-300"
              >
                <Layers size={15} className="text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-relic text-label-sm tracking-wide">Switch Version</span>
              </button>
            </div>
          </div>

          {/* Subtle Keyboard & Interaction Hint */}
          <p className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center text-balance">
            Select any Infinity Stone to inspect domain • Drag 3D Gauntlet to rotate • Press S to Snap
          </p>
        </footer>
      )}
    </div>
  )
}
