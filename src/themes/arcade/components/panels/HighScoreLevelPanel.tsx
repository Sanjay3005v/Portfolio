import { Code2, Crown } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { GitHubIcon } from "../icons"
import { getLevel } from "../../data/worldMap"
import { usePortfolioConfig } from "../../../../data/portfolioStore"
import { TelemetryCardImg } from "../../../../components/TelemetryCards"

export function HighScoreLevelPanel({ onClose }: { onClose: () => void }) {
  const { config } = usePortfolioConfig()
  const { profile, achievements } = config
  const level = getLevel("highscore")

  return (
    <PixelPanel level={level} icon={<Crown size={16} />} onClose={onClose}>
      <div className="border-2 border-pixel-cyan bg-arcade-inset p-3 text-center">
        <p className="font-pixel text-[10px] text-pixel-gold">
          ARCADE HIGH-SCORE TABLE
        </p>
        <p className="mt-1 font-mono text-xs text-pixel-dim">
          LIVE GITHUB &amp; LEETCODE TELEMETRY
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {achievements.map((a, idx) => (
          <div
            key={a.label}
            className="border-2 border-arcade-border bg-arcade-inset p-3 text-center"
          >
            <p className="font-pixel text-[10px] text-pixel-dim">
              RANK #{idx + 1}
            </p>
            <p className="mt-1 font-pixel text-sm text-pixel-green">{a.value}</p>
            <p className="mt-1 font-mono text-[11px] text-pixel-cream">
              {a.label}
            </p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-cyan">
        <GitHubIcon size={14} /> P1 GITHUB STATS
      </h3>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block border-2 border-arcade-border bg-arcade-inset transition-colors duration-300 ease-bento hover:border-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
      >
        <TelemetryCardImg
          kind="github-stats"
          alt={`GitHub stats for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-arcade-inset p-3 text-xs text-pixel-cream"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block border-2 border-arcade-border bg-arcade-inset transition-colors duration-300 ease-bento hover:border-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
      >
        <TelemetryCardImg
          kind="github-streak"
          alt={`GitHub streak for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="bg-arcade-inset p-3 text-xs text-pixel-cream"
        />
      </a>

      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-gold">
        <Code2 size={14} aria-hidden="true" /> LEETCODE SCOREBOARD
      </h3>
      <a
        href={profile.links.leetcode}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block border-2 border-arcade-border bg-arcade-inset transition-colors duration-300 ease-bento hover:border-pixel-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
      >
        <TelemetryCardImg
          kind="leetcode"
          alt={`LeetCode stats for ${profile.leetcodeUsername}`}
          className="w-full"
          fallbackClassName="bg-arcade-inset p-3 text-xs text-pixel-cream"
        />
      </a>
    </PixelPanel>
  )
}
