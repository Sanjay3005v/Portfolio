import { useCallback, useEffect, useState } from "react"
import { usePortfolioConfig } from "../../data/portfolioStore"
import { ResumeModal } from "../../components/ResumeModal"
import { setSynthVolume, startAmbientPulse, stopAmbientPulse } from "./audio/spotifySynth"
import { ContactModal } from "./components/ContactModal"
import { DesktopView } from "./components/DesktopView"
import { MobileView } from "./components/MobileView"
import { WrappedModal } from "./components/WrappedModal"
import {
  ALL_TRACKS,
  refreshSpotifyData,
  SPOTIFY_COLLECTIONS,
  type SpotifyCollection,
  type SpotifyTrack,
} from "./data/spotifyData"
import type { HomeChip, LibraryChip, MainViewMode, SpotifyPlayerState } from "./types"

export default function SpotifyThemeApp() {
  const { revision } = usePortfolioConfig()

  const [view, setView] = useState<MainViewMode>({ kind: "home" })
  const [homeChip, setHomeChip] = useState<HomeChip>("All")
  const [libraryChip, setLibraryChip] = useState<LibraryChip>("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack>(() => {
    refreshSpotifyData()
    return ALL_TRACKS[0]
  })

  useEffect(() => {
    refreshSpotifyData()
  }, [revision])
  const [isPlaying, setIsPlaying] = useState(false)
  const [progressSec, setProgressSec] = useState(0)
  const [volume, setVolume] = useState(0.5)
  const [muted, setMuted] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [likedIds, setLikedIds] = useState<Set<string>>(
    () => new Set(["sp-mindset", "sp-rag", "pet-1", "hl-0", "hl-1"]),
  )
  const [savedCollectionIds, setSavedCollectionIds] = useState<Set<string>>(
    () => new Set(["liked-highlights", "pet-insurance", "side-projects"]),
  )
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true)
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  const [mobileNowPlayingOpen, setMobileNowPlayingOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [wrappedOpen, setWrappedOpen] = useState(false)

  const handleNext = useCallback(() => {
    setProgressSec(0)
    setCurrentTrack((prev) => {
      if (shuffle && ALL_TRACKS.length > 1) {
        const idx = Math.floor(Math.random() * ALL_TRACKS.length)
        return ALL_TRACKS[idx]
      }
      const idx = ALL_TRACKS.findIndex((t) => t.id === prev.id)
      return ALL_TRACKS[(idx + 1) % ALL_TRACKS.length] ?? ALL_TRACKS[0]
    })
  }, [shuffle])

  const handlePrev = useCallback(() => {
    if (progressSec > 3) {
      setProgressSec(0)
      return
    }
    setProgressSec(0)
    setCurrentTrack((prev) => {
      const idx = ALL_TRACKS.findIndex((t) => t.id === prev.id)
      return ALL_TRACKS[(idx - 1 + ALL_TRACKS.length) % ALL_TRACKS.length] ?? ALL_TRACKS[0]
    })
  }, [progressSec])

  // Playback progress timer
  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setProgressSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat) return 0
          handleNext()
          return 0
        }
        return prev + 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isPlaying, currentTrack.durationSec, repeat, handleNext])

  // Ambient synth sync
  useEffect(() => {
    setSynthVolume(muted ? 0 : volume)
    if (isPlaying && !muted && volume > 0) {
      startAmbientPulse()
    } else {
      stopAmbientPulse()
    }
    return () => stopAmbientPulse()
  }, [isPlaying, muted, volume])

  // Spacebar play/pause when not typing or focusing interactive controls/dialogs
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("button, a, select, input, textarea, [role='dialog'], [role='menu'], [role='listbox']")
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return
      if (e.code === "Space") {
        e.preventDefault()
        setIsPlaying((v) => !v)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  function handlePlayTrack(track: SpotifyTrack) {
    if (currentTrack.id === track.id) {
      setIsPlaying((v) => !v)
    } else {
      setCurrentTrack(track)
      setProgressSec(0)
      setIsPlaying(true)
    }
  }

  function handlePlayCollection(collection: SpotifyCollection) {
    const firstId = collection.trackIds[0]
    const firstTrack = ALL_TRACKS.find((t) => t.id === firstId) ?? ALL_TRACKS[0]
    if (currentTrack.albumId === collection.id) {
      setIsPlaying((v) => !v)
    } else {
      setCurrentTrack(firstTrack)
      setProgressSec(0)
      setIsPlaying(true)
    }
  }

  function handleToggleLike(trackId: string) {
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(trackId)) next.delete(trackId)
      else next.add(trackId)
      return next
    })
  }

  function handleToggleSaveCollection(collectionId: string) {
    setSavedCollectionIds((prev) => {
      const next = new Set(prev)
      if (next.has(collectionId)) next.delete(collectionId)
      else next.add(collectionId)
      return next
    })
  }

  const state: SpotifyPlayerState = {
    view,
    setView,
    homeChip,
    setHomeChip,
    libraryChip,
    setLibraryChip,
    searchQuery,
    setSearchQuery,
    currentTrack,
    isPlaying,
    progressSec,
    volume,
    muted,
    shuffle,
    repeat,
    likedIds,
    savedCollectionIds,
    rightSidebarOpen,
    setRightSidebarOpen,
    leftCollapsed,
    setLeftCollapsed,
    mobileNowPlayingOpen,
    setMobileNowPlayingOpen,
    onPlayTrack: handlePlayTrack,
    onTogglePlay: () => setIsPlaying((v) => !v),
    onNext: handleNext,
    onPrev: handlePrev,
    onSeek: setProgressSec,
    onVolumeChange: (v) => {
      setVolume(v)
      if (v > 0 && muted) setMuted(false)
    },
    onToggleMute: () => setMuted((v) => !v),
    onToggleShuffle: () => setShuffle((v) => !v),
    onToggleRepeat: () => setRepeat((v) => !v),
    onToggleLike: handleToggleLike,
    onToggleSaveCollection: handleToggleSaveCollection,
    onPlayCollection: handlePlayCollection,
    onOpenResume: () => setResumeOpen(true),
    onOpenContact: () => setContactOpen(true),
    onOpenWrapped: () => setWrappedOpen(true),
  }

  // Keep SPOTIFY_COLLECTIONS referenced for tree-shaking clarity
  void SPOTIFY_COLLECTIONS

  return (
    <div className="min-h-svh bg-black text-white">
      <DesktopView state={state} />
      <MobileView state={state} />

      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}
      {contactOpen && (
        <ContactModal
          onClose={() => setContactOpen(false)}
          onOpenResume={() => setResumeOpen(true)}
        />
      )}
      {wrappedOpen && (
        <WrappedModal
          onClose={() => setWrappedOpen(false)}
          onOpenCollection={(id) => setView({ kind: "collection", collectionId: id })}
          onOpenResume={() => setResumeOpen(true)}
        />
      )}
    </div>
  )
}
