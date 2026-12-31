import { Code2, Crown } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { GitHubIcon } from "../icons"
import { getLevel } from "../../data/worldMap"
import { profile, achievements } from "../../../../data/profile"

export function HighScoreLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("highscore")

  return (
    <PixelPanel level={level} icon={<Crown size={16} />} onClose={onClose}>
      <div className="border-2 border-pixel-cyan bg-arcade-inset p-3 text-center">
        <p className="font-pixel text-[10px] text-pixel-gold">
          ARCADE HIGH-SCORE TABLE
        </p>
        <p className="mt-1 font-mono text-xs text-pixel-dim">
          LIVE GITHUB & LEETCODE TELEMETRY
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
        <img
          loading="lazy"
          src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=0a0c1d&hide_border=true&text_color=f7f4e8&icon_color=2ee6d6&title_color=ffd541`}
          alt="GitHub stats for sanjay3005v"
          className="w-full"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block border-2 border-arcade-border bg-arcade-inset transition-colors duration-300 ease-bento hover:border-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
      >
        <img
          loading="lazy"
          src={`https://github-readme-streak-stats.herokuapp.com/?user=${profile.githubUsername}&theme=dark&background=0a0c1d&border=3a4485&stroke=3a4485&ring=2ee6d6&fire=ff4757&currStreakLabel=ffd541`}
          alt="GitHub streak for sanjay3005v"
          className="w-full"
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
        <img
          loading="lazy"
          src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`}
          alt="LeetCode stats for Sanjay-V"
          className="w-full"
        />
      </a>
    </PixelPanel>
  )
}
