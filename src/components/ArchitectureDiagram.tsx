import { useState } from "react"

export type DiagramVariant =
  | "git"
  | "space"
  | "arcade"
  | "os"
  | "neural"
  | "metro"
  | "cyber"

type ArchNode = {
  id: string
  label: string
  sub: string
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
    label: "Angular 22 SPA",
    sub: "Client UI & Guards",
    tech: "Angular 22 · TypeScript 6.0 · AuthGuard / GuestGuard",
    detail:
      "Quote generation, live dashboard metrics, reactive form validation, dynamic premium recalculation, HTTP Bearer interceptors, and Excel batch UI.",
    x: 190,
    y: 12,
    w: 180,
    h: 46,
  },
  {
    id: "api",
    label: "ASP.NET Core 10 API",
    sub: "Controllers & Scalar",
    tech: "ASP.NET Core Web API · JWT Bearer · Scalar OpenAPI",
    detail:
      "REST endpoints for Auth, Quote Management, Excel Import/Export, and Testing, with RFC 7807 Problem Details error handling.",
    x: 190,
    y: 86,
    w: 180,
    h: 46,
  },
  {
    id: "services",
    label: "Business Services",
    sub: "Domain & Pricing",
    tech: "AuthService · QuoteService · PremiumCalculator · ExcelService",
    detail:
      "BCrypt password hashing & JWT generation, quote lifecycle (Active/Converted/Expired/Cancelled), dynamic risk pricing, and ClosedXML .xlsx roundtrips.",
    x: 190,
    y: 160,
    w: 180,
    h: 46,
  },
  {
    id: "repo",
    label: "EF Core + SQLite",
    sub: "GenericRepository",
    tech: "Entity Framework Core · AppDbContext · SQLite",
    detail:
      "Clean Architecture persistence across 5 core entities (Customers, Pets, Quotes, Coverages) with unique constraints, deduplication, and indexing.",
    x: 55,
    y: 238,
    w: 180,
    h: 46,
  },
  {
    id: "qa",
    label: "NUnit + Moq Suite",
    sub: "21 Passing Tests",
    tech: "NUnit · Moq · Automated QA",
    detail:
      "Covers auth flows, quote lifecycle, premium calculations, LINQ queries, controller actions, and Excel import/export integrity.",
    x: 325,
    y: 238,
    w: 180,
    h: 46,
  },
]

const EDGES: { from: string; to: string; label?: string }[] = [
  { from: "spa", to: "api", label: "HTTPS + JWT" },
  { from: "api", to: "services", label: "DI" },
  { from: "services", to: "repo", label: "LINQ" },
  { from: "services", to: "qa", label: "Mocked" },
]

const STYLES: Record<
  DiagramVariant,
  {
    box: string
    title: string
    nodeFill: string
    nodeStroke: string
    activeStroke: string
    text: string
    subText: string
    edge: string
    detailBox: string
    sharp?: boolean
  }
> = {
  git: {
    box: "rounded border border-border bg-bg-inset p-3.5",
    title: "font-mono text-[11px] font-semibold text-accent-teal",
    nodeFill: "#252526",
    nodeStroke: "#3c3c3c",
    activeStroke: "#4ec9b0",
    text: "#d4d4d4",
    subText: "#808080",
    edge: "#569cd6",
    detailBox: "rounded border border-border bg-bg-elevated p-3 text-text",
  },
  space: {
    box: "rounded-xl border border-hud-border bg-hud-inset/90 p-3.5",
    title: "font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan",
    nodeFill: "#0b132b",
    nodeStroke: "#1e3a5f",
    activeStroke: "#38bdf8",
    text: "#e2e8f0",
    subText: "#94a3b8",
    edge: "#2dd4bf",
    detailBox: "rounded-lg border border-cyan/35 bg-hud-panel/90 p-3 text-slate-200",
  },
  arcade: {
    box: "border-2 border-arcade-border bg-arcade-inset p-3.5",
    title: "font-pixel text-[9px] text-pixel-gold",
    nodeFill: "#151938",
    nodeStroke: "#3a4485",
    activeStroke: "#ffd541",
    text: "#f7f4e8",
    subText: "#9aa3d1",
    edge: "#4be36f",
    detailBox: "border-2 border-pixel-gold/70 bg-arcade-panel p-3 text-pixel-cream",
    sharp: true,
  },
  os: {
    box: "rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5",
    title: "font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-400",
    nodeFill: "#0f172a",
    nodeStroke: "#334155",
    activeStroke: "#2dd4bf",
    text: "#f1f5f9",
    subText: "#94a3b8",
    edge: "#38bdf8",
    detailBox: "rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-slate-200",
  },
  neural: {
    box: "rounded-2xl border border-purple-500/30 bg-[#080414]/90 p-3.5",
    title: "font-mono text-[11px] font-semibold uppercase tracking-wider text-purple-300",
    nodeFill: "#0d0620",
    nodeStroke: "#3b1d6a",
    activeStroke: "#c084fc",
    text: "#f1f5f9",
    subText: "#a78bfa",
    edge: "#e879f9",
    detailBox: "rounded-xl border border-purple-500/35 bg-black/50 p-3 text-slate-200",
  },
  metro: {
    box: "rounded-xl border-2 border-slate-900 bg-slate-50 p-3.5",
    title: "font-mono text-[11px] font-bold uppercase tracking-wider text-[#0066cc]",
    nodeFill: "#ffffff",
    nodeStroke: "#0f172a",
    activeStroke: "#0066cc",
    text: "#0f172a",
    subText: "#475569",
    edge: "#0066cc",
    detailBox: "rounded-xl border-2 border-slate-900 bg-white p-3 text-slate-800",
  },
  cyber: {
    box: "border border-[#00f0ff]/40 bg-[#0a0214]/95 p-3.5",
    title: "font-mono text-[11px] font-bold uppercase tracking-widest text-[#fcee0a]",
    nodeFill: "#120424",
    nodeStroke: "#ff007f",
    activeStroke: "#00f0ff",
    text: "#f8fafc",
    subText: "#00f0ff",
    edge: "#fcee0a",
    detailBox: "border border-[#fcee0a]/50 bg-black/60 p-3 text-slate-200",
    sharp: true,
  },
}

