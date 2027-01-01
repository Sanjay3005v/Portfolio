import { useRef } from "react"
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  Power,
  Search,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import { OMNITRIX_ALIENS, getAlienDisplayMeta, type OmnitrixVersion } from "../data/omnitrix"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import type { PortfolioData } from "../types/portfolio"
import { AlienSilhouetteBadge, OmnitrixHourglassIcon } from "./AlienSilhouetteBadge"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"

const WATCH_VERSIONS: { id: OmnitrixVersion; label: string; tag: string }[] = [
  { id: "classic", label: "Classic OS", tag: "ORIGINAL" },
  { id: "af", label: "Alien Force", tag: "RECALIBRATED" },
  { id: "ultimatrix", label: "Ultimatrix", tag: "ULTIMATE ALIEN" },
]

/**
 * Omnitrix HUD Overlay (supports Classic OS, Alien Force Recalibrated & Ultimatrix):
 * - Top: Sanjay V identity badge + 3-era Watch Switcher + SFX mute & Classic Resume View toggles
 * - Bottom (Idle): Activate Omnitrix Dial CTA
 * - Bottom (Selecting): Live Alien DNA Callout + Slam Dial / Transform CTA + 12-Alien Dial Strip
 */
export function HudOverlay({ isMobile }: { isMobile: boolean }) {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const watchVersion = useOmnitrixStore((s) => s.watchVersion)
  const phase = useOmnitrixStore((s) => s.phase)
  const selectedIndex = useOmnitrixStore((s) => s.selectedIndex)
  const muted = useOmnitrixStore((s) => s.muted)

  const setWatchVersion = useOmnitrixStore((s) => s.setWatchVersion)
  const activateDial = useOmnitrixStore((s) => s.activateDial)
  const stepDial = useOmnitrixStore((s) => s.stepDial)
  const selectAlienInDial = useOmnitrixStore((s) => s.selectAlienInDial)
  const triggerTransform = useOmnitrixStore((s) => s.triggerTransform)
  const detransform = useOmnitrixStore((s) => s.detransform)
  const toggleMuted = useOmnitrixStore((s) => s.toggleMuted)
  const setClassicView = useOmnitrixStore((s) => s.setClassicView)

  const touchStartX = useRef<number | null>(null)
  const currentAlien = OMNITRIX_ALIENS[selectedIndex] ?? OMNITRIX_ALIENS[0]
  const currentMeta = getAlienDisplayMeta(currentAlien, watchVersion)
  const versionLabel =
    WATCH_VERSIONS.find((v) => v.id === watchVersion)?.tag ?? "OMNITRIX OS"

  return (
    <>
      {/* Top Floating Bar + Responsive Watch Version Switcher (stacked cleanly with zero overlap) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 p-2 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-full border border-ink-border bg-ink-panel/90 px-2.5 py-1.5 backdrop-blur-md sm:gap-3 sm:px-4">
            <OmnitrixHourglassIcon className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <div className="min-w-0">
              <h1
                className="truncate text-xs font-bold tracking-wider text-parchment sm:text-sm"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {data.name}
              </h1>
              <p className="truncate font-mono text-[11px] text-jade-bright">
                {data.title} · {versionLabel}
              </p>
            </div>
          </div>

          {/* Desktop Watch Version Switcher (Classic OS / Alien Force / Ultimatrix) */}
          <div
            role="group"
            aria-label="Select Omnitrix model"
            className="pointer-events-auto hidden items-center gap-1 rounded-full border border-ink-border bg-ink-panel/90 p-1 backdrop-blur-md lg:flex"
          >
            {WATCH_VERSIONS.map((v) => {
              const activeVer = watchVersion === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setWatchVersion(v.id)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition duration-300 ease-bento ${
                    activeVer
                      ? "bg-jade text-ink-void shadow-[0_0_12px_rgba(78,201,20,0.45)]"
                      : "text-ink-muted hover:text-parchment"
                  }`}
                >
                  {v.label}
                </button>
              )
            })}
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleMuted}
              title={muted ? "Unmute Omnitrix SFX" : "Mute Omnitrix SFX"}
              aria-label={muted ? "Unmute Omnitrix SFX" : "Mute Omnitrix SFX"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink-border bg-ink-panel/90 font-mono text-xs text-ink-text backdrop-blur-md transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:w-9"
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

            <InkThemeToggle className="h-11 w-11 rounded-full border border-ink-border bg-ink-panel/90 text-ink-text backdrop-blur-md hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:w-9" />

            <button
              type="button"
              onClick={() => setClassicView(true)}
              title="Classic Resume View"
              aria-label="Classic Resume View"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-jade/55 bg-ink-panel/90 px-2.5 font-mono text-[11px] font-semibold text-jade-bright backdrop-blur-md transition duration-300 ease-bento hover:border-omni-neon hover:bg-jade/15 sm:h-9 sm:min-w-0 sm:px-3 sm:text-xs"
            >
              <FileText size={14} />
              <span className="hidden md:inline">Classic View</span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
              title="Command Palette (Ctrl+K)"
              aria-label="Command Palette"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink-border bg-ink-panel/90 font-mono text-[11px] text-ink-text backdrop-blur-md transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:w-9"
            >
              <Search size={14} />
            </button>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
              }
              title="Switch portfolio version"
              aria-label="Switch portfolio version"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-ink-border bg-ink-panel/90 px-2.5 font-mono text-[11px] text-ink-text backdrop-blur-md transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:min-w-0 sm:px-3"
            >
              <Layers size={14} />
              <span className="hidden sm:inline">Switch Version</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Watch Version Switcher */}
        <div className="flex justify-center lg:hidden">
          <div
            role="group"
            aria-label="Select Omnitrix model"
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-ink-border bg-ink-panel/92 p-1 backdrop-blur-md"
          >
            {WATCH_VERSIONS.map((v) => {
              const activeVer = watchVersion === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setWatchVersion(v.id)}
                  className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold transition duration-300 ease-bento ${
                    activeVer
                      ? "bg-jade text-ink-void shadow-[0_0_10px_rgba(78,201,20,0.4)]"
                      : "text-ink-muted hover:text-parchment"
                  }`}
                >
                  {v.label}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Bottom Interactive Omnitrix Deck (Idle & Selecting) */}
      {phase !== "transformed" && phase !== "transforming" && (
        <div
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return
            const dx = e.changedTouches[0].clientX - touchStartX.current
            touchStartX.current = null
            if (Math.abs(dx) > 36) stepDial(dx < 0 ? 1 : -1)
          }}
          className="pointer-events-none fixed inset-x-0 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-1.5 px-2.5"
        >
          {phase === "idle" ? (
            <div className="pointer-events-auto flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={activateDial}
                className="omni-glow-ring inline-flex items-center gap-2.5 rounded-full border border-omni-neon/80 bg-ink-panel/92 px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-omni-neon backdrop-blur-md transition duration-300 ease-bento hover:scale-[1.03] hover:bg-jade/20 active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm"
              >
                <Power size={16} />
                <span>Activate Omnitrix Dial</span>
              </button>
              <p className="max-w-[92vw] rounded-full bg-ink-panel/85 px-3 py-1 text-center font-mono text-[11px] text-ink-muted backdrop-blur-md">
                {isMobile
                  ? "Tap the watch face to open the DNA dial"
                  : "Click the watch face or press Space to open the DNA dial"}
              </p>
            </div>
          ) : (
            <>
              {/* Compact Active Silhouette/Hologram Readout + Slam Dial Action */}
              <div className="pointer-events-auto flex w-full max-w-md flex-wrap items-center justify-between gap-2 rounded-2xl border border-omni-neon/45 bg-ink-panel/92 px-3 py-1.5 backdrop-blur-md sm:max-w-xl sm:px-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <AlienSilhouetteBadge alien={currentAlien} version={watchVersion} size="md" active />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-omni-neon">
                      DNA #{currentAlien.code} · {currentMeta.name} ({currentMeta.species})
                    </p>
                    <p className="truncate text-xs font-bold text-parchment sm:text-sm">
                      {currentAlien.sectionTitle}{" "}
                      <span className="font-mono text-[11px] font-normal text-ink-muted">
                        — {currentAlien.subtitle}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepDial(-1)}
                    aria-label="Previous alien"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-ink-border bg-ink-deep text-parchment transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:w-9"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerTransform()}
                    className="omni-glow-ring inline-flex h-8 items-center gap-1.5 rounded-xl border border-omni-neon bg-jade/25 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-parchment transition duration-300 ease-bento hover:bg-omni-neon hover:text-ink-void active:scale-95 sm:h-9 sm:px-3.5 sm:text-xs"
                  >
                    <Zap size={14} />
                    <span>Transform</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => stepDial(1)}
                    aria-label="Next alien"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-ink-border bg-ink-deep text-parchment transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon sm:h-9 sm:w-9"
                  >
                    <ChevronRight size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => detransform(false)}
                    aria-label="Close dial"
                    title="Retract dial (Esc)"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-ink-border bg-ink-deep text-ink-muted transition duration-300 ease-bento hover:border-cinnabar hover:text-cinnabar sm:h-9 sm:w-9"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Single-Row 12-Alien DNA Selector Strip */}
              <div className="pointer-events-auto flex w-fit max-w-[96vw] items-center justify-start gap-1 overflow-x-auto rounded-2xl border border-ink-border bg-ink-panel/90 px-2 py-1 backdrop-blur-md">
                {OMNITRIX_ALIENS.map((alien, idx) => {
                  const isSelected = idx === selectedIndex
                  const meta = getAlienDisplayMeta(alien, watchVersion)
                  return (
                    <button
                      key={alien.id}
                      type="button"
                      onClick={() => selectAlienInDial(alien.id)}
                      title={`${meta.name} — ${alien.sectionTitle}`}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 font-mono text-[11px] transition duration-300 ease-bento ${
                        isSelected
                          ? "border border-omni-neon/70 bg-jade/25 font-bold text-parchment shadow-[0_0_10px_rgba(57,255,20,0.25)]"
                          : "text-ink-muted hover:bg-ink-elevated hover:text-parchment"
                      }`}
                    >
                      <AlienSilhouetteBadge alien={alien} version={watchVersion} size="sm" active={isSelected} />
                      <span>{isMobile ? meta.name : alien.sectionTitle}</span>
                    </button>
                  )
                })}
              </div>

              <p className="hidden rounded-full bg-ink-panel/85 px-3 py-1 font-mono text-[11px] text-ink-muted backdrop-blur-md sm:block">
                Drag dial or scroll to twist bezel · Click watch core (or Transform / Enter) to slam down
              </p>
            </>
          )}
        </div>
      )}
    </>
  )
}
