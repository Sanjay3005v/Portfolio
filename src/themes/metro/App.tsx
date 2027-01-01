import { useEffect, useRef, useState, type RefObject } from "react"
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
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react"
import { TelemetryCardImg } from "../../components/TelemetryCards"
import { copyTextSafe } from "../../utils/clipboard"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"
import "./metro.css"

const VIEW_W = 900
const EASE = [0.22, 1, 0.36, 1] as const

const LINES = [
  { name: "Backend line", color: "#0066cc" },
  { name: "Frontend line", color: "#7c3aed" },
  { name: "AI and cloud line", color: "#0d9488" },
  { name: "Express line", color: "#d97706" },
]

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--metro-focus)]"
const motionBase = "transition-[color,background-color,border-color,transform] duration-300 ease-bento"
const tile = "rounded-lg border border-[var(--metro-hairline)] bg-[var(--metro-inset)]"
const linkBtn = `inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 font-mono text-xs font-medium text-[var(--metro-muted)] hover:text-[var(--metro-ink)] ${motionBase} ${focusRing}`

function useRenderScale(ref: RefObject<SVGSVGElement | null>) {
  const [scale, setScale] = useState(0.8)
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
  const stripRef = useRef<HTMLOListElement | null>(null)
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
  const [muted, setMuted] = useState(false)
  const mutedRef = useRef(false)
  useEffect(() => {
    mutedRef.current = muted
  }, [muted])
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
        if (!mutedRef.current) playArrivalChime()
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

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1600)
  }
  const scale = useRenderScale(svgRef)
  // Grow markers and type in viewBox units as the map shrinks, so it stays legible on phones.
  const k = Math.max(1, Math.min(2.2, 0.7 / scale))
  const compact = scale < 0.6
  const nameFont = Math.max(12.5, 11 / scale)
  const codeFont = Math.max(9.5, 8.5 / scale)

  useEffect(() => {
    const btn = stripRef.current?.querySelector<HTMLButtonElement>(`[data-station="${activeId}"]`)
    btn?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "center", block: "nearest" })
  }, [activeId, reduced])

  const linePath = (ids: StationId[]) =>
    ids.map((id, i) => `${i === 0 ? "M" : "L"} ${getSt(id).x} ${getSt(id).y}`).join(" ")

  const nextStop = queuedIds.length > 0 ? getSt(queuedIds[0]) : null

  return (
    <div className="metro min-h-svh bg-[var(--metro-bg)] text-[var(--metro-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="metro" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      <header className="border-b border-[var(--metro-hairline)] bg-[var(--metro-card)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-[5px] border-[#0066cc]" />
              <span className="absolute inset-x-[-4px] h-2.5 rounded-sm bg-[var(--metro-ink)]" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--metro-muted)]">Sanjay Metro</p>
              <h1 className="truncate text-base font-semibold tracking-tight text-[var(--metro-ink)]">
                {profile.name} · Career network
              </h1>
            </div>
          </div>

          <div className="flex items-stretch gap-2">
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-md bg-[var(--metro-board)] px-3 font-mono text-xs text-[var(--metro-board-ink)] md:flex-none"
            >
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full bg-[var(--metro-ok)] ${reduced ? "" : "animate-pulse"}`} />
              <span className="min-w-0 truncate">
                <span className="opacity-70">Now </span>
                {active.code} {active.name}
                <span className="opacity-70">
                  {nextStop ? ` · next ${nextStop.code}${queuedIds.length > 1 ? ` +${queuedIds.length - 1}` : ""}` : " · on time"}
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute station chime" : "Mute station chime"}
              aria-pressed={muted}
              className={`inline-flex min-h-11 sm:min-h-10 shrink-0 items-center justify-center rounded-md border border-[var(--metro-hairline)] px-2.5 text-xs font-semibold text-[var(--metro-ink)] hover:border-[var(--metro-muted)] active:translate-y-px ${motionBase} ${focusRing}`}
            >
              {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setLineTour((v) => !v)}
              aria-pressed={lineTour}
              className={`inline-flex min-h-11 sm:min-h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-xs font-semibold active:translate-y-px ${motionBase} ${focusRing} ${
                lineTour
                  ? "border-[#ffb020] bg-[#ffb020] text-[#0b0d12]"
                  : "border-[var(--metro-hairline)] text-[var(--metro-ink)] hover:border-[var(--metro-muted)]"
              }`}
            >
              {lineTour ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              {lineTour ? "Stop tour" : "Ride the line"}
            </button>
          </div>
        </div>

        {/* Line diagram, like the strip above train doors. Primary navigation on small screens. */}
        <nav aria-label="Stations" className="mx-auto max-w-6xl">
          <ol ref={stripRef} className="metro-strip flex overflow-x-auto px-2 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)] sm:px-4 sm:[mask-image:none]">
            {STATIONS.map((st, i) => {
              const isAct = st.id === activeId
              const isQueued = queuedIds.includes(st.id)
              return (
                <li key={st.id} className="relative min-w-[112px] flex-1">
                  <span
                    aria-hidden="true"
                    className="absolute top-[18px] h-1 bg-[var(--metro-hairline)]"
                    style={{ left: i === 0 ? "50%" : 0, right: i === STATIONS.length - 1 ? "50%" : 0 }}
                  />
                  <button
                    type="button"
                    data-station={st.id}
                    aria-current={isAct ? "location" : undefined}
                    onClick={() => navigateToStation(st.id)}
                    className={`group relative flex w-full flex-col items-center gap-1.5 rounded-md px-1 pb-2.5 pt-3 ${focusRing}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 rounded-full border-[3px] transition-transform duration-300 ease-bento group-hover:scale-110 group-active:scale-95 ${isAct ? "scale-125" : ""}`}
                      style={{
                        borderColor: st.color,
                        backgroundColor: isAct ? st.color : "var(--metro-card)",
                        outline: isQueued && !isAct ? "2px dashed #ffb020" : undefined,
                        outlineOffset: 2,
                      }}
                    />
                    <span className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-semibold" style={{ color: isAct ? undefined : st.color }}>
                        {st.code}
                      </span>
                      <span
                        className={`text-xs transition-colors duration-300 ease-bento ${
                          isAct ? "font-semibold text-[var(--metro-ink)]" : "text-[var(--metro-muted)] group-hover:text-[var(--metro-ink)]"
                        }`}
                      >
                        {st.name}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 p-4 pb-24 sm:p-6 sm:pb-24">
        <div className="overflow-hidden rounded-xl border border-[var(--metro-hairline)] bg-[var(--metro-map-paper)]">
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--metro-hairline)] px-4 py-2">
            <p className="text-xs text-[var(--metro-muted)]">
              Tap a station to travel<span className="hidden sm:inline">, or drag one to redraw the map</span>
            </p>
            {dirty && (
              <button
                type="button"
                onClick={resetNodes}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--metro-hairline)] px-3 text-xs font-semibold text-[var(--metro-ink)] hover:border-[var(--metro-muted)] active:translate-y-px ${motionBase} ${focusRing}`}
              >
                <RotateCcw size={13} aria-hidden="true" /> Reset map
              </button>
            )}
          </div>

          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => navigateToStation(id as StationId))}
            viewBox="0 0 900 390"
            role="img"
            aria-label={`Network map, ${active.name} selected`}
            className="block aspect-[900/390] w-full touch-none select-none"
          >
            <defs>
              <pattern id="metro-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" style={{ stroke: "var(--metro-map-grid)" }} strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="900" height="390" fill="url(#metro-grid)" />

            <path d={linePath(["central", "flagship", "hexaware", "metrics"])} stroke="#0066cc" strokeWidth={8 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={linePath(["central", "skills", "hexaware"])} stroke="#7c3aed" strokeWidth={6 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={linePath(["central", "builds", "flagship", "metrics"])} stroke="#0d9488" strokeWidth={6 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={linePath(["builds", "awards", "terminal"])} stroke="#d97706" strokeWidth={7 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />

            {stations.map((s) => {
              const isAct = s.id === activeId
              const isQueued = queuedIds.includes(s.id)
              const r = (isAct ? 15 : 11) * k
              return (
                <g
                  key={s.id}
                  transform={`translate(${s.x}, ${s.y})`}
                  onPointerDown={(e) => onNodePointerDown(s.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <circle r={Math.max(r * 2, 26)} fill="transparent" />
                  {isQueued && !isAct && (
                    <circle r={r + 6 * k} fill="none" stroke="#ffb020" strokeWidth={2 * k} strokeDasharray={`${4 * k} ${3 * k}`} />
                  )}
                  {!reduced && isAct && (
                    <motion.circle
                      fill="none"
                      stroke={s.color}
                      strokeWidth={2 * k}
                      initial={{ r, opacity: 0.8 }}
                      animate={{ r: [r, r + 14 * k], opacity: [0.8, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: EASE }}
                    />
                  )}
                  <circle
                    r={r}
                    style={{ fill: "var(--metro-station-fill)", stroke: "var(--metro-station-ring)" }}
                    strokeWidth={(isAct ? 4 : 3) * k}
                  />
                  {!compact && (
                    <text
                      y={codeFont * 0.36}
                      textAnchor="middle"
                      fill="#0f172a"
                      fontSize={codeFont}
                      fontWeight={700}
                      className="font-mono"
                    >
                      {s.code}
                    </text>
                  )}
                  {!compact && (
                    <text
                      y={r + nameFont + 6}
                      textAnchor="middle"
                      style={{ fill: "var(--metro-map-ink)" }}
                      fontSize={nameFont}
                      fontWeight={isAct ? 700 : 600}
                      className="metro-map-label font-sans"
                    >
                      {s.name}
                    </text>
                  )}
                </g>
              )
            })}

            <g transform={`translate(${displayTrain.x}, ${displayTrain.y}) rotate(${displayTrain.angle}) scale(${k})`}>
              <rect x="-18" y="-10" width="36" height="20" rx="6" fill="#0b0d12" stroke="#ffb020" strokeWidth="2" />
              <rect x="-12" y="-5" width="9" height="7" rx="1.5" fill="#7cc4ff" />
              <rect x="3" y="-5" width="9" height="7" rx="1.5" fill="#7cc4ff" />
            </g>
          </svg>

          <ul aria-label="Lines" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--metro-hairline)] px-4 py-3 text-xs text-[var(--metro-muted)]">
            {LINES.map((l) => (
              <li key={l.name} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-6 rounded-full" style={{ backgroundColor: l.color }} />
                {l.name}
              </li>
            ))}
          </ul>
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={activeId}
            aria-labelledby="metro-station-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="rounded-xl border border-[var(--metro-hairline)] bg-[var(--metro-card)] p-5 sm:p-6"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--metro-hairline)] pb-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[4px] bg-[var(--metro-card)] font-mono text-xs font-bold text-[var(--metro-ink)]"
                  style={{ borderColor: active.color }}
                >
                  {active.code}
                </span>
                <div>
                  <p className="text-xs font-medium" style={{ color: active.color }}>
                    {active.line}
                  </p>
                  <h2 id="metro-station-title" className="text-xl font-semibold tracking-tight text-[var(--metro-ink)]">
                    {active.name}
                  </h2>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--metro-ok-bg)] px-3 py-1 text-xs font-medium text-[var(--metro-ok)]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                Platform open
              </span>
            </div>

            {activeId === "central" && (
              <div className="space-y-4">
                <blockquote className="ds-quote text-base font-medium leading-relaxed text-[var(--metro-ink)] [text-wrap:pretty]">
                  {profile.tagline}
                </blockquote>
                <p className="text-sm leading-relaxed text-[var(--metro-muted)] [text-wrap:pretty]">{profile.synopsis}</p>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {highlights.map((h) => (
                    <li key={h} className={`${tile} px-3.5 py-2.5 text-sm leading-relaxed text-[var(--metro-ink)]`}>
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "skills" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skillGroups.map((g) => (
                  <div key={g.label} className={`${tile} p-4`}>
                    <p className="text-xs font-semibold text-[var(--metro-ink)]">{g.label.replace("_", " ")}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {g.items.map((i) => (
                        <span key={i} className="rounded border border-[var(--metro-hairline)] bg-[var(--metro-card)] px-2 py-1 font-mono text-xs text-[var(--metro-ink)]">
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
                <h3 className="text-lg font-semibold text-[var(--metro-ink)]">{project.name}</h3>
                <p className="text-sm leading-relaxed text-[var(--metro-muted)] [text-wrap:pretty]">{project.description}</p>
                <ArchitectureDiagram variant="metro" />
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {project.diffs.map((d) => (
                    <div key={d.label} className={`${tile} p-3.5`}>
                      <p className="text-sm font-semibold text-[var(--metro-ink)]">{d.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--metro-muted)]">{d.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeId === "builds" && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {sideProjects.map((p) => (
                  <div key={p.name} className={`${tile} p-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--metro-ink)]">{p.name}</h3>
                      <div className="flex gap-1">
                        <a href={p.github} target="_blank" rel="noreferrer" className={`${linkBtn}`}>
                          <GitHubIcon size={13} /> Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className={`${linkBtn}`}>
                            <ExternalLink size={13} aria-hidden="true" /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--metro-muted)]">{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeId === "hexaware" && (
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.company} className={`${tile} p-4`}>
                    <p className="text-base font-semibold text-[var(--metro-ink)]">{e.company}</p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--metro-muted)]">{e.role} · {e.period}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--metro-muted)]">{e.summary}</p>
                  </div>
                ))}
                <div className={`${tile} p-4`}>
                  <p className="text-sm font-semibold text-[var(--metro-ink)]">{education.college}</p>
                  <p className="text-sm text-[var(--metro-muted)]">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs font-medium text-[var(--metro-ok)]">{education.cgpa} · {education.grades}</p>
                </div>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {trainings.concat(activities).map((t) => (
                    <li key={t} className={`${tile} px-3.5 py-2.5 text-sm leading-relaxed text-[var(--metro-muted)]`}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "awards" && (
              <div className="space-y-2">
                {hackathons.map((h) => (
                  <div key={`${h.name}-${h.year}`} className="flex items-start justify-between gap-3 rounded-lg border border-[var(--metro-award-line)] bg-[var(--metro-award-bg)] p-3.5">
                    <span className="flex items-start gap-2.5 text-sm font-semibold text-[var(--metro-ink)]">
                      <Trophy size={15} className="mt-0.5 shrink-0 text-[#d97706]" aria-hidden="true" />
                      {h.name} · {h.result}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--metro-muted)]">{h.year}</span>
                  </div>
                ))}
                {certifications.map((c) => (
                  <div key={c.name} className={`${tile} flex items-start justify-between gap-3 p-3.5`}>
                    <span className="flex items-start gap-2.5 text-sm text-[var(--metro-ink)]">
                      <Award size={15} className="mt-0.5 shrink-0 text-[var(--metro-muted)]" aria-hidden="true" />
                      {c.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--metro-muted)]">{c.year}</span>
                  </div>
                ))}
              </div>
            )}

            {activeId === "metrics" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                  {achievements.map((a) => (
                    <div key={a.label} className={`${tile} p-3.5`}>
                      <p className="font-mono text-lg font-semibold text-[var(--metro-ink)]">{a.value}</p>
                      <p className="mt-0.5 text-xs text-[var(--metro-muted)]">{a.label}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <TelemetryCardImg kind="github-stats" alt="GitHub stats" className="w-full rounded-lg border border-[var(--metro-hairline)]" fallbackClassName="rounded-lg border border-[var(--metro-hairline)] bg-[var(--metro-card)] p-3 text-xs text-[var(--metro-ink)]" />
                  <TelemetryCardImg kind="leetcode" alt="LeetCode stats" className="w-full rounded-lg border border-[var(--metro-hairline)]" fallbackClassName="rounded-lg border border-[var(--metro-hairline)] bg-[var(--metro-card)] p-3 text-xs text-[var(--metro-ink)]" />
                </div>
              </div>
            )}

            {activeId === "terminal" && (
              <div className="space-y-2">
                {[
                  { key: "email", icon: Mail, value: profile.links.email },
                  { key: "phone", icon: Phone, value: profile.links.phone },
                ].map(({ key, icon: Icon, value }) => (
                  <div key={key} className={`${tile} flex flex-wrap items-center justify-between gap-2 p-3`}>
                    <span className="flex min-w-0 items-center gap-2.5 font-mono text-sm">
                      <Icon size={15} className="shrink-0 text-[var(--metro-muted)]" aria-hidden="true" />
                      <span className="truncate">{value}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(key, value)}
                      aria-live="polite"
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--metro-hairline)] bg-[var(--metro-card)] px-3 text-xs font-semibold hover:border-[var(--metro-muted)] active:translate-y-px ${motionBase} ${focusRing}`}
                    >
                      {copied === key ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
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
                      className={`${tile} flex min-h-11 items-center justify-center gap-2 text-sm font-medium hover:border-[var(--metro-muted)] active:translate-y-px ${motionBase} ${focusRing}`}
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
