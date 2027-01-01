import { useEffect, useRef, useState, type RefObject } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useSvgNodeDrag } from "../../hooks/useSvgDrag"
import {
  Award,
  Check,
  Code2,
  Copy,
  Disc,
  ExternalLink,
  Mail,
  Phone,
  RotateCcw,
  Trophy,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { TelemetryCardImg } from "../../components/TelemetryCards"
import { ThemeBoot } from "../../components/ThemeBoot"
import { copyTextSafe } from "../../utils/clipboard"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"
import "./cyber.css"

type SectorKey =
  | "identity"
  | "skills"
  | "flagship"
  | "outposts"
  | "hexaware"
  | "awards"
  | "telemetry"
  | "comms"

type GridNode = {
  id: SectorKey
  code: string
  label: string
  x: number
  y: number
}

const GRID_NODES: GridNode[] = [
  { id: "identity", code: "01", label: "Identity", x: 110, y: 240 },
  { id: "skills", code: "02", label: "Skills", x: 260, y: 110 },
  { id: "flagship", code: "03", label: "Flagship", x: 470, y: 240 },
  { id: "outposts", code: "04", label: "Side builds", x: 280, y: 370 },
  { id: "hexaware", code: "05", label: "Hexaware", x: 660, y: 110 },
  { id: "awards", code: "06", label: "Awards", x: 670, y: 370 },
  { id: "telemetry", code: "07", label: "Stats", x: 850, y: 170 },
  { id: "comms", code: "08", label: "Contact", x: 850, y: 320 },
]

const VIEW_W = 960
const EASE = [0.22, 1, 0.36, 1] as const

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tron-cyan)]"
const motionBase = "transition-[color,background-color,border-color,transform] duration-300 ease-bento"
const eyebrow = "font-mono text-[11px] font-semibold uppercase tracking-[0.18em]"
const card = "border border-[var(--tron-line)] bg-[var(--cyber-inset)]"

