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
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 36, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex h-full flex-col overflow-hidden rounded-xl border border-cyan/30 bg-hud-panel/88 shadow-[0_0_45px_rgba(8,145,178,0.18)] backdrop-blur-xl"
    >
      {/* Scanline overlay */}
      <div className="hud-scanlines pointer-events-none absolute inset-0 z-0" />

      {/* HUD corner brackets */}
      <span className="pointer-events-none absolute left-0 top-0 z-20 h-3.5 w-3.5 border-l-2 border-t-2 border-cyan" />
      <span className="pointer-events-none absolute right-0 top-0 z-20 h-3.5 w-3.5 border-r-2 border-t-2 border-cyan" />
      <span className="pointer-events-none absolute bottom-0 left-0 z-20 h-3.5 w-3.5 border-b-2 border-l-2 border-cyan" />
      <span className="pointer-events-none absolute bottom-0 right-0 z-20 h-3.5 w-3.5 border-b-2 border-r-2 border-cyan" />

      {/* Docking header */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-hud-border bg-hud-inset/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
            style={{
              borderColor: `${node.color}55`,
              backgroundColor: `${node.color}18`,
              color: node.color,
            }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-text-dim">
              <span style={{ color: node.color }}>{node.sector}</span>
              <span>//</span>
              <span className="truncate">{node.designation}</span>
            </div>
            <h2 className="truncate text-sm font-semibold tracking-tight text-text sm:text-base">
              {node.name}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden font-mono text-[10px] text-text-dim sm:inline">
            {node.coords}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Undock panel"
            title="Undock panel"
            className="flex h-7 w-7 items-center justify-center rounded border border-hud-border bg-hud-panel text-text-dim transition hover:border-cyan hover:text-cyan"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable telemetry body */}
      <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
        {children}
      </div>
    </motion.aside>
  )
}

export function TelemetryLabel({ text }: { text: string }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-widest text-cyan/85">
      // {text}
    </p>
  )
}
