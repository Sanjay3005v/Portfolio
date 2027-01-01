import { create } from "zustand"
import { OMNITRIX_ALIENS, type AlienId, type OmnitrixVersion } from "../data/omnitrix"
import {
  playDialTurn,
  playPopup,
  playTimeout,
  playTransform,
} from "../audio/omnitrixSfx"

export type OmnitrixPhase = "idle" | "selecting" | "transforming" | "transformed"

interface OmnitrixStoreState {
  watchVersion: OmnitrixVersion
  phase: OmnitrixPhase
  selectedIndex: number
  activeId: AlienId | null
  dialSnapSeq: number
  recharging: boolean
  muted: boolean
  classicView: boolean

  setWatchVersion: (version: OmnitrixVersion) => void
  activateDial: () => void
  stepDial: (delta: number) => void
  setSelectedIndexFromDrag: (idx: number) => void
  selectAlienInDial: (id: AlienId) => void
  triggerTransform: (id?: AlienId) => void
  switchTransformedAlien: (delta: number) => void
  detransform: (returnToSelecting?: boolean) => void
  toggleMuted: () => void
  setClassicView: (val: boolean) => void
}

let transformTimer: ReturnType<typeof setTimeout> | null = null
let rechargeTimer: ReturnType<typeof setTimeout> | null = null

function clearTransformTimer() {
  if (transformTimer !== null) {
    clearTimeout(transformTimer)
    transformTimer = null
  }
}

function clearRechargeTimer() {
  if (rechargeTimer !== null) {
    clearTimeout(rechargeTimer)
    rechargeTimer = null
  }
}

export const useOmnitrixStore = create<OmnitrixStoreState>((set, get) => ({
  watchVersion: "classic",
  phase: "idle",
  selectedIndex: 0,
  activeId: null,
  dialSnapSeq: 0,
  recharging: false,
  muted: false,
  classicView: false,

  setWatchVersion: (version) => {
    const { watchVersion, muted, phase } = get()
    if (watchVersion === version) return
    if (!muted) {
      if (phase === "selecting") {
        playPopup(version)
      } else {
        playDialTurn(version)
      }
    }
    set((s) => ({
      watchVersion: version,
      dialSnapSeq: s.dialSnapSeq + 1,
    }))
  },

  activateDial: () => {
    const { phase, muted, watchVersion } = get()
    if (phase === "transforming") return
    clearRechargeTimer()
    if (phase === "idle") {
      if (!muted) playPopup(watchVersion)
      set((s) => ({
        phase: "selecting",
        recharging: false,
        dialSnapSeq: s.dialSnapSeq + 1,
      }))
    }
  },

  stepDial: (delta) => {
    const len = OMNITRIX_ALIENS.length
    const { phase, selectedIndex, muted, watchVersion } = get()
    if (phase === "transforming") return

    if (phase === "idle") {
      if (!muted) playPopup(watchVersion)
      const next = ((selectedIndex + delta) % len + len) % len
      set((s) => ({
        phase: "selecting",
        selectedIndex: next,
        dialSnapSeq: s.dialSnapSeq + 1,
      }))
      return
    }

    const next = ((selectedIndex + delta) % len + len) % len
    if (!muted) playDialTurn(watchVersion)
    set((s) => ({
      selectedIndex: next,
      dialSnapSeq: s.dialSnapSeq + 1,
      activeId: phase === "transformed" ? OMNITRIX_ALIENS[next].id : s.activeId,
    }))
  },

  setSelectedIndexFromDrag: (idx) => {
    const len = OMNITRIX_ALIENS.length
    const normalized = ((idx % len) + len) % len
    const { selectedIndex, muted, phase, watchVersion } = get()
    if (normalized !== selectedIndex) {
      if (!muted && phase === "selecting") playDialTurn(watchVersion)
      set({ selectedIndex: normalized })
    }
  },

  selectAlienInDial: (id) => {
    const idx = OMNITRIX_ALIENS.findIndex((a) => a.id === id)
    if (idx < 0) return
    const { phase, selectedIndex, muted, watchVersion } = get()
    if (phase === "transforming") return

    if (phase === "idle") {
      if (!muted) playPopup(watchVersion)
      set((s) => ({
        phase: "selecting",
        selectedIndex: idx,
        dialSnapSeq: s.dialSnapSeq + 1,
      }))
      return
    }

    if (phase === "selecting") {
      if (selectedIndex === idx) {
        get().triggerTransform(id)
        return
      }
      if (!muted) playDialTurn(watchVersion)
      set((s) => ({
        selectedIndex: idx,
        dialSnapSeq: s.dialSnapSeq + 1,
      }))
      return
    }

    if (phase === "transformed") {
      if (!muted) playDialTurn(watchVersion)
      set((s) => ({
        selectedIndex: idx,
        activeId: id,
        dialSnapSeq: s.dialSnapSeq + 1,
      }))
    }
  },

  triggerTransform: (id) => {
    const { phase, selectedIndex, muted, watchVersion } = get()
    if (phase === "transforming") return

    const targetIndex = id
      ? OMNITRIX_ALIENS.findIndex((a) => a.id === id)
      : selectedIndex
    const finalIndex = targetIndex >= 0 ? targetIndex : selectedIndex
    const spec = OMNITRIX_ALIENS[finalIndex]

    clearTransformTimer()
    clearRechargeTimer()
    if (!muted) playTransform(watchVersion)

    set((s) => ({
      phase: "transforming",
      recharging: false,
      selectedIndex: finalIndex,
      dialSnapSeq: s.dialSnapSeq + 1,
    }))

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    transformTimer = setTimeout(
      () => {
        transformTimer = null
        set({
          phase: "transformed",
          activeId: spec.id,
        })
      },
      prefersReduced ? 160 : 950,
    )
  },

  switchTransformedAlien: (delta) => {
    const { phase, selectedIndex, muted, watchVersion } = get()
    if (phase !== "transformed") return
    const len = OMNITRIX_ALIENS.length
    const next = ((selectedIndex + delta) % len + len) % len
    if (!muted) playDialTurn(watchVersion)
    set((s) => ({
      selectedIndex: next,
      activeId: OMNITRIX_ALIENS[next].id,
      dialSnapSeq: s.dialSnapSeq + 1,
    }))
  },

  detransform: (returnToSelecting = false) => {
    const { phase, muted, watchVersion } = get()
    if (phase === "idle" || phase === "transforming") return
    clearTransformTimer()
    clearRechargeTimer()
    if (returnToSelecting) {
      if (!muted) playPopup(watchVersion)
      set({
        phase: "selecting",
        activeId: null,
        recharging: false,
      })
    } else {
      const wasTransformed = phase === "transformed"
      if (!muted) playTimeout(watchVersion)
      set({
        phase: "idle",
        activeId: null,
        recharging: wasTransformed,
      })
      if (wasTransformed) {
        rechargeTimer = setTimeout(() => {
          rechargeTimer = null
          set({ recharging: false })
        }, 1350)
      }
    }
  },

  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setClassicView: (val) => set({ classicView: val }),
}))
