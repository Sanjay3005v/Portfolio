import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Layers, Search, X } from "lucide-react"
import { InkThemeToggle } from "../ink/InkThemeToggle"
import type { ThemeId } from "./VersionSelector"

// Keeps the launcher clear of each theme's own UI (docks, nav bars, terminals, 3D rings).
const DOCK_OFFSET: Partial<Record<ThemeId, string>> = {
  git: "bottom-16",
  os: "top-11 md:top-auto md:bottom-24",
  yggdrasil: "top-16 md:top-auto md:bottom-20",
  zodiac: "bottom-28",
  blackhole: "top-16 md:top-auto md:bottom-4",
}

const EASE = [0.22, 1, 0.36, 1] as const

type ThemeDockProps = {
  theme: ThemeId
  onSwitchVersion: () => void
  onOpenPalette: () => void
}

export function ThemeDock({ theme, onSwitchVersion, onOpenPalette }: ThemeDockProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const showInkToggle = theme !== "zodiac"
  const isTopMobile = theme === "os" || theme === "yggdrasil" || theme === "blackhole"

  useEffect(() => {
    if (!open) return
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"], [data-ink-live]') ?? [],
    )
    items[0]?.focus()

    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
        return
      }
      if (!items.length) return
      const idx = items.indexOf(document.activeElement as HTMLButtonElement)
      if (e.key === "ArrowDown") {
        e.preventDefault()
        items[(idx + 1) % items.length]?.focus()
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        items[(idx - 1 + items.length) % items.length]?.focus()
      } else if (e.key === "Home") {
        e.preventDefault()
        items[0]?.focus()
      } else if (e.key === "End") {
        e.preventDefault()
        items[items.length - 1]?.focus()
      }
    }
    window.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  const row =
    "flex min-h-11 sm:min-h-0 w-full items-center gap-3 rounded-lg px-3 py-2 text-left font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:bg-ds-elevated focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ds-focus-ring)] active:translate-y-px"

  return (
    <div
      ref={rootRef}
      className={`fixed right-4 z-50 flex items-end gap-2 ${
        isTopMobile ? "flex-col-reverse md:flex-col" : "flex-col"
      } ${DOCK_OFFSET[theme] ?? "bottom-4"}`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="theme-dock-menu"
            role="menu"
            aria-label="Portfolio controls"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: isTopMobile ? -8 : 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: isTopMobile ? -8 : 8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            className={`w-56 rounded-xl border border-ds-border bg-ds-surface/95 p-1.5 shadow-[var(--ds-shadow-surface)] backdrop-blur-xl ${
              isTopMobile ? "origin-top-right md:origin-bottom-right" : "origin-bottom-right"
            }`}
          >
            <button
              type="button"
              role="menuitem"
              className={row}
              onClick={() => {
                setOpen(false)
                onSwitchVersion()
              }}
            >
              <Layers size={14} className="shrink-0 text-ds-text-dim" aria-hidden="true" />
              <span className="flex-1">All portfolio versions</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={row}
              onClick={() => {
                setOpen(false)
                onOpenPalette()
              }}
            >
              <Search size={14} className="shrink-0 text-ds-text-dim" aria-hidden="true" />
              <span className="flex-1">Search</span>
              <kbd className="rounded border border-ds-border px-1.5 py-0.5 text-[10px] text-ds-text-dim">Ctrl K</kbd>
            </button>
            {showInkToggle && (
              <div className="flex items-center gap-3 rounded-lg px-3 py-1.5 font-mono text-xs text-ds-text">
                <span className="flex-1">Appearance</span>
                <kbd className="rounded border border-ds-border px-1.5 py-0.5 text-[10px] text-ds-text-dim">T</kbd>
                <InkThemeToggle className="h-11 w-11 rounded-full border border-ds-border text-ds-text transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan sm:h-8 sm:w-8" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="theme-dock-menu"
        aria-label={open ? "Close portfolio controls" : "Open portfolio controls"}
        title="Portfolio controls"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-ds-border bg-ds-surface/92 text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur transition-[color,border-color,transform] duration-300 ease-bento hover:border-cyan hover:text-cyan active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-focus-ring)]"
      >
        {open ? <X size={16} aria-hidden="true" /> : <Layers size={16} aria-hidden="true" />}
      </button>
    </div>
  )
}
