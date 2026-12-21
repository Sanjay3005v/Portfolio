import type { ReactNode, RefObject } from "react"
import { motion, useDragControls, useReducedMotion } from "framer-motion"
import { Maximize2, Minimize2, Minus, X } from "lucide-react"
import type { OsAppMeta } from "../data/apps"

type Props = {
  app: OsAppMeta
  icon: ReactNode
  zIndex: number
  maximized: boolean
  constraintsRef: RefObject<HTMLDivElement | null>
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
  children: ReactNode
}

export function OsWindow({
  app,
  icon,
  zIndex,
  maximized,
  constraintsRef,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  children,
}: Props) {
  const reduced = useReducedMotion()
  const dragControls = useDragControls()

  return (
    <motion.div
      drag={!maximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={constraintsRef}
      initial={
        reduced
          ? { opacity: 0 }
          : {
              opacity: 0,
              scale: 0.94,
              x: app.defaultPos.x,
              y: app.defaultPos.y,
            }
      }
      animate={
        maximized
          ? { opacity: 1, scale: 1, x: 0, y: 0 }
          : { opacity: 1, scale: 1 }
      }
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.18 }}
      onPointerDown={onFocus}
      style={{
        zIndex,
        width: maximized ? "100%" : `min(94vw, ${app.defaultSize.w}px)`,
        height: maximized ? "100%" : `min(72vh, ${app.defaultSize.h}px)`,
      }}
      className={`absolute flex flex-col overflow-hidden border border-slate-700/80 bg-slate-900/92 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl ${
        maximized ? "inset-0 rounded-none" : "rounded-xl"
      }`}
    >
      {/* Window Title Bar (drag handle) */}
      <div
        onPointerDown={(e) => {
          onFocus()
          if (!maximized) dragControls.start(e)
        }}
        onDoubleClick={onToggleMaximize}
        className="flex cursor-grab select-none items-center justify-between border-b border-slate-800 bg-slate-950/85 px-3.5 py-2.5 active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            aria-label={`Close ${app.title}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-slate-950 transition hover:brightness-110"
          >
            <X size={9} strokeWidth={3} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onMinimize()
            }}
            aria-label={`Minimize ${app.title}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 text-slate-950 transition hover:brightness-110"
          >
            <Minus size={9} strokeWidth={3} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleMaximize()
            }}
            aria-label={`Maximize ${app.title}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-400 text-slate-950 transition hover:brightness-110"
          >
            {maximized ? (
              <Minimize2 size={8} strokeWidth={3} />
            ) : (
              <Maximize2 size={8} strokeWidth={3} />
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs font-medium text-slate-200">
          <span style={{ color: app.accent }}>{icon}</span>
          <span>{app.title}</span>
        </div>

        <div className="w-12" />
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
    </motion.div>
  )
}
