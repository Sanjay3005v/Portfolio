import { useState } from "react"
import { Swords, Check } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { getLevel } from "../../data/worldMap"
import { skillGroups } from "../../../../data/skills"

export function SkillTreeLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("skilltree")
  const [equipped, setEquipped] = useState<string>("C#")

  return (
    <PixelPanel level={level} icon={<Swords size={16} />} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-pixel-cyan bg-arcade-inset p-3">
        <span className="font-pixel text-[9px] text-pixel-cyan">
          EQUIPPED GEAR:
        </span>
        <span className="font-pixel text-[10px] text-pixel-gold">{equipped}</span>
      </div>

      <p className="mt-2.5 font-mono text-xs text-pixel-dim">
        // Click any skill slot to equip it to your active loadout.
      </p>

      <div className="mt-4 space-y-4">
        {skillGroups.map((group) => (
          <div
            key={group.label}
            className="border-2 border-arcade-border bg-arcade-inset/80 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-pixel text-[10px] uppercase text-pixel-gold">
                {group.label.replace("_", " ")}
              </h3>
              <span className="font-mono text-[11px] text-pixel-dim">
                {group.comment}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {group.items.map((item) => {
                const isEquipped = equipped === item
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setEquipped(item)}
                    className={`pixel-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs transition hover:-translate-y-0.5 ${
                      isEquipped
                        ? "border-pixel-gold bg-pixel-gold/20 text-pixel-gold"
                        : "bg-arcade-panel text-pixel-cream hover:border-pixel-cyan hover:text-pixel-cyan"
                    }`}
                  >
                    {isEquipped && <Check size={12} />}
                    <span>{item}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </PixelPanel>
  )
}
