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
  return (
    <nav className="sticky top-0 z-20 flex gap-2 overflow-x-auto border-b border-border bg-bg-elevated px-3 py-2.5 md:hidden">
      {graphNodes.map((n) => {
        const Icon = ICONS[n.id]
        const isActive = n.id === activeId
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelect(n.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
              isActive
                ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                : "border-border text-text-dim hover:border-accent-blue/50"
            }`}
          >
            <Icon size={13} />
            {LABELS[n.id]}
          </button>
        )
      })}
    </nav>
  )
}
