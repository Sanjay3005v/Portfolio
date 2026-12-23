import { create } from "zustand"
import { ZODIAC_SPECS, type ZodiacId } from "../data/zodiac"

export type VaultPhase = "intro" | "idle" | "animating" | "open" | "returning"
export type ScreenOverlayMode = "claws" | "ink" | "flash" | null

const INTRO_SEEN_KEY = "zodiac_vault_intro_seen_v1"

function getInitialIntro(): boolean {
  if (typeof window === "undefined") return false
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false
  return !window.localStorage.getItem(INTRO_SEEN_KEY)
}

interface VaultState {
  phase: VaultPhase
  activeId: ZodiacId | null
  triggerId: ZodiacId | null
  hoveredId: ZodiacId | null
  focusedIndex: number
  unlocked: ZodiacId[]
  finaleActive: boolean
  muted: boolean
  classicView: boolean
  creditsOpen: boolean
  showIntro: boolean
  cameraShake: number
  screenOverlay: ScreenOverlayMode
  screenOverlayColor: string

  setHoveredId: (id: ZodiacId | null) => void
  setFocusedIndex: (idx: number) => void
  stepFocus: (delta: number) => void
  setPhase: (phase: VaultPhase) => void
  setActiveId: (id: ZodiacId | null) => void
  requestActivate: (id: ZodiacId) => void
  clearTrigger: () => void
  markUnlocked: (id: ZodiacId) => void
  triggerFinale: () => void
  stopFinale: () => void
  toggleMuted: () => void
  setClassicView: (val: boolean) => void
  setCreditsOpen: (val: boolean) => void
  finishIntro: () => void
  replayIntro: () => void
  pulseShake: (intensity?: number) => void
  triggerScreenOverlay: (mode: ScreenOverlayMode, color?: string, durationMs?: number) => void
  closePanel: () => void
}

export const useVaultStore = create<VaultState>((set, get) => ({
  phase: getInitialIntro() ? "intro" : "idle",
  activeId: null,
  triggerId: null,
  hoveredId: null,
  focusedIndex: 0,
  unlocked: [],
  finaleActive: false,
  muted: true, // Always defaults to muted per UX spec
  classicView: false,
  creditsOpen: false,
  showIntro: getInitialIntro(),
  cameraShake: 0,
  screenOverlay: null,
  screenOverlayColor: "#e04f3e",

  setHoveredId: (id) => set({ hoveredId: id }),

  setFocusedIndex: (idx) => {
    const len = ZODIAC_SPECS.length
    set({ focusedIndex: ((idx % len) + len) % len })
  },

  stepFocus: (delta) => {
    const len = ZODIAC_SPECS.length
    const next = (((get().focusedIndex + delta) % len) + len) % len
    set({ focusedIndex: next, hoveredId: ZODIAC_SPECS[next].id })
  },

  setPhase: (phase) => set({ phase }),
  setActiveId: (id) => set({ activeId: id }),
  requestActivate: (id) => set({ triggerId: id }),
  clearTrigger: () => set({ triggerId: null }),

  markUnlocked: (id) =>
    set((state) => {
      if (state.unlocked.includes(id)) return state
      const next = [...state.unlocked, id]
      return { unlocked: next }
    }),

  triggerFinale: () => set({ finaleActive: true }),
  stopFinale: () => set({ finaleActive: false }),

  toggleMuted: () => set((state) => ({ muted: !state.muted })),
  setClassicView: (val) => set({ classicView: val }),
  setCreditsOpen: (val) => set({ creditsOpen: val }),

  finishIntro: () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(INTRO_SEEN_KEY, "1")
    }
    set({ showIntro: false, phase: "idle" })
  },

  replayIntro: () => set({ showIntro: true, phase: "intro", activeId: null }),

  pulseShake: (intensity = 0.4) => {
    set({ cameraShake: intensity })
    setTimeout(() => {
      set((s) => (s.cameraShake === intensity ? { cameraShake: 0 } : s))
    }, 360)
  },

  triggerScreenOverlay: (mode, color = "#e04f3e", durationMs = 680) => {
    set({ screenOverlay: mode, screenOverlayColor: color })
    if (mode) {
      setTimeout(() => {
        set((s) => (s.screenOverlay === mode ? { screenOverlay: null } : s))
      }, durationMs)
    }
  },

  closePanel: () => {
    const { phase, activeId } = get()
    if (!activeId || phase === "returning") return
    set({ phase: "returning" })
  },
}))
