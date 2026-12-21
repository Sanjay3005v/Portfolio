import { useState } from "react"
import { ArrowRight, Database, Globe, Layers, Server, ShieldCheck } from "lucide-react"

type Layer = {
  id: string
  name: string
  tech: string
  detail: string
  color: string
  icon: React.ComponentType<{ size?: number }>
}

const LAYERS: Layer[] = [
  {
    id: "spa",
    name: "1. Client SPA",
    tech: "Angular 22 + TypeScript 6.0",
    detail:
      "Quote generation, live dashboard metrics, reactive form validation, dynamic premium recalculation, AuthGuard/GuestGuard, and Excel batch UI.",
    color: "#a78bfa",
    icon: Globe,
  },
  {
    id: "api",
    name: "2. API Controllers",
    tech: "ASP.NET Core 10 + Scalar OpenAPI",
    detail:
      "REST endpoints for Authentication, Quote Management, Excel Import/Export, and Testing, with JWT Bearer interceptors & RFC 7807 Problem Details.",
    color: "#38bdf8",
    icon: Server,
  },
  {
    id: "services",
    name: "3. Business Services",
    tech: "AuthService · QuoteService · PremiumCalculator · ExcelService",
    detail:
      "BCrypt password hashing & JWT generation, quote lifecycle orchestration (Active/Converted/Expired/Cancelled), dynamic risk pricing, and ClosedXML .xlsx roundtrips.",
    color: "#2dd4bf",
    icon: Layers,
  },
  {
    id: "data",
    name: "4. Repository & DB",
    tech: "GenericRepository · EF Core · SQLite",
    detail:
      "Clean Architecture persistence across 5 core entities (Customers, Pets, Quotes, Coverages) with unique constraints, deduplication, seeding, and indexing.",
    color: "#fbbf24",
    icon: Database,
  },
  {
    id: "qa",
    name: "5. Automated QA",
    tech: "NUnit + Moq (21 Passing Tests)",
    detail:
      "Covers auth flows, quote lifecycle, premium calculations, LINQ queries, controller actions, and Excel import/export integrity.",
    color: "#34d399",
    icon: ShieldCheck,
  },
]

export function ArchitectureDiagram() {
  const [activeId, setActiveId] = useState<string>("api")
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0]

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-400">
          Interactive Clean Architecture Flow
        </p>
        <span className="font-mono text-[10px] text-slate-400">
          Click a layer
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {LAYERS.map((layer, idx) => {
          const Icon = layer.icon
          const isActive = layer.id === activeId
          return (
            <div key={layer.id} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveId(layer.id)}
                style={{
                  borderColor: isActive ? layer.color : "rgba(51,65,85,0.8)",
                  backgroundColor: isActive ? `${layer.color}20` : "rgba(15,23,42,0.8)",
                }}
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left transition hover:brightness-110"
              >
                <span style={{ color: layer.color }}>
                  <Icon size={13} />
                </span>
                <span className="font-mono text-[11px] font-medium text-slate-100">
                  {layer.name}
                </span>
              </button>
              {idx < LAYERS.length - 1 && (
                <ArrowRight size={12} className="hidden text-slate-600 sm:inline" />
              )}
            </div>
          )
        })}
      </div>

      <div
        className="mt-3 rounded-lg border bg-slate-900/85 p-3"
        style={{ borderColor: `${active.color}55` }}
      >
        <p className="font-mono text-xs font-semibold" style={{ color: active.color }}>
          {active.tech}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          {active.detail}
        </p>
      </div>
    </div>
  )
}
