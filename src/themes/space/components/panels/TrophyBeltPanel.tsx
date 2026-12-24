import { Award, ShieldCheck, Sparkles, Trophy } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { getNode } from "../../data/starChart"
import { certifications, hackathons } from "../../../../data/experience"
import { achievements } from "../../../../data/profile"

export function TrophyBeltPanel({ onClose }: { onClose: () => void }) {
  const node = getNode("trophies")

  return (
    <HudPanel node={node} icon={<Award size={16} />} onClose={onClose}>
      <TelemetryLabel text="astra-belt // mineral badges & honors" />

      {/* Achievements */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="badge-shine relative overflow-hidden rounded-xl border border-amber/40 bg-hud-inset/85 p-3.5 text-center"
          >
            <Sparkles size={14} className="mx-auto mb-1 text-amber" />
            <p className="font-mono text-lg font-bold text-ds-text">{a.value}</p>
            <p className="font-mono text-[11px] text-text-dim">{a.label}</p>
          </div>
        ))}
      </div>

      {/* Hackathon Wins */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber">
          <Trophy size={14} /> Hackathon Victories
        </h3>
        <div className="mt-2.5 space-y-2.5">
          {hackathons.map((h) => (
            <div
              key={`${h.name}-${h.year}`}
              className="badge-shine relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-amber/45 p-3.5 shadow-[0_10px_28px_-10px_rgba(251,191,36,0.22)]"
              style={{
                background:
                  "linear-gradient(90deg, rgba(251,191,36,0.16) 0%, rgba(251,191,36,0.08) 38%, rgba(7,13,31,0.92) 72%, rgba(7,13,31,0.96) 100%)",
              }}
            >
              <div>
                <p className="text-sm font-semibold text-ds-text">{h.name}</p>
                <p className="font-mono text-[11px] text-amber">{h.result}</p>
              </div>
              <span className="rounded-md border border-amber/40 bg-amber/15 px-2.5 py-1 font-mono text-xs font-bold text-amber">
                {h.year}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div className="mt-6">
        <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan">
          <ShieldCheck size={14} /> Certified Clearances
        </h3>
        <div className="mt-2.5 space-y-2.5">
          {certifications.map((cert) => (
            <div
              key={cert.name}
              className="badge-shine relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-cyan/35 bg-hud-inset/85 p-3.5"
            >
              <div className="flex items-center gap-2.5">
                <Award size={16} className="shrink-0 text-cyan" />
                <p className="text-xs font-medium text-slate-100 sm:text-sm">
                  {cert.name}
                </p>
              </div>
              <span className="shrink-0 rounded border border-cyan/35 bg-cyan/10 px-2 py-0.5 font-mono text-[11px] text-cyan">
                {cert.year}
              </span>
            </div>
          ))}
        </div>
      </div>
    </HudPanel>
  )
}
