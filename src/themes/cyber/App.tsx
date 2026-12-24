import { useEffect, useRef, useState } from "react"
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
  ShieldAlert,
  Zap,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { ThemeBoot } from "../../components/ThemeBoot"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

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
  color: string
}

const GRID_NODES: GridNode[] = [
  { id: "identity", code: "01", label: "IDENTITY", x: 110, y: 240, color: "#00f0ff" },
  { id: "skills", code: "02", label: "CYBERWARE", x: 260, y: 110, color: "#fcee0a" },
  { id: "flagship", code: "03", label: "PET_INSURE", x: 470, y: 240, color: "#ff007f" },
  { id: "outposts", code: "04", label: "OUTPOSTS", x: 280, y: 370, color: "#00f0ff" },
  { id: "hexaware", code: "05", label: "HEXAWARE", x: 660, y: 110, color: "#fcee0a" },
  { id: "awards", code: "06", label: "CLEARANCES", x: 670, y: 370, color: "#ff007f" },
  { id: "telemetry", code: "07", label: "TELEMETRY", x: 850, y: 170, color: "#00f0ff" },
  { id: "comms", code: "08", label: "COMMS_LINK", x: 850, y: 320, color: "#fcee0a" },
]

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)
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

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="relative min-h-svh overflow-hidden bg-[var(--cyber-bg)] text-[var(--cyber-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="cyber" onDone={() => setBooted(true)} />}
      </AnimatePresence>
      {/* TRON Grid Floor (soft radial falloff, reduced grid clutter) */}
      <div
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 45%, rgba(0,240,255,0.16) 0%, rgba(255,0,127,0.08) 38%, transparent 72%)",
        }}
      />

      {/* Top TRON / Cyberpunk Header with Spinning Identity Disc */}
      <header className="relative z-20 border-b-2 border-[#00f0ff] bg-[var(--cyber-header)] px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#00f0ff] bg-black text-[#00f0ff] shadow-[0_0_16px_rgba(0,240,255,0.55)]">
              <Disc size={20} className={reduced ? "" : "orbit-spin"} />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff007f]">
                TRON GRID // LIGHT CYCLE ARENA
              </p>
              <h1 className="font-mono text-xs font-bold text-[#00f0ff] sm:text-sm">
                {profile.name} — SECTOR [{active.code}] {active.label}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
            {GRID_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setActiveId(n.id)}
                className={`border px-2.5 py-1 font-bold transition ${
                  activeId === n.id
                    ? "border-[#fcee0a] bg-[#fcee0a] text-black shadow-[0_0_12px_rgba(252,238,10,0.55)]"
                    : "border-[#00f0ff]/35 bg-[var(--cyber-inset)] text-[#00f0ff] hover:border-[#ff007f] hover:text-[#ff007f]"
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Split: TRON Light Cycle Grid + Identity Disc Data Shard */}
      <main className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 gap-4 p-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Light Cycle Arena Map */}
        <div className="relative overflow-hidden border-2 border-[#00f0ff]/55 bg-[var(--cyber-panel)] p-2 shadow-[0_0_35px_rgba(0,240,255,0.14)]">
          <div className="pointer-events-none absolute left-3 top-2.5 font-mono text-[10px] text-[#00f0ff]/80">
            CLICK OR DRAG GRID NODES TO REARRANGE
          </div>
          {dirty && (
            <button
              type="button"
              onClick={resetNodes}
              className="absolute right-3 top-2 z-20 border border-[#fcee0a] bg-black px-2 py-0.5 font-mono text-[10px] font-bold text-[#fcee0a] hover:bg-[#fcee0a] hover:text-black"
            >
              RESET GRID
            </button>
          )}

          <svg
            ref={svgRef}
            onPointerMove={onSvgPointerMove}
            onPointerUp={() => onSvgPointerUp((id) => setActiveId(id as SectorKey))}
            viewBox="0 0 960 480"
            className="h-[340px] w-full touch-none select-none sm:h-[500px]"
          >
            <defs>
              <pattern id="tron-arena-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00f0ff" strokeOpacity="0.16" strokeWidth="1" />
              </pattern>
              <filter id="tron-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="960" height="480" fill="url(#tron-arena-grid)" />

            {/* Orthogonal Grid Circuits */}
            {nodes.slice(0, -1).map((n, i) => {
              const next = nodes[i + 1]
              return (
                <path
                  key={`${n.id}-${next.id}`}
                  d={`M ${n.x} ${n.y} L ${next.x} ${n.y} L ${next.x} ${next.y}`}
                  fill="none"
                  stroke="#1e1b4b"
                  strokeWidth="3"
                />
              )
            })}

            {/* Light Cycle Glowing Ribbon Trail */}
            <path
              d={ribbon}
              fill="none"
              stroke="#00f0ff"
              strokeWidth="4.5"
              strokeLinecap="square"
              filter="url(#tron-glow)"
              opacity="0.9"
            />

            {/* Nodes + Spinning Identity Disc on Active */}
            {nodes.map((node) => {
              const isAct = node.id === activeId
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onPointerDown={(e) => onNodePointerDown(node.id, e)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {isAct && (
                    <g className={reduced ? "" : "orbit-spin"}>
                      <circle
                        r="30"
                        fill="none"
                        stroke={node.color}
                        strokeWidth="2.5"
                        strokeDasharray="14 6 6 6"
                      />
                      <circle r="23" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                    </g>
                  )}

                  <polygon
                    points="0,-16 16,0 0,16 -16,0"
                    fill="#080214"
                    stroke={node.color}
                    strokeWidth={isAct ? 3 : 2}
                    filter="url(#tron-glow)"
                  />
                  <circle r="4" fill={node.color} />

                  <text
                    y={32}
                    textAnchor="middle"
                    fill={isAct ? "#ffffff" : "#94a3b8"}
                    fontSize="11"
                    fontWeight="700"
                    className="font-mono"
                  >
                    [{node.code}] {node.label}
                  </text>
                </g>
              )
            })}

            {/* Light Cycle Sprite */}
            <g transform={`translate(${displayCycle.x}, ${displayCycle.y}) rotate(${displayCycle.angle})`}>
              <rect x="-14" y="-6" width="28" height="12" rx="4" fill="#090d16" stroke="#00f0ff" strokeWidth="2.2" filter="url(#tron-glow)" />
              <circle cx="-8" cy="0" r="3.5" fill="#00f0ff" />
              <circle cx="8" cy="0" r="3.5" fill="#fcee0a" />
            </g>
          </svg>
        </div>

        {/* Active TRON Data Shard Panel */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeId}
            initial={reduced ? undefined : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            style={{ clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%)" }}
            className="ds-fade-group max-h-[78svh] overflow-y-auto border-2 border-[#ff007f]/65 bg-[var(--cyber-panel)] p-5 shadow-[0_14px_38px_-10px_rgba(255,0,127,0.28)]"
          >
            <div className="mb-4 flex items-center justify-between pb-2">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#fcee0a]">
                  DISC DATA SHARD // {active.code}
                </p>
                <h2 className="font-mono text-lg font-bold text-[#00f0ff]">{active.label}</h2>
              </div>
              <Zap size={18} className="text-[#ff007f]" />
            </div>

            {activeId === "identity" && (
              <div className="space-y-3">
                <blockquote className="ds-quote font-mono text-xs text-[#fcee0a]">
                  <mark className="ds-highlight bg-[#fcee0a]/18 text-[#fcee0a]">
                    {profile.tagline}
                  </mark>
                </blockquote>
                <p className="text-xs leading-relaxed text-[var(--cyber-ink)] sm:text-sm">{profile.synopsis}</p>
                <div className="space-y-1.5 pt-2">
                  {highlights.map((h) => (
                    <p key={h} className="border-l-2 border-[#00f0ff] bg-[var(--cyber-inset)] px-3 py-1.5 text-xs text-[var(--cyber-ink)]">
                      {h}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {activeId === "skills" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {skillGroups.map((g) => (
                  <div key={g.label} className="border border-[#00f0ff]/35 bg-[var(--cyber-inset)] p-3">
                    <p className="font-mono text-xs font-bold uppercase text-[#fcee0a]">
                      {g.label.replace("_", " ")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {g.items.map((i) => (
                        <span key={i} className="border border-[#ff007f]/40 bg-[var(--cyber-inset)] px-2 py-0.5 font-mono text-[11px] text-[#00f0ff]">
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
                <h3 className="font-mono text-base font-bold text-[var(--cyber-ink)]">{project.name}</h3>
                <p className="text-xs leading-relaxed text-[var(--cyber-ink)]">{project.description}</p>
                <ArchitectureDiagram variant="cyber" />
                <div className="space-y-2">
                  {project.diffs.map((d) => (
                    <div key={d.label} className="border border-[#00f0ff]/30 bg-[var(--cyber-inset)] p-3">
                      <p className="font-mono text-xs font-bold text-[#fcee0a]">{d.label}</p>
                      <p className="mt-1 text-xs text-[var(--cyber-ink)]">{d.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeId === "outposts" && (
              <div className="space-y-3">
                {sideProjects.map((p) => (
                  <div key={p.name} className="border border-[#ff007f]/40 bg-[var(--cyber-inset)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-mono text-sm font-bold text-[var(--cyber-ink)]">{p.name}</h3>
                      <div className="flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-[#fcee0a]">
                          <GitHubIcon size={12} /> Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-[#00f0ff]">
                            <ExternalLink size={12} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--cyber-ink)]">{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {activeId === "hexaware" && (
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.company} className="border border-[#00f0ff]/40 bg-[var(--cyber-inset)] p-3.5">
                    <p className="text-sm font-bold text-[var(--cyber-ink)]">{e.company}</p>
                    <p className="font-mono text-xs text-[#ff007f]">{e.role} · {e.period}</p>
                    <p className="mt-1.5 text-xs text-[var(--cyber-ink)]">{e.summary}</p>
                  </div>
                ))}
                <div className="border border-[#fcee0a]/40 bg-[var(--cyber-inset)] p-3.5">
                  <p className="text-sm font-bold text-[var(--cyber-ink)]">{education.college}</p>
                  <p className="text-xs text-[var(--cyber-ink)]">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs text-[#fcee0a]">{education.cgpa} · {education.grades}</p>
                </div>
                {trainings.concat(activities).map((t) => (
                  <p key={t} className="border-l-2 border-[#ff007f] bg-black/40 px-3 py-1.5 text-xs text-[var(--cyber-ink)]">
                    {t}
                  </p>
                ))}
              </div>
            )}

            {activeId === "awards" && (
              <div className="space-y-3">
                {hackathons.map((h) => (
                  <div key={`${h.name}-${h.year}`} className="flex justify-between border border-[#fcee0a]/60 bg-[#fcee0a]/10 p-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-[#fcee0a]">
                      <ShieldAlert size={13} /> {h.name} — {h.result}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#fcee0a]">{h.year}</span>
                  </div>
                ))}
                {certifications.map((c) => (
                  <div key={c.name} className="flex justify-between border border-[#00f0ff]/35 bg-[var(--cyber-inset)] p-3">
                    <span className="flex items-center gap-2 text-xs text-[var(--cyber-ink)]">
                      <Award size={13} className="text-[#00f0ff]" /> {c.name}
                    </span>
                    <span className="font-mono text-xs text-[#ff007f]">{c.year}</span>
                  </div>
                ))}
              </div>
            )}

            {activeId === "telemetry" && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {achievements.map((a) => (
                    <div key={a.label} className="border border-[#00f0ff]/40 bg-[var(--cyber-inset)] p-2.5 text-center">
                      <p className="font-mono text-sm font-bold text-[#00f0ff]">{a.value}</p>
                      <p className="font-mono text-[10px] text-slate-400">{a.label}</p>
                    </div>
                  ))}
                </div>
                <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=05010d&hide_border=true&text_color=e2e8f0&icon_color=00f0ff&title_color=fcee0a`} alt="GitHub stats" className="w-full border border-[#00f0ff]/35" />
                <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full border border-[#ff007f]/35" />
              </div>
            )}

            {activeId === "comms" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border border-[#00f0ff]/40 bg-[var(--cyber-inset)] p-3">
                  <span className="flex items-center gap-2 font-mono text-xs"><Mail size={14} className="text-[#00f0ff]" /> {profile.links.email}</span>
                  <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 bg-[#fcee0a] px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                    {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "email" ? "COPIED" : "COPY"}
                  </button>
                </div>
                <div className="flex items-center justify-between border border-[#ff007f]/40 bg-[var(--cyber-inset)] p-3">
                  <span className="flex items-center gap-2 font-mono text-xs"><Phone size={14} className="text-[#ff007f]" /> {profile.links.phone}</span>
                  <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 bg-[#00f0ff] px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                    {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                    {copied === "phone" ? "COPIED" : "COPY"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#00f0ff]/40 bg-[var(--cyber-inset)] p-2.5 font-mono text-xs text-[#00f0ff] hover:bg-[#00f0ff]/15"><GitHubIcon size={14} /> GitHub</a>
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#ff007f]/40 bg-[var(--cyber-inset)] p-2.5 font-mono text-xs text-[#ff007f] hover:bg-[#ff007f]/15"><LinkedInIcon size={14} /> LinkedIn</a>
                  <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#fcee0a]/40 bg-[var(--cyber-inset)] p-2.5 font-mono text-xs text-[#fcee0a] hover:bg-[#fcee0a]/15"><Code2 size={14} /> LeetCode</a>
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
