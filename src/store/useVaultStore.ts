import { create } from "zustand"
import { PORTFOLIO_NODES, type ZodiacId } from "../data/zodiac"

interface PortfolioStoreState {
  activeId: ZodiacId | null
  hoveredId: ZodiacId | null
  focusedIndex: number
  snapSeq: number
  classicView: boolean
  creditsOpen: boolean

  setHoveredId: (id: ZodiacId | null) => void
  setFocusedIndex: (idx: number) => void
  stepFocus: (delta: number) => void
  openSection: (id: ZodiacId) => void
  closeSection: () => void
  setClassicView: (val: boolean) => void
  setCreditsOpen: (val: boolean) => void
}

export const useVaultStore = create<PortfolioStoreState>((set, get) => ({
  activeId: null,
  hoveredId: null,
  focusedIndex: 0,
  snapSeq: 0,
  classicView: false,
  creditsOpen: false,

  setHoveredId: (id) => set({ hoveredId: id }),

  setFocusedIndex: (idx) => {
    const len = PORTFOLIO_NODES.length
    const normalized = ((idx % len) + len) % len
    if (get().focusedIndex !== normalized) {
      set({ focusedIndex: normalized })
    }
  },

  stepFocus: (delta) => {
    const len = PORTFOLIO_NODES.length
    const next = (((get().focusedIndex + delta) % len) + len) % len
    set((s) => ({
      focusedIndex: next,
      snapSeq: s.snapSeq + 1,
    }))
  },

  openSection: (id) => {
    const idx = PORTFOLIO_NODES.findIndex((n) => n.id === id)
    set((s) => ({
      activeId: id,
      hoveredId: null,
      focusedIndex: idx >= 0 ? idx : s.focusedIndex,
      snapSeq: s.snapSeq + 1,
    }))
  },

  closeSection: () => set({ activeId: null }),
  setClassicView: (val) => set({ classicView: val }),
  setCreditsOpen: (val) => set({ creditsOpen: val }),
}))
