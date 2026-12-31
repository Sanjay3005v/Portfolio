import {
  Brain,
  ExternalLink,
  Gift,
  Headphones,
  Landmark,
  MapPin,
  MessageSquare,
  Satellite,
  Sparkles,
} from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { GitHubIcon } from "../icons"
import { getNode } from "../../data/starChart"
import { sideProjects, type SideProject } from "../../../../data/sideProjects"

const OUTPOST_ICONS: Record<
  SideProject["icon"],
  React.ComponentType<{ size?: number; className?: string }>
> = {
  mindset: Sparkles,
  rag: Brain,
  bank: Landmark,
  chat: MessageSquare,
  gift: Gift,
  audio: Headphones,
  map: MapPin,
}

export function OutpostsPanel({ onClose }: { onClose: () => void }) {
  const node = getNode("outposts")

  return (
    <HudPanel node={node} icon={<Satellite size={16} />} onClose={onClose}>
      <TelemetryLabel text="fringe outposts // 6 deployed builds" />

      <p className="mt-2 text-xs leading-relaxed text-text-dim">
        Smaller orbital outposts & side-quest builds across AI/RAG, .NET, real-time
        systems, and Android. Dock at any outpost to inspect source or live telemetry.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3.5">
        {sideProjects.map((proj, idx) => {
          const Icon = OUTPOST_ICONS[proj.icon]
          return (
            <div
              key={proj.name}
              className="group rounded-xl border border-hud-border bg-hud-inset/80 p-4 transition duration-300 ease-bento hover:border-amber/55"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber/35 bg-amber/10 text-amber">
                    <Icon size={16} />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-amber/85">
                      OUTPOST-0{idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-ds-text">
                      {proj.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-hud-border bg-hud-panel px-2 py-1 font-mono text-[11px] text-ds-text-dim transition duration-300 ease-bento hover:border-cyan hover:text-cyan"
                  >
                    <GitHubIcon size={12} /> Code
                  </a>
                  {proj.live && (
                    <a
                      href={proj.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-teal/40 bg-teal/15 px-2 py-1 font-mono text-[11px] text-teal transition duration-300 ease-bento hover:bg-teal/25"
                    >
                      <ExternalLink size={12} /> Live
                    </a>
                  )}
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-ds-text-dim">
                {proj.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {proj.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-hud-panel px-2 py-0.5 font-mono text-[11px] text-cyan/90"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </HudPanel>
  )
}
