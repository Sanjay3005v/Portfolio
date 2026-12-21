import { useState } from "react"
import { Diff } from "lucide-react"
import { Panel, Comment, TypedComment } from "../Panel"
import { ArchitectureDiagram } from "../../../../components/ArchitectureDiagram"
import { project } from "../../../../data/project"

export function ProjectPanel() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <Panel filename="project.diff" icon={<Diff size={14} />} accent="var(--color-accent-orange)" nodeKey="project">
      <TypedComment text="// feat: pet-insurance-poc" />
      <div className="mt-2 flex flex-wrap items-baseline gap-2">
        <h2 className="text-xl font-bold text-accent-yellow">{project.name}</h2>
        <span className="rounded bg-accent-purple/20 px-2 py-0.5 text-xs text-accent-purple">{project.tag}</span>
      </div>
      <p className="text-sm text-accent-teal">{project.role}</p>

      <p className="mt-3 text-sm leading-relaxed text-text">{project.description}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tech.map((t) => (
          <span key={t} className="rounded border border-border px-1.5 py-0.5 text-[11px] text-accent-blue">
            {t}
          </span>
        ))}
      </div>

      <div className="mt-4">
        <ArchitectureDiagram variant="git" />
      </div>

      <Comment>
        <span className="mt-5 block">// roles_and_responsibilities</span>
      </Comment>
      <div className="mt-2 divide-y divide-border rounded border border-border">
        {project.diffs.map((d, i) => {
          const isOpen = openIdx === i
          return (
            <div key={d.label}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : i)}
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-bg-inset"
              >
                <span className="mt-0.5 text-accent-green">{isOpen ? "âˆ’" : "+"}</span>
                <span className="font-semibold text-accent-teal">{d.label}</span>
              </button>
              {isOpen && (
                <div className="border-t border-border bg-bg-inset px-3 py-2 pl-7 text-sm text-text">
                  <span className="text-accent-green">+ </span>
                  {d.detail}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
