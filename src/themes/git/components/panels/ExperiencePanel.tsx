import { Briefcase } from "lucide-react"
import { Panel, Comment, TypedComment, Prop } from "../Panel"
import { experience, education } from "../../../../data/experience"
import { trainings, activities } from "../../../../data/profile"

export function ExperiencePanel() {
  return (
    <Panel filename="experience.yml" icon={<Briefcase size={14} />} accent="var(--color-accent-blue)" nodeKey="experience">
      <TypedComment text="// feat: hexaware-experience" />
      <div className="mt-3 space-y-4">
        {experience.map((e) => (
          <div key={e.company} className="rounded border border-border bg-bg-inset p-3">
            <h3 className="text-lg font-bold text-accent-yellow">{e.company}</h3>
            <Prop k="role" v={e.role} />
            <Prop k="period" v={e.period} />
            <p className="mt-2 text-sm leading-relaxed text-text">{e.summary}</p>
          </div>
        ))}
      </div>

      <Comment>
        <span className="mt-5 block">// education</span>
      </Comment>
      <div className="mt-2 rounded border border-border bg-bg-inset p-3">
        <h3 className="font-semibold text-accent-yellow">{education.college}</h3>
        <Prop k="degree" v={education.degree} />
        <Prop k="university" v={education.university} />
        <Prop k="year" v={education.year} />
        <Prop k="cgpa" v={education.cgpa} />
        <Prop k="grades" v={education.grades} />
      </div>

      <Comment>
        <span className="mt-5 block">// trainings</span>
      </Comment>
      <ul className="mt-2 space-y-1.5 text-sm">
        {trainings.map((t) => (
          <li key={t} className="flex gap-2">
            <span className="text-accent-green">+</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>

      <Comment>
        <span className="mt-5 block">// activities</span>
      </Comment>
      <ul className="mt-2 space-y-1.5 text-sm">
        {activities.map((a) => (
          <li key={a} className="flex gap-2">
            <span className="text-accent-green">+</span>
            <span>{a}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
