import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Maximize2, Play, Square, X } from "lucide-react"

export type DiagramVariant =
  | "git"
  | "space"
  | "arcade"
  | "os"
  | "neural"
  | "metro"
  | "cyber"
  | "news"
  | "yggdrasil"
  | "blackhole"

type ArchNode = {
  id: string
  tier: string
  label: string
  sub: string
  chips: string[]
  tech: string
  detail: string
  x: number
  y: number
  w: number
  h: number
}

const ARCH_NODES: ArchNode[] = [
  {
    id: "spa",
    tier: "PRESENTATION",
    label: "Angular 22 SPA",
    sub: "Client UI & Route Guards",
    chips: ["AuthGuard", "GuestGuard", "Bearer Interceptor"],
    tech: "Angular 22 · TypeScript 6.0.2 · Reactive Forms",
    detail:
      "Quote generation, live dashboard metrics, reactive form validation, dynamic premium recalculation, HTTP Bearer interceptors, and Excel batch processing UI.",
    x: 270,
    y: 28,
    w: 300,
    h: 72,
  },
  {
    id: "api",
    tier: "API GATEWAY",
    label: "ASP.NET Core 10 Web API",
    sub: "REST Controllers & OpenAPI",
    chips: ["AuthController", "QuoteController", "Scalar UI"],
    tech: "ASP.NET Core 10 · JWT Bearer Auth · Scalar OpenAPI",
    detail:
      "REST API controllers for Authentication, Quote Management, Excel Import/Export, and Testing, with interactive Scalar/Swagger docs and RFC 7807 Problem Details.",
    x: 270,
    y: 138,
    w: 300,
    h: 72,
  },
  {
    id: "services",
    tier: "DOMAIN LOGIC",
    label: "Business Services Layer",
    sub: "Clean Architecture Core",
    chips: ["AuthService", "QuoteService", "PremiumCalc", "ExcelService"],
    tech: "BCrypt.Net-Next · ClosedXML · Lifecycle State Machine",
    detail:
      "AuthService (BCrypt hashing, JWT), QuoteService (Active/Converted/Expired/Cancelled + deduplication), PremiumCalculatorService (dynamic risk pricing), and ExcelService.",
    x: 250,
    y: 248,
    w: 340,
    h: 76,
  },
  {
    id: "repo",
    tier: "PERSISTENCE",
    label: "GenericRepository + EF Core",
    sub: "SQLite Relational Store",
    chips: ["AppDbContext", "5 Entities", "Unique Indexes"],
    tech: "Entity Framework Core · SQLite · Schema Migrations",
    detail:
      "Persistence via GenericRepository and EF Core AppDbContext across 5 core entities (Customers, Pets, Quotes, Coverages) with seeding, unique constraints, and indexing.",
    x: 70,
    y: 364,
    w: 310,
    h: 76,
  },
  {
    id: "qa",
    tier: "QUALITY ASSURANCE",
    label: "NUnit + Moq Test Suite",
    sub: "21 Automated Passing Tests",
    chips: ["Auth Tests", "Pricing Tests", "Excel Roundtrip"],
    tech: "NUnit · Moq · LINQ & Controller Verification",
    detail:
      "Automated test suite covering authentication, quote lifecycle workflows, dynamic premium calculations, LINQ queries, controller actions, and Excel roundtrip integrity.",
    x: 460,
    y: 364,
    w: 310,
    h: 76,
  },
]

const EDGES: { from: string; to: string; label: string }[] = [
  { from: "spa", to: "api", label: "HTTPS + JWT Bearer" },
  { from: "api", to: "services", label: "Dependency Injection" },
  { from: "services", to: "repo", label: "EF Core / LINQ" },
  { from: "services", to: "qa", label: "Moq Verification" },
]

const FLOW_ORDER = ["spa", "api", "services", "repo", "qa"]

const STYLES: Record<
  DiagramVariant,
  {
    box: string
    modalBg: string
    title: string
    btn: string
    nodeFill: string
    nodeStroke: string
    activeStroke: string
    text: string
    subText: string
    chipFill: string
    edge: string
    subgraphStroke: string
    detailBox: string
    sharp?: boolean
  }
