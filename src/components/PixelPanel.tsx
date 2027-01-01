import type { ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { X } from "lucide-react"
import type { WorldLevel } from "../data/worldMap"

type Props = {
  level: WorldLevel
  icon: ReactNode
  onClose: () => void
  children: ReactNode
}

export function PixelPanel({ level, icon, onClose, children }: Props) {
  const reduced = useReducedMotion()

  return (
    <motion.section
      key={level.id}
      initial={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, clipPath: "inset(0 0 100% 0)" }
      }
      animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
      exit={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, clipPath: "inset(100% 0 0 0)" }
      }
      transition={{ duration: 0.24, ease: "linear" }}
      className="pixel-box flex h-full flex-col overflow-hidden bg-arcade-panel/95"
    >
      {/* Level Header */}
      <div className="flex items-center justify-between gap-3 border-b-4 border-arcade-border bg-arcade-inset px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center border-2 bg-arcade-panel"
            style={{ borderColor: level.color, color: level.color }}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <p
              className="truncate font-pixel text-[10px] tracking-wider"
              style={{ color: level.color }}
            >
              WORLD {level.worldCode} // {level.subtitle.toUpperCase()}
            </p>
            <h2 className="mt-1 truncate font-pixel text-xs leading-snug text-pixel-cream sm:text-sm">
              {level.name}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Exit level"
          title="Exit level"
          className="pixel-btn flex h-9 w-9 shrink-0 items-center justify-center bg-arcade-panel text-pixel-dim transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-red hover:text-pixel-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Level Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
    </motion.section>
  )
}
