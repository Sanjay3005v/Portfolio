import { useState } from "react"
import { ExternalLink } from "lucide-react"
import { useInkTheme } from "../ink/theme"
import { usePortfolioConfig } from "../data/portfolioStore"

type TelemetryCardKind = "github-stats" | "github-streak" | "leetcode"

interface TelemetryCardImgProps {
  kind: TelemetryCardKind
  alt: string
  className?: string
  wrapperClassName?: string
  fallbackClassName?: string
}

/**
 * Renders live GitHub / LeetCode telemetry images synced with the current Light/Dark
 * ink theme, falling back cleanly to verified local metrics from `src/data/` if the
 * external stats service is rate-limited or offline.
 */
export function TelemetryCardImg({
  kind,
  alt,
  className = "w-full rounded-lg border border-ds-border",
  wrapperClassName = "",
  fallbackClassName = "rounded-lg border border-ds-border bg-ds-surface/80 p-3 text-xs text-ds-text",
}: TelemetryCardImgProps) {
  const ink = useInkTheme()
  const { config } = usePortfolioConfig()
  const [failed, setFailed] = useState(false)

  const ghUser = encodeURIComponent(config.profile.githubUsername)
  const lcUser = encodeURIComponent(config.profile.leetcodeUsername)
  const isLight = ink === "light"

  let src = ""
  let href = config.profile.links.github
  let label = "GitHub Profile"

  if (kind === "github-stats") {
    const themeParam = isLight ? "default" : "tokyonight"
    src = `https://github-readme-stats.vercel.app/api?username=${ghUser}&show_icons=true&theme=${themeParam}&hide_border=true`
    href = config.profile.links.github
    label = `GitHub Stats (${config.profile.githubUsername})`
  } else if (kind === "github-streak") {
    const themeParam = isLight ? "default" : "tokyonight"
    src = `https://github-readme-streak-stats.herokuapp.com/?user=${ghUser}&theme=${themeParam}&hide_border=true`
    href = config.profile.links.github
    label = `GitHub Streak (${config.profile.githubUsername})`
  } else {
    const themeParam = isLight ? "light" : "dark"
    src = `https://leetcard.jacoblin.cool/${lcUser}?theme=${themeParam}&ext=heatmap`
    href = config.profile.links.leetcode
    label = `LeetCode (${config.profile.leetcodeUsername})`
  }

  if (failed) {
    return (
      <div className={fallbackClassName}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider opacity-80">
            {label}
          </span>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] underline underline-offset-2 opacity-90 hover:opacity-100"
          >
            Open Live <ExternalLink size={11} aria-hidden="true" />
          </a>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {config.achievements.map((a) => (
            <div key={a.label} className="rounded border border-current/15 px-2 py-1.5">
              <p className="font-mono text-[10px] opacity-70">{a.label}</p>
              <p className="font-mono text-xs font-bold">{a.value}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={wrapperClassName}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  )
}
