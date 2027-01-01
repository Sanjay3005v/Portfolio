import { Activity, Code2 } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { GitHubIcon } from "../icons"
import { usePortfolioConfig } from "../../../../data/portfolioStore"
import { TelemetryCardImg } from "../../../../components/TelemetryCards"

export function LiveStatsPanel() {
  const { config } = usePortfolioConfig()
  const { profile, achievements } = config

  return (
    <Panel filename="live-stats.tsx" icon={<Activity size={14} />} accent="var(--color-accent-green)" nodeKey="livestats">
      <TypedComment text="// feat: live-stats" />

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {achievements.map((a) => (
          <div key={a.label} className="rounded border border-border bg-bg-inset p-3 text-center">
            <p className="text-lg font-bold text-accent-yellow">{a.value}</p>
            <p className="text-xs text-text-dim">{a.label}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-accent-teal">
        <GitHubIcon size={15} /> github_activity
      </h3>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded border border-border transition-colors duration-300 ease-bento hover:border-accent-teal"
      >
        <TelemetryCardImg
          kind="github-stats"
          alt={`GitHub stats for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-bg-inset p-3 text-xs text-text"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded border border-border transition-colors duration-300 ease-bento hover:border-accent-teal"
      >
        <TelemetryCardImg
          kind="github-streak"
          alt={`GitHub streak for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-bg-inset p-3 text-xs text-text"
        />
      </a>

      <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-accent-teal">
        <Code2 size={15} /> leetcode_grind
      </h3>
      <a
        href={profile.links.leetcode}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded border border-border transition-colors duration-300 ease-bento hover:border-accent-teal"
      >
        <TelemetryCardImg
          kind="leetcode"
          alt={`LeetCode stats for ${profile.leetcodeUsername}`}
          className="w-full"
          fallbackClassName="bg-bg-inset p-3 text-xs text-text"
        />
      </a>

      <p className="mt-4 text-xs text-text-dim">
        // stats update live from GitHub & LeetCode — click a card to visit the real profile.
      </p>
    </Panel>
  )
}
