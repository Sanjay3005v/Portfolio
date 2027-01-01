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
import { INFINITY_STONES, getStoneSpec } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import type { PortfolioData } from "../types/portfolio"
import { TelemetryCardImg } from "../../../components/TelemetryCards"
import { copyTextSafe } from "../../../utils/clipboard"

/**
 * Infinity Stone Portfolio Chapter Modal:
 * Each of the 6 Infinity Stones reveals 2 combined portfolio sections via clean chapter tabs.
 */
export function StoneModal() {
  const { config } = usePortfolioConfig()
  const data = getJsonPortfolioSnapshot(config) as PortfolioData
  const reduced = useReducedMotion()
  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const tabIdx = useGauntletStore((s) => s.activeTab)
  const setTabIdx = useGauntletStore((s) => s.setActiveTab)
  const stepStone = useGauntletStore((s) => s.stepStone)
  const closeStone = useGauntletStore((s) => s.closeStone)

  const [copied, setCopied] = useState<"idle" | "copied" | "error">("idle")
  const [msgCopied, setMsgCopied] = useState<"idle" | "copied" | "error">("idle")
  const [formState, setFormState] = useState({ name: "", email: "", message: "" })
  const [sentNotice, setSentNotice] = useState(false)
  const sheetTouchY = useRef<number | null>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && activeStoneId) {
        closeStone()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeStoneId, closeStone])

  const spec = activeStoneId ? getStoneSpec(activeStoneId) : null
  const activeIdx = spec ? INFINITY_STONES.findIndex((s) => s.id === spec.id) : 0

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
      {activeStoneId && spec && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeStone}
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink-void/45 backdrop-blur-[2px] md:items-center md:justify-end md:p-6 md:pr-10"
        >
          <motion.section
            role="dialog"
            aria-label={`${spec.name} — ${spec.chapterTitle}`}
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 32, scale: 0.97 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ borderColor: `${spec.color}70` }}
            className="gauntlet-panel-shadow relative flex max-h-[65svh] w-full flex-col overflow-hidden rounded-t-3xl border bg-ink-panel/95 md:mt-14 md:max-h-[calc(100svh-7rem)] md:w-[min(52vw,550px)] md:rounded-2xl"
          >
            {/* Header + Mobile swipe-down dismiss */}
            <div
              onTouchStart={(e) => {
                sheetTouchY.current = e.touches[0].clientY
              }}
              onTouchEnd={(e) => {
                if (sheetTouchY.current === null) return
                const dy = e.changedTouches[0].clientY - sheetTouchY.current
                sheetTouchY.current = null
                if (dy > 48) closeStone()
              }}
              className="flex flex-col border-b border-ink-border/80 bg-ink-deep/92"
            >
              <div className="flex justify-center pt-2 md:hidden">
                <span className="h-1 w-10 rounded-full bg-ink-muted/40" />
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-ink-void/80"
                    style={{
                      borderColor: `${spec.color}85`,
                      boxShadow: `0 0 14px ${spec.color}40`,
                    }}
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                      <polygon
                        points="12,2 20,12 12,22 4,12"
                        fill={spec.color}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p
                      className="truncate font-mono text-[11px] font-bold uppercase tracking-widest"
                      style={{ color: spec.glowColor }}
                    >
                      {spec.name} · {spec.socketLabel}
                    </p>
                    <h2
                      className="truncate text-base font-bold text-parchment sm:text-lg"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {spec.chapterTitle}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeStone}
                  aria-label="Close stone chapter"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink-border bg-ink-elevated text-ink-muted transition duration-300 ease-bento hover:border-gold hover:text-gold"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Dual-Chapter Sub-Tabs */}
              <div className="grid grid-cols-2 gap-1.5 px-4 pb-3 sm:px-5">
                {spec.sections.map((label, idx) => {
                  const active = tabIdx === idx
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setTabIdx(idx as 0 | 1)}
                      style={
                        active
                          ? {
                              borderColor: spec.color,
                              backgroundColor: `${spec.color}22`,
                              color: "#faf5e8",
                            }
                          : undefined
                      }
                      className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold transition duration-300 ease-bento ${
                        active
                          ? ""
                          : "border-ink-border/70 bg-ink-panel/70 text-ink-muted hover:text-parchment"
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y p-4 text-xs sm:p-5 sm:text-sm">
              {/* 1. MIND STONE — About Me + Frontend & AI */}
              {spec.id === "mind" && tabIdx === 0 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <h3 className="text-xl font-bold text-parchment">{data.name}</h3>
                    <p className="font-mono text-xs text-gold">{data.title}</p>
                    <p className="mt-2 font-mono text-xs italic text-ink-muted">{data.tagline}</p>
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

              {spec.id === "mind" && tabIdx === 1 && (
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
                            className="rounded-lg border border-gold/25 bg-ink-elevated px-3 py-1 font-mono text-xs text-parchment"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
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
                              className="inline-flex items-center gap-1 text-gold hover:text-parchment"
                            >
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                          <a
                            href={sp.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-ink-muted hover:text-gold"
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

              {/* 2. POWER STONE — Backend & Cloud + System Architecture */}
              {spec.id === "power" && tabIdx === 0 && (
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
                            className="rounded-lg border border-purple-400/30 bg-ink-elevated px-3 py-1 font-mono text-xs text-purple-200"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {spec.id === "power" && tabIdx === 1 && (
                <div className="space-y-2.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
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

              {/* 3. SPACE STONE — Flagship Project + Fullstack Builds */}
              {spec.id === "space" && tabIdx === 0 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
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
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-sky-300 hover:text-gold"
                      >
                        <ExternalLink size={13} /> GitHub
                      </a>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink-text">
                      {data.project.description}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      Technology Stack
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {data.project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-ink-deep px-2.5 py-1 font-mono text-[11px] text-sky-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {spec.id === "space" && tabIdx === 1 && (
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
                              className="inline-flex items-center gap-1 text-sky-300 hover:text-gold"
                            >
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                          <a
                            href={sp.github}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-gold hover:text-sky-300"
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
                            className="rounded bg-ink-elevated px-2 py-0.5 font-mono text-[10px] text-sky-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* 4. REALITY STONE — Hackathons & Metrics + Live Coding Profiles */}
              {spec.id === "reality" && tabIdx === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                    {data.achievements.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-3 text-center"
                      >
                        <p className="font-mono text-sm font-bold text-red-600 dark:text-red-400">{m.value}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-red-300">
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
                        <span className="font-mono text-xs font-bold text-red-300">{h.year}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {spec.id === "reality" && tabIdx === 1 && (
                <div className="space-y-3">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-red-300">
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
              )}

              {/* 5. TIME STONE — Experience & Trainings + Education & Events */}
              {spec.id === "time" && tabIdx === 0 && (
                <div className="space-y-4">
                  {data.experience.map((exp) => (
                    <div
                      key={exp.company}
                      className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4"
                    >
                      <h3 className="text-sm font-bold text-parchment">{exp.company}</h3>
                      <p className="font-mono text-[11px] text-emerald-400">
                        {exp.role} · {exp.period}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{exp.summary}</p>
                    </div>
                  ))}
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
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

              {spec.id === "time" && tabIdx === 1 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-ink-border/70 bg-ink-deep/90 p-4">
                    <div className="flex items-start gap-2.5">
                      <GraduationCap size={18} className="mt-0.5 shrink-0 text-emerald-400" />
                      <div>
                        <h3 className="text-sm font-bold text-parchment">
                          {data.education.college}
                        </h3>
                        <p className="font-mono text-xs text-emerald-300">
                          {data.education.degree}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-ink-muted">
                          {data.education.university} · {data.education.year}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <span className="rounded bg-ink-elevated px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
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
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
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

              {/* 6. SOUL STONE — Certifications + Contact */}
              {spec.id === "soul" && tabIdx === 0 && (
                <div className="space-y-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-orange-300">
                    Verified Certifications
                  </p>
                  {data.certifications.map((cert) => (
                    <div
                      key={cert.name}
                      className="flex items-center justify-between gap-3 rounded-xl bg-ink-deep/90 p-3.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <Award size={16} className="shrink-0 text-orange-300" />
                        <p className="text-xs font-semibold text-parchment">{cert.name}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-gold">
                        {cert.year}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {spec.id === "soul" && tabIdx === 1 && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-ink-deep/90 p-3.5">
                    <span className="flex min-w-0 items-center gap-2 truncate font-mono text-xs text-parchment">
                      <Mail size={14} className="shrink-0 text-orange-600 dark:text-orange-300" /> {data.links.email}
                    </span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-orange-500/40 bg-ink-elevated px-2.5 py-1 font-mono text-[11px] font-semibold text-orange-700 dark:text-orange-200 transition-colors duration-300 ease-bento hover:border-orange-400"
                    >
                      {copied === "copied" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "copied" ? "Copied" : copied === "error" ? "Blocked" : "Copy"}
                    </button>
                  </div>

                  <a
                    href={`tel:${data.links.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 rounded-xl bg-ink-deep/90 p-3.5 font-mono text-xs text-parchment hover:text-gold"
                  >
                    <Phone size={14} className="text-gold" /> {data.links.phone}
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
                      className="flex items-center justify-center gap-1 rounded-xl bg-ink-deep/90 py-2.5 text-parchment hover:text-gold"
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
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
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
                        className="inline-flex min-h-11 sm:min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-gold px-4 py-2 font-mono text-xs font-bold text-ink-void transition duration-300 ease-bento hover:brightness-110"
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
            </div>

            {/* Footer Prev / Next Stone Switcher */}
            <div className="flex items-center justify-between border-t border-ink-border/80 bg-ink-deep/92 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] font-mono text-xs">
              <button
                type="button"
                onClick={() => stepStone(-1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
              >
                <ChevronLeft size={14} /> Prev Stone
              </button>
              <span className="text-[11px] text-ink-muted">
                {activeIdx + 1} / {INFINITY_STONES.length}
              </span>
              <button
                type="button"
                onClick={() => stepStone(1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 text-ink-muted transition duration-300 ease-bento hover:bg-ink-elevated hover:text-parchment"
              >
                Next Stone <ChevronRight size={14} />
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
