import {
  Check,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  FileText,
  Heart,
  Layers,
  MoreVertical,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  X,
} from "lucide-react"
import {
  ALL_TRACKS,
  SPOTIFY_CATEGORIES,
  SPOTIFY_COLLECTIONS,
  SPOTIFY_STATS,
  type CoverVariant,
  type SpotifyTrack,
} from "../data/spotifyData"
import type { HomeChip, LibraryChip, SpotifyPlayerState } from "../types"
import { CoverArt } from "./CoverArt"
import { EqualizerBars, GithubIcon, HomeIcon, LibraryIcon, SpotifyLogoSvg } from "./SpotifyIcons"

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${m}:${rem < 10 ? "0" : ""}${rem}`
}

export function MobileView({ state }: { state: SpotifyPlayerState }) {
  const {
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
    shuffle,
    repeat,
    likedIds,
    savedCollectionIds,
    mobileNowPlayingOpen,
    setMobileNowPlayingOpen,
    onPlayTrack,
    onTogglePlay,
    onNext,
    onPrev,
    onSeek,
    onToggleShuffle,
    onToggleRepeat,
    onToggleLike,
    onToggleSaveCollection,
    onPlayCollection,
    onOpenResume,
    onOpenContact,
    onOpenWrapped,
  } = state

  const activeCollection =
    view.kind === "collection"
      ? SPOTIFY_COLLECTIONS.find((c) => c.id === view.collectionId)
      : undefined

  const filteredLibrary = SPOTIFY_COLLECTIONS.filter((c) => {
    if (libraryChip === "All") return true
    if (libraryChip === "Playlists") return c.type === "Playlist" || c.type === "Podcast"
    if (libraryChip === "Albums") return c.type === "Album"
    if (libraryChip === "Artists") return c.type === "Artist"
    return true
  })

  const q = searchQuery.trim().toLowerCase()
  const matchedTracks = q
    ? ALL_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.tech.some((tech) => tech.toLowerCase().includes(q)),
      )
    : []

  const progressPct = currentTrack.durationSec
    ? Math.min(100, (progressSec / currentTrack.durationSec) * 100)
    : 0

  const projectTracks = ALL_TRACKS.filter(
    (t) => t.albumId === "side-projects" || t.id === "pet-1",
  )

  return (
    <div className="flex h-svh w-full flex-col overflow-hidden bg-[#121212] text-white select-none md:hidden">
      {/* Persistent Mobile Quick Utilities on non-Home views */}
      {view.kind !== "home" && (
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#121212] px-4 py-2">
          <span className="truncate font-mono text-[11px] font-semibold text-[#b3b3b3]">
            {SPOTIFY_STATS.profile.name} // Player
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
              aria-label="Open command palette"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a2a2a] text-[#b3b3b3] hover:text-white"
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
              }
              aria-label="Switch portfolio theme"
              className="flex h-10 items-center gap-1.5 rounded-full bg-[#2a2a2a] px-3 text-[11px] font-bold text-[#b3b3b3] hover:text-white"
            >
              <Layers size={14} />
              <span>Themes</span>
            </button>
          </div>
        </div>
      )}

      {/* MAIN SCROLLABLE AREA */}
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-44">
        {/* HOME VIEW */}
        {view.kind === "home" && (
          <div className="px-4 pt-3">
            {/* Mobile Top Header: Avatar + Filter Pills + Switch Version */}
            <div className="flex items-center justify-between gap-2 pb-4">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={onOpenContact}
                  aria-label="Open Sanjay profile & contact"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1ed760] text-xs font-black text-black"
                >
                  S
                </button>
                {(["All", "Projects", "Skills", "Career"] as HomeChip[]).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setHomeChip(chip)}
                    className={`min-h-10 shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition duration-300 ease-bento ${
                      homeChip === chip
                        ? "bg-[#1ed760] font-bold text-black"
                        : "bg-[#2a2a2a] text-white"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
                aria-label="Open command palette"
                title="Command Palette"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2a2a2a] text-[#b3b3b3] transition-colors duration-300 ease-bento hover:text-white"
              >
                <Search size={15} />
              </button>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
                }
                aria-label="Switch portfolio theme"
                title="Switch portfolio theme"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2a2a2a] text-[#b3b3b3] transition-colors duration-300 ease-bento hover:text-white"
              >
                <Layers size={15} />
              </button>
            </div>

            {/* 2-Column Quick Pick Grid */}
            <div className="grid grid-cols-2 gap-2">
              {SPOTIFY_COLLECTIONS.slice(0, 6).map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setView({ kind: "collection", collectionId: col.id })}
                  className="flex h-14 min-w-0 items-center gap-2.5 overflow-hidden rounded-[4px] bg-[#2a2a2a]/85 pr-2 text-left active:scale-[0.98]"
                >
                  <CoverArt variant={col.coverVariant} size="md" />
                  <span className="min-w-0 flex-1 truncate text-[12px] font-bold leading-tight">
                    {col.title}
                  </span>
                </button>
              ))}
            </div>

            {/* 2026 Wrapped Mobile Banner */}
            <button
              type="button"
              onClick={onOpenWrapped}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-[8px] p-4 text-left active:scale-[0.99]"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, #8b8cf6 0%, #3b1d7a 55%, #164e63 100%)",
              }}
            >
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#b8f347] px-2 py-0.5 text-[10px] font-black tracking-wider text-black uppercase">
                  <Sparkles size={10} /> 2026 Wrapped
                </span>
                <p className="mt-1.5 text-[16px] font-black text-white">Your Year in Code</p>
                <p className="truncate text-[11px] text-white/80">
                  {SPOTIFY_STATS.achievements.map((a) => `${a.value} ${a.label}`).join(" · ")}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-black">
                Open
              </span>
            </button>

            {/* Carousel 1: Trending Projects */}
            {(homeChip === "All" || homeChip === "Projects") && (
              <section className="mt-6">
                <h2 className="mb-3 text-[19px] font-bold tracking-tight">Trending projects</h2>
                <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                  {projectTracks.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="w-36 shrink-0 text-left active:scale-[0.98]"
                    >
                      <CoverArt
                        variant={track.coverVariant}
                        label={track.coverLabel}
                        size="lg"
                      />
                      <p className="mt-2 truncate text-[13px] font-bold text-white">
                        {track.title}
                      </p>
                      <p className="truncate text-[11px] text-[#b3b3b3]">{track.artist}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Carousel 2: Core Tech Stack (Circular Artist Avatars) */}
            {(homeChip === "All" || homeChip === "Skills") && (
              <section className="mt-6">
                <h2 className="mb-3 text-[19px] font-bold tracking-tight">Core tech stack</h2>
                <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                  {SPOTIFY_STATS.skillGroups.map((sg) => {
                    const track = ALL_TRACKS.find((t) => t.id === `skill-${sg.label}`)
                    return (
                      <button
                        key={sg.label}
                        type="button"
                        onClick={() =>
                          track
                            ? onPlayTrack(track)
                            : setView({ kind: "collection", collectionId: "tech-stack" })
                        }
                        className="w-32 shrink-0 text-center active:scale-[0.98]"
                      >
                        <CoverArt
                          variant={sg.label as CoverVariant}
                          label={sg.label.slice(0, 5).toUpperCase()}
                          circular
                          size="lg"
                        />
                        <p className="mt-2 truncate text-[13px] font-bold capitalize text-white">
                          {sg.label.replace("_", " ")}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </section>
            )}

            {/* Carousel 3: Career & Credentials */}
            {(homeChip === "All" || homeChip === "Career") && (
              <section className="mt-6">
                <h2 className="mb-3 text-[19px] font-bold tracking-tight">Career &amp; milestones</h2>
                <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
                  {SPOTIFY_COLLECTIONS.filter(
                    (c) =>
                      c.id === "hexaware-career" ||
                      c.id === "certs-edu" ||
                      c.id === "pet-insurance",
                  ).map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => setView({ kind: "collection", collectionId: col.id })}
                      className="w-36 shrink-0 text-left active:scale-[0.98]"
                    >
                      <CoverArt
                        variant={col.coverVariant}
                        label={col.coverLabel}
                        circular={col.isArtistCircle}
                        size="lg"
                      />
                      <p className="mt-2 truncate text-[13px] font-bold text-white">
                        {col.title}
                      </p>
                      <p className="truncate text-[11px] text-[#b3b3b3]">{col.subtitle}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* SEARCH VIEW */}
        {view.kind === "search" && (
          <div className="px-4 pt-4">
            <div className="flex items-center justify-between">
              <h1 className="text-[22px] font-bold">Search</h1>
              <SpotifyLogoSvg size={24} className="text-white" />
            </div>

            <div className="mt-3 flex h-11 items-center rounded-[4px] bg-white px-3 text-black">
              <Search size={18} className="shrink-0 text-[#121212]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search tracks, projects, and skills"
                placeholder="What do you want to listen to?"
                className="w-full rounded bg-transparent px-2.5 text-[14px] font-medium text-black placeholder-[#535353] focus-visible:outline-2 focus-visible:outline-black"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="text-[#535353]"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {!searchQuery.trim() ? (
              <div className="mt-5">
                <h2 className="mb-3 text-[15px] font-bold">Browse all</h2>
                <div className="grid grid-cols-2 gap-3">
                  {SPOTIFY_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setView({ kind: "category", categoryId: cat.id })}
                      style={{ backgroundColor: cat.color }}
                      className="relative flex h-24 items-start justify-start overflow-hidden rounded-[6px] p-3 text-left"
                    >
                      <span className="relative z-10 max-w-[70%] text-[14px] font-bold leading-snug text-white">
                        {cat.title}
                      </span>
                      <div className="pointer-events-none absolute -right-2 -bottom-2 rotate-[25deg] shadow-lg">
                        <CoverArt variant={cat.coverVariant} size="md" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-1.5">
                {matchedTracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    className="flex w-full items-center gap-3 rounded-[4px] py-1.5 text-left"
                  >
                    <CoverArt variant={track.coverVariant} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[14px] font-medium ${
                          currentTrack.id === track.id ? "text-[#1ed760]" : "text-white"
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="truncate text-[12px] text-[#b3b3b3]">{track.artist}</p>
                    </div>
                    <MoreVertical size={16} className="text-[#b3b3b3]" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CATEGORY DETAIL VIEW */}
        {view.kind === "category" && (
          <div className="px-4 pt-4">
            <button
              type="button"
              onClick={() => setView({ kind: "search" })}
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#b3b3b3]"
            >
              <ChevronLeft size={18} /> Back to Browse
            </button>
            <h1 className="mb-4 text-2xl font-black">
              {SPOTIFY_CATEGORIES.find((c) => c.id === view.categoryId)?.title ?? "Category"}
            </h1>
            <div className="space-y-1.5">
              {ALL_TRACKS.filter((t) => t.categoryIds.includes(view.categoryId)).map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onPlayTrack(track)}
                  className="flex w-full items-center gap-3 rounded-[4px] py-1.5 text-left"
                >
                  <CoverArt variant={track.coverVariant} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[14px] font-medium ${
                        currentTrack.id === track.id ? "text-[#1ed760]" : "text-white"
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="truncate text-[12px] text-[#b3b3b3]">{track.artist}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* LIBRARY VIEW */}
        {view.kind === "library" && (
          <div className="px-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1ed760] text-xs font-black text-black"
                >
                  S
                </button>
                <h1 className="text-[22px] font-bold">Your Library</h1>
              </div>
              <button
                type="button"
                onClick={onOpenContact}
                className="text-white"
                aria-label="Connect"
              >
                <Plus size={24} />
              </button>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {(["All", "Playlists", "Albums", "Artists"] as LibraryChip[]).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setLibraryChip(chip)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                    libraryChip === chip
                      ? "bg-[#1ed760] font-bold text-black"
                      : "bg-[#2a2a2a] text-white"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="mt-2 space-y-2.5">
              {filteredLibrary.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setView({ kind: "collection", collectionId: col.id })}
                  className="flex w-full items-center gap-3 text-left"
                >
                  <CoverArt
                    variant={col.coverVariant}
                    circular={col.isArtistCircle}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[15px] font-medium ${
                        isPlaying && currentTrack.albumId === col.id
                          ? "text-[#1ed760]"
                          : "text-white"
                      }`}
                    >
                      {col.title}
                    </p>
                    <p className="truncate text-[12px] text-[#b3b3b3]">{col.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* COLLECTION DETAIL VIEW */}
        {view.kind === "collection" && activeCollection && (
          <div>
            <div
              className="px-4 pt-4 pb-5"
              style={{
                background: `linear-gradient(180deg, ${activeCollection.accentColor}99 0%, #121212 100%)`,
              }}
            >
              <button
                type="button"
                onClick={() => setView({ kind: "home" })}
                aria-label="Back"
                className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="mx-auto w-44">
                <CoverArt
                  variant={activeCollection.coverVariant}
                  label={activeCollection.coverLabel}
                  circular={activeCollection.isArtistCircle}
                  size="lg"
                />
              </div>

              <h1 className="mt-4 text-2xl font-black tracking-tight">{activeCollection.title}</h1>
              <p className="mt-1 text-[12px] text-[#d4d4d4]">{activeCollection.description}</p>
              <p className="mt-2 text-[12px] font-bold text-white">
                {activeCollection.creator} • {activeCollection.year}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onToggleSaveCollection(activeCollection.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#b3b3b3]"
                  >
                    {savedCollectionIds.has(activeCollection.id) ? (
                      <Check size={14} className="text-[#1ed760]" />
                    ) : (
                      <Plus size={14} />
                    )}
                  </button>
                  {activeCollection.github && (
                    <a
                      href={activeCollection.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#b3b3b3]"
                    >
                      <GithubIcon size={20} />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onToggleShuffle}
                    className={shuffle ? "text-[#1ed760]" : "text-[#b3b3b3]"}
                  >
                    <Shuffle size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayCollection(activeCollection)}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-lg"
                  >
                    {isPlaying && currentTrack.albumId === activeCollection.id ? (
                      <Pause size={22} fill="currentColor" />
                    ) : (
                      <Play size={22} fill="currentColor" className="ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-1 px-4 pb-6">
              {activeCollection.trackIds
                .map((id) => ALL_TRACKS.find((t) => t.id === id))
                .filter((t): t is SpotifyTrack => Boolean(t))
                .map((track) => {
                  const active = currentTrack.id === track.id
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      className="flex w-full items-center gap-3 rounded-[4px] py-2 text-left"
                    >
                      <CoverArt variant={track.coverVariant} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-[14px] font-medium ${
                            active ? "text-[#1ed760]" : "text-white"
                          }`}
                        >
                          {track.title}
                        </p>
                        <p className="truncate text-[12px] text-[#b3b3b3]">{track.artist}</p>
                      </div>
                      {active && isPlaying && <EqualizerBars />}
                      <span className="font-mono text-[11px] text-[#b3b3b3]">{track.duration}</span>
                    </button>
                  )
                })}
            </div>
          </div>
        )}
      </main>

      {/* STICKY MINI-PLAYER + BOTTOM NAV */}
      <div className="fixed inset-x-0 bottom-0 z-40">
        {/* Sticky Mini-Player */}
        <div
          onClick={() => setMobileNowPlayingOpen(true)}
          style={{ backgroundColor: currentTrack.accentColor }}
          className="relative mx-2 mb-1.5 flex h-14 cursor-pointer items-center gap-2.5 overflow-hidden rounded-[6px] px-2.5 shadow-2xl"
        >
          <div className="pointer-events-none absolute inset-0 bg-black/45" />
          <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
            <CoverArt variant={currentTrack.coverVariant} size="xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white">{currentTrack.title}</p>
              <p className="truncate text-[11px] text-white/75">{currentTrack.artist}</p>
            </div>
          </div>
          <div className="relative z-10 flex items-center gap-3 pr-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onToggleLike(currentTrack.id)
              }}
              aria-label="Like"
              className="flex h-10 w-10 items-center justify-center rounded-full"
            >
              <Heart
                size={18}
                fill={likedIds.has(currentTrack.id) ? "#1ed760" : "none"}
                className={likedIds.has(currentTrack.id) ? "text-[#1ed760]" : "text-white"}
              />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onTogglePlay()
              }}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white"
            >
              {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
          </div>
          {/* Thin Progress Bar */}
          <div className="absolute inset-x-2 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/25">
            <div className="h-full bg-white" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Bottom Navigation Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="flex h-16 items-center justify-around bg-gradient-to-t from-black via-black/95 to-black/85 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setView({ kind: "home" })}
            className={`flex min-h-11 flex-col items-center justify-center gap-1 px-2 transition-colors duration-300 ease-bento ${
              view.kind === "home" ? "text-white" : "text-[#b3b3b3]"
            }`}
          >
            <HomeIcon active={view.kind === "home"} size={22} />
            <span className="text-[11px] font-medium">Home</span>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: "search" })}
            className={`flex min-h-11 flex-col items-center justify-center gap-1 px-2 transition-colors duration-300 ease-bento ${
              view.kind === "search" || view.kind === "category" ? "text-white" : "text-[#b3b3b3]"
            }`}
          >
            <Search size={22} />
            <span className="text-[11px] font-medium">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: "library" })}
            className={`flex min-h-11 flex-col items-center justify-center gap-1 px-2 transition-colors duration-300 ease-bento ${
              view.kind === "library" || view.kind === "collection"
                ? "text-white"
                : "text-[#b3b3b3]"
            }`}
          >
            <LibraryIcon active={view.kind === "library"} size={22} />
            <span className="text-[11px] font-medium">Your Library</span>
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            className="flex min-h-11 flex-col items-center justify-center gap-1 px-2 text-[#b3b3b3] transition-colors duration-300 ease-bento hover:text-white"
          >
            <FileText size={22} />
            <span className="text-[11px] font-medium">Resume</span>
          </button>
        </nav>
      </div>

      {/* FULL-SCREEN MOBILE NOW PLAYING SHEET */}
      {mobileNowPlayingOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto px-5 pt-4 pb-12"
          style={{
            background: `linear-gradient(180deg, ${currentTrack.accentColor} 0%, #121212 58%)`,
          }}
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileNowPlayingOpen(false)}
              aria-label="Close Now Playing"
              className="p-1 text-white"
            >
              <ChevronDown size={26} />
            </button>
            <div className="text-center">
              <p className="text-[10px] font-bold tracking-widest text-white/75 uppercase">
                Playing from portfolio
              </p>
              <p className="text-[12px] font-bold text-white">{currentTrack.album}</p>
            </div>
            <button
              type="button"
              onClick={onOpenContact}
              aria-label="Contact"
              className="p-1 text-white"
            >
              <MoreVertical size={20} />
            </button>
          </div>

          <div className="mx-auto mt-6 w-full max-w-[300px]">
            <CoverArt
              variant={currentTrack.coverVariant}
              label={currentTrack.coverLabel}
              size="lg"
            />
          </div>

          <div className="mt-7 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-[21px] font-bold text-white">{currentTrack.title}</h2>
              <p className="truncate text-[14px] text-white/75">{currentTrack.artist}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleLike(currentTrack.id)}
              aria-label="Like track"
            >
              <Heart
                size={24}
                fill={likedIds.has(currentTrack.id) ? "#1ed760" : "none"}
                className={likedIds.has(currentTrack.id) ? "text-[#1ed760]" : "text-white"}
              />
            </button>
          </div>

          {/* Scrubber */}
          <div className="mt-5">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
                onSeek(Math.round(ratio * currentTrack.durationSec))
              }}
              className="h-1.5 w-full rounded-full bg-white/25"
            >
              <div className="h-full rounded-full bg-white" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[11px] text-white/75">
              <span>{formatTime(progressSec)}</span>
              <span>{currentTrack.duration}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Shuffle"
              className={shuffle ? "text-[#1ed760]" : "text-white"}
            >
              <Shuffle size={22} />
            </button>
            <button type="button" onClick={onPrev} aria-label="Previous track" className="text-white">
              <SkipBack size={30} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black"
            >
              {isPlaying ? (
                <Pause size={28} fill="currentColor" />
              ) : (
                <Play size={28} fill="currentColor" className="ml-1" />
              )}
            </button>
            <button type="button" onClick={onNext} aria-label="Next track" className="text-white">
              <SkipForward size={30} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Repeat"
              className={repeat ? "text-[#1ed760]" : "text-white"}
            >
              <Repeat size={22} />
            </button>
          </div>

          {/* About this build card */}
          <div className="mt-7 rounded-[10px] bg-black/40 p-4 backdrop-blur-sm">
            <h3 className="text-[14px] font-bold">About this build</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/80">
              {currentTrack.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {currentTrack.tech.map((t) => (
                <span key={t} className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium">
                  {t}
                </span>
              ))}
            </div>
            {(currentTrack.github || currentTrack.live) && (
              <div className="mt-4 flex gap-2.5">
                {currentTrack.live && (
                  <a
                    href={currentTrack.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black"
                  >
                    Live Demo <ExternalLink size={12} />
                  </a>
                )}
                {currentTrack.github && (
                  <a
                    href={currentTrack.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/40 px-4 py-1.5 text-xs font-bold text-white"
                  >
                    <GithubIcon size={12} /> GitHub
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