export function ArchitectureDiagram({ variant = "os" }: { variant?: DiagramVariant }) {
  const [activeId, setActiveId] = useState("services")
  const s = STYLES[variant]
  const active = ARCH_NODES.find((n) => n.id === activeId) ?? ARCH_NODES[0]
  const getNode = (id: string) => ARCH_NODES.find((n) => n.id === id) ?? ARCH_NODES[0]

  return (
    <div className={s.box}>
      <div className="flex items-center justify-between gap-2">
        <p className={s.title}>Clean Architecture Flowchart</p>
        <span className="font-mono text-[10px] opacity-70">Click a node</span>
      </div>

      <svg viewBox="0 0 560 296" className="mt-2.5 w-full select-none">
        <defs>
          <marker
            id={`arrow-${variant}`}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <polygon points="0 1, 7 4, 0 7" fill={s.edge} />
          </marker>
        </defs>

        {/* Mermaid-style edges */}
        {EDGES.map((edge) => {
          const from = getNode(edge.from)
          const to = getNode(edge.to)
          const x1 = from.x + from.w / 2
          const y1 = from.y + from.h
          const x2 = to.x + to.w / 2
          const y2 = to.y - 2
          const midY = (y1 + y2) / 2
          const isLit = activeId === edge.from || activeId === edge.to

          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path
                d={`M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`}
                fill="none"
                stroke={s.edge}
                strokeWidth={isLit ? 2.2 : 1.5}
                opacity={isLit ? 1 : 0.6}
                markerEnd={`url(#arrow-${variant})`}
              />
              {edge.label && (
                <text
                  x={(x1 + x2) / 2 + (x1 === x2 ? 28 : 0)}
                  y={midY - 4}
                  textAnchor="middle"
                  fill={s.subText}
                  fontSize="9"
                  className="font-mono"
                >
                  {edge.label}
                </text>
              )}
            </g>
          )
        })}

        {/* Mermaid-style nodes */}
        {ARCH_NODES.map((node) => {
          const isActive = node.id === activeId
          return (
            <g
              key={node.id}
              onClick={() => setActiveId(node.id)}
              className="cursor-pointer"
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={s.sharp ? 0 : 8}
                fill={s.nodeFill}
                stroke={isActive ? s.activeStroke : s.nodeStroke}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <text
                x={node.x + node.w / 2}
                y={node.y + 19}
                textAnchor="middle"
                fill={isActive ? s.activeStroke : s.text}
                fontSize="11"
                fontWeight="700"
                className="font-mono"
              >
                {node.label}
              </text>
              <text
                x={node.x + node.w / 2}
                y={node.y + 35}
                textAnchor="middle"
                fill={s.subText}
                fontSize="9.5"
                className="font-mono"
              >
                {node.sub}
              </text>
            </g>
          )
        })}
      </svg>

      <div className={`mt-2.5 ${s.detailBox}`}>
        <p className="font-mono text-xs font-semibold" style={{ color: s.activeStroke }}>
          {active.tech}
        </p>
        <p className="mt-1 text-xs leading-relaxed opacity-90">{active.detail}</p>
      </div>
    </div>
  )
}
