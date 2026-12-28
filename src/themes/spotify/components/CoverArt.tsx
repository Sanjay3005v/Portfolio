import {
  Award,
  Bot,
  Briefcase,
  Code2,
  Cpu,
  Gift,
  GraduationCap,
  Heart,
  Landmark,
  MessageSquare,
  Radio,
  ShieldCheck,
} from "lucide-react"
import type { CoverVariant } from "../data/spotifyData"

interface CoverArtProps {
  variant: CoverVariant
  label?: string
  circular?: boolean
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  className?: string
}

const VARIANT_STYLES: Record<
  CoverVariant,
  { bg: string; icon: React.ComponentType<{ size?: number; className?: string; fill?: string }> }
> = {
  liked: {
    bg: "linear-gradient(135deg, #450af5 0%, #8e8ee5 60%, #c4efd9 100%)",
    icon: Heart,
  },
  pet: {
    bg: "linear-gradient(135deg, #0f172a 0%, #1e40af 55%, #0ea5e9 100%)",
    icon: ShieldCheck,
  },
  mindset: {
    bg: "linear-gradient(135deg, #4c1d95 0%, #7c3aed 55%, #ec4899 100%)",
    icon: Cpu,
  },
  rag: {
    bg: "linear-gradient(135deg, #064e3b 0%, #0d9488 55%, #38bdf8 100%)",
    icon: Bot,
  },
  bank: {
    bg: "linear-gradient(135deg, #172554 0%, #1d4ed8 60%, #60a5fa 100%)",
    icon: Landmark,
  },
  chat: {
    bg: "linear-gradient(135deg, #831843 0%, #db2777 60%, #fb7185 100%)",
    icon: MessageSquare,
  },
  gift: {
    bg: "linear-gradient(135deg, #78350f 0%, #d97706 60%, #fbbf24 100%)",
    icon: Gift,
  },
  audio: {
    bg: "linear-gradient(135deg, #052e16 0%, #16a34a 60%, #4ade80 100%)",
    icon: Radio,
  },
  hexaware: {
    bg: "linear-gradient(135deg, #064e3b 0%, #15803d 55%, #1db954 100%)",
    icon: Briefcase,
  },
  cert: {
    bg: "linear-gradient(135deg, #1e293b 0%, #334155 55%, #38bdf8 100%)",
    icon: Award,
  },
  edu: {
    bg: "linear-gradient(135deg, #1e1b4b 0%, #3730a3 55%, #818cf8 100%)",
    icon: GraduationCap,
  },
  skill: {
    bg: "linear-gradient(135deg, #083344 0%, #0e7490 55%, #22d3ee 100%)",
    icon: Code2,
  },
}

const SIZE_MAP = {
  xs: { box: "h-10 w-10", icon: 16, text: "text-[7px]" },
  sm: { box: "h-12 w-12", icon: 18, text: "text-[8px]" },
  md: { box: "h-14 w-14", icon: 22, text: "text-[9px]" },
  lg: { box: "w-full aspect-square", icon: 42, text: "text-[11px]" },
  xl: { box: "h-36 w-36 sm:h-48 sm:w-48", icon: 56, text: "text-xs" },
}

export function CoverArt({
  variant,
  label,
  circular = false,
  size = "lg",
  className = "",
}: CoverArtProps) {
  const style = VARIANT_STYLES[variant] ?? VARIANT_STYLES.skill
  const Icon = style.icon
  const dims = SIZE_MAP[size]
  const isLiked = variant === "liked"

  return (
    <div
      className={`relative flex shrink-0 select-none flex-col items-center justify-center overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.5)] ${
        circular ? "rounded-full" : "rounded-[6px]"
      } ${dims.box} ${className}`}
      style={{ background: style.bg }}
    >
      {/* Subtle glossy diagonal sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            "radial-gradient(circle at 20% 15%, rgba(255,255,255,0.45), transparent 55%)",
        }}
      />
      <Icon
        size={dims.icon}
        fill={isLiked ? "currentColor" : "none"}
        className="relative z-10 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
      />
      {label && (size === "lg" || size === "xl") && (
        <span
          className={`relative z-10 mt-2 rounded-full bg-black/35 px-2.5 py-0.5 font-mono font-bold tracking-widest text-white/95 backdrop-blur-sm ${dims.text}`}
        >
          {label}
        </span>
      )}
    </div>
  )
}
