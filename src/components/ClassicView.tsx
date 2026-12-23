import { Award, Box, ExternalLink, Mail, Sparkles } from "lucide-react"
import portfolioData from "../data/portfolio.json"
import type { PortfolioData } from "../types/portfolio"
import { useVaultStore } from "../store/useVaultStore"

const data = portfolioData as PortfolioData

/**
 * Accessible plain scrolling "Classic View" alternative for recruiters & reduced-motion users.
 */
export function ClassicView() {
  const setClassicView = useVaultStore((s) => s.setClassicView)

  return (
    <div className="min-h-svh bg-ink-void px-4 py-8 text-ink-text sm:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink-panel p-6 ink-scroll-shadow">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-jade">
              ZODIAC VAULT // CLASSIC VIEW
            </p>
            <h1 className="mt-1 text-3xl font-bold text-parchment">{data.name}</h1>
            <p className="font-mono text-sm text-gold">{data.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setClassicView(false)}
            className="inline-flex items-center gap-2 rounded-full border border-jade/60 bg-jade/15 px-4 py-2 font-mono text-xs font-semibold text-jade-bright hover:bg-jade/25"
          >
            <Box size={14} /> Return to 3D Vault
          </button>
        </header>

        <section className="rounded-2xl bg-ink-panel p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            About Me
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-text">{data.about}</p>
        </section>

        <section className="rounded-2xl bg-ink-panel p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            Core Skills
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.skills.map((s) => (
              <span
                key={s}
                className="rounded-lg bg-ink-deep px-3 py-1.5 font-mono text-xs text-jade-bright"
              >
                {s}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-ink-panel p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            Featured Projects
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.projects.map((p) => (
              <div key={p.name} className="rounded-xl bg-ink-deep p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-parchment">{p.name}</h3>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-gold hover:text-jade"
                    >
                      <ExternalLink size={12} /> Link
                    </a>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[10px] text-jade"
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
          <div className="rounded-2xl bg-ink-panel p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
              Experience &amp; Education
            </h2>
            <div className="mt-3 space-y-3">
              {data.experience.map((e) => (
                <div key={e.company} className="rounded-xl bg-ink-deep p-3.5">
                  <p className="text-sm font-bold text-parchment">{e.company}</p>
                  <p className="font-mono text-[11px] text-jade">
                    {e.role} · {e.period}
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">{e.summary}</p>
                </div>
              ))}
              {data.education.map((ed) => (
                <div key={ed.institution} className="rounded-xl bg-ink-deep p-3.5">
                  <p className="text-sm font-bold text-parchment">{ed.institution}</p>
                  <p className="font-mono text-[11px] text-gold">
                    {ed.degree} · {ed.period}
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">{ed.details}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-ink-panel p-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
              Achievement, Workflow &amp; Certs
            </h2>
            <div className="mt-3 rounded-xl bg-ink-deep p-3.5">
              <p className="flex items-center gap-1.5 text-sm font-bold text-gold">
                <Sparkles size={14} /> {data.achievement.headline}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{data.achievement.summary}</p>
            </div>
            <ul className="mt-3 space-y-2">
              {data.certifications.map((c) => (
                <li
                  key={c.name}
                  className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 text-parchment">
                    <Award size={13} className="text-jade" /> {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-gold">{c.year}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl bg-ink-panel p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-gold">
            Testimonials &amp; Contact
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.testimonials.map((t) => (
              <blockquote key={t.author} className="ds-quote rounded-xl bg-ink-deep p-4 text-xs">
                <p className="leading-relaxed text-ink-text">{t.quote}</p>
                <footer className="mt-2 font-mono text-[11px] text-gold">
                  — {t.author} · {t.role}
                </footer>
              </blockquote>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs">
            <a
              href={`mailto:${data.contact.email}`}
              className="inline-flex items-center gap-2 rounded-lg bg-ink-deep px-3.5 py-2 text-jade-bright hover:text-gold"
            >
              <Mail size={14} /> {data.contact.email}
            </a>
            <a
              href={data.contact.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-ink-deep px-3.5 py-2 text-parchment hover:text-gold"
            >
              <ExternalLink size={14} /> GitHub
            </a>
            <a
              href={data.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-ink-deep px-3.5 py-2 text-parchment hover:text-gold"
            >
              <ExternalLink size={14} /> LinkedIn
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
