import { Award, Box, ExternalLink, GraduationCap, Layers, Mail, Phone, Search, Trophy } from "lucide-react"
import { usePortfolioConfig } from "../../../data/portfolioStore"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"
import { useFormFluxStore } from "../store/useFormFluxStore"

export function ClassicView() {
  const { config } = usePortfolioConfig()
  const { profile, achievements, highlights, certifications, education, experience, hackathons, project, sideProjects, skillGroups } =
    config
  const setClassicView = useFormFluxStore((s) => s.setClassicView)

  return (
    <div className="min-h-svh bg-[#f4f1ea] px-4 py-8 text-slate-900 dark:bg-[#04060d] dark:text-slate-100 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-[#090d1a]">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-rose-500">
              FORM//FLUX // CLASSIC DOSSIER
            </p>
            <h1 className="mt-1 font-headline text-3xl font-bold">{profile.name}</h1>
            <p className="font-mono text-sm text-sky-500">{profile.title}</p>
            <p className="mt-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              {profile.tagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <InkThemeToggle className="h-9 w-9 rounded-lg border border-slate-300 bg-white text-slate-800 transition-colors duration-300 ease-bento hover:border-rose-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs transition-colors duration-300 ease-bento hover:border-rose-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <Search size={13} /> <span className="hidden sm:inline">Ctrl+K</span>
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs transition-colors duration-300 ease-bento hover:border-rose-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <Layers size={13} /> Switch Version
            </button>
            <button
              type="button"
              onClick={() => setClassicView(false)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-rose-500/60 bg-rose-500/15 px-4 font-mono text-xs font-bold text-rose-600 transition-colors duration-300 ease-bento hover:bg-rose-500/25 dark:text-rose-400"
            >
              <Box size={14} /> Return to FORM//FLUX 3D
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-rose-500">
            About & Metrics
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed">{profile.synopsis}</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {achievements.map((a) => (
              <div
                key={a.label}
                className="rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <p className="font-headline text-lg font-bold text-rose-500">{a.value}</p>
                <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{a.label}</p>
              </div>
            ))}
          </div>
          <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2">
            {highlights.map((h) => (
              <li key={h}>• {h}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-sky-500">
            Technical Skills
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {skillGroups.map((grp) => (
              <div
                key={grp.label}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <p className="font-mono text-xs font-bold uppercase">{grp.label}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {grp.items.map((item) => (
                    <span
                      key={item}
                      className="rounded bg-slate-100 px-2.5 py-1 font-mono text-xs dark:bg-slate-800"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            Flagship Project
          </h2>
          <h3 className="mt-1 text-base font-bold">{project.name}</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {project.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tech.map((t) => (
              <span
                key={t}
                className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-800 dark:text-amber-300"
              >
                {t}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a]">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-violet-700 dark:text-violet-400">
            Shipped Builds ({sideProjects.length})
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {sideProjects.map((p) => (
              <div
                key={p.name}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold">{p.name}</h3>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className="text-violet-700 dark:text-violet-400">
                        Live
                      </a>
                    )}
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-600 hover:text-violet-700 dark:text-slate-400 dark:hover:text-violet-400"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a]">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-500">
              Experience & Education
            </h2>
            {experience.map((exp) => (
              <div key={exp.company} className="mt-3">
                <p className="text-sm font-bold">{exp.company}</p>
                <p className="font-mono text-xs text-emerald-500">
                  {exp.role} · {exp.period}
                </p>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{exp.summary}</p>
              </div>
            ))}
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-xs font-bold">
                <GraduationCap size={14} /> {education.degree}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {education.college} · {education.cgpa} ({education.year})
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-300/80 bg-white/85 p-6 dark:border-slate-800 dark:bg-[#090d1a] space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-rose-500">
              Awards & Contact
            </h2>
            <ul className="space-y-1 text-xs">
              {hackathons.map((h) => (
                <li key={`${h.name}-${h.year}`} className="flex items-center gap-1.5">
                  <Trophy size={12} className="text-amber-500" /> {h.name} — {h.result} ({h.year})
                </li>
              ))}
              {certifications.map((c) => (
                <li key={c.name} className="flex items-center gap-1.5">
                  <Award size={12} className="text-sky-500" /> {c.name} ({c.year})
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
              <a href={`mailto:${profile.links.email}`} className="inline-flex items-center gap-1 hover:text-rose-500">
                <Mail size={12} /> {profile.links.email}
              </a>
              <span className="inline-flex items-center gap-1">
                <Phone size={12} /> {profile.links.phone}
              </span>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-rose-500">
                <ExternalLink size={12} /> GitHub
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
