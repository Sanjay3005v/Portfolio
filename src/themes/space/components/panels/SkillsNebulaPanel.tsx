import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  Brain,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Orbit,
  Users,
} from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { getNode } from "../../data/starChart"
import { skillGroups } from "../../../../data/skills"

const GROUP_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  languages: Code2,
  database: Database,
  cloud: Cloud,
  api_tools: Cpu,
  frontend: Globe,
  ai_skills: Brain,
  soft_skills: Users,
}

const GROUP_COLORS: Record<string, string> = {
  languages: "#38bdf8",
  database: "#2dd4bf",
  cloud: "#60a5fa",
  api_tools: "#fbbf24",
  frontend: "#a78bfa",
  ai_skills: "#34d399",
  soft_skills: "#fb7185",
}

export function SkillsNebulaPanel({ onClose }: { onClose: () => void }) {
  const node = getNode("skills")
  const reduced = useReducedMotion()
  const [selectedLabel, setSelectedLabel] = useState(skillGroups[0].label)
  const activeGroup = skillGroups.find((g) => g.label === selectedLabel) ?? skillGroups[0]

  return (
    <HudPanel node={node} icon={<Orbit size={16} />} onClose={onClose}>
      <TelemetryLabel text="orbital tech stack // nebula-7" />

      {/* Orbiting Satellites Visualizer */}
      <div className="mt-4 flex flex-col items-center rounded-xl border border-hud-border bg-hud-inset/80 p-4">
        <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
          {/* Orbit rings */}
          <div className="absolute inset-4 rounded-full border border-dashed border-violet/30" />
          <div className="absolute inset-11 rounded-full border border-cyan/20" />

          {/* Nebula Core */}
          <div className="z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-violet/50 bg-hud-panel/95 p-2 text-center ">
            <span className="font-mono text-[11px] uppercase tracking-wider text-violet">
              {activeGroup.label.replace("_", " ")}
            </span>
            <span className="mt-1 font-mono text-[11px] font-semibold text-ds-text">
              {activeGroup.items.length} modules
            </span>
          </div>

          {/* Orbiting Category Satellites */}
          {skillGroups.map((group, idx) => {
            const angle = (idx / skillGroups.length) * Math.PI * 2 - Math.PI / 2
            const radius = 104
            const x = Math.cos(angle) * radius
            const y = Math.sin(angle) * radius
            const Icon = GROUP_ICONS[group.label] ?? Orbit
            const color = GROUP_COLORS[group.label] ?? "#38bdf8"
            const isSelected = group.label === selectedLabel

            return (
              <motion.button
                key={group.label}
                type="button"
                onClick={() => setSelectedLabel(group.label)}
                title={group.label}
                whileHover={reduced ? undefined : { scale: 1.15 }}
                style={{
                  left: `calc(50% + ${x}px - 20px)`,
                  top: `calc(50% + ${y}px - 20px)`,
                  borderColor: isSelected ? color : "rgba(30,58,95,0.9)",
                  boxShadow: isSelected ? `0 0 0 3px ${color}26` : undefined,
                }}
                className="absolute z-20 flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-full border bg-hud-panel text-ds-text transition-colors"
              >
                <Icon size={16} className="text-ds-text" />
              </motion.button>
            )
          })}
        </div>

        {/* Focused Satellite Readout */}
        <div className="mt-2 w-full rounded-lg border border-hud-border/80 bg-hud-panel/80 p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase text-cyan">
              {activeGroup.label}
            </span>
            <span className="font-mono text-[11px] text-text-dim">
              {activeGroup.comment}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {activeGroup.items.map((item) => (
              <span
                key={item}
                className="rounded-md border border-cyan/35 bg-cyan/10 px-2.5 py-1 font-mono text-xs text-ds-text"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Complete Sector Inventory */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {skillGroups.map((group) => {
          const Icon = GROUP_ICONS[group.label] ?? Orbit
          const color = GROUP_COLORS[group.label] ?? "#38bdf8"
          return (
            <button
              key={group.label}
              type="button"
              onClick={() => setSelectedLabel(group.label)}
              className={`rounded-lg border p-3 text-left transition duration-300 ease-bento ${
                group.label === selectedLabel
                  ? "border-cyan/60 bg-hud-inset"
                  : "border-hud-border/70 bg-hud-inset/50 hover:border-cyan/35"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-ds-text">
                  <span style={{ color }}>
                    <Icon size={14} />
                  </span>
                  {group.label.replace("_", " ")}
                </span>
                <span className="font-mono text-[11px] text-text-dim">
                  {group.items.length}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded bg-hud-panel px-2 py-0.5 font-mono text-[11px] text-ds-text-dim"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </HudPanel>
  )
}
