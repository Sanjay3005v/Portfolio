import { create } from "zustand"
import type { EpisodeId } from "../engine/types"

export type RampMode = "auto" | "code" | "ramp"

interface FormFluxState {
  episodeId: EpisodeId
  playing: boolean
  uiTime: number
  duration: number
  activeCueIdx: number
  glyphCount: number
  rampMode: RampMode
  chapterOpen: boolean
  codeRibbonOpen: boolean
  classicView: boolean
  muted: boolean
  seekNonce: number
  seekTarget: number

  setEpisode: (id: EpisodeId) => void
  togglePlay: () => void
  setPlaying: (playing: boolean) => void
  seekTo: (t: number) => void
  replayAssembly: () => void
  setRuntimeStats: (time: number, duration: number, cueIdx: number, glyphCount: number) => void
  cycleRampMode: () => void
  setChapterOpen: (open: boolean) => void
  toggleCodeRibbon: () => void
  setClassicView: (classic: boolean) => void
  toggleMuted: () => void
}

export const useFormFluxStore = create<FormFluxState>((set) => ({
  episodeId: "rose",
  playing: true,
  uiTime: 0,
  duration: 15,
  activeCueIdx: 0,
  glyphCount: 0,
  rampMode: "auto",
  chapterOpen: typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  codeRibbonOpen: true,
  classicView: false,
  muted: true,
  seekNonce: 0,
  seekTarget: 0,

  setEpisode: (episodeId) =>
    set({
      episodeId,
      playing: true,
      uiTime: 0,
      activeCueIdx: 0,
      chapterOpen: typeof window !== "undefined" ? window.innerWidth >= 768 : true,
      seekNonce: Date.now(),
      seekTarget: 0,
    }),

  togglePlay: () => set((s) => ({ playing: !s.playing })),
  setPlaying: (playing) => set({ playing }),

  seekTo: (t) =>
    set((s) => ({
      uiTime: t,
      seekTarget: t,
      seekNonce: s.seekNonce + 1,
    })),

  replayAssembly: () =>
    set((s) => ({
      playing: true,
      uiTime: 0,
      seekTarget: 0,
      seekNonce: s.seekNonce + 1,
    })),

  setRuntimeStats: (uiTime, duration, activeCueIdx, glyphCount) =>
    set({ uiTime, duration, activeCueIdx, glyphCount }),

  cycleRampMode: () =>
    set((s) => ({
      rampMode: s.rampMode === "auto" ? "ramp" : s.rampMode === "ramp" ? "code" : "auto",
    })),

  setChapterOpen: (chapterOpen) => set({ chapterOpen }),
  toggleCodeRibbon: () => set((s) => ({ codeRibbonOpen: !s.codeRibbonOpen })),
  setClassicView: (classicView) => set({ classicView }),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
}))
