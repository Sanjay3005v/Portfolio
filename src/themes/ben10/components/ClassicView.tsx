import { Award, ExternalLink, GraduationCap, Layers, Mail, Phone, Search, Trophy, Watch } from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import type { PortfolioData } from "../types/portfolio"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"

/**
 * Clean scrolling Resume View containing Sanjay V's full developer profile.
 */
export function ClassicView() {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const setClassicView = useOmnitrixStore((s) => s.setClassicView)

  return (
    <div className="relative z-10 min-h-svh bg-ink-void/90 px-4 py-8 text-ink-text backdrop-blur-sm sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="omni-panel-shadow relative overflow-hidden rounded-2xl border border-omni-neon/40 bg-ink-panel/95 p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: "linear-gradient(90deg, transparent, var(--color-omni-neon), transparent)" }}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-omni-neon">
                OMNITRIX OS // CLASSIC DNA ARCHIVE
              </p>
              <h1
                className="mt-1 text-2xl font-bold text-parchment sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {data.name}
              </h1>
              <p className="font-mono text-sm text-jade-bright">{data.title}</p>
              <p className="mt-1.5 font-mono text-xs text-gold">{data.tagline}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <InkThemeToggle className="h-9 w-9 rounded-full border border-ink-border bg-ink-deep text-ink-text transition-colors duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon" />
              <button
                type="button"
                onClick={() => setClassicView(false)}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-omni-neon/60 bg-jade/15 px-4 font-mono text-xs font-semibold text-omni-neon transition-colors duration-300 ease-bento hover:bg-jade/25"
              >
                <Watch size={14} /> Return to Omnitrix 3D
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
                title="Command Palette (Ctrl+K)"
                aria-label="Command Palette"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-border bg-ink-deep text-ink-text transition-colors duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon"
              >
                <Search size={14} />
              </button>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-border bg-ink-deep px-3.5 font-mono text-xs text-ink-text transition-colors duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon"
              >
                <Layers size={14} /> Switch Version
              </button>
            </div>
          </div>
        </header>

        <section className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
            About Me
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-text">{data.synopsis}</p>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {data.highlights.map((h) => (
              <li key={h} className="rounded-xl border border-ink-border/60 bg-ink-deep/90 px-3.5 py-2 text-xs leading-relaxed text-ink-muted">
                {h}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
            Technical Skills
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.skillGroups.map((grp) => (
              <div key={grp.label} className="rounded-xl border border-ink-border/50 bg-ink-deep p-4">
                <p className="font-mono text-xs font-bold text-parchment">{grp.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {grp.items.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-jade/25 bg-ink-elevated px-2.5 py-1 font-mono text-xs text-jade-bright"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
                Flagship Project
              </h2>
              <h3 className="mt-1 text-base font-bold text-parchment">{data.project.name}</h3>
            </div>
            <a
              href={data.project.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 font-mono text-xs text-jade-bright transition-colors duration-300 ease-bento hover:text-omni-neon"
            >
              <ExternalLink size={13} /> GitHub
            </a>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">{data.project.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {data.project.tech.map((t) => (
              <span key={t} className="rounded border border-ink-border/60 bg-ink-deep px-2.5 py-0.5 font-mono text-[11px] text-gold">
                {t}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
            Projects
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.sideProjects.map((p) => (
              <div key={p.name} className="rounded-xl border border-ink-border/50 bg-ink-deep p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-parchment">{p.name}</h3>
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noreferrer" className="text-jade-bright transition-colors duration-300 ease-bento hover:text-omni-neon">
                        Live
                      </a>
                    )}
                    <a href={p.github} target="_blank" rel="noreferrer" className="text-gold transition-colors duration-300 ease-bento hover:text-jade-bright">
                      GitHub
                    </a>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[11px] text-jade"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
              Experience
            </h2>
            {data.experience.map((exp) => (
              <div key={exp.company} className="mt-3">
                <p className="text-sm font-bold text-parchment">{exp.company}</p>
                <p className="font-mono text-xs text-jade-bright">
                  {exp.role} · {exp.period}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{exp.summary}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
              Education
            </h2>
            <div className="mt-3 flex items-start gap-2.5">
              <GraduationCap size={16} className="mt-0.5 shrink-0 text-omni-neon" />
              <div>
                <p className="text-sm font-bold text-parchment">{data.education.college}</p>
                <p className="font-mono text-xs text-jade-bright">{data.education.degree}</p>
                <p className="text-xs text-ink-muted">
                  {data.education.university} · {data.education.year} · {data.education.cgpa}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
            <h2 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
              <Trophy size={13} /> Hackathons &amp; Stats
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              {data.achievements.map((a) => (
                <div key={a.label} className="rounded-xl border border-ink-border/50 bg-ink-deep p-3 text-center">
                  <p className="font-mono text-xs font-bold text-jade-bright">{a.value}</p>
                  <p className="font-mono text-[11px] text-ink-muted">{a.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6">
            <h2 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-omni-neon">
              <Award size={13} /> Certifications
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {data.certifications.map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2 text-parchment">
                  <span>{c.name}</span>
                  <span className="shrink-0 font-mono text-jade-bright">{c.year}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-border/70 bg-ink-panel/95 p-6 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 text-parchment">
              <Mail size={14} className="text-omni-neon" /> {data.links.email}
            </span>
            <span className="inline-flex items-center gap-2 text-parchment">
              <Phone size={14} className="text-jade" /> {data.links.phone}
            </span>
          </div>
          <div className="flex gap-4">
            <a href={data.links.github} target="_blank" rel="noreferrer" className="text-omni-neon transition-colors duration-300 ease-bento hover:text-jade-bright">
              GitHub
            </a>
            <a href={data.links.linkedin} target="_blank" rel="noreferrer" className="text-jade-bright transition-colors duration-300 ease-bento hover:text-omni-neon">
              LinkedIn
            </a>
            <a href={data.links.leetcode} target="_blank" rel="noreferrer" className="text-omni-neon transition-colors duration-300 ease-bento hover:text-jade-bright">
              LeetCode
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}
