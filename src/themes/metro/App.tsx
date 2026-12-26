import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useSvgNodeDrag } from "../../hooks/useSvgDrag"
import { ThemeBoot } from "../../components/ThemeBoot"
import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Pause,
  Phone,
  Play,
  TrainFront,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type StationId =
  | "central"
  | "skills"
  | "flagship"
  | "builds"
  | "hexaware"
  | "awards"
  | "metrics"
  | "terminal"

type Station = {
  id: StationId
  code: string
  name: string
  line: string
  color: string
  x: number
  y: number
}

const STATIONS: Station[] = [
  { id: "central", code: "M1", name: "Central Bio", line: "Backend Line", color: "#0066cc", x: 100, y: 200 },
  { id: "skills", code: "F1", name: "Stack Junction", line: "Frontend Line", color: "#7c3aed", x: 255, y: 105 },
  { id: "flagship", code: "M2", name: ".NET 10 Express", line: "Backend Line", color: "#0066cc", x: 425, y: 200 },
  { id: "builds", code: "A1", name: "RAG & Builds", line: "AI & Cloud Line", color: "#0d9488", x: 270, y: 315 },
  { id: "hexaware", code: "M3", name: "Hexaware Plaza", line: "Backend Line", color: "#0066cc", x: 600, y: 120 },
  { id: "awards", code: "E1", name: "Trophy Square", line: "Express Line", color: "#d97706", x: 605, y: 310 },
  { id: "metrics", code: "A2", name: "Telemetry Bay", line: "AI & Cloud Line", color: "#0d9488", x: 785, y: 170 },
  { id: "terminal", code: "E2", name: "Signal Gate", line: "Express Line", color: "#d97706", x: 805, y: 290 },
]

const RAIL_ADJ: Record<StationId, StationId[]> = {
  central: ["skills", "flagship", "builds"],
  skills: ["central", "hexaware"],
  flagship: ["central", "builds", "hexaware", "metrics"],
  builds: ["central", "flagship", "awards"],
  hexaware: ["skills", "flagship", "metrics"],
  awards: ["builds", "terminal"],
  metrics: ["flagship", "hexaware"],
  terminal: ["awards"],
}

function findRailPath(from: StationId, to: StationId): StationId[] {
  if (from === to) return [from]
  const queue: StationId[][] = [[from]]
  const seen = new Set<StationId>([from])
  while (queue.length > 0) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of RAIL_ADJ[last] ?? []) {
      if (next === to) return [...path, next]
      if (!seen.has(next)) {
        seen.add(next)
        queue.push([...path, next])
      }
    }
  }
  return [from, to]
}

