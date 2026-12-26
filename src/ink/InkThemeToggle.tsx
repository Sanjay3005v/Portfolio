import { useEffect, useRef } from "react"
import { prewarmInkCapture } from "./capture"
import { InkTransition } from "./inkTransition"
import { getTheme, initInkTheme, useInkTheme, type Theme } from "./theme"
import "./ink.css"

let sharedController: InkTransition | null = null
let activeHostCount = 0

const TEXT_ENTRY =
  'input:not([type="range"]):not([type="checkbox"]):not([type="button"]), textarea, select, [contenteditable="true"]'

/**
 * Mounts the shared fullscreen WebGL2 ink overlay canvas and handles `T` hotkey + theme init.
 */
export function InkCanvasHost({
  defaultTheme = "dark",
  storageKey = "sanjay-ink-theme",
}: {
  defaultTheme?: Theme
  storageKey?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    initInkTheme(defaultTheme, storageKey)
  }, [defaultTheme, storageKey])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    activeHostCount += 1
    if (!sharedController) {
      const glParam = new URLSearchParams(window.location.search).get("gl")
      sharedController = new InkTransition(canvas, { webgl: glParam !== "0" })
    }

    const warmTimer = window.setTimeout(() => prewarmInkCapture(), 650)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target
      if (target instanceof Element && target.closest(TEXT_ENTRY)) return
      if (e.key.toLowerCase() === "t") {
        e.preventDefault()
        void sharedController?.toggle()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearTimeout(warmTimer)
      window.removeEventListener("keydown", onKeyDown)
      activeHostCount -= 1
      if (activeHostCount <= 0 && sharedController) {
        sharedController.destroy()
        sharedController = null
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="ink-canvas"
      aria-hidden="true"
      data-ink-overlay=""
      data-html2canvas-ignore=""
    />
  )
}

interface InkThemeToggleProps {
  className?: string
  showLabel?: boolean
}

/**
 * Sun / Moon toggle button synchronized with the WebGL2 ink spread wavefront.
 * Marked `data-ink-live` so it stays hidden in the frozen "from" snapshot and morphs live above it.
 */
export function InkThemeToggle({ className = "", showLabel = false }: InkThemeToggleProps) {
  const btnRef = useRef<HTMLButtonElement>(null)
  const theme = useInkTheme()

  useEffect(() => {
    const el = btnRef.current
    sharedController?.bindToggle(el)
    return () => {
      sharedController?.unbindToggle(el)
    }
  }, [])

  useEffect(() => {
    sharedController?.syncIcon(theme)
  }, [theme])

  const nextLabel = theme === "dark" ? "Switch to light mode (T)" : "Switch to dark mode (T)"

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={(e) => {
        const pt = e.detail === 0 ? undefined : { x: e.clientX, y: e.clientY }
        void sharedController?.toggle(pt, e.currentTarget)
      }}
      title={nextLabel}
      aria-label={nextLabel}
      aria-pressed={getTheme() === "dark"}
      data-ink-live=""
      className={`ink-theme-toggle inline-flex items-center justify-center ${className}`}
    >
      <svg
        className="ink-theme-toggle__icon h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path className="ink-theme-toggle__body" d="M12 7a5 5 0 1 1 0 10a5 5 0 1 1 0-10z" />
        <g className="ink-theme-toggle__rays">
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.58" y1="4.58" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.42" y2="19.42" />
          <line x1="4.58" y1="19.42" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.42" y2="4.58" />
        </g>
      </svg>
      {showLabel && (
        <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
      )}
    </button>
  )
}