> = {
  git: {
    box: "rounded-lg border border-border bg-bg-inset p-4",
    modalBg: "border-border bg-bg-elevated text-text",
    title: "font-mono text-xs font-semibold text-accent-teal",
    btn: "rounded border border-border bg-bg-elevated text-text-dim hover:border-accent-teal hover:text-accent-teal",
    nodeFill: "#252526",
    nodeStroke: "#3c3c3c",
    activeStroke: "#4ec9b0",
    text: "#d4d4d4",
    subText: "#9cdcfe",
    chipFill: "#181818",
    edge: "#569cd6",
    subgraphStroke: "#3c3c3c",
    detailBox: "rounded border border-border bg-bg-elevated p-3.5 text-text",
  },
  space: {
    box: "rounded-xl border border-hud-border bg-hud-inset/90 p-4",
    modalBg: "border-cyan/40 bg-hud-panel/95 text-slate-100",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-cyan",
    btn: "rounded-lg border border-hud-border bg-hud-panel text-cyan hover:border-cyan",
    nodeFill: "#0b132b",
    nodeStroke: "#1e3a5f",
    activeStroke: "#38bdf8",
    text: "#e2e8f0",
    subText: "#2dd4bf",
    chipFill: "#060b1a",
    edge: "#38bdf8",
    subgraphStroke: "#1e3a5f",
    detailBox: "rounded-xl border border-cyan/35 bg-hud-panel/90 p-3.5 text-slate-200",
  },
  arcade: {
    box: "border-2 border-arcade-border bg-arcade-inset p-4",
    modalBg: "border-4 border-pixel-gold bg-arcade-panel text-pixel-cream",
    title: "font-pixel text-[10px] text-pixel-gold",
    btn: "pixel-btn bg-arcade-panel text-pixel-gold hover:border-pixel-cyan hover:text-pixel-cyan",
    nodeFill: "#151938",
    nodeStroke: "#3a4485",
    activeStroke: "#ffd541",
    text: "#f7f4e8",
    subText: "#2ee6d6",
    chipFill: "#0a0c1d",
    edge: "#4be36f",
    subgraphStroke: "#3a4485",
    detailBox: "border-2 border-pixel-gold/70 bg-arcade-panel p-3.5 text-pixel-cream",
    sharp: true,
  },
  os: {
    box: "rounded-xl border border-slate-700/80 bg-slate-950/80 p-4",
    modalBg: "border-slate-700 bg-slate-900/95 text-slate-100",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-teal-400",
    btn: "rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-teal-400 hover:text-teal-300",
    nodeFill: "#0f172a",
    nodeStroke: "#334155",
    activeStroke: "#2dd4bf",
    text: "#f1f5f9",
    subText: "#38bdf8",
    chipFill: "#020617",
    edge: "#38bdf8",
    subgraphStroke: "#1e293b",
    detailBox: "rounded-xl border border-slate-700 bg-slate-900/90 p-3.5 text-slate-200",
  },
  neural: {
    box: "rounded-2xl border border-purple-500/30 bg-[#080414]/90 p-4",
    modalBg: "border-purple-500/40 bg-[#0d0720]/95 text-slate-100",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-purple-300",
    btn: "rounded-full border border-purple-500/40 bg-purple-950/50 text-purple-200 hover:border-purple-400",
    nodeFill: "#0d0620",
    nodeStroke: "#4c1d95",
    activeStroke: "#c084fc",
    text: "#f8fafc",
    subText: "#e879f9",
    chipFill: "#05030d",
    edge: "#e879f9",
    subgraphStroke: "#3b0764",
    detailBox: "rounded-xl border border-purple-500/35 bg-black/50 p-3.5 text-slate-200",
  },
  metro: {
    box: "rounded-2xl border-2 border-slate-900 bg-white p-4 shadow-[4px_4px_0_#0f172a]",
    modalBg: "border-2 border-slate-900 bg-[#f3f1ea] text-slate-900",
    title: "font-mono text-xs font-bold uppercase tracking-wider text-[#0066cc]",
    btn: "rounded-lg border-2 border-slate-900 bg-white text-slate-900 hover:bg-slate-100",
    nodeFill: "#ffffff",
    nodeStroke: "#0f172a",
    activeStroke: "#0066cc",
    text: "#0f172a",
    subText: "#0d9488",
    chipFill: "#f1f5f9",
    edge: "#0066cc",
    subgraphStroke: "#cbd5e1",
    detailBox: "rounded-xl border-2 border-slate-900 bg-slate-50 p-3.5 text-slate-800",
  },
  cyber: {
    box: "border-2 border-[#00f0ff]/45 bg-[#0a0214]/95 p-4",
    modalBg: "border-2 border-[#fcee0a] bg-[#0d0319]/95 text-slate-100",
    title: "font-mono text-xs font-bold uppercase tracking-widest text-[#fcee0a]",
    btn: "border border-[#ff007f]/60 bg-[#140529] text-[#00f0ff] hover:border-[#fcee0a] hover:text-[#fcee0a]",
    nodeFill: "#120424",
    nodeStroke: "#ff007f",
    activeStroke: "#00f0ff",
    text: "#f8fafc",
    subText: "#fcee0a",
    chipFill: "#06010d",
    edge: "#fcee0a",
    subgraphStroke: "#701a75",
    detailBox: "border border-[#fcee0a]/50 bg-black/60 p-3.5 text-slate-200",
    sharp: true,
  },
  news: {
    box: "border-2 border-[#1c1917] bg-[#faf6ed] p-4 text-[#1c1917]",
    modalBg: "border-2 border-[#1c1917] bg-[#f6f1e7] text-[#1c1917]",
    title: "font-serif text-sm font-bold uppercase tracking-wider text-[#1c1917]",
    btn: "border border-[#1c1917] bg-[#f6f1e7] text-[#1c1917] hover:bg-[#1c1917] hover:text-[#f6f1e7]",
    nodeFill: "#ffffff",
    nodeStroke: "#1c1917",
    activeStroke: "#991b1b",
    text: "#1c1917",
    subText: "#57534e",
    chipFill: "#f6f1e7",
    edge: "#1c1917",
    subgraphStroke: "#a8a29e",
    detailBox: "border border-[#1c1917] bg-white p-3.5 text-[#1c1917]",
    sharp: true,
  },
  yggdrasil: {
    box: "rounded-2xl border border-amber-400/35 bg-[#040914]/90 p-4",
    modalBg: "border-amber-400/45 bg-[#070d1e]/95 text-slate-100",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-amber-300",
    btn: "rounded-lg border border-amber-400/40 bg-[#0b1426] text-amber-300 hover:border-emerald-400 hover:text-emerald-300",
    nodeFill: "#081020",
    nodeStroke: "#1f3a3d",
    activeStroke: "#fbbf24",
    text: "#f8fafc",
    subText: "#34d399",
    chipFill: "#03060f",
    edge: "#34d399",
    subgraphStroke: "#1e3a3a",
    detailBox: "rounded-xl border border-amber-400/35 bg-[#081020]/90 p-3.5 text-slate-200",
  },
  blackhole: {
    box: "rounded-2xl border border-orange-400/35 bg-[#05060d]/90 p-4",
    modalBg: "border-orange-400/45 bg-[#070812]/95 text-slate-100",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-orange-400",
    btn: "rounded-lg border border-orange-400/40 bg-[#0b0d1b] text-orange-300 hover:border-sky-400 hover:text-sky-300",
    nodeFill: "#090b16",
    nodeStroke: "#3b2314",
    activeStroke: "#fb923c",
    text: "#f8fafc",
    subText: "#38bdf8",
    chipFill: "#020308",
    edge: "#fb923c",
    subgraphStroke: "#3b2314",
    detailBox: "rounded-xl border border-orange-400/35 bg-[#090b16]/90 p-3.5 text-slate-200",
  },
}

