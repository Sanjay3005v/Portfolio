import { useSyncExternalStore } from "react"

export type Theme = "light" | "dark"

let activeStorageKey = "sanjay-ink-theme"
let activeDefaultTheme: Theme = "dark"
let initialized = false
const listeners = new Set<() => void>()

function emitChange() {
  for (const fn of listeners) fn()
}

export function getTheme(): Theme {
  if (typeof document === "undefined") return activeDefaultTheme
  const attr = document.documentElement.dataset.theme
  if (attr === "light" || attr === "dark") return attr
  return activeDefaultTheme
}

export function otherTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark"
}

export function initInkTheme(defaultTheme: Theme = "dark", storageKey = "sanjay-ink-theme"): Theme {
  activeDefaultTheme = defaultTheme
  activeStorageKey = storageKey
  let resolved: Theme = defaultTheme
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (saved === "light" || saved === "dark") {
      resolved = saved
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  initialized = true
  applyTheme(resolved, null, false)
  return resolved
}

/**
 * Synchronously writes the active theme onto `<html data-theme>` and notifies React/3D listeners.
 */
export function applyTheme(
  theme: Theme,
  toggle?: HTMLButtonElement | null,
  persist = true,
): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(theme === "dark"))
  }
  if (persist && initialized) {
    try {
      window.localStorage.setItem(activeStorageKey, theme)
    } catch {
      // Ignore storage access errors
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<Theme>("ink-theme-change", { detail: theme }))
  }
  emitChange()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useInkTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => activeDefaultTheme)
}
