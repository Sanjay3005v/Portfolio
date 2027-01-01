import { Code2, Radio } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { GitHubIcon } from "../icons"
import { getNode } from "../../data/starChart"
import { usePortfolioConfig } from "../../../../data/portfolioStore"
import { TelemetryCardImg } from "../../../../components/TelemetryCards"

export function CommsArrayPanel({ onClose }: { onClose: () => void }) {
  const { config } = usePortfolioConfig()
  const { profile, achievements } = config
  const node = getNode("comms")

  return (
    <HudPanel node={node} icon={<Radio size={16} />} onClose={onClose}>
      <TelemetryLabel text="telemetry-9 // live github & leetcode feeds" />

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="rounded-lg border border-hud-border bg-hud-inset/85 p-3 text-center"
          >
            <p className="font-mono text-lg font-bold text-emerald">{a.value}</p>
            <p className="font-mono text-[11px] text-text-dim">{a.label}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-teal">
        <GitHubIcon size={14} /> GitHub Telemetry
      </h3>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block overflow-hidden rounded-xl border border-hud-border bg-hud-inset transition duration-300 ease-bento hover:border-teal"
      >
        <TelemetryCardImg
          kind="github-stats"
          alt={`GitHub stats for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-hud-inset p-3 text-xs text-ds-text"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block overflow-hidden rounded-xl border border-hud-border bg-hud-inset transition duration-300 ease-bento hover:border-teal"
      >
        <TelemetryCardImg
          kind="github-streak"
          alt={`GitHub streak for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-hud-inset p-3 text-xs text-ds-text"
        />
      </a>

      <h3 className="mt-6 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan">
        <Code2 size={14} /> LeetCode Grind Feed
      </h3>
      <a
        href={profile.links.leetcode}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block overflow-hidden rounded-xl border border-hud-border bg-hud-inset transition duration-300 ease-bento hover:border-cyan"
      >
        <TelemetryCardImg
          kind="leetcode"
          alt={`LeetCode stats for ${profile.leetcodeUsername}`}
          className="w-full"
          fallbackClassName="bg-hud-inset p-3 text-xs text-ds-text"
        />
      </a>

      <p className="mt-4 font-mono text-[11px] text-text-dim">
        // Live telemetry feeds synced from GitHub & LeetCode. Click any card to open external console.
      </p>
    </HudPanel>
  )
}
