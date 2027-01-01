import { getAlienDisplayMeta, type AlienSpec, type OmnitrixVersion } from "../data/omnitrix"

interface AlienSilhouetteBadgeProps {
  alien: AlienSpec
  version?: OmnitrixVersion
  size?: "sm" | "md" | "lg"
  active?: boolean
}

/**
 * Renders the Classic OS Omnitrix medallion (grey rim + lime diamond silhouette)
 * or the Alien Force / Ultimatrix glowing green hologram pedestal badge when `version !== "classic"`.
 */
export function AlienSilhouetteBadge({
  alien,
  version = "classic",
  size = "md",
  active = false,
}: AlienSilhouetteBadgeProps) {
  const boxClass =
    size === "sm"
      ? "h-5 w-5"
      : size === "lg"
        ? "h-12 w-12"
        : "h-8 w-8"

  if (version !== "classic") {
    const meta = getAlienDisplayMeta(alien, version)
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-omni-neon/45 bg-[#061808] ${
          active ? "shadow-[0_0_10px_rgba(130,242,36,0.5)]" : ""
        } ${boxClass}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-omni-neon/35 to-transparent"
        />
        <img
          src={meta.holoUrl}
          alt=""
          className="pointer-events-none relative h-[86%] w-[86%] object-contain object-bottom drop-shadow-[0_0_5px_rgba(130,242,36,0.7)]"
          draggable={false}
        />
      </span>
    )
  }

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${
        active ? "drop-shadow-[0_0_8px_rgba(130,242,36,0.55)]" : ""
      } ${boxClass}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id={`omni-bg-${alien.id}-${size}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#cfff7a" />
            <stop offset="62%" stopColor="#89ed22" />
            <stop offset="100%" stopColor="#46ba11" />
          </radialGradient>
        </defs>

        <circle cx="50" cy="50" r="48" fill="#14181c" stroke="#080a0c" strokeWidth="3" />
        <circle cx="50" cy="50" r="37" fill="#5e6770" stroke="#0b0e10" strokeWidth="2.5" />
        <polygon points="50,12 88,50 50,88 12,50" fill="#0b0e10" />

        <polygon
          points="50,14 84,50 50,86 16,50"
          fill={`url(#omni-bg-${alien.id}-${size})`}
          stroke="#9ef748"
          strokeWidth="2"
        />

        <circle cx="50" cy="7" r="4" fill="#89ed22" stroke="#090c0e" strokeWidth="1.5" />
        <circle cx="50" cy="93" r="4" fill="#89ed22" stroke="#090c0e" strokeWidth="1.5" />
        <circle cx="7" cy="50" r="4" fill="#89ed22" stroke="#090c0e" strokeWidth="1.5" />
        <circle cx="93" cy="50" r="4" fill="#89ed22" stroke="#090c0e" strokeWidth="1.5" />
      </svg>

      <img
        src={alien.silhouetteUrl}
        alt=""
        className="pointer-events-none absolute h-[58%] w-[58%] object-contain"
        draggable={false}
      />
    </span>
  )
}

export function OmnitrixHourglassIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#12161a" stroke="#646e78" strokeWidth="4" />
      <circle cx="32" cy="32" r="22" fill="#5e6770" />
      <polygon
        points="15,14 49,14 35,32 49,50 15,50 29,32"
        fill="#89ed22"
        stroke="#080a0c"
        strokeWidth="3"
      />
      <circle cx="32" cy="5" r="2.6" fill="#89ed22" />
      <circle cx="32" cy="59" r="2.6" fill="#89ed22" />
      <circle cx="5" cy="32" r="2.6" fill="#89ed22" />
      <circle cx="59" cy="32" r="2.6" fill="#89ed22" />
    </svg>
  )
}
