import { useEffect, useState, type ReactNode, type RefObject } from "react"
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
  if (window.innerWidth < 640) {
    return { x: 8, y: 8 }
  }
  const maxW = Math.min(window.innerWidth * 0.92, app.defaultSize.w)
  const maxH = Math.min(window.innerHeight * 0.74, app.defaultSize.h)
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
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640,
  )
  const initialPos = getSafeInitialPos(app)
  const x = useMotionValue(maximized || isMobile ? (isMobile ? 8 : 0) : initialPos.x)
  const y = useMotionValue(maximized || isMobile ? (isMobile ? 8 : 0) : initialPos.y)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)")
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (maximized) {
      x.set(0)
      y.set(0)
    } else {
      const safe = getSafeInitialPos(app)
      x.set(safe.x)
      y.set(safe.y)
    }
  }, [maximized, isMobile, app, x, y])

  const fillViewport = maximized || isMobile

  return (
    <motion.div
      drag={!fillViewport}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      dragConstraints={constraintsRef}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onPointerDown={onFocus}
      style={{
        x: maximized ? 0 : x,
        y: maximized ? 0 : y,
        zIndex,
        width: maximized
          ? "100%"
          : isMobile
            ? "calc(100% - 1rem)"
            : `min(92vw, ${app.defaultSize.w}px)`,
        height: maximized
          ? "100%"
          : isMobile
            ? "calc(100% - 1rem)"
            : `min(74svh, ${app.defaultSize.h}px)`,
      }}
      className={`ds-fade-group absolute left-0 top-0 flex flex-col overflow-hidden border border-ds-border bg-ds-surface/96 shadow-[var(--ds-shadow-surface)] backdrop-blur-xl will-change-transform ${
        maximized ? "rounded-none" : "rounded-xl"
      }`}
    >
      {/* Window Title Bar (instant 1:1 drag handle) */}
      <div
        onPointerDown={(e) => {
          onFocus()
          if (!fillViewport) dragControls.start(e)
        }}
        onDoubleClick={onToggleMaximize}
        className="flex cursor-grab touch-none select-none items-center justify-between border-b border-ds-border bg-ds-inset/90 px-3 py-2 active:cursor-grabbing sm:px-3.5 sm:py-2.5"
      >
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            aria-label={`Close ${app.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-md sm:h-4 sm:w-4"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-slate-950 transition-[filter,transform] duration-300 ease-bento hover:brightness-110 sm:h-3.5 sm:w-3.5">
              <X size={9} strokeWidth={3} />
            </span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onMinimize()
            }}
            aria-label={`Minimize ${app.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-md sm:h-4 sm:w-4"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-slate-950 transition-[filter,transform] duration-300 ease-bento hover:brightness-110 sm:h-3.5 sm:w-3.5">
              <Minus size={9} strokeWidth={3} />
            </span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleMaximize()
            }}
            aria-label={`Maximize ${app.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-md sm:h-4 sm:w-4"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-slate-950 transition-[filter,transform] duration-300 ease-bento hover:brightness-110 sm:h-3.5 sm:w-3.5">
              {maximized ? (
                <Minimize2 size={8} strokeWidth={3} />
              ) : (
                <Maximize2 size={8} strokeWidth={3} />
              )}
            </span>
          </button>
        </div>

        <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs font-medium text-ds-text">
          <span className="shrink-0" style={{ color: app.accent }}>{icon}</span>
          <span className="truncate">{app.title}</span>
        </div>

        <div className="w-14 sm:w-12" />
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
    </motion.div>
  )
}
