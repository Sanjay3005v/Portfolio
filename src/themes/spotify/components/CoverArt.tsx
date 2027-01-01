import type { CoverVariant } from "../data/spotifyData"

interface CoverArtProps {
  variant: CoverVariant
  label?: string
  circular?: boolean
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  className?: string
}

const SIZE_MAP = {
  xs: { box: "h-10 w-10", iconSize: 20, badgeText: "text-[7px]" },
  sm: { box: "h-12 w-12", iconSize: 24, badgeText: "text-[8px]" },
  md: { box: "h-14 w-14", iconSize: 28, badgeText: "text-[9px]" },
  lg: { box: "w-full aspect-square", iconSize: 64, badgeText: "text-[10px]" },
  xl: { box: "h-36 w-36 sm:h-48 sm:w-48", iconSize: 78, badgeText: "text-[11px]" },
}

const COVER_BG: Record<CoverVariant, { bg: string; accent: string; stripe?: string }> = {
  liked: {
    bg: "linear-gradient(135deg, #450af5 0%, #7d6be6 55%, #c4efd9 100%)",
    accent: "#ffffff",
  },
  wrapped: {
    bg: "radial-gradient(circle at 22% 20%, #8b8cf6 0%, #3b1d7a 45%, #164e63 85%, #121212 100%)",
    accent: "#b8f347",
    stripe: "#b8f347",
  },
  pet: {
    bg: "linear-gradient(145deg, #0b162c 0%, #1d4ed8 60%, #0284c7 100%)",
    accent: "#38bdf8",
    stripe: "#1ed760",
  },
  dotnet: {
    bg: "linear-gradient(145deg, #2e1065 0%, #512bd4 58%, #7c3aed 100%)",
    accent: "#e9d5ff",
    stripe: "#a78bfa",
  },
  angular: {
    bg: "linear-gradient(145deg, #450a0a 0%, #dd0031 58%, #f43f5e 100%)",
    accent: "#ffffff",
    stripe: "#fda4af",
  },
  mindset: {
    bg: "linear-gradient(145deg, #2e1065 0%, #7c3aed 55%, #ec4899 100%)",
    accent: "#f5d0fe",
    stripe: "#f472b6",
  },
  rag: {
    bg: "linear-gradient(145deg, #042f2e 0%, #0f766e 55%, #0ea5e9 100%)",
    accent: "#99f6e4",
    stripe: "#2dd4bf",
  },
  bank: {
    bg: "linear-gradient(145deg, #0f172a 0%, #1e40af 58%, #3b82f6 100%)",
    accent: "#dbeafe",
    stripe: "#60a5fa",
  },
  chat: {
    bg: "linear-gradient(145deg, #500724 0%, #db2777 58%, #fb7185 100%)",
    accent: "#ffe4e6",
    stripe: "#fda4af",
  },
  gift: {
    bg: "linear-gradient(145deg, #451a03 0%, #d97706 58%, #f59e0b 100%)",
    accent: "#fef3c7",
    stripe: "#fcd34d",
  },
  audio: {
    bg: "linear-gradient(145deg, #052e16 0%, #15803d 55%, #1db954 100%)",
    accent: "#dcfce7",
    stripe: "#4ade80",
  },
  map: {
    bg: "linear-gradient(145deg, #082f49 0%, #0e7490 55%, #14b8a6 100%)",
    accent: "#ccfbf1",
    stripe: "#2dd4bf",
  },
  hexaware: {
    bg: "linear-gradient(145deg, #0a192f 0%, #0f766e 55%, #1db954 100%)",
    accent: "#ffffff",
    stripe: "#34d399",
  },
  hackathon: {
    bg: "linear-gradient(145deg, #451a03 0%, #b45309 50%, #eab308 100%)",
    accent: "#fef08a",
    stripe: "#fde047",
  },
  anthropic: {
    bg: "linear-gradient(145deg, #191918 0%, #2b2420 55%, #d97757 100%)",
    accent: "#f4ede4",
    stripe: "#d97757",
  },
  oracle: {
    bg: "linear-gradient(145deg, #18181b 0%, #3f1515 55%, #c74634 100%)",
    accent: "#ffffff",
    stripe: "#f80000",
  },
  azure: {
    bg: "linear-gradient(145deg, #082f49 0%, #0078d4 60%, #38bdf8 100%)",
    accent: "#ffffff",
    stripe: "#7dd3fc",
  },
  cert: {
    bg: "linear-gradient(145deg, #0f172a 0%, #334155 58%, #38bdf8 100%)",
    accent: "#e0f2fe",
    stripe: "#38bdf8",
  },
  edu: {
    bg: "linear-gradient(145deg, #1e1b4b 0%, #3730a3 58%, #6366f1 100%)",
    accent: "#e0e7ff",
    stripe: "#a5b4fc",
  },
  train: {
    bg: "linear-gradient(145deg, #18181b 0%, #334155 58%, #10b981 100%)",
    accent: "#d1fae5",
    stripe: "#34d399",
  },
  skill: {
    bg: "linear-gradient(145deg, #083344 0%, #0e7490 58%, #06b6d4 100%)",
    accent: "#cffafe",
    stripe: "#22d3ee",
  },
  languages: {
    bg: "linear-gradient(145deg, #1e1b4b 0%, #2563eb 55%, #f59e0b 100%)",
    accent: "#ffffff",
    stripe: "#fbbf24",
  },
  database: {
    bg: "linear-gradient(145deg, #052e16 0%, #047857 58%, #10b981 100%)",
    accent: "#d1fae5",
    stripe: "#34d399",
  },
  cloud: {
    bg: "linear-gradient(145deg, #0c4a6e 0%, #0284c7 58%, #38bdf8 100%)",
    accent: "#ffffff",
    stripe: "#7dd3fc",
  },
  api_tools: {
    bg: "linear-gradient(145deg, #3b0764 0%, #7e22ce 58%, #a855f7 100%)",
    accent: "#f3e8ff",
    stripe: "#c084fc",
  },
  frontend: {
    bg: "linear-gradient(145deg, #090d16 0%, #0284c7 55%, #61dafb 100%)",
    accent: "#61dafb",
    stripe: "#ffffff",
  },
  ai_skills: {
    bg: "linear-gradient(145deg, #1e1b4b 0%, #4338ca 55%, #d97757 100%)",
    accent: "#fde68a",
    stripe: "#f59e0b",
  },
  soft_skills: {
    bg: "linear-gradient(145deg, #431407 0%, #c2410c 58%, #fb923c 100%)",
    accent: "#ffedd5",
    stripe: "#fdba74",
  },
}

