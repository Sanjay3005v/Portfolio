import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, ChevronRight, Rocket, Wrench } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { ArchitectureDiagram } from "../../../../components/ArchitectureDiagram"
import { getNode } from "../../data/starChart"
import { project } from "../../../../data/project"

export function MissionLogPanel({ onClose }: { onClose: () => void }) {
  const node = getNode("mission")
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <HudPanel node={node} icon={<Rocket size={16} />} onClose={onClose}>
      <TelemetryLabel text="flagship mission // pet-insure-x" />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="rounded border border-teal/40 bg-teal/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal">
          {project.tag}
        </span>
        <span className="rounded border border-hud-border bg-hud-inset px-2 py-0.5 font-mono text-[11px] text-amber">
          ROLE: {project.role}
        </span>
      </div>

      <h1 className="mt-2.5 text-xl font-bold tracking-tight text-ds-text sm:text-2xl">
        {project.name}
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-ds-text-dim">
        {project.description}
      </p>

      {/* Tech stack */}
      <div className="mt-4">
        <p className="font-mono text-[11px] uppercase tracking-wider text-text-dim">
          Propulsion & Stack
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="rounded border border-teal/30 bg-teal/10 px-2 py-0.5 font-mono text-[11px] text-teal"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] text-text-dim">
          <Wrench size={12} className="text-cyan" />
          <span>Tools: {project.tools.join(" · ")}</span>
        </div>
      </div>

      {/* Expandable Ship's Log Telemetry Entries */}
      <div className="mt-5">
        <ArchitectureDiagram variant="space" />
      </div>

      <div className="mt-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan">
          Ship's Log Telemetry Entries ({project.diffs.length})
        </p>
        <div className="mt-2.5 space-y-2">
          {project.diffs.map((entry, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={entry.label}
                className="overflow-hidden rounded-lg border border-hud-border bg-hud-inset/80"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition duration-300 ease-bento hover:bg-hud-panel/70"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-teal">
                      LOG-{String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-xs font-semibold text-ds-text sm:text-sm">
                      {entry.label}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronDown size={15} className="shrink-0 text-cyan" />
                  ) : (
                    <ChevronRight size={15} className="shrink-0 text-text-dim" />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-hud-border/70 px-3.5 py-3 text-xs leading-relaxed text-ds-text-dim">
                        {entry.detail}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </HudPanel>
  )
}
