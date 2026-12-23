import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  Copy,
  ExternalLink,
  Mail,
  Send,
  Sparkles,
  X,
} from "lucide-react"
import portfolioData from "../data/portfolio.json"
import type { PortfolioData } from "../types/portfolio"
import { getZodiac } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"

const data = portfolioData as PortfolioData

export function ScrollModal() {
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)
  const phase = useVaultStore((s) => s.phase)
  const closePanel = useVaultStore((s) => s.closePanel)

  const [copied, setCopied] = useState(false)
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [sentNotice, setSentNotice] = useState(false)

  const isVisible = Boolean(activeId && phase === "open")
  const spec = activeId ? getZodiac(activeId) : null

  useEffect(() => {
    if (!isVisible) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isVisible, closePanel])

  function copyEmail() {
    navigator.clipboard?.writeText(data.contact.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formState.name.trim() || !formState.message.trim()) return
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formState.name}`)
    const body = encodeURIComponent(
      `${formState.message}\n\n— ${formState.name} (${formState.email})`,
    )
    window.open(`mailto:${data.contact.email}?subject=${subject}&body=${body}`, "_blank")
    setSentNotice(true)
    setFormState({ name: "", email: "", message: "" })
    setTimeout(() => setSentNotice(false), 3000)
  }

  return (
    <AnimatePresence>
      {isVisible && spec && (
        <div
          onClick={closePanel}
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink-void/55 p-0 backdrop-blur-[2px] md:items-center md:justify-end md:p-6"
        >
          {/* Glowing Scroll Unroll Container (Bottom Sheet on Mobile, Right Scroll Panel on Desktop) */}
          <motion.aside
            key={spec.id}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0.25, y: 30 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scaleY: 0.25, y: 24 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top center" }}
            className="ink-scroll-shadow relative flex max-h-[82svh] w-full flex-col overflow-hidden rounded-t-3xl border-2 border-gold/55 bg-ink-panel/95 md:max-h-[calc(100svh-7rem)] md:w-[min(92vw,540px)] md:rounded-2xl"
          >
            {/* Top Antique Gold Scroll Rod Accent */}
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${spec.accent}, #e2b857, ${spec.accent})`,
              }}
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-ink-deep/90 px-5 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center p-0.5"
                  style={{
                    background: `linear-gradient(135deg, ${spec.accent}, #e2b857)`,
                    clipPath:
                      "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                    boxShadow: `0 0 18px -4px ${spec.accent}`,
                  }}
                >
                  <img
                    src={spec.imageUrl}
                    alt={spec.animal}
                    className="h-full w-full object-cover"
                    style={{
                      clipPath:
                        "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] font-bold uppercase tracking-widest text-gold">
                    {spec.hanzi} {spec.animal} · {spec.talismanName}
                  </p>
                  <h2
                    className="truncate text-base font-bold text-parchment sm:text-lg"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {spec.sectionTitle}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closePanel}
                aria-label="Close talisman scroll"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink-border bg-ink-elevated text-ink-muted transition hover:border-gold hover:text-gold"
              >
                <X size={15} />
              </button>
            </div>

            {/* Scroll Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs sm:text-sm">
              {/* 1. RAT — About Me */}
              {spec.id === "rat" && (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xl font-bold text-parchment">{data.name}</h3>
                    <p className="font-mono text-xs text-jade-bright">{data.title}</p>
                  </div>
                  <p className="leading-relaxed text-ink-text">{data.about}</p>
                </div>
              )}

              {/* 2. OX — Core Skills */}
              {spec.id === "ox" && (
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xl border border-gold/30 bg-ink-deep/90 px-3 py-1.5 font-mono text-xs font-medium text-parchment"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* 3. TIGER — Featured Projects */}
              {spec.id === "tiger" && (
                <div className="space-y-3">
                  {data.projects.map((p) => (
                    <article key={p.name} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          {p.image && (
                            <img
                              src={p.image}
                              alt=""
                              className="h-7 w-7 shrink-0 rounded bg-ink-elevated p-1"
                            />
                          )}
                          <h3 className="text-sm font-bold text-parchment">{p.name}</h3>
                        </div>
                        {p.link && (
                          <a
                            href={p.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-gold hover:text-jade-bright"
                          >
                            <ExternalLink size={12} /> Repo
                          </a>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{p.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {p.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[10px] text-jade-bright"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* 4. RABBIT — Experience Timeline */}
              {spec.id === "rabbit" && (
                <div className="space-y-3">
                  {data.experience.map((exp) => (
                    <div key={exp.company} className="rounded-xl bg-ink-deep/90 p-4">
                      <p className="text-sm font-bold text-parchment">{exp.company}</p>
                      <p className="font-mono text-[11px] text-jade-bright">
                        {exp.role} · {exp.period}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{exp.summary}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 5. DRAGON — Biggest Achievement */}
              {spec.id === "dragon" && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-ink-deep/90 p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-gold">
                      <Sparkles size={15} /> {data.achievement.headline}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-text">
                      {data.achievement.summary}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {data.achievement.metrics.map((m) => (
                      <div key={m.label} className="rounded-xl bg-ink-deep/90 p-3 text-center">
                        <p className="font-mono text-sm font-bold text-jade-bright">{m.value}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink-muted">{m.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. SNAKE — Side Projects */}
              {spec.id === "snake" && (
                <div className="space-y-3">
                  {data.sideProjects.map((sp) => (
                    <div key={sp.name} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{sp.name}</h3>
                        {sp.link && (
                          <a
                            href={sp.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-jade-bright hover:text-gold"
                          >
                            <ExternalLink size={12} /> View
                          </a>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {sp.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {sp.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[10px] text-gold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 7. HORSE — Workflow */}
              {spec.id === "horse" && (
                <ol className="space-y-2.5">
                  {data.workflow.map((step) => (
                    <li
                      key={step}
                      className="rounded-xl bg-ink-deep/90 px-4 py-3 text-xs leading-relaxed text-ink-text"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              )}

              {/* 8. GOAT — Education */}
              {spec.id === "goat" && (
                <div className="space-y-3">
                  {data.education.map((ed) => (
                    <div key={ed.institution} className="rounded-xl bg-ink-deep/90 p-4">
                      <h3 className="text-sm font-bold text-parchment">{ed.institution}</h3>
                      <p className="font-mono text-xs text-jade-bright">
                        {ed.degree} · {ed.period}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{ed.details}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 9. MONKEY — Fun Facts / Hobbies */}
              {spec.id === "monkey" && (
                <ul className="space-y-2.5">
                  {data.funFacts.map((fact) => (
                    <li
                      key={fact}
                      className="rounded-xl bg-ink-deep/90 px-4 py-3 text-xs leading-relaxed text-ink-text"
                    >
                      {fact}
                    </li>
                  ))}
                </ul>
              )}

              {/* 10. ROOSTER — Certifications */}
              {spec.id === "rooster" && (
                <div className="space-y-2.5">
                  {data.certifications.map((cert) => (
                    <div
                      key={cert.name}
                      className="flex items-center justify-between gap-3 rounded-xl bg-ink-deep/90 p-3.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <Award size={16} className="shrink-0 text-gold" />
                        <div>
                          <p className="text-xs font-semibold text-parchment">{cert.name}</p>
                          <p className="font-mono text-[10px] text-ink-muted">{cert.issuer}</p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-jade-bright">
                        {cert.year}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* 11. DOG — Testimonials */}
              {spec.id === "dog" && (
                <div className="space-y-3">
                  {data.testimonials.map((t) => (
                    <blockquote key={t.author} className="ds-quote rounded-xl bg-ink-deep/90 p-4">
                      <p className="text-xs leading-relaxed text-parchment">{t.quote}</p>
                      <footer className="mt-2 font-mono text-[11px] text-gold">
                        — {t.author} · {t.role}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              )}

              {/* 12. PIG — Contact Me */}
              {spec.id === "pig" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep/90 p-3.5">
                    <span className="flex min-w-0 items-center gap-2 truncate font-mono text-xs text-parchment">
                      <Mail size={14} className="shrink-0 text-gold" /> {data.contact.email}
                    </span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gold/40 bg-ink-elevated px-2.5 py-1 font-mono text-[10px] font-semibold text-gold hover:border-gold"
                    >
                      {copied ? <Check size={11} /> : <Copy size={11} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <form onSubmit={handleContactSubmit} className="space-y-2.5 rounded-xl bg-ink-deep/90 p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-jade">
                      Send Direct Message
                    </p>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment placeholder:text-ink-muted/60"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Your Email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment placeholder:text-ink-muted/60"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Project idea or role..."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment placeholder:text-ink-muted/60"
                    />
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-cinnabar px-4 py-2 font-mono text-xs font-bold text-white transition hover:brightness-110"
                    >
                      <Send size={13} />
                      {sentNotice ? "Mail Client Opened!" : "Dispatch Scroll"}
                    </button>
                  </form>

                  <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                    <a
                      href={data.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-gold"
                    >
                      <ExternalLink size={13} /> GitHub
                    </a>
                    <a
                      href={data.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-jade-bright"
                    >
                      <ExternalLink size={13} /> LinkedIn
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
