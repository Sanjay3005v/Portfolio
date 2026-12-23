import { useEffect } from "react"
import { ShieldCheck, X } from "lucide-react"
import { OMNITRIX_ALIENS } from "../data/omnitrix"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import { AlienSilhouetteBadge } from "./AlienSilhouetteBadge"

export function CreditsModal() {
  const open = useOmnitrixStore((s) => s.creditsOpen)
  const setOpen = useOmnitrixStore((s) => s.setCreditsOpen)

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
        className="omni-panel-shadow flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-omni-neon/45 bg-ink-panel text-ink-text"
      >
        <div className="flex items-center justify-between border-b border-ink-border bg-ink-deep/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-omni-neon" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-omni-neon">
                OMNITRIX PORTFOLIO SYSTEM
              </p>
              <h2 className="text-base font-bold text-parchment">
                3D Watch, Alien Silhouettes &amp; Audio Credits
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close credits"
            className="rounded-lg border border-ink-border bg-ink-elevated p-1.5 text-ink-muted hover:border-omni-neon hover:text-omni-neon"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
          <section>
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-omni-neon">
              12 Alien DNA Profiles &amp; Portfolio Mapping
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {OMNITRIX_ALIENS.map((alien) => (
                <div
                  key={alien.id}
                  className="flex items-center gap-3 rounded-xl bg-ink-deep/85 px-3 py-2.5"
                >
                  <AlienSilhouetteBadge alien={alien} size="md" active />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-parchment">
                      #{alien.code} {alien.alienName} → {alien.sectionTitle}
                    </p>
                    <p className="truncate font-mono text-[10px] text-ink-muted">
                      {alien.species} · {alien.homeworld}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-ink-deep/85 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-omni-neon">
                Procedural 3D Omnitrix &amp; Silhouettes
              </p>
              <p className="mt-1.5 text-ink-muted">
                Built procedurally in Three.js &amp; React Three Fiber with custom 1024px Canvas
                textures for the hourglass dial, glowing diamond screen, and extracted alien
                silhouettes in <code className="text-omni-neon">/public/images/aliens/</code>.
              </p>
            </div>
            <div className="rounded-xl bg-ink-deep/85 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-omni-neon">
                Synthesized Web Audio SFX
              </p>
              <p className="mt-1.5 text-ink-muted">
                Pop-up latch, bezel ratchet clicks, transformation surge, and timeout chirps are
                synthesized in real time via the browser Web Audio API with zero external audio
                assets.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
