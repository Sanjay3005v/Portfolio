import { useEffect } from "react"
import { ShieldCheck, X } from "lucide-react"
import { INFINITY_STONES } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"

export function CreditsModal() {
  const open = useGauntletStore((s) => s.creditsOpen)
  const setOpen = useGauntletStore((s) => s.setCreditsOpen)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  if (!open) return null

  return (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-void/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="gauntlet-panel-shadow flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gold/45 bg-ink-panel text-ink-text"
      >
        <div className="flex items-center justify-between border-b border-ink-border bg-ink-deep/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-gold" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-gold">
                INFINITY GAUNTLET PORTFOLIO
              </p>
              <h2 className="text-base font-bold text-parchment">
                6 Infinity Stones Mapping &amp; Procedural Credits
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close credits"
            className="rounded-lg border border-ink-border bg-ink-elevated p-1.5 text-ink-muted hover:border-gold hover:text-gold"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
          <section>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-gold">
              6 Infinity Stones → Portfolio Chapters
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {INFINITY_STONES.map((stone) => (
                <div
                  key={stone.id}
                  className="flex items-center gap-3 rounded-xl bg-ink-deep/85 px-3 py-2.5"
                >
                  <span
                    className="h-4 w-4 shrink-0 rotate-45 rounded-xs border border-white/60"
                    style={{
                      backgroundColor: stone.color,
                      boxShadow: `0 0 10px ${stone.glowColor}`,
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-parchment">
                      {stone.name} ({stone.socketLabel})
                    </p>
                    <p className="truncate font-mono text-[10px] text-ink-muted">
                      {stone.chapterTitle} — {stone.sections.join(" + ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-ink-deep/85 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                Procedural 3D Uru Gauntlet
              </p>
              <p className="mt-1.5 text-ink-muted">
                Articulated left-handed Infinity Gauntlet sculpted in Three.js &amp; React Three
                Fiber with procedural hammered Uru-gold PBR textures, 3-joint articulated fingers,
                and 6 dynamic-lit Infinity Stones.
              </p>
            </div>
            <div className="rounded-xl bg-ink-deep/85 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                Synthesized Cosmic Web Audio
              </p>
              <p className="mt-1.5 text-ink-muted">
                Stone chimes, harmonic selection surges, and the Gauntlet Snap shockwave are
                synthesized in real time using the browser Web Audio API.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
