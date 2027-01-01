import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Maximize2, Play, Square, X } from "lucide-react"
import { usePortfolioConfig } from "../data/portfolioStore"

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
  | "formflux"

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
    modalBg: "border-cyan/40 bg-hud-panel/95 text-ds-text",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-cyan",
    btn: "rounded-lg border border-hud-border bg-hud-panel text-cyan hover:border-cyan",
    nodeFill: "var(--color-hud-panel)",
    nodeStroke: "var(--color-hud-border)",
    activeStroke: "#38bdf8",
    text: "var(--color-ds-text)",
    subText: "#2dd4bf",
    chipFill: "var(--color-hud-inset)",
    edge: "#38bdf8",
    subgraphStroke: "var(--color-hud-border)",
    detailBox: "rounded-xl border border-cyan/35 bg-hud-panel/90 p-3.5 text-ds-text",
  },
  arcade: {
    box: "border-2 border-arcade-border bg-arcade-inset p-4",
    modalBg: "border-4 border-pixel-gold bg-arcade-panel text-pixel-cream",
    title: "font-pixel text-[10px] text-pixel-gold",
    btn: "pixel-btn bg-arcade-panel text-pixel-gold hover:border-pixel-cyan hover:text-pixel-cyan",
    nodeFill: "var(--color-arcade-panel)",
    nodeStroke: "var(--color-arcade-border)",
    activeStroke: "#ffd541",
    text: "var(--color-pixel-cream)",
    subText: "var(--color-pixel-cyan)",
    chipFill: "var(--color-arcade-inset)",
    edge: "#4be36f",
    subgraphStroke: "var(--color-arcade-border)",
    detailBox: "border-2 border-pixel-gold/70 bg-arcade-panel p-3.5 text-pixel-cream",
    sharp: true,
  },
  os: {
    box: "rounded-xl border border-ds-border bg-ds-inset/80 p-4",
    modalBg: "border-ds-border bg-ds-surface/95 text-ds-text",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-teal-400",
    btn: "rounded-lg border border-ds-border bg-ds-surface text-ds-text hover:border-teal-400 hover:text-teal-400",
    nodeFill: "var(--color-ds-surface)",
    nodeStroke: "var(--color-ds-border)",
    activeStroke: "#2dd4bf",
    text: "var(--color-ds-text)",
    subText: "var(--color-cyan)",
    chipFill: "var(--color-ds-inset)",
    edge: "#38bdf8",
    subgraphStroke: "var(--color-ds-border)",
    detailBox: "rounded-xl border border-ds-border bg-ds-surface/90 p-3.5 text-ds-text",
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
    box: "rounded-2xl border-2 border-[var(--metro-border)] bg-[var(--metro-card)] p-4 shadow-[4px_4px_0_var(--metro-border)]",
    modalBg: "border-2 border-[var(--metro-border)] bg-[var(--metro-bg)] text-[var(--metro-ink)]",
    title: "font-mono text-xs font-bold uppercase tracking-wider text-[#0066cc]",
    btn: "rounded-lg border-2 border-[var(--metro-border)] bg-[var(--metro-card)] text-[var(--metro-ink)] hover:opacity-85",
    nodeFill: "var(--metro-card)",
    nodeStroke: "var(--metro-border)",
    activeStroke: "#0066cc",
    text: "var(--metro-ink)",
    subText: "#0d9488",
    chipFill: "var(--metro-inset)",
    edge: "#0066cc",
    subgraphStroke: "var(--metro-border)",
    detailBox: "rounded-xl border-2 border-[var(--metro-border)] bg-[var(--metro-inset)] p-3.5 text-[var(--metro-ink)]",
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
    box: "border-2 border-[var(--news-border)] bg-[var(--news-paper)] p-4 text-[var(--news-ink)]",
    modalBg: "border-2 border-[var(--news-border)] bg-[var(--news-bg)] text-[var(--news-ink)]",
    title: "font-serif text-sm font-bold uppercase tracking-wider text-[var(--news-ink)]",
    btn: "border border-[var(--news-border)] bg-[var(--news-bg)] text-[var(--news-ink)] hover:bg-[#1c1917] hover:text-white",
    nodeFill: "var(--news-card)",
    nodeStroke: "var(--news-border)",
    activeStroke: "#991b1b",
    text: "var(--news-ink)",
    subText: "var(--news-muted)",
    chipFill: "var(--news-bg)",
    edge: "var(--news-ink)",
    subgraphStroke: "var(--news-border)",
    detailBox: "border border-[var(--news-border)] bg-[var(--news-card)] p-3.5 text-[var(--news-ink)]",
    sharp: true,
  },
  yggdrasil: {
    box: "rounded-2xl border border-emerald-500/35 bg-[var(--ygg-inset)] p-4",
    modalBg: "border-emerald-500/45 bg-[var(--ygg-panel)] text-[var(--ygg-ink)]",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300",
    btn: "rounded-lg border border-amber-500/40 bg-[var(--ygg-panel)] text-amber-700 dark:text-amber-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-300",
    nodeFill: "var(--ygg-panel)",
    nodeStroke: "rgba(52, 211, 153, 0.35)",
    activeStroke: "#f59e0b",
    text: "var(--ygg-ink)",
    subText: "#10b981",
    chipFill: "var(--ygg-inset)",
    edge: "#10b981",
    subgraphStroke: "rgba(52, 211, 153, 0.25)",
    detailBox: "rounded-xl border border-amber-500/35 bg-[var(--ygg-panel)] p-3.5 text-[var(--ygg-ink)]",
  },
  blackhole: {
    box: "rounded-2xl border border-orange-500/35 bg-[var(--bh-inset)] p-4",
    modalBg: "border-orange-500/45 bg-[var(--bh-panel)] text-[var(--bh-ink)]",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-400",
    btn: "rounded-lg border border-orange-500/40 bg-[var(--bh-panel)] text-orange-700 dark:text-orange-300 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300",
    nodeFill: "var(--bh-panel)",
    nodeStroke: "rgba(251, 146, 60, 0.35)",
    activeStroke: "#f97316",
    text: "var(--bh-ink)",
    subText: "#0284c7",
    chipFill: "var(--bh-inset)",
    edge: "#f97316",
    subgraphStroke: "rgba(251, 146, 60, 0.25)",
    detailBox: "rounded-xl border border-orange-500/35 bg-[var(--bh-panel)] p-3.5 text-[var(--bh-ink)]",
  },
  formflux: {
    box: "rounded-xl border border-violet-500/30 bg-violet-500/[0.06] p-4",
    modalBg: "border-violet-500/40 bg-ds-surface text-ds-text",
    title: "font-mono text-xs font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300",
    btn: "rounded-lg border border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:border-violet-400",
    nodeFill: "var(--color-ds-surface)",
    nodeStroke: "rgba(139, 92, 246, 0.38)",
    activeStroke: "#8b5cf6",
    text: "var(--color-ds-text)",
    subText: "#7c3aed",
    chipFill: "var(--color-ds-inset)",
    edge: "#8b5cf6",
    subgraphStroke: "rgba(139, 92, 246, 0.25)",
    detailBox: "rounded-xl border border-violet-500/30 bg-ds-surface/90 p-3.5 text-ds-text",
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
  projectName,
  projectTag,
  projectDescription,
  projectTech,
  onSelectNode,
  onToggleSimulate,
  onToggleExpand,
}: DiagramContentProps & {
  projectName: string
  projectTag: string
  projectDescription: string
  projectTech: string[]
}) {
  const s = STYLES[variant]
  const active = ARCH_NODES.find((n) => n.id === activeId) ?? ARCH_NODES[0]
  const getNode = (id: string) => ARCH_NODES.find((n) => n.id === id) ?? ARCH_NODES[0]

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className={s.title}>
            System Architecture // {projectName} ({projectTag})
          </p>
          <p className="mt-0.5 font-mono text-[10px] opacity-75">
            {projectTech.slice(0, 4).join(" · ")} — Click any node to inspect layer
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
        {!projectName.toLowerCase().includes("pet insurance") && (
          <p className="mt-2 border-t border-current/15 pt-2 font-mono text-[11px] opacity-80">
            Active Project Context: {projectName} — {projectDescription}
          </p>
        )}
      </div>
    </>
  )
}

export function ArchitectureDiagram({ variant = "os" }: { variant?: DiagramVariant }) {
  const { config } = usePortfolioConfig()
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
          projectName={config.project.name}
          projectTag={config.project.tag}
          projectDescription={config.project.description}
          projectTech={config.project.tech}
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
                    projectName={config.project.name}
                    projectTag={config.project.tag}
                    projectDescription={config.project.description}
                    projectTech={config.project.tech}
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
