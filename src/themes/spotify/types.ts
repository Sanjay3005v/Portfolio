import type { SpotifyCollection, SpotifyTrack } from "./data/spotifyData"

export type MainViewMode =
  | { kind: "home" }
  | { kind: "search" }
  | { kind: "library" }
  | { kind: "collection"; collectionId: string }
  | { kind: "section"; title: string; items: SpotifyCollection[] }
  | { kind: "category"; categoryId: string }

export type HomeChip = "All" | "Projects" | "Skills" | "Career"
export type LibraryChip = "All" | "Playlists" | "Albums" | "Artists"

export interface SpotifyPlayerState {
  view: MainViewMode
  setView: (v: MainViewMode) => void
  homeChip: HomeChip
  setHomeChip: (c: HomeChip) => void
  libraryChip: LibraryChip
  setLibraryChip: (c: LibraryChip) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  currentTrack: SpotifyTrack
  isPlaying: boolean
  progressSec: number
  volume: number
  muted: boolean
  shuffle: boolean
  repeat: boolean
  likedIds: Set<string>
  savedCollectionIds: Set<string>
  rightSidebarOpen: boolean
  setRightSidebarOpen: (open: boolean | ((v: boolean) => boolean)) => void
  leftCollapsed: boolean
  setLeftCollapsed: (c: boolean | ((v: boolean) => boolean)) => void
  mobileNowPlayingOpen: boolean
  setMobileNowPlayingOpen: (open: boolean) => void
  onPlayTrack: (track: SpotifyTrack) => void
  onTogglePlay: () => void
  onNext: () => void
  onPrev: () => void
  onSeek: (sec: number) => void
  onVolumeChange: (vol: number) => void
  onToggleMute: () => void
  onToggleShuffle: () => void
  onToggleRepeat: () => void
  onToggleLike: (trackId: string) => void
  onToggleSaveCollection: (collectionId: string) => void
  onPlayCollection: (collection: SpotifyCollection) => void
  onOpenResume: () => void
  onOpenContact: () => void
  onOpenWrapped: () => void
}