function VariantArtwork({ variant, size }: { variant: CoverVariant; size: number }) {
  switch (variant) {
    case "anthropic":
      // Anthropic / Claude geometric "A\" mark
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M36.5 14L50 50h-6.6l-2.8-7.8H26.4l6.8-18.8L36.5 14zm-12.3 0L10.7 50h6.6l9.6-26.6L24.2 14z"
            fill="#F4EDE4"
          />
        </svg>
      )

    case "oracle":
      // Oracle signature capsule ring
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect
            x="9"
            y="21"
            width="46"
            height="22"
            rx="11"
            stroke="#FF3B30"
            strokeWidth="6.5"
          />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
        </svg>
      )

    case "azure":
    case "cloud":
      // Microsoft 4-pane + Azure A wing
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="12" y="12" width="17" height="17" rx="2" fill="#F25022" />
          <rect x="35" y="12" width="17" height="17" rx="2" fill="#7FBA00" />
          <rect x="12" y="35" width="17" height="17" rx="2" fill="#00A4EF" />
          <rect x="35" y="35" width="17" height="17" rx="2" fill="#FFB900" />
        </svg>
      )

    case "dotnet":
    case "api_tools":
      // .NET wave / badge
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="8" y="16" width="48" height="32" rx="8" fill="#512BD4" stroke="#FFFFFF" strokeWidth="2.5" />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            .NET
          </text>
        </svg>
      )

    case "angular":
      // Angular shield A
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 8L11 15.5l3.2 27.8L32 54l17.8-10.7L53 15.5 32 8z" fill="#DD0031" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M32 16L20 43h4.5l2.4-6h10.2l2.4 6H44L32 16zm0 9.5l3.6 8.5h-7.2L32 25.5z" fill="#FFFFFF" />
        </svg>
      )

    case "frontend":
      // React atom orbital rings
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="5" fill="#61DAFB" />
          <ellipse cx="32" cy="32" rx="23" ry="9" stroke="#61DAFB" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="23" ry="9" transform="rotate(60 32 32)" stroke="#61DAFB" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="23" ry="9" transform="rotate(120 32 32)" stroke="#61DAFB" strokeWidth="2.5" />
        </svg>
      )

    case "liked":
      // Classic Spotify Liked Songs heart
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M32 52.5S11 39.2 11 23.8C11 16.7 16.6 11 23.5 11c4.1 0 7.7 2 10 5.1C35.8 13 39.4 11 43.5 11 50.4 11 56 16.7 56 23.8c0 15.4-24 28.7-24 28.7z"
            fill="#FFFFFF"
          />
        </svg>
      )

    case "wrapped":
      // 2026 Wrapped concentric sonic-wave spiral + neon-lime 2026
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="32" rx="24" ry="13" transform="rotate(-22 32 32)" stroke="#B8F347" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="16" ry="8.5" transform="rotate(-22 32 32)" stroke="#99F6E4" strokeWidth="2" />
          <text
            x="32"
            y="37"
            textAnchor="middle"
            fill="#B8F347"
            fontSize="15"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            2026
          </text>
        </svg>
      )

    case "pet":
      // Pet Insurance Shield + Paw
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 8L12 16v15c0 12.6 8.5 23.8 20 27 11.5-3.2 20-14.4 20-27V16L32 8z" fill="rgba(255,255,255,0.16)" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="24" cy="27" r="2.8" fill="#FFFFFF" />
          <circle cx="32" cy="23" r="2.8" fill="#FFFFFF" />
          <circle cx="40" cy="27" r="2.8" fill="#FFFFFF" />
          <path d="M25 38c0-4 3.1-7 7-7s7 3 7 7c0 2.5-2.5 4-7 4s-7-1.5-7-4z" fill="#1ED760" />
        </svg>
      )

    case "rag":
    case "ai_skills":
      // Multi-LLM RAG node graph
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M18 20l14 12m14-12L32 32m0 0v16" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="18" r="6" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="46" cy="18" r="6" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="32" cy="32" r="7" fill="#FFFFFF" />
          <circle cx="32" cy="49" r="5.5" fill="#1ED760" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      )

    case "mindset":
      // AI Sparkle / Onboarding brain
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M32 10l4.5 14.5L51 29l-14.5 4.5L32 48l-4.5-14.5L13 29l14.5-4.5L32 10z"
            fill="#FFFFFF"
          />
          <circle cx="49" cy="16" r="3.5" fill="#F472B6" />
          <circle cx="15" cy="47" r="2.8" fill="#C084FC" />
        </svg>
      )

    case "bank":
      // Maverick Bank classical columns
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M10 24L32 12l22 12H10z" fill="#FFFFFF" />
          <rect x="15" y="27" width="6" height="18" rx="1.5" fill="#93C5FD" />
          <rect x="29" y="27" width="6" height="18" rx="1.5" fill="#FFFFFF" />
          <rect x="43" y="27" width="6" height="18" rx="1.5" fill="#93C5FD" />
          <rect x="10" y="47" width="44" height="5" rx="2" fill="#FFFFFF" />
        </svg>
      )

    case "chat":
      // Socket.IO Real-time chat bubbles
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M12 16h32a6 6 0 016 6v14a6 6 0 01-6 6H24l-9 8v-8h-3a6 6 0 01-6-6V22a6 6 0 016-6z" fill="#FFFFFF" />
          <circle cx="24" cy="29" r="2.5" fill="#DB2777" />
          <circle cx="32" cy="29" r="2.5" fill="#DB2777" />
          <circle cx="40" cy="29" r="2.5" fill="#DB2777" />
        </svg>
      )

    case "gift":
      // WishPool Gift box
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="14" y="26" width="36" height="24" rx="4" fill="#FFFFFF" />
          <rect x="11" y="20" width="42" height="8" rx="2.5" fill="#FEF3C7" />
          <rect x="29" y="20" width="6" height="30" fill="#D97706" />
          <path d="M32 20c-4-7-12-6-10-1 1 3 6 1 10 1zm0 0c4-7 12-6 10-1-1 3-6 1-10 1z" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      )

    case "audio":
      // SyncCast concentric Wi-Fi soundwaves
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="5" fill="#FFFFFF" />
          <path d="M22 28a14 14 0 0120 0" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M15 21a24 24 0 0134 0" stroke="#86EFAC" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 44a12 12 0 0016 0" stroke="#86EFAC" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case "hexaware":
      // Hexaware geometric hexagon H
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <polygon points="32,8 53,20 53,44 32,56 11,44 11,20" fill="rgba(255,255,255,0.14)" stroke="#1ED760" strokeWidth="3" />
          <path d="M23 21v22M41 21v22M23 32h18" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )

    case "hackathon":
      // 1st Place Trophy
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M20 14h24v13c0 7-5 12-12 12s-12-5-12-12V14z" fill="#FDE047" />
          <path d="M20 18h-6c0 7 3 10 6 10M44 18h6c0 7-3 10-6 10" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          <rect x="29" y="39" width="6" height="8" fill="#FDE047" />
          <rect x="22" y="47" width="20" height="5" rx="2" fill="#FFFFFF" />
        </svg>
      )

    case "database":
      // SQL / Database cylinder
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="18" rx="16" ry="6" fill="#FFFFFF" />
          <path d="M16 18v12c0 3.3 7.2 6 16 6s16-2.7 16-6V18" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M16 30v14c0 3.3 7.2 6 16 6s16-2.7 16-6V30" stroke="#6EE7B7" strokeWidth="3" />
        </svg>
      )

    case "map":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="20" stroke="#99F6E4" strokeWidth="3" />
          <path d="M16 36c6-10 14-8 18-2s10 4 14-8" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="20" cy="32" r="3.5" fill="#FDE047" />
          <circle cx="46" cy="26" r="3.5" fill="#2DD4BF" />
        </svg>
      )

    case "edu":
      // Graduation Cap
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M8 26L32 15l24 11-24 11L8 26z" fill="#FFFFFF" />
          <path d="M18 32v11c0 4 6.3 7 14 7s14-3 14-7V32" stroke="#C7D2FE" strokeWidth="3" />
          <path d="M52 28v14" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case "languages":
    case "skill":
    default:
      // Code / Tech Stack emblem
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M24 21L13 32l11 11M40 21l11 11-11 11M35 17l-6 30" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

