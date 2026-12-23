import { create } from "zustand"
import { INFINITY_STONES, getStoneSpec, type StoneId } from "../data/gauntlet"
import {
  playGauntletSnap,
  playSnapWindup,
  playStoneClose,
  playStoneHover,
  playStoneSelect,
} from "../audio/gauntletSfx"

export type SnapPhase = "idle" | "cock" | "impact" | "aftermath"

interface GauntletStoreState {
  activeStoneId: StoneId | null
  activeTab: 0 | 1
  hoveredStoneId: StoneId | null
  focusedIndex: number
  collectedStones: StoneId[]
  snapPhase: SnapPhase
  snapping: boolean
  snapNoticeOpen: boolean
  muted: boolean
  classicView: boolean
  creditsOpen: boolean

  setHoveredStone: (id: StoneId | null) => void
  selectStone: (id: StoneId) => void
  setActiveTab: (tab: 0 | 1) => void
  stepStone: (delta: number) => void
  closeStone: () => void
  triggerSnap: () => void
  dismissSnapNotice: () => void
  toggleMuted: () => void
  setClassicView: (val: boolean) => void
  setCreditsOpen: (val: boolean) => void
}

const snapTimers: ReturnType<typeof setTimeout>[] = []

function clearSnapTimers() {
  while (snapTimers.length) {
    const t = snapTimers.pop()
    if (t) clearTimeout(t)
  }
}

export const useGauntletStore = create<GauntletStoreState>((set, get) => ({
  activeStoneId: null,
  activeTab: 0,
  hoveredStoneId: null,
  focusedIndex: 0,
  collectedStones: [],
  snapPhase: "idle",
  snapping: false,
  snapNoticeOpen: false,
  muted: false,
  classicView: false,
  creditsOpen: false,

  setHoveredStone: (id) => {
    const prev = get().hoveredStoneId
    if (prev === id) return
    if (id && !get().muted) {
      playStoneHover(getStoneSpec(id).pitchHz)
    }
    set({ hoveredStoneId: id })
  },

  selectStone: (id) => {
    const { muted, collectedStones, snapping } = get()
    if (snapping) return
    const spec = getStoneSpec(id)
    const idx = INFINITY_STONES.findIndex((s) => s.id === id)
    if (!muted) playStoneSelect(spec.pitchHz)
    const nextCollected = collectedStones.includes(id)
      ? collectedStones
      : [...collectedStones, id]

    set({
      activeStoneId: id,
      activeTab: 0,
      hoveredStoneId: null,
      focusedIndex: idx >= 0 ? idx : get().focusedIndex,
      collectedStones: nextCollected,
      snapNoticeOpen: false,
    })
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  stepStone: (delta) => {
    const len = INFINITY_STONES.length
    const { focusedIndex, activeStoneId, snapping } = get()
    if (snapping) return
    const nextIdx = ((focusedIndex + delta) % len + len) % len
    const nextStone = INFINITY_STONES[nextIdx]
    if (activeStoneId) {
      get().selectStone(nextStone.id)
    } else {
      if (!get().muted) playStoneHover(nextStone.pitchHz)
      set({ focusedIndex: nextIdx, hoveredStoneId: nextStone.id })
    }
  },

  closeStone: () => {
    if (!get().activeStoneId) return
    if (!get().muted) playStoneClose()
    set({ activeStoneId: null })
  },

  triggerSnap: () => {
    const { snapping, muted } = get()
    if (snapping) return
    clearSnapTimers()

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    if (prefersReduced) {
      if (!muted) playGauntletSnap()
      set({
        snapping: true,
        snapPhase: "impact",
        activeStoneId: null,
        hoveredStoneId: null,
        collectedStones: INFINITY_STONES.map((s) => s.id),
      })
      snapTimers.push(
        setTimeout(() => {
          set({ snapping: false, snapPhase: "idle", snapNoticeOpen: true })
        }, 280),
      )
      return
    }

    // Stage 1 (0ms - 420ms): Cock thumb & middle finger together + raise Gauntlet
    if (!muted) playSnapWindup()
    set({
      snapping: true,
      snapPhase: "cock",
      activeStoneId: null,
      hoveredStoneId: null,
      snapNoticeOpen: false,
      collectedStones: INFINITY_STONES.map((s) => s.id),
    })

    // Stage 2 (420ms - 1350ms): Exact finger-snap impact + crack SFX + cosmic burst
    snapTimers.push(
      setTimeout(() => {
        if (!get().muted) playGauntletSnap()
        set({ snapPhase: "impact" })
      }, 420),
    )

    // Stage 3 (1350ms - 1900ms): Uncurl & settle back to hero idle
    snapTimers.push(
      setTimeout(() => {
        set({ snapPhase: "aftermath" })
      }, 1350),
    )

    snapTimers.push(
      setTimeout(() => {
        set({ snapping: false, snapPhase: "idle", snapNoticeOpen: true })
      }, 1900),
    )
  },

  dismissSnapNotice: () => set({ snapNoticeOpen: false }),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setClassicView: (val) => set({ classicView: val }),
  setCreditsOpen: (val) => set({ creditsOpen: val }),
}))
