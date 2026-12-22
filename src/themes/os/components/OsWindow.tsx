import { useEffect, type ReactNode, type RefObject } from "react"
import {
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from "framer-motion"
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

function getSafeInitialPos(app: OsAppMeta) {
  if (typeof window === "undefined") return app.defaultPos
  const maxW = Math.min(window.innerWidth * 0.94, app.defaultSize.w)
  const maxH = Math.min(window.innerHeight * 0.72, app.defaultSize.h)
  const maxX = Math.max(16, window.innerWidth - maxW - 20)
  const maxY = Math.max(16, window.innerHeight - maxH - 110)
  return {
    x: Math.min(app.defaultPos.x, maxX),
    y: Math.min(app.defaultPos.y, maxY),
  }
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
  const initialPos = getSafeInitialPos(app)
  const x = useMotionValue(maximized ? 0 : initialPos.x)
  const y = useMotionValue(maximized ? 0 : initialPos.y)

  useEffect(() => {
    if (maximized) {
      x.set(0)
      y.set(0)
    } else {
      const safe = getSafeInitialPos(app)
      x.set(safe.x)
      y.set(safe.y)
    }
  }, [maximized, app, x, y])

  return (
    <motion.div
      drag={!maximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={constraintsRef}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      onPointerDown={onFocus}
      style={{
        x,
        y,
        zIndex,
        width: maximized ? "100%" : `min(94vw, ${app.defaultSize.w}px)`,
        height: maximized ? "100%" : `min(74svh, ${app.defaultSize.h}px)`,
      }}
      className={`ds-fade-group absolute left-0 top-0 flex flex-col overflow-hidden border border-ds-border bg-ds-surface/95 shadow-[var(--ds-shadow-surface)] will-change-transform ${
        maximized ? "rounded-none" : "rounded-xl"
      }`}
    >
      {/* Window Title Bar (instant 1:1 drag handle) */}
      <div
        onPointerDown={(e) => {
          onFocus()
          if (!maximized) dragControls.start(e)
        }}
        onDoubleClick={onToggleMaximize}
        className="flex cursor-grab touch-none select-none items-center justify-between border-b border-slate-800 bg-slate-950/90 px-3.5 py-2.5 active:cursor-grabbing"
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
