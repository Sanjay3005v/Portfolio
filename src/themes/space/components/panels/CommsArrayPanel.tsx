import { Code2, Radio } from "lucide-react"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { GitHubIcon } from "../icons"
import { getNode } from "../../data/starChart"
import { profile, achievements } from "../../../../data/profile"

export function CommsArrayPanel({ onClose }: { onClose: () => void }) {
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
        <img
          loading="lazy"
          src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=060b1a&hide_border=true&text_color=e2e8f0&icon_color=2dd4bf&title_color=38bdf8`}
          alt="GitHub stats for sanjay3005v"
          className="w-full"
        />
      </a>
      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 block overflow-hidden rounded-xl border border-hud-border bg-hud-inset transition duration-300 ease-bento hover:border-teal"
      >
        <img
          loading="lazy"
          src={`https://github-readme-streak-stats.herokuapp.com/?user=${profile.githubUsername}&theme=dark&background=060b1a&border=1e3a5f&stroke=1e3a5f&ring=2dd4bf&fire=fbbf24&currStreakLabel=38bdf8`}
          alt="GitHub streak for sanjay3005v"
          className="w-full"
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
        <img
          loading="lazy"
          src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`}
          alt="LeetCode stats for Sanjay-V"
          className="w-full"
        />
      </a>

      <p className="mt-4 font-mono text-[11px] text-text-dim">
        // Live telemetry feeds synced from GitHub & LeetCode. Click any card to open external console.
      </p>
    </HudPanel>
  )
}
