import {
  Brain,
  ExternalLink,
  Gift,
  Headphones,
  Landmark,
  Map,
  MessageSquare,
  Sparkles,
} from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { GitHubIcon } from "../icons"
import { getLevel } from "../../data/worldMap"
import { sideProjects, type SideProject } from "../../../../data/sideProjects"

const QUEST_ICONS: Record<
  SideProject["icon"],
  React.ComponentType<{ size?: number; className?: string }>
> = {
  mindset: Sparkles,
  rag: Brain,
  bank: Landmark,
  chat: MessageSquare,
  gift: Gift,
  audio: Headphones,
  map: Map,
}

export function SideQuestsLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("quests")

  return (
    <PixelPanel level={level} icon={<Map size={16} />} onClose={onClose}>
      <p className="font-mono text-xs text-pixel-dim">
        // Optional bonus stages & side quests across AI, .NET, WebSockets, and Android.
      </p>

      <div className="mt-4 space-y-3">
        {sideProjects.map((proj, idx) => {
          const Icon = QUEST_ICONS[proj.icon]
          return (
            <div
              key={proj.name}
              className="border-2 border-arcade-border bg-arcade-inset/85 p-3.5 transition-colors duration-300 ease-bento hover:border-pixel-gold"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-pixel-gold bg-arcade-panel text-pixel-gold">
                    <Icon size={15} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="font-pixel text-[10px] text-pixel-gold">
                      QUEST 0{idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-pixel-cream">
                      {proj.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-btn inline-flex min-h-9 items-center gap-1 bg-arcade-panel px-2.5 py-1 font-mono text-xs text-pixel-cream transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-cyan hover:text-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
                  >
                    <GitHubIcon size={12} /> Code
                  </a>
                  {proj.live && (
                    <a
                      href={proj.live}
                      target="_blank"
                      rel="noreferrer"
                      className="pixel-btn inline-flex min-h-9 items-center gap-1 border-pixel-green bg-pixel-green/15 px-2.5 py-1 font-mono text-xs text-pixel-green transition-[background-color,transform] duration-300 ease-bento hover:bg-pixel-green/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
                    >
                      <ExternalLink size={12} aria-hidden="true" /> Play
                    </a>
                  )}
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-pixel-cream">
                {proj.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {proj.tech.map((t) => (
                  <span
                    key={t}
                    className="border border-arcade-border bg-arcade-panel px-2 py-0.5 font-mono text-[11px] text-pixel-cyan"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </PixelPanel>
  )
}
