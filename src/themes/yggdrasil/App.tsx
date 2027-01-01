import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  Pause,
  Phone,
  Play,
  Sparkles,
  X,
} from "lucide-react"
import { usePortfolioConfig } from "../../data/portfolioStore"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { TelemetryCardImg } from "../../components/TelemetryCards"
import { ThemeBoot } from "../../components/ThemeBoot"
import { useInkTheme } from "../../ink/theme"
import { copyTextSafe } from "../../utils/clipboard"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"
import { YggdrasilMeshCanvas } from "./components/YggdrasilMeshCanvas"
import {
  getTreeProjection,
  projectTreePoint,
  warpTreePoint,
  type BranchAnchor,
} from "./warp"

type RealmId =
  | "asgard"
  | "alfheim"
  | "vanaheim"
  | "midgard"
  | "nidavellir"
  | "jotunheim"
  | "muspelheim"
  | "bifrost"

type RealmNode = {
  id: RealmId
  name: string
  subtitle: string
  tier: "CANOPY" | "TRUNK" | "ROOTS"
  origX: number
  origY: number
  x: number
  y: number
  color: string
}

const REALMS: RealmNode[] = [
  { id: "asgard", name: "Asgard", subtitle: "Flagship .NET 10", tier: "CANOPY", origX: 480, origY: 78, x: 480, y: 78, color: "#fbbf24" },
  { id: "alfheim", name: "Alfheim", subtitle: "Skills Nebula", tier: "CANOPY", origX: 245, origY: 148, x: 245, y: 148, color: "#34d399" },
  { id: "vanaheim", name: "Vanaheim", subtitle: "Hexaware & Edu", tier: "CANOPY", origX: 715, origY: 148, x: 715, y: 148, color: "#60a5fa" },
  { id: "nidavellir", name: "Nidavellir", subtitle: "6 Forged Builds", tier: "TRUNK", origX: 235, origY: 255, x: 235, y: 255, color: "#f59e0b" },
  { id: "midgard", name: "Midgard", subtitle: "Sanjay V Bio", tier: "TRUNK", origX: 480, origY: 275, x: 480, y: 275, color: "#38bdf8" },
  { id: "jotunheim", name: "Jotunheim", subtitle: "Certs & Wins", tier: "ROOTS", origX: 255, origY: 458, x: 255, y: 458, color: "#a78bfa" },
  { id: "muspelheim", name: "Muspelheim", subtitle: "Live Telemetry", tier: "ROOTS", origX: 705, origY: 458, x: 705, y: 458, color: "#fb7185" },
  { id: "bifrost", name: "Bifrost Gate", subtitle: "Contact Portal", tier: "ROOTS", origX: 480, origY: 472, x: 480, y: 472, color: "#2dd4bf" },
]

function getTrunkJunction(tier: RealmNode["tier"]) {
  if (tier === "CANOPY") return { x: 480, y: 185 }
  if (tier === "ROOTS") return { x: 480, y: 405 }
  return { x: 480, y: 275 }
}

function readViewport() {
  if (typeof window === "undefined") return { cw: 1280, ch: 720 }
  return {
    cw: window.innerWidth,
    ch: Math.max(1, window.innerHeight),
  }
}

