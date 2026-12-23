import { useRef } from "react"
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Info,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react"
import { ZODIAC_SPECS } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"

/**
 * Floating Ink & Jade HUD:
 * - Top: Vault title + Unlock-All SVG ring progress + Finale trigger + Mute toggle + Classic View + Credits
 * - Bottom: Accessible Keyboard Ring (ArrowLeft/Right + Enter) & Mobile Swipeable Carousel
 */
export function HudOverlay({ isMobile }: { isMobile: boolean }) {
  const phase = useVaultStore((s) => s.phase)
  const activeId = useVaultStore((s) => s.activeId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const unlocked = useVaultStore((s) => s.unlocked)
  const finaleActive = useVaultStore((s) => s.finaleActive)
  const muted = useVaultStore((s) => s.muted)

  const stepFocus = useVaultStore((s) => s.stepFocus)
  const setFocusedIndex = useVaultStore((s) => s.setFocusedIndex)
  const requestActivate = useVaultStore((s) => s.requestActivate)
  const toggleMuted = useVaultStore((s) => s.toggleMuted)
  const setClassicView = useVaultStore((s) => s.setClassicView)
  const setCreditsOpen = useVaultStore((s) => s.setCreditsOpen)
  const replayIntro = useVaultStore((s) => s.replayIntro)
  const triggerFinale = useVaultStore((s) => s.triggerFinale)
  const stopFinale = useVaultStore((s) => s.stopFinale)

  const touchStartX = useRef<number | null>(null)
  const count = unlocked.length
  const pct = count / ZODIAC_SPECS.length
  const radius = 15
  const circum = 2 * Math.PI * radius
  const focusedSpec = ZODIAC_SPECS[focusedIndex]

  return (
    <>
      {/* Top Floating Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        {/* Left Crest + Unlock Progress Ring */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-gold/35 bg-ink-panel/85 px-3.5 py-1.5 backdrop-blur-md">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
            <svg className="h-9 w-9 -rotate-90" viewBox="0 0 38 38">
              <circle
                cx="19"
                cy="19"
                r={radius}
                fill="none"
                stroke="rgba(39,55,107,0.75)"
                strokeWidth="3"
              />
              <circle
                cx="19"
                cy="19"
                r={radius}
                fill="none"
                stroke={count === 12 ? "#e2b857" : "#2ec492"}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circum}
                strokeDashoffset={circum * (1 - pct)}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-bold text-parchment">
              {count}
            </span>
          </div>

          <div className="min-w-0">
            <h1
              className="text-sm font-bold tracking-wider text-parchment sm:text-base"
              style={{ fontFamily: "var(--font-display)" }}
            >
              ZODIAC VAULT
            </h1>
            <p className="font-mono text-[10px] text-jade-bright">
              {count === 12 ? "ALL 12 UNLOCKED!" : `${count}/12 TALISMANS UNLOCKED`}
            </p>
          </div>

          {count === 12 && (
            <button
              type="button"
              onClick={finaleActive ? stopFinale : triggerFinale}
              className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 font-mono text-[10px] font-bold text-ink-void transition hover:brightness-110"
            >
              <Sparkles size={11} />
              <span>{finaleActive ? "Stop Finale" : "Vault Finale"}</span>
            </button>
          )}
        </div>

        {/* Right Action Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink-border bg-ink-panel/85 px-3 py-1.5 font-mono text-[11px] text-ink-text backdrop-blur-md transition hover:border-gold hover:text-gold"
          >
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} className="text-jade-bright" />}
            <span className="hidden sm:inline">{muted ? "Muted" : "Sound On"}</span>
          </button>

          <button
            type="button"
            onClick={replayIntro}
            className="hidden items-center gap-1.5 rounded-full border border-ink-border bg-ink-panel/85 px-3 py-1.5 font-mono text-[11px] text-ink-text backdrop-blur-md transition hover:border-jade hover:text-jade-bright sm:inline-flex"
          >
            <RotateCcw size={12} />
            <span>Intro</span>
          </button>

          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink-border bg-ink-panel/85 px-3 py-1.5 font-mono text-[11px] text-ink-text backdrop-blur-md transition hover:border-gold hover:text-gold"
          >
            <Info size={13} />
            <span>Credits</span>
          </button>

          <button
            type="button"
            onClick={() => setClassicView(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-jade/45 bg-jade/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-jade-bright backdrop-blur-md transition hover:bg-jade/25"
          >
            <FileText size={13} />
            <span>Classic View</span>
          </button>
        </div>
      </header>

      {/* Bottom Ring Navigator / Mobile Swipe Carousel */}
      {phase !== "intro" && !activeId && (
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
          className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-3"
        >
          {isMobile ? (
            /* Mobile Swipeable Carousel Card */
            <div className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-2 rounded-2xl border border-gold/45 bg-ink-panel/92 px-3 py-2.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => stepFocus(-1)}
                aria-label="Previous talisman"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-deep text-parchment"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => requestActivate(focusedSpec.id)}
                className="flex min-w-0 flex-1 items-center justify-center gap-2.5 px-2 text-left"
              >
                <img
                  src={focusedSpec.imageUrl}
                  alt={focusedSpec.animal}
                  className="h-9 w-9 shrink-0 object-cover"
                  style={{
                    clipPath:
                      "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                  }}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] font-bold uppercase text-gold">
                    {focusedSpec.hanzi} {focusedSpec.talismanName}
                  </p>
                  <p className="truncate text-xs font-semibold text-parchment">
                    Tap: {focusedSpec.sectionTitle}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => stepFocus(1)}
                aria-label="Next talisman"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-deep text-parchment"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          ) : (
            /* Desktop Accessible Keyboard Ring Bar */
            <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-ink-border bg-ink-panel/85 px-2.5 py-1.5 backdrop-blur-md">
              {ZODIAC_SPECS.map((z, idx) => {
                const isSelected = idx === focusedIndex
                const isDone = unlocked.includes(z.id)
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setFocusedIndex(idx)
                      requestActivate(z.id)
                    }}
                    title={`${z.talismanName} — ${z.sectionTitle}`}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] transition ${
                      isSelected
                        ? "bg-gold/20 font-bold text-gold"
                        : isDone
                          ? "text-jade-bright hover:bg-ink-elevated"
                          : "text-ink-muted hover:text-parchment"
                    }`}
                  >
                    <span>{z.hanzi}</span>
                    <span>{z.animal}</span>
                  </button>
                )
              })}
            </div>
          )}

          {!isMobile && (
            <p className="font-mono text-[10px] text-ink-muted/85">
              Drag to orbit · Arrow keys + Enter or click any talisman to awaken power
            </p>
          )}
        </div>
      )}
    </>
  )
}
