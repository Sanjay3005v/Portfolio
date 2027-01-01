import { BookOpen, Briefcase, Flag, GraduationCap } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { getLevel } from "../../data/worldMap"
import { experience, education } from "../../../../data/experience"
import { trainings, activities } from "../../../../data/profile"

export function GuildHallLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("guild")

  return (
    <PixelPanel level={level} icon={<Briefcase size={16} />} onClose={onClose}>
      {/* Guild Membership / Experience */}
      <h3 className="flex items-center gap-2 font-pixel text-[10px] text-pixel-cyan">
        <Briefcase size={13} /> GUILD HALL // EXPERIENCE
      </h3>
      <div className="mt-2.5 space-y-3">
        {experience.map((exp) => (
          <div
            key={exp.company}
            className="border-2 border-pixel-cyan/70 bg-arcade-inset p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-pixel-cream">{exp.company}</h4>
              <span className="border border-pixel-green bg-pixel-green/15 px-2 py-0.5 font-mono text-[11px] text-pixel-green">
                {exp.period}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-pixel-gold">{exp.role}</p>
            <p className="mt-2 text-xs leading-relaxed text-pixel-cream">
              {exp.summary}
            </p>
          </div>
        ))}
      </div>

      {/* Academy / Education */}
      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-gold">
        <GraduationCap size={13} /> TRAINING ACADEMY
      </h3>
      <div className="mt-2.5 border-2 border-arcade-border bg-arcade-inset p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-pixel-cream">{education.college}</h4>
          <span className="font-mono text-xs text-pixel-gold">{education.year}</span>
        </div>
        <p className="mt-1 text-xs text-pixel-cream">{education.degree}</p>
        <p className="mt-0.5 font-mono text-[11px] text-pixel-dim">
          {education.university}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="border border-pixel-green bg-pixel-green/15 px-2.5 py-1 font-pixel text-[10px] text-pixel-green">
            {education.cgpa}
          </span>
          <span className="border border-arcade-border bg-arcade-panel px-2.5 py-1 font-mono text-xs text-pixel-cream">
            {education.grades}
          </span>
        </div>
      </div>

      {/* Trainings */}
      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-pink">
        <BookOpen size={13} /> SKILL SCROLLS (TRAININGS)
      </h3>
      <ul className="mt-2.5 space-y-2">
        {trainings.map((t) => (
          <li
            key={t}
            className="border-2 border-arcade-border bg-arcade-inset/80 px-3 py-2 text-xs text-pixel-cream"
          >
            {t}
          </li>
        ))}
      </ul>

      {/* Activities */}
      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-green">
        <Flag size={13} /> SIDE CAMPAIGNS
      </h3>
      <ul className="mt-2.5 space-y-2">
        {activities.map((a) => (
          <li
            key={a}
            className="border-2 border-arcade-border bg-arcade-inset/80 px-3 py-2 text-xs leading-relaxed text-pixel-cream"
          >
            {a}
          </li>
        ))}
      </ul>
    </PixelPanel>
  )
}