export function App() {
  const { config } = usePortfolioConfig()
  const { profile, highlights, achievements, trainings, activities, skillGroups, project, sideProjects, experience, education, certifications, hackathons } =
    config
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"
  const [booted, setBooted] = useState(false)
  const [classicView, setClassicView] = useState(false)
  const realms = useMemo(
    () =>
      REALMS.map((r) =>
        r.id === "nidavellir" ? { ...r, subtitle: `${sideProjects.length} Forged Builds` } : r,
      ),
    [sideProjects.length],
  )

  const [activeId, setActiveId] = useState<RealmId | null>(null)
  const [tour, setTour] = useState(false)
  const [viewport, setViewport] = useState(readViewport)
  const [copied, setCopied] = useState<string | null>(null)

  const proj = useMemo(() => getTreeProjection(viewport.cw, viewport.ch), [viewport.cw, viewport.ch])
  const badgeScale = useMemo(() => {
    const minDim = Math.min(viewport.cw, viewport.ch)
    return Math.min(1.22, Math.max(0.88, minDim / 520))
  }, [viewport.cw, viewport.ch])
  const labelW = 114
  const halfLabelW = (labelW / 2) * badgeScale

  const active = realms.find((r) => r.id === activeId) ?? null
  const activeIdx = active ? realms.findIndex((r) => r.id === active.id) : 0
  const orbTarget = active ?? realms.find((r) => r.id === "midgard") ?? realms[0]
  const sheetTouchY = useRef<number | null>(null)

  function stepRealm(delta: number) {
    const next = realms[(activeIdx + delta + realms.length) % realms.length]
    if (next) setActiveId(next.id)
  }

  useEffect(() => {
    const onResize = () => setViewport(readViewport())
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null)
    }
    window.addEventListener("resize", onResize)
    window.visualViewport?.addEventListener("resize", onResize)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("resize", onResize)
      window.visualViewport?.removeEventListener("resize", onResize)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  const anchors = useMemo<BranchAnchor[]>(
    () =>
      realms.map((r) => ({
        id: r.id,
        origX: r.origX,
        origY: r.origY,
        x: r.x,
        y: r.y,
      })),
    [realms],
  )

  const [orb, setOrb] = useState<{ x: number; y: number } | null>(null)
  const [tracePath, setTracePath] = useState<{ x: number; y: number }[]>([])
  const prevIdRef = useRef<RealmId>("midgard")

  useEffect(() => {
    if (!tour) return
    const timer = setInterval(() => {
      setActiveId((curr) => {
        if (!curr) return realms[0].id
        const idx = realms.findIndex((r) => r.id === curr)
        return realms[(idx + 1) % realms.length].id
      })
    }, 4000)
    return () => clearInterval(timer)
  }, [tour, realms])

  useEffect(() => {
    if (!activeId) return
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId
    if (reduced) return

    const from = realms.find((r) => r.id === prevId) ?? realms[0]
    const to = realms.find((r) => r.id === activeId) ?? realms[0]

    const j1Raw = getTrunkJunction(from.tier)
    const j2Raw = getTrunkJunction(to.tier)
    const j1 = warpTreePoint(j1Raw.x, j1Raw.y, anchors, 0, false)
    const j2 = warpTreePoint(j2Raw.x, j2Raw.y, anchors, 0, false)
    const pts = [
      { x: from.x, y: from.y },
      j1,
      ...(j1Raw.y !== j2Raw.y ? [j2] : []),
      { x: to.x, y: to.y },
    ]
    setTracePath(pts)

    const segs = pts.slice(0, -1).map((p, i) => ({
      a: p,
      b: pts[i + 1],
      len: Math.hypot(pts[i + 1].x - p.x, pts[i + 1].y - p.y) || 1,
    }))
    const totalLen = segs.reduce((acc, s) => acc + s.len, 0) || 1
    const duration = Math.min(1100, Math.max(460, totalLen * 1.4))
    const start = performance.now()
    let rafId = 0

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration)
      let dist = t * totalLen
      let x = to.x
      let y = to.y

      for (let i = 0; i < segs.length; i++) {
        if (dist <= segs[i].len || i === segs.length - 1) {
          const local = Math.min(1, dist / segs[i].len)
          x = segs[i].a.x + (segs[i].b.x - segs[i].a.x) * local
          y = segs[i].a.y + (segs[i].b.y - segs[i].a.y) * local
          break
        }
        dist -= segs[i].len
      }

      if (t < 1) {
        setOrb({ x, y })
        rafId = requestAnimationFrame(tick)
      } else {
        setOrb(null)
        setTracePath([])
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeId, anchors, realms, reduced])

  const displayOrb = !reduced && orb ? orb : { x: orbTarget.x, y: orbTarget.y }

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1800)
  }

  if (classicView) {
    return (
      <div className="min-h-svh bg-[var(--ygg-bg)] px-4 pb-24 pt-6 text-[var(--ygg-ink)] sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/35 bg-[var(--ygg-panel)] p-6">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                YGGDRASIL // CLASSIC ARCHIVE
              </p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{profile.name}</h1>
              <p className="font-mono text-sm text-amber-700 dark:text-amber-300">{profile.title}</p>
              <p className="mt-1.5 text-xs text-[var(--ygg-muted)]">{profile.tagline}</p>
            </div>
            <button
              type="button"
              onClick={() => setClassicView(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-500/45 bg-emerald-500/15 px-4 font-mono text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300 sm:min-h-9"
            >
              <Sparkles size={14} /> Return to World Tree
            </button>
          </header>
          <section className="rounded-2xl border border-emerald-400/25 bg-[var(--ygg-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              About &amp; Metrics
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ygg-muted)]">{profile.synopsis}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {achievements.map((a) => (
                <div key={a.label} className="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3 text-center">
                  <p className="font-mono text-base font-bold text-amber-700 dark:text-amber-300">{a.value}</p>
                  <p className="font-mono text-[11px] text-[var(--ygg-muted)]">{a.label}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-emerald-400/25 bg-[var(--ygg-panel)] p-6 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
              Flagship Architecture — {project.name}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--ygg-muted)]">{project.description}</p>
            <ArchitectureDiagram variant="yggdrasil" />
          </section>
          <section className="rounded-2xl border border-emerald-400/25 bg-[var(--ygg-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Shipped Builds ({sideProjects.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {sideProjects.map((p) => (
                <div key={p.name} className="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{p.name}</h3>
                    <a href={p.github} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                      GitHub
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ygg-muted)]">{p.description}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-emerald-400/25 bg-[var(--ygg-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Skills, Experience &amp; Contact
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.label} className="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3">
                  <p className="font-mono text-xs font-bold uppercase">{g.label.replace("_", " ")}</p>
                  <p className="mt-1 text-xs text-[var(--ygg-muted)]">{g.items.join(" · ")}</p>
                </div>
              ))}
            </div>
            {experience.map((e) => (
              <div key={e.company} className="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3.5">
                <p className="text-sm font-bold">{e.company} — {e.role}</p>
                <p className="mt-1 text-xs text-[var(--ygg-muted)]">{e.summary}</p>
              </div>
            ))}
            <p className="font-mono text-xs text-[var(--ygg-muted)]">
              {education.degree} · {education.college} ({education.year}) · {profile.links.email}
            </p>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-svh w-full overflow-hidden bg-[var(--ygg-bg)] text-[var(--ygg-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="yggdrasil" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Atmospheric cosmic nebula fill when tree is feathered into portrait/ultrawide screens */}
      {proj.mode !== "slice" && (
        <div
          className="pointer-events-none fixed inset-0 scale-110 bg-cover bg-center opacity-70 blur-2xl"
          style={{ backgroundImage: 'url("/yggdrasil-tree.jpg")' }}
        />
      )}

      {/* Fullscreen HiDPI Bicubic WebGL Living Cosmic Tree Canvas */}
      <YggdrasilMeshCanvas anchors={anchors} src="/yggdrasil-tree.jpg" />

      {/* Subtle Edge Vignette */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: isLight
            ? "radial-gradient(circle at 50% 48%, transparent 58%, rgba(239,247,244,0.45) 100%)"
            : "radial-gradient(circle at 50% 48%, transparent 55%, rgba(2,10,9,0.58) 100%)",
        }}
      />

      {/* Minimal Top HUD Bar (Fullscreen Overlay) */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-emerald-400/35 bg-[var(--ygg-panel)] px-3 py-1.5 backdrop-blur-md sm:gap-2.5 sm:px-3.5">
          <Sparkles size={15} className="shrink-0 text-emerald-500" />
          <span className="truncate font-mono text-xs font-semibold text-[var(--ygg-ink)]">
            {profile.name}
          </span>
          <span className="hidden font-mono text-[11px] text-emerald-600 dark:text-emerald-400 lg:inline">
            // YGGDRASIL WORLD TREE
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setClassicView(true)}
            aria-label="Classic View"
            title="Classic View"
            className="inline-flex min-h-11 sm:h-9 sm:min-h-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-[var(--ygg-panel)] px-3 font-mono text-[11px] font-semibold text-[var(--ygg-ink)] backdrop-blur-md transition hover:border-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            <FileText size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Classic View</span>
          </button>

          <button
            type="button"
            onClick={() => setTour((v) => !v)}
            aria-pressed={tour}
            className={`inline-flex min-h-11 sm:h-9 sm:min-h-0 items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-semibold backdrop-blur-md transition-[color,background-color,border-color,transform] duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
              tour
                ? "border-amber-500 bg-amber-500/20 text-amber-800 dark:border-amber-400 dark:text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.35)]"
                : "border-emerald-400/35 bg-[var(--ygg-panel)] text-[var(--ygg-ink)] hover:border-emerald-400"
            }`}
          >
            {tour ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
            <span>{tour ? "Touring" : "Bifrost Tour"}</span>
          </button>

          <nav className="hidden max-w-[60vw] items-center gap-1 overflow-x-auto rounded-full border border-emerald-400/25 bg-[var(--ygg-panel)] px-2 py-1 backdrop-blur-md md:flex">
            {realms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setTour(false)
                  setActiveId(r.id)
                }}
                className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] transition-[color,background-color] duration-300 ease-bento ${
                  activeId === r.id
                    ? "bg-emerald-500/20 font-semibold text-emerald-700 dark:text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                    : "text-[var(--ygg-muted)] hover:text-emerald-600 dark:hover:text-emerald-400"
                }`}
              >
                {r.name}
              </button>
            ))}
          </nav>
        </div>

        <nav className="hidden items-center gap-1 rounded-full border border-emerald-400/25 bg-[var(--ygg-panel)] px-2 py-1 backdrop-blur-md md:flex">
          {realms.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveId(r.id)}
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition ${
                activeId === r.id
                  ? "bg-emerald-500/20 font-semibold text-emerald-600 dark:text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                  : "text-[var(--ygg-muted)] hover:text-emerald-500"
              }`}
            >
              {r.name}
            </button>
          ))}
        </nav>
      </header>

      {/* Fullscreen Interactive Realm Anchors (exact screen-space alignment on every aspect ratio) */}
      <svg
        viewBox={`0 0 ${proj.cw} ${proj.ch}`}
        className="relative z-10 h-full w-full select-none"
        role="img"
        aria-label="Yggdrasil cosmic world tree with interactive realm nodes"
      >
        <defs>
          <filter id="ygg-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {realms.map((realm) => {
          const isAct = realm.id === activeId
          const pt = projectTreePoint(realm.x, realm.y, proj)
          const clampedX = Math.min(proj.cw - halfLabelW - 6, Math.max(halfLabelW + 6, pt.x))
          const labelDx = (clampedX - pt.x) / badgeScale
          const nameFont = Math.max(11, 11 / badgeScale)
          const subFont = Math.max(9.5, 9.5 / badgeScale)
          return (
            <g
              key={realm.id}
              transform={`translate(${pt.x}, ${pt.y}) scale(${badgeScale})`}
              onClick={() => setActiveId(realm.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setActiveId(realm.id)
                }
              }}
              aria-label={`Open ${realm.name} — ${realm.subtitle}`}
              className="cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-emerald-300"
            >
              {/* Generous invisible hit area for touchscreens */}
              <circle r={32} fill="transparent" />
              <circle
                r={isAct ? 26 : 18}
                fill={realm.color}
                opacity={isAct ? 0.28 : 0.14}
                filter="url(#ygg-glow)"
              />
              <circle
                r={isAct ? 13 : 9.5}
                fill="rgba(2, 10, 9, 0.78)"
                stroke={realm.color}
                strokeWidth={isAct ? 2.6 : 1.7}
                filter="url(#ygg-glow)"
              />
              <circle r={isAct ? 4.2 : 3} fill={realm.color} />

              <g transform={`translate(${labelDx}, 0)`}>
                <rect
                  x={-labelW / 2}
                  y="15"
                  width={labelW}
                  height="31"
                  rx="7"
                  fill="rgba(2, 10, 9, 0.88)"
                  stroke={isAct ? realm.color : "rgba(255,255,255,0.22)"}
                  strokeWidth="1"
                />
                <text
                  y="28"
                  textAnchor="middle"
                  fill={isAct ? "#ffffff" : "#e2e8f0"}
                  fontSize={nameFont}
                  fontWeight="700"
                  className="font-sans"
                >
                  {realm.name}
                </text>
                <text
                  y="40.5"
                  textAnchor="middle"
                  fill={realm.color}
                  fontSize={subFont}
                  className="font-mono"
                >
                  {realm.subtitle}
                </text>
              </g>
            </g>
          )
        })}

        {/* Glowing Bifrost Energy Trace + Traveling Orb */}
        {!reduced && tracePath.length > 1 && (
          <polyline
            points={tracePath
              .map((p) => {
                const sp = projectTreePoint(p.x, p.y, proj)
                return `${sp.x},${sp.y}`
              })
              .join(" ")}
            fill="none"
            stroke="#5eead4"
            strokeWidth={2.5 * badgeScale}
            strokeDasharray="6 5"
            strokeLinecap="round"
            opacity="0.78"
            filter="url(#ygg-glow)"
            className="pointer-events-none"
          />
        )}
        {(() => {
          const orbScreen = projectTreePoint(displayOrb.x, displayOrb.y, proj)
          return (
            <circle
              cx={orbScreen.x}
              cy={orbScreen.y}
              r={6 * badgeScale}
              fill="#a7f3d0"
              stroke="#ffffff"
              strokeWidth="1.8"
              filter="url(#ygg-glow)"
              className="pointer-events-none"
            />
          )
        })()}
      </svg>

      {!active && (
        <>
          <div className={`pointer-events-none fixed bottom-4 left-4 z-20 hidden rounded-full border px-3.5 py-1.5 font-mono text-[11px] backdrop-blur-md md:block ${isLight ? "border-emerald-600/35 bg-[var(--ygg-panel)] text-emerald-800" : "border-emerald-400/30 bg-black/70 text-emerald-200"}`}>
            Click any realm on Yggdrasil to inspect
          </div>

          {/* Mobile / Tablet Quick Realm Dock */}
          <nav
            aria-label="Realms"
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-emerald-400/30 bg-[var(--ygg-panel)] px-3 py-2 backdrop-blur-md [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
          >
            {realms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[var(--ygg-inset)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--ygg-ink)] transition-transform duration-300 ease-bento active:scale-95"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: r.color }}
                />
                <span>{r.name}</span>
              </button>
            ))}
          </nav>
        </>
      )}

      {/* Responsive Realm Content Drawer (Bottom Sheet on mobile, Side Drawer on md+) */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="ygg-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveId(null)}
            className="fixed inset-0 z-30 bg-black/35 md:bg-transparent md:pointer-events-none"
          >
            <motion.aside
              key={active.id}
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="ds-fade-group pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex max-h-[76svh] flex-col overflow-hidden rounded-t-3xl border border-emerald-400/40 bg-[var(--ygg-panel)] shadow-[var(--ds-shadow-emerald)] backdrop-blur-xl md:inset-x-auto md:bottom-auto md:right-4 md:top-16 md:max-h-[calc(100svh-5.8rem)] md:w-[min(48vw,520px)] md:rounded-2xl"
            >
              <div
                onTouchStart={(e) => {
                  sheetTouchY.current = e.touches[0].clientY
                }}
                onTouchEnd={(e) => {
                  if (sheetTouchY.current === null) return
                  const dy = e.changedTouches[0].clientY - sheetTouchY.current
                  sheetTouchY.current = null
                  if (dy > 48) setActiveId(null)
                }}
                className="flex flex-col bg-[var(--ygg-inset)]"
              >
                <div className="flex justify-center pt-2 md:hidden">
                  <span className="h-1 w-10 rounded-full bg-[var(--ygg-muted)]/40" />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="min-w-0 pr-2">
                    <p
                      className="truncate font-mono text-[11px] uppercase tracking-widest"
                      style={{ color: isLight ? undefined : active.color }}
                    >
                      REALM // {active.tier}
                    </p>
                    <h2 className="truncate text-base font-bold text-[var(--ygg-ink)]">
                      {active.name} — {active.subtitle}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    aria-label="Close panel"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ds-border bg-[var(--ygg-inset)] text-[var(--ygg-muted)] transition-colors duration-300 ease-bento hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {active.id === "midgard" && (
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{profile.name}</h3>
                  <p className="font-mono text-xs text-amber-700 dark:text-amber-300">{profile.title}</p>
                  <blockquote className="ds-quote rounded-xl bg-[var(--ygg-inset)] p-3 font-mono text-xs text-emerald-800 dark:text-emerald-200">
                    <mark className="ds-highlight bg-emerald-500/18 text-emerald-900 dark:text-emerald-200">
                      {profile.tagline}
                    </mark>
                  </blockquote>
                  <p className="text-xs leading-relaxed text-[var(--ygg-muted)] sm:text-sm">{profile.synopsis}</p>
                  <ul className="space-y-1.5 pt-1">
                    {highlights.map((h) => (
                      <li key={h} className="rounded-lg border border-ds-border/60 bg-[var(--ygg-inset)] px-3 py-1.5 text-xs text-[var(--ygg-muted)]">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {active.id === "alfheim" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {skillGroups.map((g) => (
                    <div key={g.label} className="rounded-xl border border-emerald-500/25 bg-[var(--ygg-inset)] p-3">
                      <p className="font-mono text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                        {g.label.replace("_", " ")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.items.map((i) => (
                          <span key={i} className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-[var(--ygg-ink)]">
                            {i}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {active.id === "asgard" && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-amber-700 dark:text-amber-300">{project.name}</h3>
                  <p className="text-xs leading-relaxed text-[var(--ygg-muted)]">{project.description}</p>
                  <ArchitectureDiagram variant="yggdrasil" />
                  <div className="space-y-2">
                    {project.diffs.map((d) => (
                      <div key={d.label} className="rounded-xl border border-amber-500/25 bg-[var(--ygg-inset)] p-3">
                        <p className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">{d.label}</p>
                        <p className="mt-1 text-xs text-[var(--ygg-muted)]">{d.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {active.id === "nidavellir" && (
                <div className="space-y-3">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="rounded-xl border border-amber-500/25 bg-[var(--ygg-inset)] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--ygg-ink)]">{p.name}</h3>
                        <div className="flex gap-2">
                          <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-700 dark:text-amber-300">
                            <GitHubIcon size={12} /> Code
                          </a>
                          {p.live && (
                            <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--ygg-muted)]">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {active.id === "vanaheim" && (
                <div className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.company} className="rounded-xl border border-sky-500/25 bg-[var(--ygg-inset)] p-3.5">
                      <p className="text-sm font-bold text-[var(--ygg-ink)]">{e.company}</p>
                      <p className="font-mono text-xs text-sky-700 dark:text-sky-300">{e.role} · {e.period}</p>
                      <p className="mt-1.5 text-xs text-[var(--ygg-muted)]">{e.summary}</p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-emerald-500/25 bg-[var(--ygg-inset)] p-3.5">
                    <p className="text-sm font-bold text-[var(--ygg-ink)]">{education.college}</p>
                    <p className="text-xs text-[var(--ygg-muted)]">{education.degree}</p>
                    <p className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-300">{education.cgpa} · {education.grades}</p>
                  </div>
                  {trainings.concat(activities).map((t) => (
                    <p key={t} className="rounded-lg border border-ds-border/60 bg-[var(--ygg-inset)] px-3 py-1.5 text-xs text-[var(--ygg-muted)]">
                      {t}
                    </p>
                  ))}
                </div>
              )}

              {active.id === "jotunheim" && (
                <div className="space-y-3">
                  {hackathons.map((h) => (
                    <div key={`${h.name}-${h.year}`} className="flex justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/12 p-3">
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-200">{h.name} — {h.result}</span>
                      <span className="shrink-0 font-mono text-xs text-amber-700 dark:text-amber-300">{h.year}</span>
                    </div>
                  ))}
                  {certifications.map((c) => (
                    <div key={c.name} className="flex justify-between gap-2 rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3">
                      <span className="flex items-center gap-2 text-xs text-[var(--ygg-ink)]">
                        <Award size={14} className="shrink-0 text-violet-600 dark:text-violet-300" /> {c.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-amber-700 dark:text-amber-300">{c.year}</span>
                    </div>
                  ))}
                </div>
              )}

              {active.id === "muspelheim" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                    {achievements.map((a) => (
                      <div key={a.label} className="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-2.5 text-center">
                        <p className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">{a.value}</p>
                        <p className="font-mono text-[11px] text-[var(--ygg-muted)]">{a.label}</p>
                      </div>
                    ))}
                  </div>
                  <TelemetryCardImg
                    kind="github-stats"
                    alt="GitHub stats"
                    className="w-full rounded-xl border border-ds-border/60"
                    fallbackClassName="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3 text-xs text-[var(--ygg-ink)]"
                  />
                  <TelemetryCardImg
                    kind="leetcode"
                    alt="LeetCode stats"
                    className="w-full rounded-xl border border-ds-border/60"
                    fallbackClassName="rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-3 text-xs text-[var(--ygg-ink)]"
                  />
                </div>
              )}

              {active.id === "bifrost" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-500/30 bg-[var(--ygg-inset)] p-3">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-xs"><Mail size={14} className="shrink-0 text-amber-600 dark:text-amber-300" /> <span className="truncate">{profile.links.email}</span></span>
                    <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex min-h-11 sm:min-h-8 shrink-0 items-center gap-1 rounded border border-amber-500/40 px-2.5 py-1 font-mono text-[11px] transition-colors duration-300 ease-bento hover:bg-amber-500/10">
                      {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "email" ? "Copied" : copied === "err:email" ? "Blocked" : "Copy"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-teal-500/30 bg-[var(--ygg-inset)] p-3">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-xs"><Phone size={14} className="shrink-0 text-emerald-600 dark:text-emerald-300" /> <span className="truncate">{profile.links.phone}</span></span>
                    <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex min-h-11 sm:min-h-8 shrink-0 items-center gap-1 rounded border border-emerald-500/40 px-2.5 py-1 font-mono text-[11px] transition-colors duration-300 ease-bento hover:bg-emerald-500/10">
                      {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "phone" ? "Copied" : copied === "err:phone" ? "Blocked" : "Copy"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                    <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-amber-400"><GitHubIcon size={14} /> GitHub</a>
                    <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-amber-400"><LinkedInIcon size={14} /> LinkedIn</a>
                    <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--ygg-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-emerald-400"><Code2 size={14} /> LeetCode</a>
                  </div>
                </div>
              )}
            </div>
            <footer className="flex items-center justify-between border-t border-ds-border/40 bg-[var(--ygg-inset)] px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => stepRealm(-1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs text-[var(--ygg-muted)] transition-colors duration-300 ease-bento hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="font-mono text-[11px] text-[var(--ygg-muted)]">
                {activeIdx + 1} / {realms.length}
              </span>
              <button
                type="button"
                onClick={() => stepRealm(1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs text-[var(--ygg-muted)] transition-colors duration-300 ease-bento hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                Next <ChevronRight size={14} />
              </button>
            </footer>
          </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
