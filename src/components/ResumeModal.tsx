import { Printer, X } from "lucide-react"
import { profile, achievements } from "../data/profile"
import { skillGroups } from "../data/skills"
import { project } from "../data/project"
import { sideProjects } from "../data/sideProjects"
import { experience, education, certifications, hackathons } from "../data/experience"

export function ResumeModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="ds-fade-group fixed inset-0 z-50 flex items-center justify-center bg-ds-void/80 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.55)]">
        {/* Toolbar (hidden when printing) */}
        <div className="flex items-center justify-between gap-2 bg-slate-100/90 px-5 py-3 print:hidden">
          <span className="font-mono text-xs font-semibold text-slate-700">
            ATS-Friendly Quick Resume // {profile.name}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors duration-300 ease-bento hover:bg-slate-700"
            >
              <Printer size={13} /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600 transition-colors duration-300 ease-bento hover:bg-slate-200"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Printable Resume Body */}
        <div className="overflow-y-auto p-6 sm:p-8">
          <header className="pb-4">
            <h1 className="text-2xl font-bold text-slate-950">{profile.name}</h1>
            <p className="text-sm font-medium text-sky-700">{profile.title}</p>
            <p className="mt-1.5 break-words font-mono text-xs text-slate-600">
              {profile.links.email} · {profile.links.phone} · GitHub:{" "}
              {profile.githubUsername} · LeetCode: {profile.leetcodeUsername}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {profile.synopsis}
            </p>
          </header>

          <section className="mt-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
              Experience
            </h2>
            {experience.map((e) => (
              <div key={e.company} className="mt-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>
                    {e.company} — {e.role}
                  </span>
                  <span className="text-slate-500">{e.period}</span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{e.summary}</p>
              </div>
            ))}
          </section>

          <section className="mt-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
              Flagship Project — {project.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {project.description}
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-600">
              Stack: {project.tech.join(", ")}
            </p>
          </section>

          <section className="mt-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
              Other Projects
            </h2>
            <ul className="mt-1.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {sideProjects.map((p) => (
                <li key={p.name} className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">{p.name}:</span>{" "}
                  {p.tech.join(", ")}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
              Skills
            </h2>
            <div className="mt-1.5 space-y-1">
              {skillGroups.map((g) => (
                <p key={g.label} className="text-xs text-slate-700">
                  <span className="font-semibold capitalize text-slate-900">
                    {g.label.replace("_", " ")}:
                  </span>{" "}
                  {g.items.join(", ")}
                </p>
              ))}
            </div>
          </section>

          <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                Education
              </h2>
              <p className="mt-1 text-xs font-semibold text-slate-900">
                {education.college} ({education.year})
              </p>
              <p className="text-xs text-slate-700">{education.degree}</p>
              <p className="text-xs text-slate-600">
                {education.cgpa} · {education.grades}
              </p>
            </div>
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
                Certifications & Wins
              </h2>
              <ul className="mt-1 space-y-0.5 text-xs text-slate-700">
                {hackathons.map((h) => (
                  <li key={`${h.name}-${h.year}`}>
                    {h.name} — {h.result} ({h.year})
                  </li>
                ))}
                {certifications.map((c) => (
                  <li key={c.name}>
                    {c.name} ({c.year})
                  </li>
                ))}
                <li>{achievements.map((a) => `${a.label}: ${a.value}`).join(" · ")}</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
