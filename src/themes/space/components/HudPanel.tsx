import type { ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { X } from "lucide-react"
import type { StarNode } from "../data/starChart"

type HudPanelProps = {
  node: StarNode
  icon: ReactNode
  onClose: () => void
  children: ReactNode
}

export function HudPanel({ node, icon, onClose, children }: HudPanelProps) {
  const reduced = useReducedMotion()

  return (
    <motion.aside
      key={node.id}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex h-full flex-col overflow-hidden rounded-lg border border-hud-border bg-hud-panel/92 shadow-[var(--ds-shadow-surface)] backdrop-blur-xl"
    >
      <div className="hud-scanlines pointer-events-none absolute inset-0 z-0 opacity-60" />

      {/* Accent rail keyed to the selected body */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5"
        style={{ backgroundColor: node.color }}
      />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-hud-border bg-hud-inset/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
            style={{
              borderColor: `${node.color}55`,
              backgroundColor: `${node.color}14`,
              color: node.color,
            }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-dim">
              <span style={{ color: node.color }}>{node.sector}</span>
              <span aria-hidden="true" className="h-3 w-px bg-hud-border" />
              <span className="truncate">{node.designation}</span>
            </div>
            <h2 className="truncate text-base font-semibold tracking-tight text-text">
              {node.name}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] text-text-dim md:inline">
            {node.coords}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Undock panel"
            title="Undock panel"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-hud-border bg-hud-panel text-text-dim transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan active:translate-y-px"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        {children}
      </div>
    </motion.aside>
  )
}

export function TelemetryLabel({ text }: { text: string }) {
  const parts = text.split("//").map((p) => p.trim()).filter(Boolean)
  return (
    <p className="flex flex-wrap items-center gap-x-2 font-mono text-[11px] uppercase tracking-[0.16em] text-cyan">
      {parts.map((part, i) => (
        <span key={part} className={`inline-flex items-center gap-2 ${i > 0 ? "text-text-dim" : ""}`}>
          {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-hud-border" />}
          {part}
        </span>
      ))}
    </p>
  )
}
