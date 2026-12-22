import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { ThemeBoot } from "../../components/ThemeBoot"
import { useSvgNodeDrag } from "../../hooks/useSvgDrag"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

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
  x: number
  y: number
  color: string
}

const REALMS: RealmNode[] = [
  { id: "asgard", name: "Asgard", subtitle: "Flagship .NET 10", tier: "CANOPY", x: 480, y: 78, color: "#fbbf24" },
  { id: "alfheim", name: "Alfheim", subtitle: "Skills Nebula", tier: "CANOPY", x: 225, y: 155, color: "#34d399" },
  { id: "vanaheim", name: "Vanaheim", subtitle: "Hexaware & Edu", tier: "CANOPY", x: 735, y: 155, color: "#60a5fa" },
  { id: "midgard", name: "Midgard", subtitle: "Sanjay V Bio", tier: "TRUNK", x: 480, y: 245, color: "#38bdf8" },
  { id: "nidavellir", name: "Nidavellir", subtitle: "6 Forged Builds", tier: "TRUNK", x: 255, y: 310, color: "#f59e0b" },
  { id: "jotunheim", name: "Jotunheim", subtitle: "Certs & Wins", tier: "ROOTS", x: 245, y: 440, color: "#a78bfa" },
  { id: "muspelheim", name: "Muspelheim", subtitle: "Live Telemetry", tier: "ROOTS", x: 715, y: 440, color: "#fb7185" },
  { id: "bifrost", name: "Bifrost Gate", subtitle: "Contact Portal", tier: "ROOTS", x: 480, y: 465, color: "#2dd4bf" },
]

const TREE_EDGES: [RealmId, RealmId][] = [
  ["asgard", "midgard"],
  ["alfheim", "midgard"],
  ["vanaheim", "midgard"],
  ["alfheim", "asgard"],
  ["vanaheim", "asgard"],
  ["midgard", "nidavellir"],
  ["midgard", "bifrost"],
  ["bifrost", "jotunheim"],
  ["bifrost", "muspelheim"],
  ["nidavellir", "jotunheim"],
]

function branchCurve(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  // Organic curvature perpendicular to the segment so limbs bow naturally
  const cx = mx - dy * 0.16
  const cy = my + dx * 0.12 - 14
  return { cx, cy }
}

function quadBezier(t: number, p0: number, p1: number, p2: number) {
  const u = 1 - t
  return u * u * p0 + 2 * u * t * p1 + t * t * p2
}

