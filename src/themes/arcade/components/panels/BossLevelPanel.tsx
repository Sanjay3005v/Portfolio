import { useState } from "react"
import { ChevronDown, ChevronRight, Skull, Wrench } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { ArchitectureDiagram } from "../../../../components/ArchitectureDiagram"
import { getLevel } from "../../data/worldMap"
import { project } from "../../../../data/project"

export function BossLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("boss")
  const [defeated, setDefeated] = useState<Set<number>>(() => new Set([0]))
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const total = project.diffs.length
  const remainingHp = Math.round(((total - defeated.size) / total) * 100)

  function togglePhase(idx: number) {
    setOpenIdx(openIdx === idx ? null : idx)
    setDefeated((prev) => {
      const next = new Set(prev)
      next.add(idx)
      return next
    })
  }

  return (
    <PixelPanel level={level} icon={<Skull size={16} />} onClose={onClose}>
      {/* Boss Health Bar */}
      <div className="border-2 border-pixel-red bg-arcade-inset p-3.5 shadow-[0_8px_24px_-8px_rgba(255,71,87,0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px]">
          <span className="text-pixel-red">
            {remainingHp > 0 ? `ACTIVE THREAT — BOSS: ${project.tag}` : `CLEARED — BOSS: ${project.tag}`}
          </span>
          <span className="text-pixel-gold">
            HP {remainingHp}% ({total - defeated.size}/{total} REMAINING)
          </span>
        </div>
        <div className="mt-2 h-4 border-2 border-arcade-border bg-arcade-bg p-0.5">
          <div
            className="h-full bg-pixel-red transition-[width] duration-300 ease-bento"
            style={{ width: `${remainingHp}%` }}
          />
        </div>
        {remainingHp === 0 && (
          <p className="mt-2 font-pixel text-[10px] text-pixel-green">
            BOSS DEFEATED! ALL {total} PHASES CLEARED!
          </p>
        )}
      </div>

      <h1 className="mt-4 font-pixel text-xs leading-relaxed text-pixel-cream sm:text-sm">
        {project.name}
      </h1>
      <p className="mt-1 font-mono text-xs text-pixel-cyan">Role: {project.role}</p>

      <p className="mt-3 text-xs leading-relaxed text-pixel-cream sm:text-sm">
        {project.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tech.map((t) => (
          <span
            key={t}
            className="border border-pixel-cyan/60 bg-arcade-inset px-2 py-0.5 font-mono text-[11px] text-pixel-cyan"
          >
            {t}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-pixel-dim">
        <Wrench size={12} className="text-pixel-gold" />
        <span>Tools: {project.tools.join(" · ")}</span>
      </div>

      {/* Boss Phases Checklist */}
      <div className="mt-4">
        <ArchitectureDiagram variant="arcade" />
      </div>

      <div className="mt-5 space-y-2">
        <p className="font-pixel text-[10px] text-pixel-gold">
          EXPAND PHASES TO DEAL DAMAGE ({defeated.size}/{total} CLEARED)
        </p>

        {project.diffs.map((entry, idx) => {
          const isOpen = openIdx === idx
          const isCleared = defeated.has(idx)
          return (
            <div
              key={entry.label}
              className={`border-2 bg-arcade-inset/90 ${
                isCleared ? "border-pixel-green/70" : "border-arcade-border"
              }`}
            >
              <button
                type="button"
                onClick={() => togglePhase(idx)}
                aria-expanded={isOpen}
                className="flex min-h-11 w-full items-center justify-between gap-2 whitespace-normal px-3 py-2.5 text-left transition-colors duration-300 ease-bento hover:bg-arcade-panel/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-pixel-gold"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`shrink-0 whitespace-nowrap font-pixel text-[10px] ${
                      isCleared ? "text-pixel-green" : "text-pixel-red"
                    }`}
                  >
                    {isCleared ? "[OK]" : `[P${idx + 1}]`}
                  </span>
                  <span className="text-xs font-semibold text-pixel-cream">
                    {entry.label}
                  </span>
                </div>
                {isOpen ? (
                  <ChevronDown size={14} className="shrink-0 text-pixel-gold" />
                ) : (
                  <ChevronRight size={14} className="shrink-0 text-pixel-dim" />
                )}
              </button>

              {isOpen && (
                <div className="border-t-2 border-arcade-border px-3 py-2.5 text-xs leading-relaxed text-pixel-cream">
                  {entry.detail}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </PixelPanel>
  )
}
