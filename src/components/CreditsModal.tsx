import { useEffect } from "react"
import { ShieldCheck, X } from "lucide-react"
import { useVaultStore } from "../store/useVaultStore"
import { PORTFOLIO_NODES } from "../data/zodiac"

export function CreditsModal() {
  const open = useVaultStore((s) => s.creditsOpen)
  const setOpen = useVaultStore((s) => s.setCreditsOpen)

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
        className="ink-scroll-shadow flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gold/45 bg-ink-panel text-ink-text"
      >
        <div className="flex items-center justify-between bg-ink-deep/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-jade" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-gold">
                CC0 &amp; CC-BY 3.0 ATTRIBUTION
              </p>
              <h2 className="text-base font-bold text-parchment">
                Iconography, Textures &amp; Artwork Credits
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
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-jade">
              Cel-Shaded Medallion Motifs (/public/images/talismans/)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PORTFOLIO_NODES.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center gap-3 rounded-xl bg-ink-deep/80 px-3 py-2.5"
                >
                  <img
                    src={n.imageUrl}
                    alt={n.animal}
                    className="h-9 w-9 shrink-0 object-cover"
                    style={{
                      clipPath:
                        "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-parchment">
                      {n.sectionTitle} ({n.animal})
                    </p>
                    <p className="truncate font-mono text-[10px] text-ink-muted">
                      Game-Icons.net SVG motif (CC-BY 3.0) on cel-shaded stone
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-ink-deep/80 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                3D Geometry &amp; Surfaces
              </p>
              <p className="mt-1.5 text-ink-muted">
                Procedural octagonal stone medallions paired with Poly Haven Slate stone
                textures (<code className="text-jade">castle_wall_slates</code>, CC0 1.0).
              </p>
            </div>
            <div className="rounded-xl bg-ink-deep/80 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                Backdrop &amp; Icon Authors
              </p>
              <p className="mt-1.5 text-ink-muted">
                Original twilight mountain pagoda cyclorama (<code className="text-jade">vault-bg.jpg</code>)
                and Game-Icons.net contributors (Delapouite, Lorc, Skoll — CC-BY 3.0).
              </p>
            </div>
          </section>

          <p className="font-mono text-[11px] text-ink-muted">
            Manifest saved in{" "}
            <code className="rounded bg-ink-deep px-1.5 py-0.5 text-jade">
              /public/models/CREDITS.md
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
