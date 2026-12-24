import { Compass, Sparkles, Terminal } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { getNode } from "../../data/starChart"
import { profile, highlights, achievements } from "../../../../data/profile"

export function HomeBasePanel({ onClose }: { onClose: () => void }) {
  const node = getNode("home")

  return (
    <HudPanel node={node} icon={<Compass size={16} />} onClose={onClose}>
      <TelemetryLabel text="commander profile // sol-prime" />

      <div className="mt-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 font-mono text-[11px] text-cyan">
          <span className="h-2 w-2 rounded-full bg-emerald animate-pulse" />
          STATUS: ACTIVE MISSION
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ds-text sm:text-3xl">
          {profile.name}
        </h1>
        <p className="mt-1 font-mono text-sm text-teal">{profile.title}</p>
        <blockquote className="ds-quote mt-3 rounded-lg bg-hud-inset/80 p-3 font-mono text-xs leading-relaxed text-amber/95">
          <mark className="ds-highlight bg-amber/15 text-amber">
            {profile.tagline}
          </mark>
        </blockquote>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ds-text-dim">
        {profile.synopsis}
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="rounded-lg border border-hud-border bg-hud-inset/75 p-2.5 text-center"
          >
            <p className="font-mono text-base font-bold text-cyan sm:text-lg">
              {a.value}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-text-dim">{a.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-teal">
          <Sparkles size={14} /> Mission Highlights
        </h3>
        <ul className="mt-2.5 space-y-2">
          {highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-md border border-hud-border/60 bg-hud-inset/50 px-3 py-2 text-xs leading-relaxed text-ds-text-dim"
            >
              <Terminal size={13} className="mt-0.5 shrink-0 text-cyan" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </HudPanel>
  )
}
