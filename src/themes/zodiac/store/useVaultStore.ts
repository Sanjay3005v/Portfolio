import { create } from "zustand"
import { PORTFOLIO_NODES, type ZodiacId } from "../data/zodiac"
import {
  playStoneClose,
  playStoneHover,
  playStoneOpen,
  playStoneStep,
} from "../audio/vaultSfx"

interface PortfolioStoreState {
  activeId: ZodiacId | null
  hoveredId: ZodiacId | null
  focusedIndex: number
  snapSeq: number
  powerSeq: number
  alignAll: boolean
  muted: boolean
  classicView: boolean

  setHoveredId: (id: ZodiacId | null) => void
  setFocusedIndex: (idx: number) => void
  stepFocus: (delta: number) => void
  openSection: (id: ZodiacId) => void
  triggerActivePower: () => void
  toggleAlignAll: () => void
  closeSection: () => void
  toggleMuted: () => void
  setClassicView: (val: boolean) => void
}

export const useVaultStore = create<PortfolioStoreState>((set, get) => ({
  activeId: null,
  hoveredId: null,
  focusedIndex: 0,
  snapSeq: 0,
  powerSeq: 0,
  alignAll: false,
  muted: false,
  classicView: false,

  setHoveredId: (id) => {
    const prev = get().hoveredId
    if (prev === id) return
    if (id && !get().muted && !get().activeId) {
      playStoneHover()
    }
    set({ hoveredId: id })
  },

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
    if (!get().muted) playStoneStep()
    set((s) => ({
      focusedIndex: next,
      snapSeq: s.snapSeq + 1,
    }))
  },

  openSection: (id) => {
    const idx = PORTFOLIO_NODES.findIndex((n) => n.id === id)
    if (!get().muted) playStoneOpen()
    set((s) => ({
      activeId: id,
      hoveredId: null,
      focusedIndex: idx >= 0 ? idx : s.focusedIndex,
      snapSeq: s.snapSeq + 1,
      powerSeq: s.powerSeq + 1,
    }))
  },

  triggerActivePower: () => {
    if (!get().activeId) return
    if (!get().muted) playStoneOpen()
    set((s) => ({ powerSeq: s.powerSeq + 1 }))
  },

  toggleAlignAll: () =>
    set((s) => {
      const next = !s.alignAll
      if (next && !s.muted) playStoneOpen()
      return { alignAll: next }
    }),

  closeSection: () => {
    if (!get().activeId) return
    if (!get().muted) playStoneClose()
    set({ activeId: null })
  },

  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setClassicView: (val) => set({ classicView: val }),
}))
