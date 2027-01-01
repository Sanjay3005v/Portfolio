import { useEffect, useRef } from "react"
import { Rocket, Braces, Diff, Layers, Briefcase, BadgeCheck, Activity, Send } from "lucide-react"
import { graphNodes, type NodeId } from "../data/graph"

const ICONS: Record<NodeId, typeof Rocket> = {
  hero: Rocket,
  skills: Braces,
  project: Diff,
  sideprojects: Layers,
  experience: Briefcase,
  certifications: BadgeCheck,
  livestats: Activity,
  contact: Send,
}

const LABELS: Record<NodeId, string> = {
  hero: "About",
  skills: "Skills",
  project: "Project",
  sideprojects: "Builds",
  experience: "Experience",
  certifications: "Certs",
  livestats: "Stats",
  contact: "Contact",
}

export function MobileNav({
  activeId,
  onSelect,
}: {
  activeId: NodeId
  onSelect: (id: NodeId) => void
}) {
  const activeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" })
  }, [activeId])

  return (
    <nav
      aria-label="Sections"
      className="git-nav-fade sticky top-0 z-20 border-b border-border bg-bg-elevated md:hidden"
    >
      <div className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {graphNodes.map((n) => {
          const Icon = ICONS[n.id]
          const isActive = n.id === activeId
          return (
            <button
              key={n.id}
              ref={isActive ? activeRef : undefined}
              type="button"
              onClick={() => onSelect(n.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs transition-colors duration-300 ease-bento active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-blue ${
                isActive
                  ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                  : "border-border text-text-dim hover:border-accent-blue/50 hover:text-text"
              }`}
            >
              <Icon size={13} aria-hidden />
              {LABELS[n.id]}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
