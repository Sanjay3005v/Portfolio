import { useEffect, useState, type FormEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Layers,
  Phone,
  Send,
  Sparkles,
  Trophy,
  X,
} from "lucide-react"
import { usePortfolioConfig } from "../../../data/portfolioStore"
import { copyTextSafe } from "../../../utils/clipboard"
import { ArchitectureDiagram } from "../../../components/ArchitectureDiagram"
import { EPISODE_LIST, instantiateEpisode } from "../episodes"
import { useFormFluxStore } from "../store/useFormFluxStore"
import { playEpisodeChime } from "../audio/soundEngine"

export function ChapterModal() {
  const { config } = usePortfolioConfig()
  const {
    achievements,
    activities,
    highlights,
    profile,
    softSkills,
    trainings,
    certifications,
    education,
    experience,
    hackathons,
    project,
    sideProjects,
    skillGroups,
  } = config
  const reduced = useReducedMotion()
  const episodeId = useFormFluxStore((s) => s.episodeId)
  const chapterOpen = useFormFluxStore((s) => s.chapterOpen)
  const muted = useFormFluxStore((s) => s.muted)
  const setChapterOpen = useFormFluxStore((s) => s.setChapterOpen)
  const setEpisode = useFormFluxStore((s) => s.setEpisode)

  const [copied, setCopied] = useState<"idle" | "copied" | "error">("idle")
  const [msgCopied, setMsgCopied] = useState<"idle" | "copied" | "error">("idle")
  const [showArch, setShowArch] = useState(false)
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [sentNotice, setSentNotice] = useState(false)

  useEffect(() => {
    if (!chapterOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setChapterOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [chapterOpen, setChapterOpen])

  const ep = instantiateEpisode(episodeId)
  const currentIdx = EPISODE_LIST.findIndex((e) => e.id === episodeId)

  function stepEpisode(dir: 1 | -1) {
    const nextIdx = (currentIdx + dir + EPISODE_LIST.length) % EPISODE_LIST.length
    const next = EPISODE_LIST[nextIdx]
    setEpisode(next.id)
    playEpisodeChime(muted, 392 + nextIdx * 44)
  }

  async function copyEmail() {
    const ok = await copyTextSafe(profile.links.email)
    setCopied(ok ? "copied" : "error")
    setTimeout(() => setCopied("idle"), 2000)
  }

  async function copyDraftMessage() {
    const draft = `To: ${profile.links.email}\nFrom: ${formState.name || "Visitor"} (${formState.email || "no-email"})\n\n${formState.message}`
    const ok = await copyTextSafe(draft)
    setMsgCopied(ok ? "copied" : "error")
    setTimeout(() => setMsgCopied("idle"), 2200)
  }

  function handleContactSubmit(e: FormEvent) {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formState.name || "Visitor"}`)
    const body = encodeURIComponent(
      `From: ${formState.name} (${formState.email})\n\n${formState.message}`,
    )
    window.open(`mailto:${profile.links.email}?subject=${subject}&body=${body}`, "_self")
    setSentNotice(true)
    setTimeout(() => setSentNotice(false), 2600)
  }

  return (
    <AnimatePresence>
      {chapterOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setChapterOpen(false)}
          className="fixed inset-0 z-30 flex items-end justify-center bg-black/45 md:pointer-events-none md:items-center md:justify-end md:bg-transparent md:p-5 md:pr-6"
        >
          <motion.section
            role="dialog"
            aria-label={`${ep.code} — ${ep.chapter.title}`}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 28, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{ borderColor: `${ep.accentHex}66` }}
            className="pointer-events-auto relative flex max-h-[62svh] w-full flex-col overflow-hidden rounded-t-2xl border bg-light-surface-container-lowest/94 text-light-on-surface shadow-2xl backdrop-blur-md dark:bg-[#080b14]/88 dark:text-slate-100 md:my-auto md:max-h-[calc(100svh-11rem)] md:w-[min(40vw,460px)] md:rounded-2xl"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-light-outline-variant/60 bg-light-surface-container-low/80 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0b1020]/90">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: ep.accentHex, boxShadow: `0 0 10px ${ep.accentHex}` }}
                  />
                  <span
                    className="font-mono text-[11px] font-bold tracking-widest uppercase"
                    style={{ color: ep.accentHex }}
                  >
                    {ep.code} // {ep.chapter.badge}
                  </span>
                </div>
                <h2 className="mt-0.5 truncate font-headline text-lg font-bold tracking-tight">
                  {ep.chapter.title}
                </h2>
                <p className="truncate font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400">
                  {ep.chapter.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => stepEpisode(-1)}
                  title="Previous sculpture & chapter"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-light-outline-variant/70 transition-colors duration-300 ease-bento hover:border-current dark:border-slate-700"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => stepEpisode(1)}
                  title="Next sculpture & chapter"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-light-outline-variant/70 transition-colors duration-300 ease-bento hover:border-current dark:border-slate-700"
                >
                  <ChevronRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setChapterOpen(false)}
                  aria-label="Close chapter modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-light-outline-variant/70 transition-colors duration-300 ease-bento hover:border-rose-400 hover:text-rose-400 dark:border-slate-700"
                >
                  <X size={16} />
                </button>
              </div>
            </header>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5">
              {ep.chapter.kind === "profile" && (
                <>
                  <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                      {profile.name} — {profile.title}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-light-on-surface dark:text-slate-200">
                      {profile.synopsis}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                    {achievements.map((a) => (
                      <div
                        key={a.label}
                        className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3 text-center dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <p className="font-headline text-base font-bold text-rose-700 dark:text-rose-400">{a.value}</p>
                        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                          {a.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-light-on-surface-variant dark:text-slate-400">
                      Core Engineering Highlights
                    </h3>
                    <ul className="mt-2.5 space-y-2">
                      {highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-light-on-surface dark:text-slate-300"
                        >
                          <Sparkles size={13} className="mt-0.5 shrink-0 text-rose-700 dark:text-rose-400" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {softSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-rose-500/35 bg-rose-500/10 px-3 py-1 font-mono text-[11px] text-rose-800 dark:text-rose-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {ep.chapter.kind === "ai" && (
                <>
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4">
                    <div className="flex items-center gap-2">
                      <Brain size={16} className="text-sky-700 dark:text-sky-400" />
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-400">
                        AI, RAG & Agentic Architecture
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-light-on-surface dark:text-slate-300">
                      Designing production RAG document intelligence with role-based access control,
                      citation-grounded responses, and multi-LLM fallback reliability across Claude,
                      OpenAI, and LangChain.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {certifications
                      .filter((c) => c.name.includes("Claude") || c.name.includes("Agent"))
                      .map((c) => (
                        <div
                          key={c.name}
                          className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                        >
                          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400">
                            <Award size={14} />
                            <span className="font-mono text-[11px] font-bold uppercase">{c.year} CERTIFIED</span>
                          </div>
                          <p className="mt-1.5 text-xs font-semibold">{c.name}</p>
                        </div>
                      ))}
                  </div>

                  <div>
                    <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-light-on-surface-variant dark:text-slate-400">
                      AI & Python Stack
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {["Agentic AI", "Claude Code", "OpenAI LLM", "RAG Pipelines", "LangChain", "Python", "RBAC", "Neon Postgres"].map(
                        (item) => (
                          <span
                            key={item}
                            className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[11px] text-sky-800 dark:text-sky-300"
                          >
                            {item}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {sideProjects.slice(0, 2).map((p) => (
                      <div
                        key={p.name}
                        className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold">{p.name}</h4>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            {p.live && (
                              <a
                                href={p.live}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-sky-700 hover:underline dark:text-sky-400"
                              >
                                Live <ExternalLink size={11} />
                              </a>
                            )}
                            <a
                              href={p.github}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400"
                            >
                              Code <ExternalLink size={11} />
                            </a>
                          </div>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                          {p.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {ep.chapter.kind === "flagship" && (
                <>
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300">
                        {project.tag} · {project.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowArch((v) => !v)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-500/40 px-2.5 py-1 font-mono text-[11px] text-amber-800 transition-colors duration-300 ease-bento hover:bg-amber-400/10 dark:text-amber-300"
                      >
                        <Layers size={12} />
                        {showArch ? "Hide Architecture" : "View Architecture Diagram"}
                      </button>
                    </div>
                    <h3 className="mt-2 font-headline text-base font-bold">{project.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                      {project.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-800 dark:text-amber-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {showArch && (
                    <ArchitectureDiagram variant="formflux" />
                  )}

                  <div className="space-y-2.5">
                    {project.diffs.map((d) => (
                      <div
                        key={d.label}
                        className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <p className="font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300">{d.label}</p>
                        <p className="mt-1 text-xs leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                          {d.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {ep.chapter.kind === "career" && (
                <>
                  {experience.map((exp) => (
                    <div
                      key={exp.company}
                      className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-headline text-base font-bold">{exp.company}</h3>
                        <span className="font-mono text-[11px] text-violet-700 dark:text-violet-300">{exp.period}</span>
                      </div>
                      <p className="font-mono text-xs text-violet-800 dark:text-violet-400">{exp.role}</p>
                      <p className="mt-2 text-xs leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                        {exp.summary}
                      </p>
                    </div>
                  ))}

                  <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
                      <GraduationCap size={16} />
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider">Education</h3>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{education.degree}</p>
                    <p className="mt-0.5 text-xs text-light-on-surface-variant dark:text-slate-400">
                      {education.college} · {education.university}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px] text-violet-700 dark:text-violet-300">
                      <span>{education.year}</span>
                      <span>·</span>
                      <span>{education.cgpa}</span>
                      <span>·</span>
                      <span>{education.grades}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                      <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-violet-700 dark:text-violet-300">
                        <Trophy size={13} /> Hackathons
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs">
                        {hackathons.map((h) => (
                          <li key={`${h.name}-${h.year}`} className="flex justify-between gap-2">
                            <span>{h.name}</span>
                            <span className="font-mono text-violet-700 dark:text-violet-300">
                              {h.result} ({h.year})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                      <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-violet-700 dark:text-violet-300">
                        <Award size={13} /> Certifications
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs">
                        {certifications.map((c) => (
                          <li key={c.name} className="leading-snug">
                            {c.name} <span className="font-mono text-violet-700 dark:text-violet-300">({c.year})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-slate-400">
                      Trainings & Community
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-light-on-surface dark:text-slate-300">
                      {[...trainings, ...activities].map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {ep.chapter.kind === "builds" && (
                <div className="grid grid-cols-1 gap-3">
                  {sideProjects.map((p) => (
                    <article
                      key={p.name}
                      className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-headline text-sm font-bold">{p.name}</h3>
                        <div className="flex items-center gap-2.5 font-mono text-[11px] shrink-0">
                          {p.live && (
                            <a
                              href={p.live}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-violet-700 hover:underline dark:text-violet-400"
                            >
                              Live <ExternalLink size={11} />
                            </a>
                          )}
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-violet-700 dark:text-slate-400 dark:hover:text-violet-400"
                          >
                            GitHub <ExternalLink size={11} />
                          </a>
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-light-on-surface-variant dark:text-slate-300">
                        {p.description}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {p.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] text-violet-700 dark:text-violet-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {ep.chapter.kind === "skills-contact" && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {skillGroups.map((grp) => (
                      <div
                        key={grp.label}
                        className="rounded-xl border border-light-outline-variant/60 bg-light-surface-container-low/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold uppercase text-rose-700 dark:text-rose-400">
                            {grp.label}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400">
                            {grp.comment}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {grp.items.map((item) => (
                            <span
                              key={item}
                              className="rounded bg-light-surface-container px-2 py-0.5 font-mono text-[11px] dark:bg-slate-800"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-rose-500/35 bg-rose-500/5 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        Direct Signal
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={copyEmail}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-500/40 px-2.5 py-1 font-mono text-[11px] text-rose-700 hover:bg-rose-500/10 dark:text-rose-400"
                        >
                          {copied === "copied" ? <Check size={12} /> : <Copy size={12} />}
                          {copied === "copied"
                            ? "Copied Email"
                            : copied === "error"
                              ? "Copy Blocked"
                              : profile.links.email}
                        </button>
                        <a
                          href={`tel:${profile.links.phone.replace(/\s+/g, "")}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-light-outline-variant/60 px-2.5 py-1 font-mono text-[11px] dark:border-slate-700"
                        >
                          <Phone size={11} /> {profile.links.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                      <a
                        href={profile.links.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-light-outline-variant/60 px-3 py-1.5 hover:border-rose-500 dark:border-slate-700"
                      >
                        <GitBranch size={12} /> GitHub
                      </a>
                      <a
                        href={profile.links.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-light-outline-variant/60 px-3 py-1.5 hover:border-rose-500 dark:border-slate-700"
                      >
                        <ExternalLink size={12} /> LinkedIn
                      </a>
                      <a
                        href={profile.links.leetcode}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-light-outline-variant/60 px-3 py-1.5 hover:border-rose-500 dark:border-slate-700"
                      >
                        <Code2 size={12} /> LeetCode
                      </a>
                    </div>

                    <form onSubmit={handleContactSubmit} className="space-y-2.5 pt-1">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          aria-label="Your Name"
                          placeholder="Your Name"
                          value={formState.name}
                          onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                          className="rounded-lg border border-light-outline-variant/70 bg-transparent px-3 py-2 text-xs focus:border-rose-500 focus-visible:outline-2 focus-visible:outline-rose-500 dark:border-slate-700"
                        />
                        <input
                          type="email"
                          required
                          aria-label="Your Email"
                          placeholder="Your Email"
                          value={formState.email}
                          onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                          className="rounded-lg border border-light-outline-variant/70 bg-transparent px-3 py-2 text-xs focus:border-rose-500 focus-visible:outline-2 focus-visible:outline-rose-500 dark:border-slate-700"
                        />
                      </div>
                      <textarea
                        rows={3}
                        required
                        aria-label="Message"
                        placeholder={`Message for ${profile.name}...`}
                        value={formState.message}
                        onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                        className="w-full rounded-lg border border-light-outline-variant/70 bg-transparent px-3 py-2 text-xs focus:border-rose-500 focus-visible:outline-2 focus-visible:outline-rose-500 dark:border-slate-700"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-mono text-xs font-semibold text-white transition-colors duration-300 ease-bento hover:bg-rose-500 sm:min-h-9"
                        >
                          <Send size={13} />
                          {sentNotice ? "Mail App Triggered" : "Open Mail App"}
                        </button>
                        <button
                          type="button"
                          onClick={copyDraftMessage}
                          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 px-3 py-2 font-mono text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/10 dark:text-rose-300 sm:min-h-9"
                        >
                          {msgCopied === "copied" ? <Check size={13} /> : <Copy size={13} />}
                          {msgCopied === "copied"
                            ? "Draft Copied"
                            : msgCopied === "error"
                              ? "Copy Blocked"
                              : "Copy Message"}
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
