import { useEffect } from "react"
import { ExternalLink, ShieldCheck, X } from "lucide-react"
import { useVaultStore } from "../store/useVaultStore"
import { ZODIAC_SPECS } from "../data/zodiac"

const MODEL_AUTHORS: Record<string, { title: string; author: string; source: string }> = {
  rat: { title: "Creature: Rat", author: "CruzR (OpenGameArt)", source: "https://opengameart.org/content/creature-rat" },
  ox: { title: "Auroch Bull", author: "OpenGameArt Community", source: "https://opengameart.org/content/auroch-male-and-female" },
  tiger: { title: "Tiger", author: "cdgramos (OpenGameArt)", source: "https://opengameart.org/content/tiger" },
  rabbit: { title: "Hand-painted Bunny", author: "kooow (OpenGameArt)", source: "https://opengameart.org/content/hand-painted-bunny-unrigged-version" },
  dragon: { title: "Cethiel's Dragon 3D", author: "kooow (OpenGameArt)", source: "https://opengameart.org/content/cethiels-dragon-3d" },
  snake: { title: "Cobra", author: "VWolfdog (OpenGameArt)", source: "https://opengameart.org/content/cobra-0" },
  horse: { title: "Ultimate Animated Animals: Horse", author: "Quaternius", source: "https://quaternius.com/packs/ultimateanimatedanimals.html" },
  goat: { title: "Beisa Oryx", author: "OpenGameArt Community", source: "https://opengameart.org/content/beisa-oryx-a-type-of-antelope" },
  monkey: { title: "Cube Pets: Monkey", author: "Kenney", source: "https://kenney.nl/assets/cube-pets" },
  rooster: { title: "Rooster (Animated)", author: "abdolama (OpenGameArt)", source: "https://opengameart.org/content/rooster-animated" },
  dog: { title: "Ultimate Animated Animals: Shiba Inu", author: "Quaternius", source: "https://quaternius.com/packs/ultimateanimatedanimals.html" },
  pig: { title: "Low Poly 3D Pig", author: "OpenGameArt Community", source: "https://opengameart.org/content/low-poly-3d-pig" },
}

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
                CC0 & CC-BY 3.0 ATTRIBUTION
              </p>
              <h2 className="text-base font-bold text-parchment">
                3D Models, SVGs, Textures &amp; Audio Credits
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
              Zodiac 3D Sculptures (CC0 1.0 Public Domain)
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ZODIAC_SPECS.map((z) => {
                const info = MODEL_AUTHORS[z.id]
                return (
                  <div
                    key={z.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep/80 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-parchment">
                        {z.animal} — {info.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-ink-muted">
                        {info.author} · CC0 1.0
                      </p>
                    </div>
                    <a
                      href={info.source}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 text-gold hover:text-jade"
                      aria-label={`Source for ${z.animal}`}
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-ink-deep/80 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                Temple Props &amp; Sound FX
              </p>
              <p className="mt-1.5 text-ink-muted">
                Courtyard Altar, Pillars, Lanterns &amp; Rocks (Kenney Graveyard Kit — CC0) and Gong /
                Impact / Chime / Whoosh SFX (Kenney Impact Sounds — CC0).
              </p>
            </div>
            <div className="rounded-xl bg-ink-deep/80 p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase text-gold">
                Textures &amp; Engraved SVGs
              </p>
              <p className="mt-1.5 text-ink-muted">
                Stone Slate Diffuse/Rough &amp; Sky Reference (Poly Haven — CC0 1.0). Extruded Zodiac
                Emblems (Game-Icons.net — Delapouite, Lorc, Skoll — CC-BY 3.0).
              </p>
            </div>
          </section>

          <p className="font-mono text-[11px] text-ink-muted">
            Full manifest saved in{" "}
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
