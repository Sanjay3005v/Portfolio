import { useEffect, useMemo, useRef, useState } from "react"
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
import { YggdrasilMeshCanvas } from "./components/YggdrasilMeshCanvas"
import { warpTreePoint, type BranchAnchor } from "./warp"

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

// Internal trunk routing waypoints (no drawn lines; orb travels along the real tree's trunk/branches)
function getTrunkJunction(tier: RealmNode["tier"]) {
  if (tier === "CANOPY") return { x: 480, y: 185 }
  if (tier === "ROOTS") return { x: 480, y: 405 }
  return { x: 480, y: 275 }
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
  } = useSvgNodeDrag(REALMS, svgRef, { minX: 85, maxX: 875, minY: 55, maxY: 495 })

  const [activeId, setActiveId] = useState<RealmId>("midgard")
  const [copied, setCopied] = useState<string | null>(null)
  const getRealm = (id: RealmId) => realms.find((r) => r.id === id) ?? realms[0]
  const active = getRealm(activeId)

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

  const anchorsRef = useRef(anchors)
  const realmsRef = useRef(realms)
  useEffect(() => {
    anchorsRef.current = anchors
    realmsRef.current = realms
  }, [anchors, realms])

  const [orb, setOrb] = useState<{ x: number; y: number } | null>(null)
  const prevIdRef = useRef<RealmId>("midgard")

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId
    if (reduced) return

    const latest = realmsRef.current
    const latestAnchors = anchorsRef.current
    const from = latest.find((r) => r.id === prevId) ?? latest[0]
    const to = latest.find((r) => r.id === activeId) ?? latest[0]

    const j1Raw = getTrunkJunction(from.tier)
    const j2Raw = getTrunkJunction(to.tier)
    const j1 = warpTreePoint(j1Raw.x, j1Raw.y, latestAnchors, 0, false)
    const j2 = warpTreePoint(j2Raw.x, j2Raw.y, latestAnchors, 0, false)
    const pts = [
      { x: from.x, y: from.y },
      j1,
      ...(j1Raw.y !== j2Raw.y ? [j2] : []),
      { x: to.x, y: to.y },
    ]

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

      {/* Atmospheric backdrop */}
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

      <header className="relative z-20 border-b border-emerald-400/25 bg-[#030d0c]/85 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-400/15 text-emerald-300">
              <Sparkles size={16} />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
                YGGDRASIL // LIVING COSMIC WORLD TREE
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
                    ? "border-emerald-300 bg-emerald-400/20 text-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.35)]"
                    : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-emerald-400/50 hover:text-emerald-300"
                }`}
              >
                {r.name}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-[1.18fr_1fr]">
        {/* Interactive Warping World Tree Stage */}
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-emerald-400/30 bg-[#020a09] shadow-[0_0_50px_rgba(16,185,129,0.16)]">
          {/* WebGL mesh-warped cosmic tree artwork: branches stretch & bend directly with nodes */}
          <YggdrasilMeshCanvas anchors={anchors} src="/yggdrasil-tree.jpg" />

          <div className="pointer-events-none absolute left-3 top-2.5 z-10 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-emerald-200 backdrop-blur-sm">
            DRAG ANY REALM TO BEND THE TREE BRANCHES
          </div>
          {dirty && (
            <button
              type="button"
              onClick={resetNodes}
              className="absolute right-3 top-2.5 z-20 rounded-full border border-emerald-400/50 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] text-emerald-200 backdrop-blur hover:bg-emerald-500/20"
            >
              RESET TREE
            </button>
          )}

          {/* Transparent Node Layer (Zero artificial connecting lines) */}
          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => setActiveId(id as RealmId))}
            viewBox="0 0 960 540"
            className="absolute inset-0 z-10 h-full w-full touch-none select-none"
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

            {/* Realm Anchors directly on the tree branches & roots */}
            {realms.map((realm) => {
              const isAct = realm.id === activeId
              return (
                <g
                  key={realm.id}
                  transform={`translate(${realm.x}, ${realm.y})`}
                  onPointerDown={(e) => onNodePointerDown(realm.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {/* Soft cosmic halo */}
                  <circle
                    r={isAct ? 26 : 18}
                    fill={realm.color}
                    opacity={isAct ? 0.25 : 0.12}
                    filter="url(#ygg-glow)"
                  />
                  {/* Anchor ring */}
                  <circle
                    r={isAct ? 14 : 10}
                    fill="rgba(2, 10, 9, 0.72)"
                    stroke={realm.color}
                    strokeWidth={isAct ? 2.8 : 1.8}
                    filter="url(#ygg-glow)"
                  />
                  <circle r={isAct ? 4.5 : 3.2} fill={realm.color} />

                  {/* Crisp legible label pill */}
                  <rect
                    x="-54"
                    y="16"
                    width="108"
                    height="27"
                    rx="6"
                    fill="rgba(2, 10, 9, 0.78)"
                    stroke={isAct ? realm.color : "rgba(255,255,255,0.16)"}
                    strokeWidth="1"
                  />
                  <text
                    y="28"
                    textAnchor="middle"
                    fill={isAct ? "#ffffff" : "#e2e8f0"}
                    fontSize="10.5"
                    fontWeight="700"
                    className="font-sans"
                  >
                    {realm.name}
                  </text>
                  <text
                    y="39"
                    textAnchor="middle"
                    fill={realm.color}
                    fontSize="8"
                    className="font-mono"
                  >
                    {realm.subtitle}
                  </text>
                </g>
              )
            })}

            {/* Glowing Bifrost Energy Orb traveling inside the tree */}
            <circle
              cx={displayOrb.x}
              cy={displayOrb.y}
              r="6.5"
              fill="#a7f3d0"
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
            className="max-h-[78vh] overflow-y-auto rounded-2xl border border-emerald-400/30 bg-[#051210]/90 p-5 backdrop-blur-xl"
          >
            <div className="mb-4 border-b border-emerald-400/20 pb-3">
              <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: active.color }}>
                REALM // {active.tier}
              </p>
              <h2 className="text-xl font-bold text-white">{active.name} — {active.subtitle}</h2>
            </div>

            {activeId === "midgard" && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-emerald-300">{profile.name}</h3>
                <p className="font-mono text-xs text-amber-300">{profile.title}</p>
                <p className="rounded-xl border border-emerald-400/25 bg-black/40 p-3 font-mono text-xs text-emerald-200">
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
                <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=051210&hide_border=true&text_color=e2e8f0&icon_color=34d399&title_color=fbbf24`} alt="GitHub stats" className="w-full rounded-xl border border-slate-800" />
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