export function CoverArt({
  variant,
  label,
  circular = false,
  size = "lg",
  className = "",
}: CoverArtProps) {
  const palette = COVER_BG[variant] ?? COVER_BG.skill
  const dims = SIZE_MAP[size]
  const isLarge = size === "lg" || size === "xl"

  return (
    <div
      className={`relative flex shrink-0 select-none flex-col items-center justify-center overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.5)] ${
        circular ? "rounded-full" : "rounded-[6px]"
      } ${dims.box} ${className}`}
      style={{ background: palette.bg }}
    >
      {/* Spotify-style subtle editorial sheen & accent bar */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            "radial-gradient(circle at 20% 15%, rgba(255,255,255,0.45), transparent 55%)",
        }}
      />

      {isLarge && palette.stripe && !circular && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
          style={{ backgroundColor: palette.stripe }}
        />
      )}

      {/* Spotify mini corner dot on large album covers */}
      {isLarge && !circular && (
        <svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-3 text-white/80"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
      )}

      <div className="relative z-10 flex items-center justify-center drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
        <VariantArtwork variant={variant} size={dims.iconSize} />
      </div>

      {label && isLarge && (
        <span
          className={`relative z-10 mt-1.5 rounded-full bg-black/45 px-2.5 py-0.5 font-mono font-bold tracking-widest text-white/95 backdrop-blur-sm ${dims.badgeText}`}
        >
          {label}
        </span>
      )}
    </div>
  )
}
