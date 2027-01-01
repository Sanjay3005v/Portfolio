import { Heart, Shield, Sparkles, User } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { getLevel } from "../../data/worldMap"
import { usePortfolioConfig } from "../../../../data/portfolioStore"

export function StartLevelPanel({ onClose }: { onClose: () => void }) {
  const { config } = usePortfolioConfig()
  const { profile, highlights, achievements, project, certifications, hackathons, sideProjects } = config
  const level = getLevel("start")

  const verifiedBadges = [
    { label: "FLAGSHIP", value: project.tag, color: "#4be36f" },
    { label: "HACKATHONS", value: hackathons[0]?.result ?? `${hackathons.length} Wins`, color: "#ffd541" },
    { label: "CERTIFIED", value: `${certifications.length} Verified`, color: "#2ee6d6" },
    { label: "SHIPPED", value: `${sideProjects.length} Builds`, color: "#ff6ec7" },
  ]

  return (
    <PixelPanel level={level} icon={<User size={16} />} onClose={onClose}>
      {/* Character Select Card */}
      <div className="border-2 border-pixel-green bg-arcade-inset p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-pixel text-[10px] text-pixel-green">
            PLAYER 1 SELECTED
          </span>
          <span className="font-pixel text-[10px] text-pixel-gold">READY</span>
        </div>
        <h1 className="mt-2 font-pixel text-base text-pixel-cream sm:text-lg">
          {profile.name}
        </h1>
        <p className="mt-1 font-mono text-xs text-pixel-cyan">{profile.title}</p>
        <blockquote className="ds-quote mt-3 pt-1 font-mono text-xs leading-relaxed text-pixel-gold">
          <mark className="ds-highlight bg-pixel-gold/15 text-pixel-gold">
            {profile.tagline}
          </mark>
        </blockquote>
      </div>

      {/* Verified Engineering Credentials (no arbitrary percentages) */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {verifiedBadges.map((badge) => (
          <div
            key={badge.label}
            className="border-2 border-arcade-border bg-arcade-inset px-3 py-2"
          >
            <p className="font-pixel text-[9px]" style={{ color: badge.color }}>
              {badge.label}
            </p>
            <p className="mt-1 truncate font-mono text-xs font-bold text-pixel-cream">
              {badge.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-pixel-cream sm:text-sm">
        {profile.synopsis}
      </p>

      {/* Arcade Stat Counters */}
      <div className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="border-2 border-arcade-border bg-arcade-inset p-2.5 text-center"
          >
            <p className="font-pixel text-xs text-pixel-gold">{a.value}</p>
            <p className="mt-1 font-mono text-[11px] text-pixel-dim">{a.label}</p>
          </div>
        ))}
      </div>

      {/* Highlights */}
      <div className="mt-5">
        <h3 className="flex items-center gap-2 font-pixel text-[10px] text-pixel-cyan">
          <Sparkles size={13} aria-hidden="true" /> PASSIVE PERKS
        </h3>
        <ul className="mt-2.5 space-y-2">
          {highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 border-2 border-arcade-border/80 bg-arcade-inset/75 px-3 py-2 text-xs leading-relaxed text-pixel-cream"
            >
              <Heart size={12} className="mt-0.5 shrink-0 text-pixel-red" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-2 font-mono text-xs text-pixel-dim">
        <Shield size={13} className="shrink-0 text-pixel-green" aria-hidden="true" />
        <span>Tip: Tap any world on the map to walk &amp; unlock</span>
      </div>
    </PixelPanel>
  )
}
