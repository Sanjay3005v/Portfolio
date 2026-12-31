import { Braces } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { skillGroups } from "../../../../data/skills"

export function SkillsPanel() {
  return (
    <Panel filename="skills.json" icon={<Braces size={14} />} accent="var(--color-accent-teal)" nodeKey="skills">
      <TypedComment text="// feat: core-skills" />
      <div className="mt-3 space-y-5">
        {skillGroups.map((g) => (
          <div key={g.label}>
            <div className="text-xs text-accent-green">{g.comment}</div>
            <div className="text-sm">
              <span className="text-accent-purple">"{g.label}"</span>
              <span className="text-text">: [</span>
            </div>
            <div className="ml-4 flex flex-wrap gap-2 py-1.5">
              {g.items.map((item) => (
                <span
                  key={item}
                  className="rounded border border-border bg-bg-inset px-2 py-1 text-xs text-accent-orange transition-[transform,border-color,color,box-shadow] duration-300 ease-bento hover:-translate-y-0.5 hover:border-accent-teal hover:text-accent-teal hover:shadow-[0_0_10px_var(--color-accent-teal)]"
                >
                  "{item}"
                </span>
              ))}
            </div>
            <div className="text-sm text-text">]</div>
          </div>
        ))}
      </div>
    </Panel>
  )
}
