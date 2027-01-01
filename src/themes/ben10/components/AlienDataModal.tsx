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
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  X,
} from "lucide-react"
import { getJsonPortfolioSnapshot, usePortfolioConfig } from "../../../data/portfolioStore"
import { OMNITRIX_ALIENS, getAlienDisplayMeta, getAlienSpec } from "../data/omnitrix"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import type { PortfolioData } from "../types/portfolio"
import { AlienSilhouetteBadge } from "./AlienSilhouetteBadge"
import { TelemetryCardImg } from "../../../components/TelemetryCards"
import { copyTextSafe } from "../../../utils/clipboard"

/**
 * Omnitrix DNA Data Slate opened alongside the transformed 3D watch.
 */
export function AlienDataModal() {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const reduced = useReducedMotion()
  const watchVersion = useOmnitrixStore((s) => s.watchVersion)
  const phase = useOmnitrixStore((s) => s.phase)
  const activeId = useOmnitrixStore((s) => s.activeId)
  const switchTransformedAlien = useOmnitrixStore((s) => s.switchTransformedAlien)
  const detransform = useOmnitrixStore((s) => s.detransform)

  const [copied, setCopied] = useState<"idle" | "copied" | "error">("idle")
  const [msgCopied, setMsgCopied] = useState<"idle" | "copied" | "error">("idle")
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [sentNotice, setSentNotice] = useState(false)
  const sheetTouchY = useRef<number | null>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && (phase === "transformed" || phase === "selecting")) {
        detransform(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [phase, detransform])

  const spec = activeId ? getAlienSpec(activeId) : null
  const specMeta = spec ? getAlienDisplayMeta(spec, watchVersion) : null
  const activeIdx = spec ? OMNITRIX_ALIENS.findIndex((a) => a.id === spec.id) : 0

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
      {phase === "transformed" && activeId && spec && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => detransform(false)}
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink-void/45 backdrop-blur-[2px] lg:items-center lg:justify-end lg:p-6 lg:pr-10"
        >
          <motion.section
            role="dialog"
            aria-label={`${specMeta?.name ?? spec.alienName} — ${spec.sectionTitle}`}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32, scale: 0.97 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="omni-panel-shadow relative flex max-h-[64svh] w-full flex-col overflow-hidden rounded-t-3xl border border-omni-neon/45 bg-ink-panel/95 lg:max-h-[calc(100svh-5rem)] lg:w-[min(52vw,545px)] lg:rounded-2xl"
          >
            {/* Header + Mobile swipe-down dismiss handle */}
            <div
              onTouchStart={(e) => {
                sheetTouchY.current = e.touches[0].clientY
              }}
              onTouchEnd={(e) => {
                if (sheetTouchY.current === null) return
                const dy = e.changedTouches[0].clientY - sheetTouchY.current
                sheetTouchY.current = null
                if (dy > 48) detransform(false)
              }}
              className="flex flex-col border-b border-ink-border/80 bg-ink-deep/92"
            >
              <div className="flex justify-center pt-2 lg:hidden">
                <span className="h-1 w-10 rounded-full bg-ink-muted/40" />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <AlienSilhouetteBadge alien={spec} version={watchVersion} size="lg" active />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] font-bold uppercase tracking-widest text-omni-neon">
                      DNA #{spec.code} · {specMeta?.name ?? spec.alienName} ({specMeta?.species ?? spec.species})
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
                  onClick={() => detransform(false)}
                  aria-label="De-transform and return to watch"
                  title="De-transform (Esc)"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-border bg-ink-elevated text-ink-muted transition duration-300 ease-bento hover:border-omni-neon hover:text-omni-neon"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y p-4 text-xs sm:p-5 sm:text-sm">
              {/* 1. GREY MATTER — About Me */}
              {spec.id === "grey-matter" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <h3 className="text-xl font-bold text-parchment">{data.name}</h3>
                    <p className="font-mono text-xs text-jade-bright">{data.title}</p>
                    <p className="mt-2 font-mono text-xs italic text-gold">{data.tagline}</p>
                  </div>
                  <p className="leading-relaxed text-ink-text">{data.synopsis}</p>
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 2. UPGRADE — Backend, DB & Cloud */}
              {spec.id === "upgrade" && (
                <div className="space-y-3">
                  {backendGroups.map((grp) => (
                    <div
                      key={grp.label}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{grp.title}</h3>
                        <span className="font-mono text-[11px] text-ink-muted">{grp.comment}</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {grp.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-jade/30 bg-ink-elevated px-3 py-1 font-mono text-xs text-jade-bright"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 3. GHOSTFREAK — Frontend & AI */}
              {spec.id === "ghostfreak" && (
                <div className="space-y-3">
                  {frontendAiGroups.map((grp) => (
                    <div
                      key={grp.label}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{grp.title}</h3>
                        <span className="font-mono text-[11px] text-ink-muted">{grp.comment}</span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {grp.items.map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-jade/30 bg-ink-elevated px-3 py-1 font-mono text-xs text-parchment"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. HEATBLAST — Flagship Project */}
              {spec.id === "heatblast" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-jade/20 px-2 py-0.5 font-mono text-[10px] font-bold text-omni-neon">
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
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-jade-bright hover:text-omni-neon"
                      >
                        <ExternalLink size={13} /> GitHub
                      </a>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink-text">
                      {data.project.description}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 5. FOUR ARMS — System Architecture & Engineering Layers */}
              {spec.id === "four-arms" && (
                <div className="space-y-2.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
                    <Layers size={12} /> Clean Architecture Breakdown
                  </p>
                  {data.project.diffs.map((diff) => (
                    <div
                      key={diff.label}
                      className="rounded-xl border border-ink-border/60 bg-ink-deep/90 p-3.5"
                    >
                      <h3 className="text-xs font-bold text-parchment">{diff.label}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{diff.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 6. DIAMONDHEAD — AI & Enterprise Projects */}
              {spec.id === "diamondhead" && (
                <div className="space-y-3">
                  {data.sideProjects.slice(0, 2).map((sp) => (
                    <article
                      key={sp.name}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{sp.name}</h3>
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          {sp.live && (
                            <a
                              href={sp.live}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-jade-bright hover:text-omni-neon"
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

              {/* 7. XLR8 — Fullstack & Mobile Builds */}
              {spec.id === "xlr8" && (
                <div className="space-y-3">
                  {data.sideProjects.slice(2).map((sp) => (
                    <article
                      key={sp.name}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-parchment">{sp.name}</h3>
                        <div className="flex items-center gap-2.5 font-mono text-[11px]">
                          {sp.live && (
                            <a
                              href={sp.live}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-jade-bright hover:text-omni-neon"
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

              {/* 8. WILDMUTT — Experience & Trainings */}
              {spec.id === "wildmutt" && (
                <div className="space-y-4">
                  {data.experience.map((exp) => (
                    <div
                      key={exp.company}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <h3 className="text-sm font-bold text-parchment">{exp.company}</h3>
                      <p className="font-mono text-[11px] text-jade-bright">
                        {exp.role} · {exp.period}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{exp.summary}</p>
                    </div>
                  ))}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 9. BLITZWOLFER — Education & Activities */}
              {spec.id === "blitzwolfer" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <div className="flex items-start gap-2.5">
                      <GraduationCap size={18} className="mt-0.5 shrink-0 text-omni-neon" />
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
                          <span className="rounded bg-ink-elevated px-2.5 py-1 font-mono text-xs font-bold text-omni-neon">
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
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 10. CANNONBOLT — Hackathon Wins & DSA Metrics */}
              {spec.id === "cannonbolt" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                    {data.achievements.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-3 text-center"
                      >
                        <p className="font-mono text-sm font-bold text-omni-neon">{m.value}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 11. STINKFLY — Certifications & Live Stats */}
              {spec.id === "stinkfly" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
                      Verified Certifications
                    </p>
                    {data.certifications.map((cert) => (
                      <div
                        key={cert.name}
                        className="flex items-center justify-between gap-3 rounded-xl bg-ink-deep/90 p-3.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <Award size={16} className="shrink-0 text-omni-neon" />
                          <p className="text-xs font-semibold text-parchment">{cert.name}</p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-jade-bright">
                          {cert.year}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-omni-neon">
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

              {/* 12. WAY BIG — Contact & Socials */}
              {spec.id === "way-big" && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep/90 p-3.5">
                    <span className="flex min-w-0 items-center gap-2 truncate font-mono text-xs text-parchment">
                      <Mail size={14} className="shrink-0 text-omni-neon" /> {data.links.email}
                    </span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-omni-neon/40 bg-ink-elevated px-2.5 py-1 font-mono text-[11px] font-semibold text-omni-neon transition-colors duration-300 ease-bento hover:border-omni-neon"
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
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-omni-neon"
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
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-omni-neon"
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
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-omni-neon focus-visible:outline-2 focus-visible:outline-omni-neon"
                    />
                    <input
                      type="email"
                      required
                      aria-label="Your Email"
                      placeholder="Your Email"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-omni-neon focus-visible:outline-2 focus-visible:outline-omni-neon"
                    />
                    <textarea
                      required
                      aria-label="Message"
                      rows={3}
                      placeholder="Project idea or opportunity..."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full rounded-lg border border-ink-border bg-ink-panel px-3 py-2 text-xs text-parchment transition-colors duration-300 ease-bento placeholder:text-ink-muted/60 focus:border-omni-neon focus-visible:outline-2 focus-visible:outline-omni-neon"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-11 sm:min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-jade px-4 py-2 font-mono text-xs font-bold text-ink-void transition duration-300 ease-bento hover:bg-omni-neon"
                      >
                        <Send size={13} />
                        {sentNotice ? "Mail App Triggered" : "Open Mail App"}
                      </button>
                      <button
                        type="button"
                        onClick={copyDraftMessage}
                        className="inline-flex min-h-11 sm:min-h-9 items-center justify-center gap-1 rounded-lg border border-omni-neon/40 bg-ink-elevated px-3 py-2 font-mono text-xs font-semibold text-omni-neon transition hover:border-omni-neon"
                      >
                        {msgCopied === "copied" ? <Check size={12} /> : <Copy size={12} />}
                        {msgCopied === "copied" ? "Draft Copied" : msgCopied === "error" ? "Blocked" : "Copy Draft"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Footer Prev / Re-dial / Next Switcher */}
            <div className="flex items-center justify-between gap-2 border-t border-ink-border/80 bg-ink-deep/92 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] font-mono text-xs sm:px-4">
              <button
                type="button"
                onClick={() => switchTransformedAlien(-1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
              >
                <ChevronLeft size={14} /> Prev
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => detransform(true)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-omni-neon/40 bg-jade/15 px-2.5 py-1 text-[11px] font-semibold text-omni-neon transition duration-300 ease-bento hover:bg-jade/25"
                >
                  <RotateCcw size={12} /> Re-dial
                </button>
                <span className="hidden text-[11px] text-ink-muted sm:inline">
                  {activeIdx + 1} / {OMNITRIX_ALIENS.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => switchTransformedAlien(1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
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
