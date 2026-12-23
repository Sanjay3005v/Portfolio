import { create } from "zustand"
import { PORTFOLIO_NODES, type ZodiacId } from "../data/zodiac"

interface PortfolioStoreState {
  activeId: ZodiacId | null
  hoveredId: ZodiacId | null
  focusedIndex: number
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
  classicView: false,
  creditsOpen: false,

  setHoveredId: (id) => set({ hoveredId: id }),

  setFocusedIndex: (idx) => {
    const len = PORTFOLIO_NODES.length
    set({ focusedIndex: ((idx % len) + len) % len })
  },

  stepFocus: (delta) => {
    const len = PORTFOLIO_NODES.length
    const next = (((get().focusedIndex + delta) % len) + len) % len
    set({ focusedIndex: next, hoveredId: PORTFOLIO_NODES[next].id })
  },

  openSection: (id) => {
    const idx = PORTFOLIO_NODES.findIndex((n) => n.id === id)
    set({
      activeId: id,
      hoveredId: null,
      focusedIndex: idx >= 0 ? idx : get().focusedIndex,
    })
  },

  closeSection: () => set({ activeId: null }),
  setClassicView: (val) => set({ classicView: val }),
  setCreditsOpen: (val) => set({ creditsOpen: val }),
}))