type DiagramContentProps = {
  variant: DiagramVariant
  isModal: boolean
  activeId: string
  simulating: boolean
  reduced: boolean | null
  onSelectNode: (id: string) => void
  onToggleSimulate: () => void
  onToggleExpand: (open: boolean) => void
}

function DiagramContent({
  variant,
  isModal,
  activeId,
  simulating,
  reduced,
  onSelectNode,
  onToggleSimulate,
  onToggleExpand,
}: DiagramContentProps) {
  const s = STYLES[variant]
  const active = ARCH_NODES.find((n) => n.id === activeId) ?? ARCH_NODES[0]
  const getNode = (id: string) => ARCH_NODES.find((n) => n.id === id) ?? ARCH_NODES[0]

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className={s.title}>Mermaid Clean Architecture // Pet Insurance Microservice</p>
          <p className="mt-0.5 font-mono text-[10px] opacity-70">
            Click any node to inspect layer · Simulate live request flow
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSimulate}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] font-semibold transition ${s.btn}`}
          >
            {simulating ? <Square size={11} /> : <Play size={11} />}
            <span>{simulating ? "Stop Flow" : "Simulate Flow"}</span>
          </button>

          {!isModal ? (
            <button
              type="button"
              onClick={() => onToggleExpand(true)}
              title="Expand full diagram"
              className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-semibold transition ${s.btn}`}
            >
              <Maximize2 size={11} />
              <span>Expand</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleExpand(false)}
              aria-label="Close expanded diagram"
              className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-semibold transition ${s.btn}`}
            >
              <X size={13} />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Large Mermaid Flowchart SVG */}
      <svg
        viewBox="0 0 840 462"
        className={`mt-3 w-full select-none ${isModal ? "max-h-[58svh]" : "min-h-[280px] sm:min-h-[340px]"}`}
      >
        <defs>
          <marker
            id={`arrow-${variant}-${isModal ? "m" : "i"}`}
            markerWidth="9"
            markerHeight="9"
            refX="7"
            refY="4.5"
            orient="auto"
          >
            <polygon points="0 1, 8 4.5, 0 8" fill={s.edge} />
          </marker>
        </defs>

        <rect
          x="18"
          y="10"
          width="804"
          height="214"
          rx={s.sharp ? 0 : 12}
          fill="none"
          stroke={s.subgraphStroke}
          strokeDasharray="6 5"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <text x="32" y="28" fill={s.subText} fontSize="10" className="font-mono font-bold" opacity="0.75">
          subgraph API &amp; PRESENTATION
        </text>

        <rect
          x="18"
          y="234"
          width="804"
          height="220"
          rx={s.sharp ? 0 : 12}
          fill="none"
          stroke={s.subgraphStroke}
          strokeDasharray="6 5"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <text x="32" y="254" fill={s.subText} fontSize="10" className="font-mono font-bold" opacity="0.75">
          subgraph CORE DOMAIN, DATA &amp; QA
        </text>

        {EDGES.map((edge, idx) => {
          const from = getNode(edge.from)
          const to = getNode(edge.to)
          const x1 = from.x + from.w / 2
          const y1 = from.y + from.h
          const x2 = to.x + to.w / 2
          const y2 = to.y - 3
          const midY = (y1 + y2) / 2
          const isLit = activeId === edge.from || activeId === edge.to
          const pathD = `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`

          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path
                d={pathD}
                fill="none"
                stroke={s.edge}
                strokeWidth={isLit ? 2.6 : 1.7}
                opacity={isLit ? 1 : 0.55}
                markerEnd={`url(#arrow-${variant}-${isModal ? "m" : "i"})`}
              />
              {!reduced && isLit && (
                <motion.circle
                  r="4"
                  fill={s.activeStroke}
                  initial={{ cx: x1, cy: y1 }}
                  animate={{ cx: [x1, x1, x2, x2], cy: [y1, midY, midY, y2] }}
                  transition={{
                    duration: 1.4 + idx * 0.15,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              )}
              <rect
                x={(x1 + x2) / 2 - 58}
                y={midY - 9}
                width="116"
                height="16"
                rx={s.sharp ? 0 : 4}
                fill={s.chipFill}
                stroke={s.subgraphStroke}
                strokeWidth="1"
              />
              <text
                x={(x1 + x2) / 2}
                y={midY + 2}
                textAnchor="middle"
                fill={s.subText}
                fontSize="9.5"
                className="font-mono font-semibold"
              >
                {edge.label}
              </text>
            </g>
          )
        })}

        {ARCH_NODES.map((node) => {
          const isActive = node.id === activeId
          return (
            <g
              key={node.id}
              onClick={() => onSelectNode(node.id)}
              className="cursor-pointer"
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={s.sharp ? 0 : 10}
                fill={s.nodeFill}
                stroke={isActive ? s.activeStroke : s.nodeStroke}
                strokeWidth={isActive ? 2.8 : 1.6}
              />
              <text
                x={node.x + 14}
                y={node.y + 16}
                fill={s.subText}
                fontSize="8.5"
                className="font-mono font-bold"
              >
                {node.tier}
              </text>
              <text
                x={node.x + node.w / 2}
                y={node.y + 34}
                textAnchor="middle"
                fill={isActive ? s.activeStroke : s.text}
                fontSize="13.5"
                fontWeight="700"
                className="font-mono"
              >
                {node.label}
              </text>
              <text
                x={node.x + node.w / 2}
                y={node.y + 50}
                textAnchor="middle"
                fill={s.text}
                opacity="0.72"
                fontSize="10"
                className="font-mono"
              >
                {node.sub}
              </text>
              <text
                x={node.x + node.w / 2}
                y={node.y + 64}
                textAnchor="middle"
                fill={s.subText}
                fontSize="8.5"
                className="font-mono"
              >
                {node.chips.join("  ·  ")}
              </text>
            </g>
          )
        })}
      </svg>

      <div className={`mt-3 ${s.detailBox}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-bold" style={{ color: s.activeStroke }}>
            {active.label} — {active.tech}
          </p>
          <span className="font-mono text-[10px] opacity-75">{active.tier}</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed opacity-90 sm:text-sm">
          {active.detail}
        </p>
      </div>
    </>
  )
}

export function ArchitectureDiagram({ variant = "os" }: { variant?: DiagramVariant }) {
  const reduced = useReducedMotion()
  const [activeId, setActiveId] = useState("services")
  const [simulating, setSimulating] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const s = STYLES[variant]

  useEffect(() => {
    if (!simulating) return
    const timer = setInterval(() => {
      setActiveId((curr) => {
        const idx = FLOW_ORDER.indexOf(curr)
        return FLOW_ORDER[(idx + 1) % FLOW_ORDER.length]
      })
    }, 1150)
    return () => clearInterval(timer)
  }, [simulating])

  useEffect(() => {
    if (!expanded) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setExpanded(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [expanded])

  function handleSelectNode(id: string) {
    setSimulating(false)
    setActiveId(id)
  }

  return (
    <>
      <div className={s.box}>
        <DiagramContent
          variant={variant}
          isModal={false}
          activeId={activeId}
          simulating={simulating}
          reduced={reduced}
          onSelectNode={handleSelectNode}
          onToggleSimulate={() => setSimulating((v) => !v)}
          onToggleExpand={setExpanded}
        />
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setExpanded(false)}
                className="ds-fade-group fixed inset-0 z-[100] flex items-center justify-center bg-ds-void/82 p-4 backdrop-blur-md"
              >
                <motion.div
                  initial={reduced ? undefined : { scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduced ? undefined : { scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`ds-fade-group max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-2xl border p-5 shadow-[var(--ds-shadow-surface)] sm:p-6 ${s.modalBg}`}
                >
                  <DiagramContent
                    variant={variant}
                    isModal={true}
                    activeId={activeId}
                    simulating={simulating}
                    reduced={reduced}
                    onSelectNode={handleSelectNode}
                    onToggleSimulate={() => setSimulating((v) => !v)}
                    onToggleExpand={setExpanded}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  )
}
