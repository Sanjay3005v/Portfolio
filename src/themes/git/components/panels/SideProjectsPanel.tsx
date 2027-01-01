import { GraduationCap, BookOpen, Landmark, MessageSquare, Gift, Radio, MapPin, Layers, ExternalLink } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { GitHubIcon } from "../icons"
import { sideProjects, type SideProject } from "../../../../data/sideProjects"

const ICONS: Record<SideProject["icon"], typeof GraduationCap> = {
  mindset: GraduationCap,
  rag: BookOpen,
  bank: Landmark,
  chat: MessageSquare,
  gift: Gift,
  audio: Radio,
  map: MapPin,
}

export function SideProjectsPanel() {
  return (
    <Panel filename="side-quests.tsx" icon={<Layers size={14} />} accent="var(--color-accent-purple)" nodeKey="sideprojects">
      <TypedComment text="// feat: side-quests — other builds from github.com/sanjay3005v" />
      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {sideProjects.map((p) => {
          const Icon = ICONS[p.icon]
          return (
            <div
              key={p.name}
              className="flex flex-col rounded border border-border bg-bg-inset p-4 transition-[transform,border-color] duration-300 ease-bento hover:-translate-y-0.5 hover:border-accent-purple"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border bg-bg-elevated text-accent-purple">
                  <Icon size={16} />
                </span>
                <h3 className="font-semibold text-accent-yellow">{p.name}</h3>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-text">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <span key={t} className="rounded border border-border px-1.5 py-0.5 text-[11px] text-accent-blue">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-4 text-xs">
                <a
                  href={p.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-accent-teal underline decoration-dotted hover:text-accent-green"
                >
                  <GitHubIcon size={12} /> github
                </a>
                {p.live && (
                  <a
                    href={p.live}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-accent-teal underline decoration-dotted hover:text-accent-green"
                  >
                    <ExternalLink size={12} /> live demo
                  </a>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