function useRenderScale(ref: RefObject<SVGSVGElement | null>) {
  const [scale, setScale] = useState(0.7)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const w = el.getBoundingClientRect().width
      if (w > 0) setScale(w / VIEW_W)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return scale
}

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const navRef = useRef<HTMLDivElement | null>(null)
  const scale = useRenderScale(svgRef)
  const {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(GRID_NODES, svgRef, { minX: 60, maxX: 900, minY: 50, maxY: 425 })

  const getCurrent = (id: SectorKey) => nodes.find((n) => n.id === id) ?? nodes[0]
  const nodesRef = useRef(nodes)
  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const [activeId, setActiveId] = useState<SectorKey>("identity")
  const [copied, setCopied] = useState<string | null>(null)
  const [cycle, setCycle] = useState<{ x: number; y: number; angle: number } | null>(null)
  const [ribbon, setRibbon] = useState<string>("")
  const prevRef = useRef<SectorKey>("identity")

  useEffect(() => {
    const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-sector="${activeId}"]`)
    btn?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "nearest", block: "nearest" })
  }, [activeId, reduced])

  useEffect(() => {
    const prev = prevRef.current
    if (prev === activeId) return
    prevRef.current = activeId

    if (reduced) return

    const latest = nodesRef.current
    const fromIdx = latest.findIndex((n) => n.id === prev)
    const toIdx = latest.findIndex((n) => n.id === activeId)
    if (fromIdx === -1 || toIdx === -1) return

    const stepDir = fromIdx <= toIdx ? 1 : -1
    const waypoints: GridNode[] = []
    for (let i = fromIdx; i !== toIdx + stepDir; i += stepDir) {
      waypoints.push(latest[i])
    }

    // Build orthogonal 90-degree segments along the circuit lines
    type Seg = { x1: number; y1: number; x2: number; y2: number; len: number; angle: number }
    const segs: Seg[] = []
    let totalLen = 0
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i]
      const b = waypoints[i + 1]
      const cornerX = stepDir > 0 ? b.x : a.x
      const cornerY = stepDir > 0 ? a.y : b.y
      const l1 = Math.hypot(cornerX - a.x, cornerY - a.y)
      if (l1 > 0) {
        segs.push({
          x1: a.x,
          y1: a.y,
          x2: cornerX,
          y2: cornerY,
          len: l1,
          angle: (Math.atan2(cornerY - a.y, cornerX - a.x) * 180) / Math.PI,
        })
        totalLen += l1
      }
      const l2 = Math.hypot(b.x - cornerX, b.y - cornerY)
      if (l2 > 0) {
        segs.push({
          x1: cornerX,
          y1: cornerY,
          x2: b.x,
          y2: b.y,
          len: l2,
          angle: (Math.atan2(b.y - cornerY, b.x - cornerX) * 180) / Math.PI,
        })
        totalLen += l2
      }
    }

    if (totalLen === 0 || segs.length === 0) return

    const duration = Math.min(1400, Math.max(450, waypoints.length * 240))
    const start = performance.now()
    let raf = 0

    function step(now: number) {
      const t = Math.min(1, (now - start) / duration)
      let dist = t * totalLen
      let cx = waypoints[0].x
      let cy = waypoints[0].y
      let angle = 0
      const parts: string[] = [`M ${waypoints[0].x} ${waypoints[0].y}`]

      for (let i = 0; i < segs.length; i++) {
        const s = segs[i]
        if (dist <= s.len || i === segs.length - 1) {
          const local = Math.min(1, dist / s.len)
          cx = s.x1 + (s.x2 - s.x1) * local
          cy = s.y1 + (s.y2 - s.y1) * local
          angle = s.angle
          parts.push(`L ${cx} ${cy}`)
          break
        }
        parts.push(`L ${s.x2} ${s.y2}`)
        dist -= s.len
      }

      setRibbon(parts.join(" "))
      if (t < 1) {
        setCycle({ x: cx, y: cy, angle })
        raf = requestAnimationFrame(step)
      } else {
        setCycle(null)
      }
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [activeId, reduced])

  const active = getCurrent(activeId)
  const displayCycle = !reduced && cycle ? cycle : { x: active.x, y: active.y, angle: 0 }

  // Grow node geometry and text in viewBox units as the map shrinks, so it stays legible on phones.
  const k = Math.max(1, Math.min(2.4, 0.72 / scale))
  const compact = scale < 0.55
  const labelFont = Math.max(12.5, 11 / scale)

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="tron relative min-h-svh overflow-hidden bg-[var(--cyber-bg)] text-[var(--cyber-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="cyber" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      <header className="relative z-20 border-b border-[var(--tron-line)] bg-[var(--cyber-header)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--tron-cyan)] text-[var(--tron-cyan)] shadow-[var(--tron-glow)]">
              <Disc size={20} className={reduced ? "" : "orbit-spin"} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className={`${eyebrow} text-[var(--cyber-muted)]`}>Light cycle arena</p>
              <h1 className="truncate font-mono text-sm font-semibold text-[var(--cyber-ink)] sm:text-base">
                {profile.name}
                <span className="text-[var(--cyber-muted)]"> · </span>
                <span className="text-[var(--tron-cyan)]">
                  Sector {active.code} {active.label}
                </span>
              </h1>
            </div>
          </div>

          <nav
            ref={navRef}
            aria-label="Grid sectors"
            className="tron-strip -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 lg:mx-0 lg:flex-wrap lg:justify-end lg:overflow-visible lg:px-0"
          >
            {GRID_NODES.map((n) => {
              const isAct = activeId === n.id
              return (
                <button
                  key={n.id}
                  type="button"
                  data-sector={n.id}
                  aria-current={isAct ? "page" : undefined}
                  onClick={() => setActiveId(n.id)}
                  className={`flex min-h-10 shrink-0 items-center gap-2 border px-3 font-mono text-xs active:translate-y-px ${motionBase} ${focusRing} ${
                    isAct
                      ? "border-[var(--tron-cyan)] bg-[var(--tron-cyan)] text-[var(--tron-on-accent)]"
                      : "border-[var(--tron-line)] text-[var(--cyber-muted)] hover:border-[var(--tron-line-strong)] hover:text-[var(--cyber-ink)]"
                  }`}
                >
                  <span className={isAct ? "opacity-70" : "text-[var(--tron-cyan)]"}>{n.code}</span>
                  {n.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 pb-24 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="tron-frame bg-[var(--cyber-panel)] lg:sticky lg:top-4">
          <div className="flex min-h-12 items-center justify-between gap-3 border-b border-[var(--tron-line)] px-4 py-2">
            <p className="font-mono text-xs text-[var(--cyber-muted)]">
              <span className="text-[var(--tron-cyan)]">Tap</span> a node to ride there
              <span className="hidden sm:inline">, drag to redraw the circuit</span>
            </p>
            {dirty && (
              <button
                type="button"
                onClick={resetNodes}
                className={`inline-flex min-h-10 items-center gap-1.5 border border-[var(--tron-orange)] px-3 font-mono text-xs text-[var(--tron-orange)] hover:bg-[var(--tron-orange)] hover:text-[var(--tron-on-accent)] active:translate-y-px ${motionBase} ${focusRing}`}
              >
                <RotateCcw size={12} aria-hidden="true" /> Reset
              </button>
            )}
          </div>

          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => setActiveId(id as SectorKey))}
            viewBox="0 0 960 480"
            role="img"
            aria-label={`Circuit map, ${active.label} selected`}
            className="block aspect-[2/1] w-full touch-none select-none"
          >
            <defs>
              <pattern id="tron-arena-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" style={{ stroke: "var(--tron-line)" }} strokeWidth="1" />
              </pattern>
              <filter id="tron-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="960" height="480" fill="url(#tron-arena-grid)" opacity="0.7" />

            {nodes.slice(0, -1).map((n, i) => {
              const next = nodes[i + 1]
              return (
                <path
                  key={`${n.id}-${next.id}`}
                  d={`M ${n.x} ${n.y} L ${next.x} ${n.y} L ${next.x} ${next.y}`}
                  fill="none"
                  style={{ stroke: "var(--tron-trace)" }}
                  strokeWidth={2 * k}
                />
              )
            })}

            <path
              d={ribbon}
              fill="none"
              style={{ stroke: "var(--tron-cyan)" }}
              strokeWidth={3.5 * k}
              strokeLinecap="square"
              filter="url(#tron-glow)"
            />

            {nodes.map((node) => {
              const isAct = node.id === activeId
              const s = 15 * k
              const accent = isAct ? "var(--tron-orange)" : "var(--tron-cyan)"
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onPointerDown={(e) => onNodePointerDown(node.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <circle r={s * 2.2} fill="transparent" />
                  {isAct && (
                    <g className={reduced ? "" : "orbit-spin"}>
                      <circle
                        r={s * 1.85}
                        fill="none"
                        style={{ stroke: accent }}
                        strokeWidth={1.5 * k}
                        strokeDasharray={`${12 * k} ${7 * k}`}
                      />
                    </g>
                  )}
                  <polygon
                    points={`0,${-s} ${s},0 0,${s} ${-s},0`}
                    style={{ fill: "var(--tron-node-fill)", stroke: accent }}
                    strokeWidth={(isAct ? 2.5 : 1.75) * k}
                  />
                  <circle r={3.5 * k} style={{ fill: accent }} />
                  <text
                    y={s + labelFont + 6 * k}
                    textAnchor="middle"
                    style={{ fill: isAct ? "var(--tron-label-active)" : "var(--tron-label)" }}
                    fontSize={labelFont}
                    fontWeight={isAct ? 700 : 500}
                    className="font-mono"
                  >
                    {compact ? node.code : `${node.code} ${node.label}`}
                  </text>
                </g>
              )
            })}

            <g transform={`translate(${displayCycle.x}, ${displayCycle.y}) rotate(${displayCycle.angle}) scale(${k})`}>
              <rect x="-14" y="-6" width="28" height="12" rx="4" style={{ fill: "var(--tron-node-fill)", stroke: "var(--tron-cyan)" }} strokeWidth="2" />
              <circle cx="-8" cy="0" r="3.5" style={{ fill: "var(--tron-cyan)" }} />
              <circle cx="8" cy="0" r="3.5" style={{ fill: "var(--tron-orange)" }} />
            </g>
          </svg>
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={activeId}
            aria-labelledby="tron-sector-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="tron-frame tron-frame--accent ds-fade-group bg-[var(--cyber-panel)] p-5 sm:p-6 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto"
          >
            <div className="mb-5 flex items-end justify-between gap-3 border-b border-[var(--tron-line)] pb-3">
              <div>
                <p className={`${eyebrow} text-[var(--tron-orange)]`}>Sector {active.code}</p>
                <h2 id="tron-sector-title" className="mt-1 font-mono text-xl font-semibold text-[var(--cyber-ink)]">
                  {active.label}
                </h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--cyber-muted)]">
                {active.code} / {String(GRID_NODES.length).padStart(2, "0")}
              </span>
            </div>

            {activeId === "identity" && (
              <div className="space-y-4">
                <blockquote className="ds-quote font-mono text-sm text-[var(--tron-cyan)]">
                  {profile.tagline}
                </blockquote>
                <p className="text-sm leading-relaxed text-[var(--cyber-ink)] [text-wrap:pretty]">{profile.synopsis}</p>
                <ul className="space-y-2 pt-1">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-sm leading-relaxed text-[var(--cyber-ink)]">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--tron-cyan)]" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "skills" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {skillGroups.map((g) => (
                  <div key={g.label} className={`${card} p-3.5`}>
                    <p className={`${eyebrow} text-[var(--tron-cyan)]`}>{g.label.replace("_", " ")}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {g.items.map((i) => (
                        <span key={i} className="border border-[var(--tron-line)] px-2 py-1 font-mono text-xs text-[var(--cyber-ink)]">
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeId === "flagship" && (
              <div className="space-y-4">
                <h3 className="font-mono text-base font-semibold text-[var(--cyber-ink)]">{project.name}</h3>
                <p className="text-sm leading-relaxed text-[var(--cyber-ink)] [text-wrap:pretty]">{project.description}</p>
                <ArchitectureDiagram variant="cyber" />
                <div className="space-y-2">
                  {project.diffs.map((d) => (
                    <div key={d.label} className={`${card} p-3.5`}>
                      <p className="font-mono text-xs font-semibold text-[var(--tron-cyan)]">{d.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--cyber-ink)]">{d.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeId === "outposts" && (
              <div className="space-y-3">
                {sideProjects.map((p) => (
                  <div key={p.name} className={`${card} p-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-mono text-sm font-semibold text-[var(--cyber-ink)]">{p.name}</h3>
                      <div className="flex gap-1">
                        <a
                          href={p.github}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex min-h-10 items-center gap-1.5 px-2 font-mono text-xs text-[var(--tron-cyan)] hover:text-[var(--cyber-ink)] ${motionBase} ${focusRing}`}
                        >
                          <GitHubIcon size={13} /> Code
                        </a>
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex min-h-10 items-center gap-1.5 px-2 font-mono text-xs text-[var(--tron-orange)] hover:text-[var(--cyber-ink)] ${motionBase} ${focusRing}`}
                          >
                            <ExternalLink size={13} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--cyber-ink)]">{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeId === "hexaware" && (
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.company} className={`${card} p-4`}>
                    <p className="text-sm font-semibold text-[var(--cyber-ink)]">{e.company}</p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--tron-cyan)]">{e.role} · {e.period}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--cyber-ink)]">{e.summary}</p>
                  </div>
                ))}
                <div className={`${card} p-4`}>
                  <p className="text-sm font-semibold text-[var(--cyber-ink)]">{education.college}</p>
                  <p className="text-sm text-[var(--cyber-ink)]">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs text-[var(--tron-orange)]">{education.cgpa} · {education.grades}</p>
                </div>
                <ul className="space-y-2 pt-1">
                  {trainings.concat(activities).map((t) => (
                    <li key={t} className="flex gap-3 text-sm leading-relaxed text-[var(--cyber-ink)]">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--tron-orange)]" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "awards" && (
              <div className="space-y-2">
                {hackathons.map((h) => (
                  <div key={`${h.name}-${h.year}`} className="flex items-start justify-between gap-3 border border-[var(--tron-orange)] p-3.5">
                    <span className="flex items-start gap-2.5 text-sm font-semibold text-[var(--cyber-ink)]">
                      <Trophy size={15} className="mt-0.5 shrink-0 text-[var(--tron-orange)]" aria-hidden="true" />
                      {h.name} · {h.result}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--tron-orange)]">{h.year}</span>
                  </div>
                ))}
                {certifications.map((c) => (
                  <div key={c.name} className={`${card} flex items-start justify-between gap-3 p-3.5`}>
                    <span className="flex items-start gap-2.5 text-sm text-[var(--cyber-ink)]">
                      <Award size={15} className="mt-0.5 shrink-0 text-[var(--tron-cyan)]" aria-hidden="true" />
                      {c.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--cyber-muted)]">{c.year}</span>
                  </div>
                ))}
              </div>
            )}

            {activeId === "telemetry" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                  {achievements.map((a) => (
                    <div key={a.label} className={`${card} p-3`}>
                      <p className="font-mono text-base font-semibold text-[var(--tron-cyan)]">{a.value}</p>
                      <p className="mt-0.5 font-mono text-xs text-[var(--cyber-muted)]">{a.label}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <TelemetryCardImg kind="github-stats" alt="GitHub stats" className="w-full border border-[var(--tron-line)]" fallbackClassName="border border-[var(--tron-line)] bg-[var(--cyber-header)] p-3 text-xs text-[var(--cyber-ink)]" />
                  <TelemetryCardImg kind="leetcode" alt="LeetCode stats" className="w-full border border-[var(--tron-line)]" fallbackClassName="border border-[var(--tron-line)] bg-[var(--cyber-header)] p-3 text-xs text-[var(--cyber-ink)]" />
                </div>
              </div>
            )}

            {activeId === "comms" && (
              <div className="space-y-2">
                {[
                  { key: "email", icon: Mail, value: profile.links.email },
                  { key: "phone", icon: Phone, value: profile.links.phone },
                ].map(({ key, icon: Icon, value }) => (
                  <div key={key} className={`${card} flex flex-wrap items-center justify-between gap-2 p-3`}>
                    <span className="flex min-w-0 items-center gap-2.5 font-mono text-sm">
                      <Icon size={15} className="shrink-0 text-[var(--tron-cyan)]" aria-hidden="true" />
                      <span className="truncate">{value}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(key, value)}
                      aria-live="polite"
                      className={`inline-flex min-h-10 items-center gap-1.5 border border-[var(--tron-cyan)] px-3 font-mono text-xs text-[var(--tron-cyan)] hover:bg-[var(--tron-cyan)] hover:text-[var(--tron-on-accent)] active:translate-y-px ${motionBase} ${focusRing}`}
                    >
                      {copied === key ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                      {copied === key ? "Copied" : "Copy"}
                    </button>
                  </div>
                ))}
                <div className="grid grid-cols-1 gap-2 pt-1 min-[420px]:grid-cols-3">
                  {[
                    { href: profile.links.github, label: "GitHub", icon: <GitHubIcon size={14} /> },
                    { href: profile.links.linkedin, label: "LinkedIn", icon: <LinkedInIcon size={14} /> },
                    { href: profile.links.leetcode, label: "LeetCode", icon: <Code2 size={14} aria-hidden="true" /> },
                  ].map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`${card} flex min-h-11 items-center justify-center gap-2 font-mono text-xs text-[var(--cyber-ink)] hover:border-[var(--tron-cyan)] hover:text-[var(--tron-cyan)] active:translate-y-px ${motionBase} ${focusRing}`}
                    >
                      {l.icon} {l.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