function findTreePath(from: RealmId, to: RealmId): RealmId[] {
  if (from === to) return [from]
  const adj = new Map<RealmId, RealmId[]>()
  for (const [a, b] of TREE_EDGES) {
    adj.set(a, [...(adj.get(a) ?? []), b])
    adj.set(b, [...(adj.get(b) ?? []), a])
  }
  const queue: RealmId[][] = [[from]]
  const seen = new Set<RealmId>([from])
  while (queue.length > 0) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of adj.get(last) ?? []) {
      if (next === to) return [...path, next]
      if (!seen.has(next)) {
        seen.add(next)
        queue.push([...path, next])
      }
    }
  }
  return [from, to]
}

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const {
    nodes: realms,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(REALMS, svgRef, { minX: 70, maxX: 890, minY: 50, maxY: 495 })

  const [activeId, setActiveId] = useState<RealmId>("midgard")
  const [copied, setCopied] = useState<string | null>(null)
  const getRealm = (id: RealmId) => realms.find((r) => r.id === id) ?? realms[0]
  const active = getRealm(activeId)

  const realmsRef = useRef(realms)
  useEffect(() => {
    realmsRef.current = realms
  }, [realms])

  const [orb, setOrb] = useState<{ x: number; y: number } | null>(null)
  const prevIdRef = useRef<RealmId>("midgard")

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId
    if (reduced) return

    const latest = realmsRef.current
    const getLatest = (id: RealmId) => latest.find((r) => r.id === id) ?? latest[0]
    const chain = findTreePath(prevId, activeId)
    const waypoints = chain.map((id) => getLatest(id))
    const segments = waypoints.slice(0, -1).map((from, i) => {
      const to = waypoints[i + 1]
      const { cx, cy } = branchCurve(from, to)
      return { from, to, cx, cy }
    })

    const duration = Math.min(1400, Math.max(520, segments.length * 380))
    const start = performance.now()
    let rafId = 0

    function tick(now: number) {
      const raw = Math.min(1, (now - start) / duration)
      const scaled = raw * segments.length
      const segIdx = Math.min(segments.length - 1, Math.floor(scaled))
      const seg = segments[segIdx]
      const local = Math.min(1, scaled - segIdx)
      const x = quadBezier(local, seg.from.x, seg.cx, seg.to.x)
      const y = quadBezier(local, seg.from.y, seg.cy, seg.to.y)

      if (raw < 1) {
        setOrb({ x, y })
        rafId = requestAnimationFrame(tick)
      } else {
        setOrb(null)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeId, reduced])

  const displayOrb = !reduced && orb ? orb : { x: active.x, y: active.y }

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020a09] text-slate-100">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="yggdrasil" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Fullscreen atmospheric backdrop matching the artwork */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-25 blur-xl"
        style={{ backgroundImage: 'url("/yggdrasil-tree.jpg")' }}
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 25%, rgba(2,10,9,0.88) 100%)",
        }}
      />

      <header className="relative z-20 border-b border-amber-400/25 bg-[#060b19]/85 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/50 bg-amber-400/15 text-amber-300">
              <Sparkles size={16} />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
                YGGDRASIL // COSMIC WORLD TREE
              </p>
              <p className="text-xs font-semibold text-white">
                {active.tier}: {active.name} ({active.subtitle})
              </p>
            </div>
          </div>

          <nav className="flex flex-1 items-center gap-1.5 overflow-x-auto py-1 lg:justify-center">
            {realms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                  activeId === r.id
                    ? "border-amber-400 bg-amber-400/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]"
                    : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-emerald-400/50 hover:text-emerald-300"
                }`}
              >
                {r.name}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Cosmic World Tree SVG Map */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/25 bg-[#050a17]/80 p-2 backdrop-blur-sm">
          <div className="pointer-events-none absolute left-3 top-2.5 font-mono text-[10px] text-amber-300/80">
            CLICK OR DRAG REALMS ALONG THE WORLD TREE
          </div>
          {dirty && (
            <button
              type="button"
              onClick={resetNodes}
              className="absolute right-3 top-2 z-20 rounded-full border border-amber-400/45 bg-[#081020] px-2.5 py-0.5 font-mono text-[10px] text-amber-300 hover:bg-amber-400/15"
            >
              RESET TREE
            </button>
          )}

          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => setActiveId(id as RealmId))}
            viewBox="0 0 960 540"
            className="h-[360px] w-full touch-none select-none sm:h-[520px]"
          >
            <defs>
              <filter id="ygg-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Photorealistic 16:9 Cosmic Yggdrasil Artwork */}
            <image
              href="/yggdrasil-tree.jpg"
              x="0"
              y="0"
              width="960"
              height="540"
              preserveAspectRatio="xMidYMid slice"
            />
            <rect width="960" height="540" fill="#020a09" opacity="0.22" />

            {/* Subtle drifting cosmic stardust particles */}
            {!reduced &&
              [
                [210, 120, 2.2, 3.4],
                [350, 85, 1.8, 4.1],
                [480, 62, 2.4, 3.8],
                [615, 95, 1.9, 4.5],
                [740, 140, 2.1, 3.6],
                [305, 225, 1.7, 4.2],
                [655, 235, 1.8, 3.9],
                [395, 365, 2.0, 4.4],
                [565, 365, 2.0, 4.0],
              ].map(([sx, sy, sr, dur], i) => (
                <motion.circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={sr}
                  fill={i % 2 === 0 ? "#a7f3d0" : "#e9d5ff"}
                  animate={{ opacity: [0.2, 0.95, 0.2], cy: [sy, sy - 10, sy] }}
                  transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
                />
              ))}

            {/* Dynamic Organic Tree Branches & Roots (move and flex with dragged nodes) */}
            {TREE_EDGES.map(([aId, bId]) => {
              const a = getRealm(aId)
              const b = getRealm(bId)
              const { cx, cy } = branchCurve(a, b)
              const isLit = activeId === aId || activeId === bId
              const isRoot = a.tier === "ROOTS" || b.tier === "ROOTS"
              const midX = quadBezier(0.5, a.x, cx, b.x)
              const midY = quadBezier(0.5, a.y, cy, b.y)
              const twigX = midX + (b.x - a.x) * 0.14
              const twigY = midY + (isRoot ? 26 : -26)
              const branchD = `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`
              const twigD = `M ${midX} ${midY} Q ${(midX + twigX) / 2} ${midY - 8} ${twigX} ${twigY}`

              return (
                <g key={`${aId}-${bId}`} strokeLinecap="round" fill="none">
                  {/* Dark outer organic bark / limb body */}
                  <path
                    d={branchD}
                    stroke="#042f2e"
                    strokeWidth={isLit ? 12 : 9}
                    opacity="0.88"
                  />
                  {/* Secondary organic twig sprout */}
                  <path
                    d={twigD}
                    stroke="#064e3b"
                    strokeWidth="3.5"
                    opacity="0.75"
                  />
                  {/* Glowing inner cosmic sap / timeline energy */}
                  <path
                    d={branchD}
                    stroke={isLit ? "#fbbf24" : "#10b981"}
                    strokeWidth={isLit ? 3.5 : 2}
                    opacity={isLit ? 0.95 : 0.65}
                    filter="url(#ygg-glow)"
                  />
                </g>
              )
            })}

            {/* Realm Nodes */}
            {realms.map((realm) => {
              const isAct = realm.id === activeId
              return (
                <g
                  key={realm.id}
                  transform={`translate(${realm.x}, ${realm.y})`}
                  onPointerDown={(e) => onNodePointerDown(realm.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {isAct && (
                    <circle
                      r="30"
                      fill={realm.color}
                      opacity="0.22"
                      filter="url(#ygg-glow)"
                    />
                  )}
                  <circle
                    r={isAct ? 21 : 16}
                    fill="#070d1e"
                    stroke={realm.color}
                    strokeWidth={isAct ? 3 : 2}
                    filter="url(#ygg-glow)"
                  />
                  <circle r="5.5" fill={realm.color} />
                  <text
                    y={34}
                    textAnchor="middle"
                    fill={isAct ? "#ffffff" : "#e2e8f0"}
                    fontSize="12"
                    fontWeight="700"
                    className="font-sans"
                  >
                    {realm.name}
                  </text>
                  <text
                    y={47}
                    textAnchor="middle"
                    fill={realm.color}
                    fontSize="9"
                    className="font-mono"
                  >
                    {realm.subtitle}
                  </text>
                </g>
              )
            })}

            {/* Bifrost Energy Orb */}
            <circle
              cx={displayOrb.x}
              cy={displayOrb.y}
              r="7.5"
              fill="#fbbf24"
              stroke="#ffffff"
              strokeWidth="2"
              filter="url(#ygg-glow)"
            />
          </svg>
        </div>

        {/* Active Realm Details Panel */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeId}
            initial={reduced ? undefined : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="max-h-[78vh] overflow-y-auto rounded-2xl border border-amber-400/30 bg-[#070d1e]/90 p-5 backdrop-blur-xl"
          >
            <div className="mb-4 border-b border-amber-400/20 pb-3">
              <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: active.color }}>
                REALM // {active.tier}
              </p>
              <h2 className="text-xl font-bold text-white">{active.name} — {active.subtitle}</h2>
            </div>

            {activeId === "midgard" && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-amber-300">{profile.name}</h3>
                <p className="font-mono text-xs text-emerald-300">{profile.title}</p>
                <p className="rounded-xl border border-amber-400/25 bg-black/40 p-3 font-mono text-xs text-amber-200">
                  "{profile.tagline}"
                </p>
                <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">{profile.synopsis}</p>
                <ul className="space-y-1.5 pt-2">
                  {highlights.map((h) => (
                    <li key={h} className="rounded-lg border border-slate-800 bg-black/35 px-3 py-1.5 text-xs text-slate-300">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeId === "alfheim" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {skillGroups.map((g) => (
                  <div key={g.label} className="rounded-xl border border-emerald-500/25 bg-black/40 p-3">
                    <p className="font-mono text-xs font-semibold uppercase text-emerald-300">
                      {g.label.replace("_", " ")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {g.items.map((i) => (
                        <span key={i} className="rounded bg-emerald-950/60 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeId === "asgard" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-amber-300">{project.name}</h3>
                <p className="text-xs leading-relaxed text-slate-300">{project.description}</p>
                <ArchitectureDiagram variant="yggdrasil" />
                <div className="space-y-2">
                  {project.diffs.map((d) => (
                    <div key={d.label} className="rounded-xl border border-amber-400/25 bg-black/40 p-3">
                      <p className="font-mono text-xs font-semibold text-amber-300">{d.label}</p>
                      <p className="mt-1 text-xs text-slate-300">{d.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeId === "nidavellir" && (
              <div className="space-y-3">
                {sideProjects.map((p) => (
                  <div key={p.name} className="rounded-xl border border-amber-400/25 bg-black/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{p.name}</h3>
                      <div className="flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300">
                          <GitHubIcon size={12} /> Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300">
                            <ExternalLink size={12} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeId === "vanaheim" && (
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.company} className="rounded-xl border border-sky-400/25 bg-black/40 p-3.5">
                    <p className="text-sm font-bold text-white">{e.company}</p>
                    <p className="font-mono text-xs text-sky-300">{e.role} · {e.period}</p>
                    <p className="mt-1.5 text-xs text-slate-300">{e.summary}</p>
                  </div>
                ))}
                <div className="rounded-xl border border-emerald-400/25 bg-black/40 p-3.5">
                  <p className="text-sm font-bold text-white">{education.college}</p>
                  <p className="text-xs text-slate-300">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs text-emerald-300">{education.cgpa} · {education.grades}</p>
                </div>
                {trainings.concat(activities).map((t) => (
                  <p key={t} className="rounded-lg border border-slate-800 bg-black/35 px-3 py-1.5 text-xs text-slate-300">
                    {t}
                  </p>
                ))}
              </div>
            )}

            {activeId === "jotunheim" && (
              <div className="space-y-3">
                {hackathons.map((h) => (
                  <div key={`${h.name}-${h.year}`} className="flex justify-between rounded-xl border border-amber-400/35 bg-amber-400/10 p-3">
                    <span className="text-xs font-bold text-amber-200">{h.name} — {h.result}</span>
                    <span className="font-mono text-xs text-amber-300">{h.year}</span>
                  </div>
                ))}
                {certifications.map((c) => (
                  <div key={c.name} className="flex justify-between rounded-xl border border-slate-800 bg-black/40 p-3">
                    <span className="flex items-center gap-2 text-xs text-slate-200">
                      <Award size={14} className="text-violet-300" /> {c.name}
                    </span>
                    <span className="font-mono text-xs text-amber-300">{c.year}</span>
                  </div>
                ))}
              </div>
            )}

            {activeId === "muspelheim" && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {achievements.map((a) => (
                    <div key={a.label} className="rounded-xl border border-slate-800 bg-black/40 p-2.5 text-center">
                      <p className="font-mono text-sm font-bold text-amber-300">{a.value}</p>
                      <p className="font-mono text-[10px] text-slate-400">{a.label}</p>
                    </div>
                  ))}
                </div>
                <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=070d1e&hide_border=true&text_color=e2e8f0&icon_color=34d399&title_color=fbbf24`} alt="GitHub stats" className="w-full rounded-xl border border-slate-800" />
                <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full rounded-xl border border-slate-800" />
              </div>
            )}

            {activeId === "bifrost" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-teal-400/30 bg-black/40 p-3">
                  <span className="flex items-center gap-2 font-mono text-xs"><Mail size={14} className="text-amber-300" /> {profile.links.email}</span>
                  <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 rounded border border-amber-400/40 px-2.5 py-1 font-mono text-[10px]">
                    {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "email" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-teal-400/30 bg-black/40 p-3">
                  <span className="flex items-center gap-2 font-mono text-xs"><Phone size={14} className="text-emerald-300" /> {profile.links.phone}</span>
                  <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 rounded border border-emerald-400/40 px-2.5 py-1 font-mono text-[10px]">
                    {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "phone" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-black/40 p-2.5 font-mono text-xs hover:border-amber-400"><GitHubIcon size={14} /> GitHub</a>
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-black/40 p-2.5 font-mono text-xs hover:border-amber-400"><LinkedInIcon size={14} /> LinkedIn</a>
                  <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-black/40 p-2.5 font-mono text-xs hover:border-emerald-400"><Code2 size={14} /> LeetCode</a>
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
