import { Briefcase, GraduationCap, BookOpen, Flag } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { getNode } from "../../data/starChart"
import { experience, education } from "../../../../data/experience"
import { trainings, activities } from "../../../../data/profile"

export function StationHexawarePanel({ onClose }: { onClose: () => void }) {
  const node = getNode("station")

  return (
    <HudPanel node={node} icon={<Briefcase size={16} />} onClose={onClose}>
      <TelemetryLabel text="orbital-hq // service & academy record" />

      {/* Experience */}
      <div className="mt-4">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan">
          <Briefcase size={14} /> Active Duty
        </h3>
        <div className="mt-2.5 space-y-3">
          {experience.map((exp) => (
            <div
              key={exp.company}
              className="rounded-xl border border-cyan/35 bg-hud-inset/85 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-ds-text">{exp.company}</h4>
                <span className="rounded border border-teal/35 bg-teal/15 px-2 py-0.5 font-mono text-[11px] text-teal">
                  {exp.period}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-cyan">{exp.role}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-ds-text-dim">
                {exp.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-violet">
          <GraduationCap size={14} /> Flight Academy
        </h3>
        <div className="mt-2.5 rounded-xl border border-hud-border bg-hud-inset/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-ds-text">{education.college}</h4>
            <span className="font-mono text-[11px] text-amber">{education.year}</span>
          </div>
          <p className="mt-1 text-xs text-ds-text-dim">{education.degree}</p>
          <p className="mt-0.5 font-mono text-[11px] text-text-dim">
            {education.university}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded border border-emerald/35 bg-emerald/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald">
              {education.cgpa}
            </span>
            <span className="rounded border border-hud-border bg-hud-panel px-2.5 py-1 font-mono text-xs text-ds-text-dim">
              {education.grades}
            </span>
          </div>
        </div>
      </div>

      {/* Trainings */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber">
          <BookOpen size={14} /> Specialized Trainings
        </h3>
        <ul className="mt-2.5 space-y-2">
          {trainings.map((t) => (
            <li
              key={t}
              className="rounded-lg border border-hud-border/75 bg-hud-inset/60 px-3 py-2 text-xs text-ds-text-dim"
            >
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* Activities */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-teal">
          <Flag size={14} /> Field Operations & Activities
        </h3>
        <ul className="mt-2.5 space-y-2">
          {activities.map((act) => (
            <li
              key={act}
              className="rounded-lg border border-hud-border/75 bg-hud-inset/60 px-3 py-2 text-xs leading-relaxed text-ds-text-dim"
            >
              {act}
            </li>
          ))}
        </ul>
      </div>
    </HudPanel>
  )
}
