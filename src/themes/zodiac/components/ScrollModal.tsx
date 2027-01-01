import { useEffect, useRef, useState, type FormEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Flame,
  GraduationCap,
  Layers,
  Mail,
  Phone,
  Send,
  Sparkles,
  Trophy,
  X,
} from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import { PORTFOLIO_NODES, getPortfolioNode } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import type { PortfolioData } from "../types/portfolio"
import { TelemetryCardImg } from "../../../components/TelemetryCards"
import { copyTextSafe } from "../../../utils/clipboard"

/**
 * Clean Dark-Glass Portfolio Card opened alongside the foregrounded stone medallion.
 */
export function ScrollModal() {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)
  const openSection = useVaultStore((s) => s.openSection)
  const triggerActivePower = useVaultStore((s) => s.triggerActivePower)
  const closeSection = useVaultStore((s) => s.closeSection)

  const [copied, setCopied] = useState<"idle" | "copied" | "error">("idle")
  const [msgCopied, setMsgCopied] = useState<"idle" | "copied" | "error">("idle")
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [sentNotice, setSentNotice] = useState(false)
  const sheetTouchY = useRef<number | null>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && activeId) {
        closeSection()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeId, closeSection])

  const spec = activeId ? getPortfolioNode(activeId) : null
  const activeIdx = spec ? PORTFOLIO_NODES.findIndex((n) => n.id === spec.id) : 0

  function stepModal(delta: number) {
    const nextIdx = (activeIdx + delta + PORTFOLIO_NODES.length) % PORTFOLIO_NODES.length
    openSection(PORTFOLIO_NODES[nextIdx].id)
  }

  async function copyEmail() {
    const ok = await copyTextSafe(data.links.email)
    setCopied(ok ? "copied" : "error")
    setTimeout(() => setCopied("idle"), 2000)
  }

  async function copyDraftMessage() {
    const draft = `To: ${data.links.email}\nFrom: ${formState.name || "Visitor"} (${formState.email || "no-email"})\n\n${formState.message}`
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
    window.open(`mailto:${data.links.email}?subject=${subject}&body=${body}`, "_self")
    setSentNotice(true)
    setTimeout(() => setSentNotice(false), 2600)
  }

  const backendGroups = data.skillGroups.filter((g) =>
    ["languages", "database", "cloud", "api_tools"].includes(g.label),
  )
  const frontendAiGroups = data.skillGroups.filter(
    (g) => !["languages", "database", "cloud", "api_tools"].includes(g.label),
  )

  return (
    <AnimatePresence>
      {activeId && spec && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSection}
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink-void/45 backdrop-blur-[2px] lg:items-center lg:justify-end lg:p-6 lg:pr-10"
        >
          <motion.section
            role="dialog"
            aria-label={spec.sectionTitle}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="ink-scroll-shadow relative flex max-h-[64svh] w-full flex-col overflow-hidden rounded-t-3xl border border-gold/45 bg-ink-panel/95 lg:max-h-[calc(100svh-5rem)] lg:w-[min(50vw,540px)] lg:rounded-2xl"
          >
            {/* Subtle top accent bar matching the active talisman */}
            <div
              className="h-[2px] w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, transparent, ${spec.accent}, transparent)`,
              }}
            />
            {/* Mobile drag-down dismiss handle */}
            <div
              onTouchStart={(e) => {
                sheetTouchY.current = e.touches[0].clientY
              }}
              onTouchEnd={(e) => {
                if (sheetTouchY.current === null) return
                const dy = e.changedTouches[0].clientY - sheetTouchY.current
                sheetTouchY.current = null
                if (dy > 48) closeSection()
              }}
              className="flex flex-col border-b border-ink-border/70 bg-ink-deep/90"
            >
              <div className="flex justify-center pt-2 lg:hidden">
                <span className="h-1 w-10 rounded-full bg-ink-muted/40" />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={spec.imageUrl}
                  alt={spec.sectionTitle}
                  className="h-11 w-11 shrink-0 object-cover"
                  style={{
                    clipPath:
                      "polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)",
                  }}
                />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-bold uppercase tracking-widest text-jade-bright">
                    {spec.animal} · Power of {spec.powerName}
                  </p>
                  <h2
                    className="truncate text-base font-bold text-parchment sm:text-lg"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {spec.sectionTitle}
                  </h2>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={triggerActivePower}
                  title={`Activate ${spec.animal} Power (${spec.powerName})`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gold/40 bg-ink-elevated px-2.5 font-mono text-[11px] font-semibold text-gold transition duration-300 ease-bento hover:border-gold hover:bg-gold/15"
                >
                  <Sparkles size={12} />
                  <span className="hidden sm:inline">{spec.powerName}</span>
                </button>
                <button
                  type="button"
                  onClick={closeSection}
                  aria-label="Close section"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-border bg-ink-elevated text-ink-muted transition duration-300 ease-bento hover:border-gold hover:text-gold"
                >
                  <X size={15} />
                </button>
              </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 text-xs sm:p-5 sm:text-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={spec.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="space-y-4"
                >
              {/* 1. RAT — About Me */}
              {spec.id === "rat" && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-ink-deep/90 p-4">
                    <h3 className="text-xl font-bold text-parchment">{data.name}</h3>
                    <p className="font-mono text-xs text-jade-bright">{data.title}</p>
                    <p className="mt-2 font-mono text-xs italic text-gold">{data.tagline}</p>
                  </div>
                  <p className="leading-relaxed text-ink-text">{data.synopsis}</p>
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-gold">
                      Core Highlights
                    </p>
                    <ul className="space-y-1.5">
                      {data.highlights.map((item) => (
                        <li
                          key={item}
                          className="rounded-lg bg-ink-deep/75 px-3 py-2 text-xs text-ink-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* 2. OX — Backend, DB & Cloud */}
              {spec.id === "ox" && (
                <div className="space-y-3">
                  {backendGroups.map((grp) => (
                    <div key={grp.label} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{grp.title}</h3>
                        <span className="font-mono text-[11px] text-ink-muted">{grp.comment}</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {grp.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-gold/25 bg-ink-elevated px-3 py-1 font-mono text-xs text-jade-bright"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 3. TIGER — Frontend & AI */}
              {spec.id === "tiger" && (
                <div className="space-y-3">
                  {frontendAiGroups.map((grp) => (
                    <div key={grp.label} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{grp.title}</h3>
                        <span className="font-mono text-[11px] text-ink-muted">{grp.comment}</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {grp.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-gold/25 bg-ink-elevated px-3 py-1 font-mono text-xs text-parchment"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. RABBIT — Flagship Project */}
              {spec.id === "rabbit" && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-ink-deep/90 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-gold/20 px-2 py-0.5 font-mono text-[10px] font-bold text-gold">
                          {data.project.tag} · {data.project.role}
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-parchment">
                          {data.project.name}
                        </h3>
                      </div>
                      <a
                        href={data.project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-jade-bright hover:text-gold"
                      >
                        <ExternalLink size={13} /> GitHub
                      </a>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink-text">
                      {data.project.description}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-gold">
                      Technology Stack
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {data.project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-ink-deep px-2.5 py-1 font-mono text-[11px] text-jade-bright"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 5. DRAGON — System Architecture & Engineering Layers */}
              {spec.id === "dragon" && (
                <div className="space-y-2.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                    <Layers size={12} /> Clean Architecture Breakdown
                  </p>
                  {data.project.diffs.map((diff) => (
                    <div key={diff.label} className="rounded-xl bg-ink-deep/90 p-3.5">
                      <h3 className="text-xs font-bold text-parchment">{diff.label}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{diff.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 6. SNAKE — AI & Enterprise Projects */}
              {spec.id === "snake" && (
                <div className="space-y-3">
                  {data.sideProjects.slice(0, 2).map((sp) => (
                    <article key={sp.name} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{sp.name}</h3>
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          {sp.live && (
                            <a
                              href={sp.live}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-jade-bright hover:text-gold"
                            >
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                          <a
                            href={sp.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-gold hover:text-jade-bright"
                          >
                            <ExternalLink size={12} /> GitHub
                          </a>
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{sp.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {sp.tech.map((t) => (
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

              {/* 7. HORSE — Fullstack & Mobile Builds */}
              {spec.id === "horse" && (
                <div className="space-y-3">
                  {data.sideProjects.slice(2).map((sp) => (
                    <article key={sp.name} className="rounded-xl bg-ink-deep/90 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{sp.name}</h3>
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          {sp.live && (
                            <a
                              href={sp.live}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-jade-bright hover:text-gold"
                            >
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                          <a
                            href={sp.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-gold hover:text-jade-bright"
                          >
                            <ExternalLink size={12} /> GitHub
                          </a>
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{sp.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {sp.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[10px] text-gold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* 8. GOAT — Experience & Trainings */}
              {spec.id === "goat" && (
                <div className="space-y-4">
                  {data.experience.map((exp) => (
                    <div key={exp.company} className="rounded-xl bg-ink-deep/90 p-4">
                      <h3 className="text-sm font-bold text-parchment">{exp.company}</h3>
                      <p className="font-mono text-[11px] text-jade-bright">
                        {exp.role} · {exp.period}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{exp.summary}</p>
                    </div>
                  ))}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                      Technical Trainings
                    </p>
                    {data.trainings.map((tr) => (
                      <div
                        key={tr}
                        className="rounded-xl bg-ink-deep/80 px-3.5 py-2.5 text-xs text-ink-text"
                      >
                        {tr}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. MONKEY — Education & Activities */}
              {spec.id === "monkey" && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-ink-deep/90 p-4">
                    <div className="flex items-start gap-2.5">
                      <GraduationCap size={18} className="mt-0.5 shrink-0 text-gold" />
                      <div>
                        <h3 className="text-sm font-bold text-parchment">
                          {data.education.college}
                        </h3>
                        <p className="font-mono text-xs text-jade-bright">
                          {data.education.degree}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-ink-muted">
                          {data.education.university} · {data.education.year}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <span className="rounded bg-ink-elevated px-2.5 py-1 font-mono text-xs font-bold text-gold">
                            {data.education.cgpa}
                          </span>
                          <span className="rounded bg-ink-elevated px-2.5 py-1 font-mono text-xs text-parchment">
                            {data.education.grades}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                      Community &amp; Events
                    </p>
                    {data.activities.map((act) => (
                      <div
                        key={act}
                        className="rounded-xl bg-ink-deep/80 px-3.5 py-2.5 text-xs text-ink-text"
                      >
                        {act}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. ROOSTER — Hackathon Wins & DSA Metrics */}
              {spec.id === "rooster" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                    {data.achievements.map((m) => (
                      <div key={m.label} className="rounded-xl bg-ink-deep/90 p-3 text-center">
                        <p className="font-mono text-sm font-bold text-jade-bright">{m.value}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                      <Trophy size={12} /> Hackathon Wins
                    </p>
                    {data.hackathons.map((h) => (
                      <div
                        key={`${h.name}-${h.year}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-ink-deep/90 p-3.5"
                      >
                        <div>
                          <p className="text-xs font-bold text-parchment">{h.name}</p>
                          <p className="font-mono text-[11px] text-gold">{h.result}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-jade-bright">
                          {h.year}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 11. DOG — Certifications & Live Stats */}
              {spec.id === "dog" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                      Verified Certifications
                    </p>
                    {data.certifications.map((cert) => (
                      <div
                        key={cert.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-ink-deep/90 p-3.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <Award size={16} className="shrink-0 text-gold" />
                          <p className="text-xs font-semibold text-parchment">{cert.name}</p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-jade-bright">
                          {cert.year}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                      <Flame size={12} /> Live Coding Profiles
                    </p>
                    <div className="overflow-hidden rounded-xl border border-ink-border bg-ink-deep p-2">
                      <TelemetryCardImg
                        kind="leetcode"
                        alt="LeetCode live stats"
                        className="w-full rounded-lg"
                        fallbackClassName="rounded-lg bg-ink-panel p-3 text-xs text-parchment"
                      />
                    </div>
                    <div className="overflow-hidden rounded-xl border border-ink-border bg-ink-deep p-2">
                      <TelemetryCardImg
                        kind="github-stats"
                        alt="GitHub live stats"
                        className="w-full rounded-lg"
                        fallbackClassName="rounded-lg bg-ink-panel p-3 text-xs text-parchment"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 12. PIG — Contact & Socials */}
              {spec.id === "pig" && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep/90 p-3.5">
                    <span className="flex min-w-0 items-center gap-2 truncate font-mono text-xs text-parchment">
                      <Mail size={14} className="shrink-0 text-gold" /> {data.links.email}
                    </span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-gold/40 bg-ink-elevated px-2.5 py-1 font-mono text-[11px] font-semibold text-gold transition-colors duration-300 ease-bento hover:border-gold"
                    >
                      {copied === "copied" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "copied" ? "Copied" : copied === "error" ? "Blocked" : "Copy"}
                    </button>
                  </div>

                  <a
                    href={`tel:${data.links.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 rounded-xl bg-ink-deep/90 p-3.5 font-mono text-xs text-parchment hover:text-jade-bright"
                  >
                    <Phone size={14} className="text-jade" /> {data.links.phone}
                  </a>

                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <a
                      href={data.links.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-gold"
                    >
                      <ExternalLink size={12} /> GitHub
                    </a>
                    <a
                      href={data.links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-jade-bright"
                    >
                      <ExternalLink size={12} /> LinkedIn
                    </a>
                    <a
                      href={data.links.leetcode}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-gold"
                    >
                      <Sparkles size={12} /> LeetCode
                    </a>
                  </div>

                  <form
                    onSubmit={handleContactSubmit}
                    className="space-y-2.5 rounded-xl bg-ink-deep/90 p-4"
                  >
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-jade">
                      Send Message
                    </p>
                    <input
                      type="text"
                      required
                      aria-label="Your Name"
                      placeholder="Your Name"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-gold focus-visible:outline-2 focus-visible:outline-gold"
                    />
                    <input
                      type="email"
                      required
                      aria-label="Your Email"
                      placeholder="Your Email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-gold focus-visible:outline-2 focus-visible:outline-gold"
                    />
                    <textarea
                      required
                      aria-label="Message"
                      rows={3}
                      placeholder="Project idea or opportunity..."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-gold focus-visible:outline-2 focus-visible:outline-gold"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-11 sm:min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-jade px-4 py-2 font-mono text-xs font-bold text-ink-void transition duration-300 ease-bento hover:brightness-110"
                      >
                        <Send size={13} />
                        {sentNotice ? "Mail App Triggered" : "Open Mail App"}
                      </button>
                      <button
                        type="button"
                        onClick={copyDraftMessage}
                        className="inline-flex min-h-11 sm:min-h-9 items-center justify-center gap-1 rounded-lg border border-gold/40 bg-ink-elevated px-3 py-2 font-mono text-xs font-semibold text-gold transition hover:border-gold"
                      >
                        {msgCopied === "copied" ? <Check size={12} /> : <Copy size={12} />}
                        {msgCopied === "copied" ? "Draft Copied" : msgCopied === "error" ? "Blocked" : "Copy Draft"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer Prev / Next Switcher */}
            <div className="flex items-center justify-between border-t border-ink-border/70 bg-ink-deep/90 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] font-mono text-xs">
              <button
                type="button"
                onClick={() => stepModal(-1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="text-[11px] text-ink-muted">
                {activeIdx + 1} / {PORTFOLIO_NODES.length}
              </span>
              <button
                type="button"
                onClick={() => stepModal(1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