let metroCtx: AudioContext | null = null
function playArrivalChime() {
  if (typeof window === "undefined") return
  try {
    if (!metroCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      metroCtx = new Ctx()
    }
    if (metroCtx.state === "suspended") void metroCtx.resume()
    const now = metroCtx.currentTime
    ;[587.33, 880].forEach((freq, i) => {
      if (!metroCtx) return
      const osc = metroCtx.createOscillator()
      const gain = metroCtx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now + i * 0.09)
      gain.gain.setValueAtTime(0.055, now + i * 0.09)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.16)
      osc.connect(gain).connect(metroCtx.destination)
      osc.start(now + i * 0.09)
      osc.stop(now + i * 0.09 + 0.18)
    })
  } catch {
    // Ignore restricted audio environments
  }
}

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const {
    nodes: stations,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(STATIONS, svgRef, { minX: 60, maxX: 840, minY: 50, maxY: 345 })

  const [activeId, setActiveId] = useState<StationId>("central")
  const [copied, setCopied] = useState<string | null>(null)
  const getSt = (id: StationId) => stations.find((s) => s.id === id) ?? stations[0]
  const active = getSt(activeId)
  const stationsRef = useRef(stations)
  useEffect(() => {
    stationsRef.current = stations
  }, [stations])
  const [train, setTrain] = useState<{ x: number; y: number; angle: number } | null>(null)
  const [queuedIds, setQueuedIds] = useState<StationId[]>([])
  const [lineTour, setLineTour] = useState(false)
  const prevIdRef = useRef<StationId>("central")
  const isTravelingRef = useRef(false)
  const queueRef = useRef<StationId[]>([])

  function navigateToStation(nextId: StationId, stopTour = true) {
    if (stopTour) setLineTour(false)
    if (reduced) {
      queueRef.current = []
      setQueuedIds([])
      setActiveId(nextId)
      return
    }
    if (isTravelingRef.current) {
      const lastTarget =
        queueRef.current.length > 0
          ? queueRef.current[queueRef.current.length - 1]
          : activeId
      if (nextId !== lastTarget) {
        queueRef.current.push(nextId)
        setQueuedIds([...queueRef.current])
      }
      return
    }
    if (nextId !== activeId) {
      setActiveId(nextId)
    }
  }

  useEffect(() => {
    if (!lineTour) return
    const timer = setInterval(() => {
      if (isTravelingRef.current) return
      setActiveId((curr) => {
        const idx = STATIONS.findIndex((s) => s.id === curr)
        return STATIONS[(idx + 1) % STATIONS.length].id
      })
    }, 3400)
    return () => clearInterval(timer)
  }, [lineTour])

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId
    if (reduced) return

    isTravelingRef.current = true
    const latest = stationsRef.current
    const getLatest = (id: StationId) => latest.find((s) => s.id === id) ?? latest[0]
    const routeIds = findRailPath(prevId, activeId)
    const waypoints = routeIds.map((id) => getLatest(id))
    const segLens: number[] = []
    let totalLen = 0
    for (let i = 0; i < waypoints.length - 1; i++) {
      const len = Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].y - waypoints[i].y) || 1
      segLens.push(len)
      totalLen += len
    }

    const duration = Math.min(1300, Math.max(450, segLens.length * 320))
    const start = performance.now()
    let rafId = 0

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration)
      let dist = t * totalLen
      const dest = waypoints[waypoints.length - 1]
      let x = dest.x
      let y = dest.y
      let angle = 0

      for (let i = 0; i < segLens.length; i++) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const local = segLens[i] ? Math.min(1, dist / segLens[i]) : 1
          const dx = waypoints[i + 1].x - waypoints[i].x
          const dy = waypoints[i + 1].y - waypoints[i].y
          x = waypoints[i].x + dx * local
          y = waypoints[i].y + dy * local
          angle = (Math.atan2(dy, dx) * 180) / Math.PI
          break
        }
        dist -= segLens[i]
      }

      if (t < 1) {
        setTrain({ x, y, angle })
        rafId = requestAnimationFrame(tick)
      } else {
        isTravelingRef.current = false
        setTrain(null)
        playArrivalChime()
        const nextStop = queueRef.current.shift()
        if (nextStop) {
          setQueuedIds([...queueRef.current])
          if (nextStop !== activeId) {
            setActiveId(nextStop)
          }
        }
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      isTravelingRef.current = false
    }
  }, [activeId, reduced])

  const displayTrain = !reduced && train ? train : { x: active.x, y: active.y, angle: 0 }

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="min-h-svh bg-[var(--metro-bg)] text-[var(--metro-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="metro" onDone={() => setBooted(true)} />}
      </AnimatePresence>
      {/* Swiss/Tokyo Metro Header + Live Departure LED Ticker */}
      <header className="border-b-2 border-[var(--metro-border)] bg-[var(--metro-card)] px-4 py-3 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.22)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
              <TrainFront size={20} />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--metro-muted)]">
                SANJAY METRO TRANSIT AUTHORITY
              </p>
              <h1 className="text-base font-bold tracking-tight text-[var(--metro-ink)]">
                {profile.name} — Career Transit Map
              </h1>
            </div>
          </div>

          {/* LED Departure Board + Line Tour */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLineTour((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--metro-border)] px-3 py-1.5 font-mono text-xs font-bold transition ${
                lineTour
                  ? "bg-amber-400 text-slate-950"
                  : "bg-[var(--metro-inset)] text-[var(--metro-ink)] hover:border-amber-400"
              }`}
            >
              {lineTour ? <Pause size={13} /> : <Play size={13} />}
              <span>{lineTour ? "TOUR ON" : "LINE TOUR"}</span>
            </button>
            <div className="flex items-center gap-3 rounded-lg border-2 border-[var(--metro-border)] bg-slate-950 px-3.5 py-1.5 font-mono text-xs text-amber-400">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>
                ARRIVING: [{active.code}] {active.name.toUpperCase()} —{" "}
                {queuedIds.length > 0
                  ? `NEXT: [${getSt(queuedIds[0]).code}] (${queuedIds.length} QUEUED)`
                  : "ON TIME"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Width Architectural Transit Map */}
      <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
        <div className="rounded-2xl border-2 border-[var(--metro-border)] bg-[var(--metro-card)] p-3 shadow-[6px_6px_0_#0f172a]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2">
            <span className="font-mono text-[11px] font-bold uppercase text-[var(--metro-muted)]">
              Click or drag stations to rearrange map
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-semibold">
              {dirty && (
                <button
                  type="button"
                  onClick={resetNodes}
                  className="rounded border border-[var(--metro-border)] bg-[var(--metro-inset)] px-2 py-0.5 text-[10px] font-bold text-[var(--metro-ink)] hover:bg-slate-200"
                >
                  Reset Map
                </button>
              )}
              <span className="flex items-center gap-1.5 text-[#0066cc]">
                <span className="h-2.5 w-5 rounded-full bg-[#0066cc]" /> Backend
              </span>
              <span className="flex items-center gap-1.5 text-[#7c3aed]">
                <span className="h-2.5 w-5 rounded-full bg-[#7c3aed]" /> Frontend
              </span>
              <span className="flex items-center gap-1.5 text-[#0d9488]">
                <span className="h-2.5 w-5 rounded-full bg-[#0d9488]" /> AI & Cloud
              </span>
              <span className="flex items-center gap-1.5 text-[#d97706]">
                <span className="h-2.5 w-5 rounded-full bg-[#d97706]" /> Express
              </span>
            </div>
          </div>

          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => navigateToStation(id as StationId))}
            viewBox="0 0 900 390"
            className="h-[250px] w-full touch-none select-none sm:h-[310px]"
          >
            {/* Minimal architectural grid (subtle alignment) */}
            <defs>
              <pattern id="metro-grid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="900" height="390" fill="url(#metro-grid)" />

            {/* Color-coded Metro Lines (follow dragged stations) */}
            <path d={`M ${getSt("central").x} ${getSt("central").y} L ${getSt("flagship").x} ${getSt("flagship").y} L ${getSt("hexaware").x} ${getSt("hexaware").y} L ${getSt("metrics").x} ${getSt("metrics").y}`} stroke="#0066cc" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${getSt("central").x} ${getSt("central").y} L ${getSt("skills").x} ${getSt("skills").y} L ${getSt("hexaware").x} ${getSt("hexaware").y}`} stroke="#7c3aed" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${getSt("central").x} ${getSt("central").y} L ${getSt("builds").x} ${getSt("builds").y} L ${getSt("flagship").x} ${getSt("flagship").y} L ${getSt("metrics").x} ${getSt("metrics").y}`} stroke="#0d9488" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${getSt("builds").x} ${getSt("builds").y} L ${getSt("awards").x} ${getSt("awards").y} L ${getSt("terminal").x} ${getSt("terminal").y}`} stroke="#d97706" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />

            {/* Stations */}
            {stations.map((s) => {
              const isAct = s.id === activeId
              const isQueued = queuedIds.includes(s.id)
              return (
                <g
                  key={s.id}
                  transform={`translate(${s.x}, ${s.y})`}
                  onPointerDown={(e) => onNodePointerDown(s.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {isQueued && !isAct && (
                    <circle
                      r={18}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  {!reduced && isAct && (
                    <motion.circle
                      r={24}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="2.5"
                      animate={{ r: [16, 28], opacity: [0.9, 0] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                  )}
                  <circle
                    r={isAct ? 16 : 12}
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth={isAct ? 4.5 : 3.5}
                  />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="8.5"
                    className="font-mono font-bold"
                  >
                    {s.code}
                  </text>
                  <text
                    y={30}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="11.5"
                    className="font-sans font-bold"
                  >
                    {s.name}
                  </text>
                </g>
              )
            })}

            {/* Express Train gliding along the rail path */}
            <g transform={`translate(${displayTrain.x}, ${displayTrain.y}) rotate(${displayTrain.angle})`}>
              <rect x="-18" y="-11" width="36" height="22" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
              <rect x="-12" y="-5" width="9" height="7" rx="1.5" fill="#38bdf8" />
              <rect x="3" y="-5" width="9" height="7" rx="1.5" fill="#38bdf8" />
            </g>
          </svg>
        </div>

        {/* Station Timetable Card Below Map */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeId}
            initial={reduced ? undefined : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border-2 border-[var(--metro-border)] bg-[var(--metro-card)] p-5 shadow-[6px_6px_0_#0f172a] sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--metro-border)]/30 pb-3">
              <div className="flex items-center gap-3">
                <span
                  className="rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-white"
                  style={{ backgroundColor: active.color }}
                >
                  {active.code}
                </span>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase text-[var(--metro-muted)]">
                    {active.line}
                  </p>
                  <h2 className="text-xl font-bold text-[var(--metro-ink)]">{active.name}</h2>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                PLATFORM OPEN
              </span>
            </div>

            {activeId === "central" && (
              <div className="space-y-3">
                <blockquote className="ds-quote rounded-lg bg-[var(--metro-inset)]/85 p-3 font-mono text-xs font-medium text-[var(--metro-ink)]">
                  <mark className="ds-highlight bg-sky-500/15 text-[var(--metro-ink)]">
                    {profile.tagline}
                  </mark>
                </blockquote>
                <p className="text-sm leading-relaxed text-[var(--metro-muted)]">{profile.synopsis}</p>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {highlights.map((h) => (
                    <li key={h} className="rounded-lg border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] px-3 py-2 text-xs text-[var(--metro-muted)]">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "skills" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skillGroups.map((g) => (
                  <div key={g.label} className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3.5">
                    <p className="font-mono text-xs font-bold uppercase text-[#7c3aed]">
                      {g.label.replace("_", " ")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {g.items.map((i) => (
                        <span key={i} className="rounded border border-slate-300 bg-[var(--metro-card)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--metro-ink)]">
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
                <h3 className="text-lg font-bold text-[var(--metro-ink)]">{project.name}</h3>
                <p className="text-sm leading-relaxed text-[var(--metro-muted)]">{project.description}</p>
                <ArchitectureDiagram variant="metro" />
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {project.diffs.map((d) => (
                    <div key={d.label} className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3">
                      <p className="text-xs font-bold text-[#0066cc]">{d.label}</p>
                      <p className="mt-1 text-xs text-[var(--metro-muted)]">{d.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeId === "builds" && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {sideProjects.map((p) => (
                  <div key={p.name} className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[var(--metro-ink)]">{p.name}</h3>
                      <div className="flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0066cc]">
                          <GitHubIcon size={12} /> Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0d9488]">
                            <ExternalLink size={12} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--metro-muted)]">{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeId === "hexaware" && (
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.company} className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-4">
                    <p className="text-base font-bold text-[var(--metro-ink)]">{e.company}</p>
                    <p className="font-mono text-xs font-semibold text-[#0066cc]">{e.role} · {e.period}</p>
                    <p className="mt-2 text-xs text-[var(--metro-muted)]">{e.summary}</p>
                  </div>
                ))}
                <div className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-4">
                  <p className="text-sm font-bold text-[var(--metro-ink)]">{education.college}</p>
                  <p className="text-xs text-[var(--metro-muted)]">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs font-semibold text-emerald-700">{education.cgpa} · {education.grades}</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {trainings.concat(activities).map((t) => (
                    <p key={t} className="rounded-lg border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] px-3 py-2 text-xs text-[var(--metro-muted)]">{t}</p>
                  ))}
                </div>
              </div>
            )}

            {activeId === "awards" && (
              <div className="space-y-3">
                {hackathons.map((h) => (
                  <div key={`${h.name}-${h.year}`} className="flex justify-between rounded-xl border border-amber-300 bg-amber-50 p-3.5">
                    <span className="text-xs font-bold text-[var(--metro-ink)]">{h.name} — {h.result}</span>
                    <span className="font-mono text-xs font-bold text-amber-800">{h.year}</span>
                  </div>
                ))}
                {certifications.map((c) => (
                  <div key={c.name} className="flex justify-between rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3.5">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[var(--metro-ink)]"><Award size={14} className="text-[#d97706]" /> {c.name}</span>
                    <span className="font-mono text-xs font-bold text-[#0066cc]">{c.year}</span>
                  </div>
                ))}
              </div>
            )}

            {activeId === "metrics" && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {achievements.map((a) => (
                    <div key={a.label} className="rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3 text-center">
                      <p className="font-mono text-base font-bold text-[#0d9488]">{a.value}</p>
                      <p className="font-mono text-[10px] text-[var(--metro-muted)]">{a.label}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=default&hide_border=true`} alt="GitHub stats" className="w-full rounded-xl border border-[var(--metro-border)]/30" />
                  <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=light&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full rounded-xl border border-[var(--metro-border)]/30" />
                </div>
              </div>
            )}

            {activeId === "terminal" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3.5">
                  <span className="flex items-center gap-2 font-mono text-xs font-semibold"><Mail size={14} className="text-[#0066cc]" /> {profile.links.email}</span>
                  <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-[var(--metro-card)] px-2.5 py-1 font-mono text-[11px] font-semibold">
                    {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "email" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--metro-border)]/30 bg-[var(--metro-inset)] p-3.5">
                  <span className="flex items-center gap-2 font-mono text-xs font-semibold"><Phone size={14} className="text-[#0d9488]" /> {profile.links.phone}</span>
                  <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-[var(--metro-card)] px-2.5 py-1 font-mono text-[11px] font-semibold">
                    {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "phone" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-[var(--metro-inset)] p-3 font-mono text-xs font-bold hover:border-[var(--metro-border)]"><GitHubIcon size={14} /> GitHub</a>
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-[var(--metro-inset)] p-3 font-mono text-xs font-bold hover:border-[var(--metro-border)]"><LinkedInIcon size={14} /> LinkedIn</a>
                  <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-[var(--metro-inset)] p-3 font-mono text-xs font-bold hover:border-[var(--metro-border)]"><Code2 size={14} /> LeetCode</a>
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
