import { Activity, Code2 } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { GitHubIcon } from "../icons"
import { profile, achievements } from "../../../../data/profile"

export function LiveStatsPanel() {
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
        <img
          loading="lazy"
          src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=252526&hide_border=true&text_color=d4d4d4&icon_color=4ec9b0&title_color=dcdcaa`}
          alt="GitHub stats for sanjay3005v"
          className="w-full"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2 block overflow-hidden rounded border border-border transition-colors duration-300 ease-bento hover:border-accent-teal"
      >
        <img
          loading="lazy"
          src={`https://github-readme-streak-stats.herokuapp.com/?user=${profile.githubUsername}&theme=dark&background=252526&border=3c3c3c&stroke=3c3c3c&ring=4ec9b0&fire=ce9178&currStreakLabel=4ec9b0`}
          alt="GitHub streak for sanjay3005v"
          className="w-full"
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
        <img
          loading="lazy"
          src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`}
          alt="LeetCode stats for Sanjay-V"
          className="w-full"
        />
      </a>

      <p className="mt-4 text-xs text-text-dim">
        // stats update live from GitHub & LeetCode — click a card to visit the real profile.
      </p>
    </Panel>
  )
}
