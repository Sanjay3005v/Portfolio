import {
  ArrowDownCircle,
  Bell,
  Check,
  ChevronLeft,
  Clock,
  ExternalLink,
  FolderOpen,
  Globe,
  Heart,
  Layers,
  List,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Pin,
  Play,
  Plus,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import {
  ALL_TRACKS,
  SPOTIFY_CATEGORIES,
  SPOTIFY_COLLECTIONS,
  SPOTIFY_STATS,
  type SpotifyCollection,
  type SpotifyTrack,
  type CoverVariant,
} from "../data/spotifyData"
import type { HomeChip, LibraryChip, SpotifyPlayerState } from "../types"
import { CoverArt } from "./CoverArt"
import { BrowseIcon, EqualizerBars, GithubIcon, HomeIcon, LibraryIcon, LinkedinIcon, SpotifyLogoSvg } from "./SpotifyIcons"

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${m}:${rem < 10 ? "0" : ""}${rem}`
}

export function DesktopView({ state }: { state: SpotifyPlayerState }) {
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
    onPlayTrack,
    onTogglePlay,
    onNext,
    onPrev,
    onSeek,
    onVolumeChange,
    onToggleMute,
    onToggleShuffle,
    onToggleRepeat,
    onToggleLike,
    onToggleSaveCollection,
    onPlayCollection,
    onOpenResume,
    onOpenContact,
    onOpenWrapped,
  } = state

  const filteredLibrary = SPOTIFY_COLLECTIONS.filter((c) => {
    if (libraryChip === "All") return true
    if (libraryChip === "Playlists") return c.type === "Playlist" || c.type === "Podcast"
    if (libraryChip === "Albums") return c.type === "Album"
    if (libraryChip === "Artists") return c.type === "Artist"
    return true
  })

  const currentIdx = ALL_TRACKS.findIndex((t) => t.id === currentTrack.id)
  const nextTrack = ALL_TRACKS[(currentIdx + 1) % ALL_TRACKS.length] ?? ALL_TRACKS[0]

  const activeCollection =
    view.kind === "collection"
      ? SPOTIFY_COLLECTIONS.find((c) => c.id === view.collectionId)
      : undefined

  const headerAccent =
    view.kind === "collection" && activeCollection
      ? activeCollection.accentColor
      : view.kind === "category"
        ? SPOTIFY_CATEGORIES.find((c) => c.id === view.categoryId)?.color ?? "#1f1f1f"
        : "#222222"

  const q = searchQuery.trim().toLowerCase()
  const matchedTracks = q
    ? ALL_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          t.tech.some((tech) => tech.toLowerCase().includes(q)),
      )
    : []
  const matchedCollections = q
    ? SPOTIFY_COLLECTIONS.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q),
      )
    : []

  const progressPct = currentTrack.durationSec
    ? Math.min(100, (progressSec / currentTrack.durationSec) * 100)
    : 0

  return (
    <div className="hidden h-screen w-full flex-col overflow-hidden bg-black text-white select-none md:flex">
      {/* 1. GLOBAL TOP NAV BAR (64px) */}
      <header
        id="global-nav-bar"
        className="flex h-16 shrink-0 items-center justify-between gap-3 bg-black px-4"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView({ kind: "home" })}
            aria-label="Spotify Portfolio Home"
            className="mx-2 flex h-8 w-8 items-center justify-center text-white transition duration-300 ease-bento hover:scale-105"
          >
            <SpotifyLogoSvg size={32} />
          </button>

          <button
            type="button"
            onClick={() => setView({ kind: "home" })}
            aria-label="Home"
            title="Home"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1f1f1f] text-white transition duration-300 ease-bento hover:scale-105 hover:bg-[#2a2a2a]"
          >
            <HomeIcon active={view.kind === "home"} size={22} />
          </button>

          <div className="flex h-12 w-[220px] items-center rounded-full bg-[#1f1f1f] px-3.5 transition duration-300 ease-bento focus-within:ring-2 focus-within:ring-white hover:bg-[#2a2a2a] lg:w-[280px] xl:w-[330px]">
            <Search size={20} className="shrink-0 text-[#b3b3b3]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => {
                if (view.kind !== "search") setView({ kind: "search" })
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                if (view.kind !== "search") setView({ kind: "search" })
              }}
              placeholder="What do you want to play?"
              aria-label="Search projects, skills, and experience"
              className="w-full rounded bg-transparent px-3 text-[14px] text-white placeholder-[#b3b3b3] focus-visible:outline-2 focus-visible:outline-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="mr-1.5 text-[#b3b3b3] hover:text-white"
              >
                <X size={16} />
              </button>
            )}
            <span className="h-6 w-[1px] shrink-0 bg-[#727272]/50" />
            <button
              type="button"
              onClick={() => setView({ kind: "search" })}
              aria-label="Browse all categories"
              title="Browse"
              className={`ml-2.5 shrink-0 transition duration-300 ease-bento hover:scale-105 ${
                view.kind === "search" ? "text-white" : "text-[#b3b3b3] hover:text-white"
              }`}
            >
              <BrowseIcon active={view.kind === "search"} size={20} />
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 xl:gap-3">
          <nav className="hidden items-center gap-3 xl:gap-4 lg:flex">
            <button
              type="button"
              onClick={() => setView({ kind: "collection", collectionId: "side-projects" })}
              className="text-[14px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => setView({ kind: "collection", collectionId: "tech-stack" })}
              className="text-[14px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white"
            >
              Skills
            </button>
            <button
              type="button"
              onClick={() => setView({ kind: "collection", collectionId: "hexaware-career" })}
              className="text-[14px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white"
            >
              Experience
            </button>
            <button
              type="button"
              onClick={onOpenContact}
              className="text-[14px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white"
            >
              Contact
            </button>
          </nav>

          <span className="hidden h-6 w-[1px] bg-white/40 lg:inline-block" />

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 text-[13px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white"
          >
            <ArrowDownCircle size={16} />
            <span>Resume</span>
          </button>

          <a
            href={SPOTIFY_STATS.profile.links.github}
            target="_blank"
            rel="noreferrer"
            className="hidden px-2 py-1.5 text-[13px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:scale-[1.03] hover:text-white xl:inline-block"
          >
            GitHub
          </a>

          <button
            type="button"
            onClick={onOpenWrapped}
            title="2026 Wrapped — What's New"
            aria-label="What's New — 2026 Wrapped"
            className="relative flex h-8 w-8 items-center justify-center rounded-full text-[#b3b3b3] transition duration-300 ease-bento hover:scale-105 hover:text-white"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#b8f347]" />
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            title="Listening Activity & Contact"
            aria-label="Contact & Socials"
            className="hidden h-8 w-8 items-center justify-center rounded-full text-[#b3b3b3] transition duration-300 ease-bento hover:scale-105 hover:text-white sm:flex"
          >
            <Users size={17} />
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
            title="Command Palette (Ctrl+K)"
            aria-label="Command Palette (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#727272] px-2.5 py-1.5 text-[12px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:border-white hover:text-white"
          >
            <Search size={13} />
            <span className="hidden xl:inline">Ctrl+K</span>
          </button>

          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
            }
            title="Switch portfolio version"
            aria-label="Switch portfolio version"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#727272] px-3 py-1.5 text-[12px] font-bold text-[#b3b3b3] transition duration-300 ease-bento hover:border-white hover:text-white"
          >
            <Layers size={14} />
            <span className="hidden xl:inline">Themes</span>
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            title="Sanjay V — Hire / Contact"
            className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#1f1f1f] pr-3.5 pl-1.5 text-[13px] font-bold text-white transition duration-300 ease-bento hover:scale-[1.03] hover:bg-[#2a2a2a]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1ed760] text-xs font-black text-black">
              S
            </span>
            <span>Hire Me</span>
          </button>
        </div>
      </header>

      {/* 2. MIDDLE 3-PANEL GRID (8px gap) */}
      <div className="flex min-h-0 flex-1 gap-2 px-2">
        {/* LEFT SIDEBAR: YOUR LIBRARY */}
        <aside
          id="Desktop_LeftSidebar_Id"
          aria-label="Your Library"
          className={`flex shrink-0 flex-col rounded-[8px] bg-[#121212] transition-all ease-bento duration-200 ${
            leftCollapsed ? "w-[72px]" : "w-[280px] xl:w-[320px]"
          }`}
        >
          <div className="flex h-[59px] shrink-0 items-center justify-between px-4">
            <button
              type="button"
              onClick={() => setLeftCollapsed((v) => !v)}
              title={leftCollapsed ? "Expand Your Library" : "Collapse Your Library"}
              className="flex items-center gap-3 text-[#b3b3b3] transition duration-300 ease-bento hover:text-white"
            >
              <LibraryIcon active={!leftCollapsed} size={22} />
              {!leftCollapsed && <span className="text-[15px] font-bold">Your Library</span>}
            </button>

            {!leftCollapsed && (
              <button
                type="button"
                onClick={onOpenContact}
                title="Quick Contact / Hire"
                className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#1f1f1f] px-3 text-[13px] font-bold text-white transition duration-300 ease-bento hover:bg-[#2a2a2a]"
              >
                <Plus size={16} />
                <span>Connect</span>
              </button>
            )}
          </div>

          {!leftCollapsed && (
            <>
              <div className="flex shrink-0 items-center gap-2 px-4 pb-2.5">
                {(["All", "Playlists", "Albums", "Artists"] as LibraryChip[]).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setLibraryChip(chip)}
                    className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition duration-300 ease-bento ${
                      libraryChip === chip
                        ? "bg-white text-black"
                        : "bg-[#232323] text-white hover:bg-[#2f2f2f]"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <div className="flex shrink-0 items-center justify-between px-4 pb-2 text-[#b3b3b3]">
                <button
                  type="button"
                  onClick={() => setView({ kind: "search" })}
                  aria-label="Search in Your Library"
                  className="rounded-full p-1 hover:bg-white/10 hover:text-white"
                >
                  <Search size={15} />
                </button>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium">
                  Recents <List size={14} />
                </span>
              </div>
            </>
          )}

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
            {filteredLibrary.map((col) => {
              const isSelected = view.kind === "collection" && view.collectionId === col.id
              const isColPlaying = isPlaying && currentTrack.albumId === col.id
              const isPinned = col.id === "liked-highlights" || col.id === "wrapped-2026"
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setView({ kind: "collection", collectionId: col.id })}
                  title={col.title}
                  className={`group flex w-full items-center gap-3 rounded-[6px] p-2 text-left transition duration-300 ease-bento ${
                    isSelected ? "bg-[#232323]" : "hover:bg-[#1f1f1f]"
                  }`}
                >
                  <CoverArt
                    variant={col.coverVariant}
                    circular={col.isArtistCircle}
                    size="sm"
                  />
                  {!leftCollapsed && (
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[14px] font-medium ${
                          isColPlaying ? "text-[#1ed760]" : "text-white"
                        }`}
                      >
                        {col.title}
                      </p>
                      <p className="flex items-center gap-1 truncate text-[12px] text-[#b3b3b3]">
                        {isPinned && <Pin size={11} className="shrink-0 rotate-45 text-[#1ed760]" />}
                        <span className="truncate">{col.subtitle}</span>
                      </p>
                    </div>
                  )}
                  {!leftCollapsed && isColPlaying && (
                    <div className="pr-1">
                      <EqualizerBars />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {!leftCollapsed && (
            <div className="shrink-0 border-t border-white/5 px-4 py-4">
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-[#b3b3b3]">
                <button type="button" onClick={onOpenResume} className="hover:underline">
                  Resume
                </button>
                <a
                  href={SPOTIFY_STATS.profile.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  GitHub
                </a>
                <a
                  href={SPOTIFY_STATS.profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  LinkedIn
                </a>
                <a
                  href={SPOTIFY_STATS.profile.links.leetcode}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  LeetCode
                </a>
              </div>
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#727272] px-3 text-[12px] font-bold text-white transition duration-300 ease-bento hover:scale-105 hover:border-white"
              >
                <Globe size={14} />
                <span>English · Chennai</span>
              </button>
            </div>
          )}
        </aside>

        {/* CENTER MAIN VIEW */}
        <main
          id="main-view"
          className="relative min-w-0 flex-1 overflow-y-auto rounded-[8px] bg-[#121212]"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[320px] transition-colors ease-bento duration-500"
            style={{
              background: `linear-gradient(180deg, ${headerAccent}59 0%, rgba(18,18,18,0) 100%)`,
            }}
          />

          <div className="relative z-10 min-h-full">
            {view.kind === "home" && (
              <HomeContent
                homeChip={homeChip}
                setHomeChip={setHomeChip}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                onPlayTrack={onPlayTrack}
                onPlayCollection={onPlayCollection}
                onToggleLike={onToggleLike}
                onOpenCollection={(id) => setView({ kind: "collection", collectionId: id })}
                onOpenSection={(title, items) => setView({ kind: "section", title, items })}
                onOpenResume={onOpenResume}
                onOpenContact={onOpenContact}
                onOpenWrapped={onOpenWrapped}
              />
            )}

            {view.kind === "collection" && activeCollection && (
              <CollectionDetail
                collection={activeCollection}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                likedIds={likedIds}
                isSaved={savedCollectionIds.has(activeCollection.id)}
                onPlayCollection={() => onPlayCollection(activeCollection)}
                onPlayTrack={onPlayTrack}
                onToggleLike={onToggleLike}
                onToggleSave={() => onToggleSaveCollection(activeCollection.id)}
                onToggleShuffle={onToggleShuffle}
                shuffle={shuffle}
              />
            )}

            {view.kind === "search" && (
              <SearchBrowseView
                query={searchQuery}
                matchedTracks={matchedTracks}
                matchedCollections={matchedCollections}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={onPlayTrack}
                onOpenCollection={(id) => setView({ kind: "collection", collectionId: id })}
                onSelectCategory={(categoryId) => setView({ kind: "category", categoryId })}
              />
            )}

            {view.kind === "category" && (
              <CategoryDetailView
                categoryId={view.categoryId}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onBack={() => setView({ kind: "search" })}
                onPlayTrack={onPlayTrack}
              />
            )}

            {view.kind === "section" && (
              <div className="p-6">
                <div className="mb-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setView({ kind: "home" })}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <h1 className="text-2xl font-bold tracking-tight">{view.title}</h1>
                </div>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {view.items.map((col) => (
                    <CollectionCard
                      key={col.id}
                      collection={col}
                      isPlaying={isPlaying && currentTrack.albumId === col.id}
                      onOpen={() => setView({ kind: "collection", collectionId: col.id })}
                      onPlay={() => onPlayCollection(col)}
                    />
                  ))}
                </div>
              </div>
            )}

            <SpotifyFooter onOpenResume={onOpenResume} onOpenContact={onOpenContact} />
          </div>
        </main>

        {/* RIGHT SIDEBAR: NOW PLAYING VIEW */}
        {rightSidebarOpen ? (
          <aside
            aria-label="Now playing view"
            className="hidden w-[280px] shrink-0 flex-col overflow-y-auto rounded-[8px] bg-[#121212] p-4 lg:flex xl:w-[320px]"
          >
            <div className="flex items-center justify-between pb-3">
              <button
                type="button"
                onClick={() => setView({ kind: "collection", collectionId: currentTrack.albumId })}
                className="truncate text-[14px] font-bold hover:underline"
              >
                {currentTrack.album}
              </button>
              <button
                type="button"
                onClick={() => setRightSidebarOpen(false)}
                aria-label="Close Now Playing view"
                className="rounded-full p-1 text-[#b3b3b3] hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <CoverArt
              variant={currentTrack.coverVariant}
              label={currentTrack.coverLabel}
              size="lg"
            />

            <div className="mt-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-[20px] font-bold leading-snug">{currentTrack.title}</h2>
                <p className="mt-0.5 truncate text-[13px] text-[#b3b3b3]">{currentTrack.artist}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleLike(currentTrack.id)}
                aria-label="Like track"
                className="mt-1 shrink-0"
              >
                {likedIds.has(currentTrack.id) ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1ed760] text-black">
                    <Check size={14} strokeWidth={3} />
                  </span>
                ) : (
                  <Heart size={18} className="text-[#b3b3b3] hover:text-white" />
                )}
              </button>
            </div>

            <div className="mt-4 rounded-[8px] bg-[#1f1f1f] p-3.5">
              <h3 className="text-[13px] font-bold">About this build</h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#b3b3b3]">
                {currentTrack.description}
              </p>
              {currentTrack.tech.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {currentTrack.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {(currentTrack.github || currentTrack.live) && (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {currentTrack.live && (
                    <a
                      href={currentTrack.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#1ed760] px-3 py-1 text-[11px] font-bold text-black hover:bg-[#1fdf64]"
                    >
                      Live Demo <ExternalLink size={11} />
                    </a>
                  )}
                  {currentTrack.github && (
                    <a
                      href={currentTrack.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#727272] px-3 py-1 text-[11px] font-bold text-white hover:border-white"
                    >
                      <GithubIcon size={11} /> Source
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3 rounded-[8px] bg-[#1f1f1f] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold">Next in queue</span>
                <button
                  type="button"
                  onClick={onNext}
                  className="text-[12px] font-bold text-[#b3b3b3] hover:text-white hover:underline"
                >
                  Play next
                </button>
              </div>
              <button
                type="button"
                onClick={() => onPlayTrack(nextTrack)}
                className="mt-2.5 flex w-full items-center gap-3 rounded-[6px] p-1.5 text-left hover:bg-white/10"
              >
                <CoverArt variant={nextTrack.coverVariant} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-white">{nextTrack.title}</p>
                  <p className="truncate text-[11px] text-[#b3b3b3]">{nextTrack.artist}</p>
                </div>
              </button>
            </div>
          </aside>
        ) : (
          <div className="hidden w-8 shrink-0 flex-col items-center justify-center rounded-[8px] bg-[#121212] lg:flex">
            <button
              type="button"
              onClick={() => setRightSidebarOpen(true)}
              aria-label="Show Now Playing view"
              title="Show Now Playing view"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#b3b3b3] hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
        )}
      </div>

      {/* 3. BOTTOM NOW PLAYING BAR (76px) */}
      <aside
        aria-label="Now playing bar"
        className="flex h-[76px] shrink-0 items-center justify-between bg-black px-4"
      >
        {/* Left: Current Track */}
        <div className="flex w-[30%] min-w-[180px] items-center gap-3">
          <button
            type="button"
            onClick={() => setView({ kind: "collection", collectionId: currentTrack.albumId })}
            aria-label={`Open ${currentTrack.title} album`}
            className="shrink-0 rounded transition duration-300 ease-bento hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
          >
            <CoverArt variant={currentTrack.coverVariant} size="md" />
          </button>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setView({ kind: "collection", collectionId: currentTrack.albumId })}
              className="block max-w-full truncate text-left text-[13px] font-medium text-white hover:underline"
            >
              {currentTrack.title}
            </button>
            <p className="truncate text-[11px] text-[#b3b3b3]">{currentTrack.artist}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggleLike(currentTrack.id)}
            aria-label="Save to Liked Highlights"
            className="ml-1 shrink-0"
          >
            {likedIds.has(currentTrack.id) ? (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1ed760] text-black">
                <Check size={11} strokeWidth={3} />
              </span>
            ) : (
              <Heart size={16} className="text-[#b3b3b3] hover:text-white" />
            )}
          </button>
        </div>

        {/* Center: Playback Controls + Seek Bar */}
        <div className="flex w-[40%] max-w-[600px] flex-col items-center gap-1.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Shuffle"
              className={`transition duration-300 ease-bento hover:scale-105 ${
                shuffle ? "text-[#1ed760]" : "text-[#b3b3b3] hover:text-white"
              }`}
            >
              <Shuffle size={16} />
            </button>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous"
              className="text-[#b3b3b3] transition duration-300 ease-bento hover:scale-105 hover:text-white"
            >
              <SkipBack size={18} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition duration-300 ease-bento hover:scale-105"
            >
              {isPlaying ? (
                <Pause size={16} fill="currentColor" />
              ) : (
                <Play size={16} fill="currentColor" className="ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next"
              className="text-[#b3b3b3] transition duration-300 ease-bento hover:scale-105 hover:text-white"
            >
              <SkipForward size={18} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label="Repeat"
              className={`transition duration-300 ease-bento hover:scale-105 ${
                repeat ? "text-[#1ed760]" : "text-[#b3b3b3] hover:text-white"
              }`}
            >
              <Repeat size={16} />
            </button>
          </div>

          <div className="flex w-full items-center gap-2 text-[11px] font-mono text-[#b3b3b3]">
            <span className="w-8 text-right">{formatTime(progressSec)}</span>
            <div
              role="slider"
              aria-label="Playback progress"
              aria-valuemin={0}
              aria-valuemax={currentTrack.durationSec}
              aria-valuenow={progressSec}
              tabIndex={0}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
                onSeek(Math.round(ratio * currentTrack.durationSec))
              }}
              className="group relative h-1 flex-1 cursor-pointer rounded-full bg-[#4d4d4d]"
            >
              <div
                className="h-full rounded-full bg-white transition-colors duration-300 ease-bento group-hover:bg-[#1ed760]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="w-8">{currentTrack.duration}</span>
          </div>
        </div>

        {/* Right: Now Playing Toggle, Volume, Resume */}
        <div className="flex w-[30%] min-w-[180px] items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setRightSidebarOpen((v) => !v)}
            aria-label="Toggle Now Playing View"
            title="Now Playing View"
            className={`transition duration-300 ease-bento hover:scale-105 ${
              rightSidebarOpen ? "text-[#1ed760]" : "text-[#b3b3b3] hover:text-white"
            }`}
          >
            {rightSidebarOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              className="text-[#b3b3b3] hover:text-white"
            >
              {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="h-1 w-20 cursor-pointer accent-[#1ed760]"
            />
          </div>

          <button
            type="button"
            onClick={onOpenResume}
            title="Open Resume"
            className="hidden rounded-full border border-[#727272] px-3 py-1 text-[11px] font-bold text-white transition duration-300 ease-bento hover:border-white xl:inline-flex"
          >
            Resume
          </button>
        </div>
      </aside>
    </div>
  )
}

function HomeContent({
  homeChip,
  setHomeChip,
  currentTrack,
  isPlaying,
  likedIds,
  onPlayTrack,
  onPlayCollection,
  onToggleLike,
  onOpenCollection,
  onOpenSection,
  onOpenResume,
  onOpenContact,
  onOpenWrapped,
}: {
  homeChip: HomeChip
  setHomeChip: (c: HomeChip) => void
  currentTrack: SpotifyTrack
  isPlaying: boolean
  likedIds: Set<string>
  onPlayTrack: (t: SpotifyTrack) => void
  onPlayCollection: (c: SpotifyCollection) => void
  onToggleLike: (id: string) => void
  onOpenCollection: (id: string) => void
  onOpenSection: (title: string, items: SpotifyCollection[]) => void
  onOpenResume: () => void
  onOpenContact: () => void
  onOpenWrapped: () => void
}) {
  const projectTracks = ALL_TRACKS.filter(
    (t) => t.albumId === "side-projects" || t.id === "pet-1",
  )
  const skillItems = SPOTIFY_COLLECTIONS.filter((c) => c.id === "tech-stack" || c.id === "certs-edu")
  const topHighlights = ALL_TRACKS.filter((t) => t.albumId === "liked-highlights").slice(0, 5)

  return (
    <div className="px-6 pt-4 pb-8">
      {/* Filter Pills */}
      <div className="flex items-center gap-2 pb-5">
        {(["All", "Projects", "Skills", "Career"] as HomeChip[]).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setHomeChip(chip)}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition duration-300 ease-bento ${
              homeChip === chip
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* 6-Tile Quick Pick Grid */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {SPOTIFY_COLLECTIONS.slice(0, 6).map((col) => {
          const isColPlaying = isPlaying && currentTrack.albumId === col.id
          return (
            <div
              key={col.id}
              onClick={() => onOpenCollection(col.id)}
              className="group relative flex h-14 cursor-pointer items-center gap-3 overflow-hidden rounded-[4px] bg-white/10 pr-3 transition duration-300 ease-bento hover:bg-white/20"
            >
              <CoverArt variant={col.coverVariant} size="md" />
              <span className="min-w-0 flex-1 truncate text-[13px] font-bold">{col.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onPlayCollection(col)
                }}
                aria-label={`Play ${col.title}`}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-lg transition duration-300 ease-bento hover:scale-105 ${
                  isColPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                {isColPlaying ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                )}
              </button>
            </div>
          )
        })}
      </div>

      {/* 2026 Wrapped + Hero Intro Strip */}
      <div className="mt-6 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] bg-gradient-to-r from-[#1db954]/20 via-[#1f1f1f] to-[#1f1f1f] p-5">
          <div>
            <span className="text-[11px] font-bold tracking-widest text-[#1ed760] uppercase">
              Verified Fullstack Developer
            </span>
            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              {SPOTIFY_STATS.profile.name} — {SPOTIFY_STATS.profile.title}
            </h1>
            <p className="mt-1 max-w-2xl text-[13px] text-[#b3b3b3]">
              {SPOTIFY_STATS.profile.tagline}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenResume}
              className="rounded-full bg-[#1ed760] px-5 py-2.5 text-[13px] font-bold text-black transition duration-300 ease-bento hover:scale-105 hover:bg-[#1fdf64]"
            >
              Open Resume
            </button>
            <button
              type="button"
              onClick={onOpenContact}
              className="rounded-full border border-[#727272] px-5 py-2.5 text-[13px] font-bold text-white transition duration-300 ease-bento hover:border-white"
            >
              Contact
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenWrapped}
          className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[8px] p-5 text-left transition duration-300 ease-bento hover:scale-[1.01]"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #8b8cf6 0%, #3b1d7a 48%, #164e63 100%)",
          }}
        >
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#b8f347] px-2.5 py-0.5 text-[10px] font-black tracking-wider text-black uppercase">
              <Sparkles size={11} /> 2026 Wrapped
            </span>
            <h2 className="mt-2 text-xl font-black tracking-tight text-white">
              Your Year in Code
            </h2>
            <p className="mt-1 text-[12px] text-white/85">
              {SPOTIFY_STATS.achievements.map((a) => `${a.value} ${a.label}`).join(" · ")}
            </p>
          </div>
          <span className="relative z-10 shrink-0 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-black transition duration-300 ease-bento group-hover:scale-105">
            Play Story
          </span>
        </button>
      </div>

      {/* Shelf 1: Featured Projects */}
      {(homeChip === "All" || homeChip === "Projects") && (
        <section className="mt-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2
              onClick={() => onOpenCollection("side-projects")}
              className="cursor-pointer text-[22px] font-bold tracking-tight hover:underline"
            >
              Trending projects
            </h2>
            <button
              type="button"
              onClick={() =>
                onOpenSection(
                  "All Projects",
                  SPOTIFY_COLLECTIONS.filter(
                    (c) => c.id === "pet-insurance" || c.id === "side-projects",
                  ),
                )
              }
              className="text-[13px] font-bold text-[#b3b3b3] hover:underline"
            >
              Show all
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {projectTracks.slice(0, 5).map((track) => {
              const active = isPlaying && currentTrack.id === track.id
              return (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track)}
                  className="group cursor-pointer rounded-[6px] p-3 transition duration-300 ease-bento hover:bg-[#1f1f1f]"
                >
                  <div className="relative">
                    <CoverArt
                      variant={track.coverVariant}
                      label={track.coverLabel}
                      size="lg"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onPlayTrack(track)
                      }}
                      aria-label={`Play ${track.title}`}
                      className={`absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-xl transition ease-bento duration-200 hover:scale-105 ${
                        active
                          ? "translate-y-0 opacity-100"
                          : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                      }`}
                    >
                      {active ? (
                        <Pause size={18} fill="currentColor" />
                      ) : (
                        <Play size={18} fill="currentColor" className="ml-0.5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-3 truncate text-[14px] font-bold text-white">{track.title}</p>
                  <p className="mt-1 line-clamp-2 text-[12px] text-[#b3b3b3]">{track.artist}</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Shelf 2: Core Tech Stack (Circular Artist Cards) */}
      {(homeChip === "All" || homeChip === "Skills") && (
        <section className="mt-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2
              onClick={() => onOpenCollection("tech-stack")}
              className="cursor-pointer text-[22px] font-bold tracking-tight hover:underline"
            >
              Core tech stack
            </h2>
            <button
              type="button"
              onClick={() => onOpenCollection("tech-stack")}
              className="text-[13px] font-bold text-[#b3b3b3] hover:underline"
            >
              Show all
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {SPOTIFY_STATS.skillGroups.slice(0, 5).map((sg) => {
              const track = ALL_TRACKS.find((t) => t.id === `skill-${sg.label}`)
              const active = track && isPlaying && currentTrack.id === track.id
              return (
                <div
                  key={sg.label}
                  onClick={() => (track ? onPlayTrack(track) : onOpenCollection("tech-stack"))}
                  className="group cursor-pointer rounded-[6px] p-3 transition duration-300 ease-bento hover:bg-[#1f1f1f]"
                >
                  <div className="relative">
                    <CoverArt
                      variant={sg.label as CoverVariant}
                      label={sg.label.slice(0, 5).toUpperCase()}
                      circular
                      size="lg"
                    />
                    <button
                      type="button"
                      aria-label={`Play ${sg.label}`}
                      className={`absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-xl transition ease-bento duration-200 hover:scale-105 ${
                        active
                          ? "translate-y-0 opacity-100"
                          : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                      }`}
                    >
                      {active ? (
                        <Pause size={18} fill="currentColor" />
                      ) : (
                        <Play size={18} fill="currentColor" className="ml-0.5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-3 truncate text-[14px] font-bold capitalize text-white">
                    {sg.label.replace("_", " ")}
                  </p>
                  <p className="mt-1 truncate text-[12px] text-[#b3b3b3]">{sg.items.join(", ")}</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Shelf 3: Career & Credentials */}
      {(homeChip === "All" || homeChip === "Career") && (
        <section className="mt-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[22px] font-bold tracking-tight">Career &amp; milestones</h2>
            <button
              type="button"
              onClick={() => onOpenSection("Career & Credentials", skillItems)}
              className="text-[13px] font-bold text-[#b3b3b3] hover:underline"
            >
              Show all
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SPOTIFY_COLLECTIONS.filter(
              (c) =>
                c.id === "hexaware-career" ||
                c.id === "certs-edu" ||
                c.id === "pet-insurance" ||
                c.id === "liked-highlights",
            ).map((col) => (
              <CollectionCard
                key={col.id}
                collection={col}
                isPlaying={isPlaying && currentTrack.albumId === col.id}
                onOpen={() => onOpenCollection(col.id)}
                onPlay={() => onPlayCollection(col)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Top Highlights Table */}
      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[22px] font-bold tracking-tight">Popular highlights</h2>
          <button
            type="button"
            onClick={() => onOpenCollection("liked-highlights")}
            className="text-[13px] font-bold text-[#b3b3b3] hover:underline"
          >
            Show all
          </button>
        </div>
        <div className="space-y-1">
          {topHighlights.map((track, idx) => {
            const active = currentTrack.id === track.id
            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track)}
                className="group flex h-14 cursor-pointer items-center gap-4 rounded-[4px] px-3 transition duration-300 ease-bento hover:bg-white/10"
              >
                <div className="flex w-5 shrink-0 items-center justify-center text-[13px] text-[#b3b3b3]">
                  {active && isPlaying ? (
                    <EqualizerBars />
                  ) : (
                    <>
                      <span className="group-hover:hidden">{idx + 1}</span>
                      <Play size={14} fill="currentColor" className="hidden text-white group-hover:block" />
                    </>
                  )}
                </div>
                <CoverArt variant={track.coverVariant} size="xs" />
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-[14px] font-medium ${
                      active ? "text-[#1ed760]" : "text-white"
                    }`}
                  >
                    {track.title}
                  </p>
                </div>
                <span className="hidden text-[12px] text-[#b3b3b3] sm:inline">{track.plays}</span>
                <button
                  type="button"
                  aria-label={
                    likedIds.has(track.id)
                      ? `Remove ${track.title} from liked highlights`
                      : `Like ${track.title}`
                  }
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleLike(track.id)
                  }}
                  className="text-[#1ed760] focus-visible:outline-2 focus-visible:outline-white"
                >
                  {likedIds.has(track.id) ? (
                    <Check size={15} />
                  ) : (
                    <Heart size={15} className="text-[#b3b3b3]" />
                  )}
                </button>
                <span className="w-10 text-right font-mono text-[12px] text-[#b3b3b3]">
                  {track.duration}
                </span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function CollectionCard({
  collection,
  isPlaying,
  onOpen,
  onPlay,
}: {
  collection: SpotifyCollection
  isPlaying: boolean
  onOpen: () => void
  onPlay: () => void
}) {
  return (
    <div
      onClick={onOpen}
      className="group cursor-pointer rounded-[6px] p-3 transition duration-300 ease-bento hover:bg-[#1f1f1f]"
    >
      <div className="relative">
        <CoverArt
          variant={collection.coverVariant}
          label={collection.coverLabel}
          circular={collection.isArtistCircle}
          size="lg"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onPlay()
          }}
          aria-label={`Play ${collection.title}`}
          className={`absolute right-2 bottom-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-xl transition ease-bento duration-200 hover:scale-105 ${
            isPlaying
              ? "translate-y-0 opacity-100"
              : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
          }`}
        >
          {isPlaying ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" className="ml-0.5" />
          )}
        </button>
      </div>
      <p className="mt-3 truncate text-[14px] font-bold text-white">{collection.title}</p>
      <p className="mt-1 line-clamp-2 text-[12px] text-[#b3b3b3]">{collection.subtitle}</p>
    </div>
  )
}

function CollectionDetail({
  collection,
  currentTrack,
  isPlaying,
  likedIds,
  isSaved,
  shuffle,
  onPlayCollection,
  onPlayTrack,
  onToggleLike,
  onToggleSave,
  onToggleShuffle,
}: {
  collection: SpotifyCollection
  currentTrack: SpotifyTrack
  isPlaying: boolean
  likedIds: Set<string>
  isSaved: boolean
  shuffle: boolean
  onPlayCollection: () => void
  onPlayTrack: (t: SpotifyTrack) => void
  onToggleLike: (id: string) => void
  onToggleSave: () => void
  onToggleShuffle: () => void
}) {
  const tracks = collection.trackIds
    .map((id) => ALL_TRACKS.find((t) => t.id === id))
    .filter((t): t is SpotifyTrack => Boolean(t))

  const isCollectionPlaying = isPlaying && tracks.some((t) => t.id === currentTrack.id)

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-6 p-6 pt-8 sm:flex-row sm:items-end">
        <CoverArt
          variant={collection.coverVariant}
          label={collection.coverLabel}
          circular={collection.isArtistCircle}
          size="xl"
        />
        <div className="min-w-0 flex-1">
          <span className="text-[12px] font-bold tracking-wider uppercase">{collection.type}</span>
          <h1 className="mt-1 text-3xl font-black tracking-tight lg:text-5xl">
            {collection.title}
          </h1>
          <p className="mt-3 max-w-2xl text-[13px] text-[#b3b3b3]">{collection.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1ed760] text-[10px] font-black text-black">
              SV
            </span>
            <span className="font-bold text-white">{collection.creator}</span>
            <span className="text-[#b3b3b3]">• {collection.year}</span>
            <span className="text-[#b3b3b3]">• {tracks.length} tracks</span>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center gap-5 px-6 py-4">
        <button
          type="button"
          onClick={onPlayCollection}
          aria-label={isCollectionPlaying ? "Pause" : "Play"}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1ed760] text-black shadow-xl transition duration-300 ease-bento hover:scale-105 hover:bg-[#1fdf64]"
        >
          {isCollectionPlaying ? (
            <Pause size={24} fill="currentColor" />
          ) : (
            <Play size={24} fill="currentColor" className="ml-1" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleShuffle}
          aria-label="Shuffle"
          className={`transition duration-300 ease-bento hover:scale-105 ${
            shuffle ? "text-[#1ed760]" : "text-[#b3b3b3] hover:text-white"
          }`}
        >
          <Shuffle size={22} />
        </button>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label="Save to Your Library"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#727272] text-[#b3b3b3] transition duration-300 ease-bento hover:scale-105 hover:border-white hover:text-white"
        >
          {isSaved ? <Check size={16} className="text-[#1ed760]" /> : <Plus size={16} />}
        </button>

        {collection.github && (
          <a
            href={collection.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#727272] px-4 py-1.5 text-[12px] font-bold text-white hover:border-white"
          >
            <GithubIcon size={14} /> GitHub
          </a>
        )}
      </div>

      {/* Track Table */}
      <div className="px-6 pb-8">
        <div className="grid grid-cols-[28px_1fr_auto_64px] items-center gap-4 border-b border-white/10 px-3 pb-2 text-[12px] font-medium text-[#b3b3b3]">
          <span className="text-center">#</span>
          <span>Title</span>
          <span className="hidden sm:block">Tech / Metric</span>
          <span className="flex justify-end">
            <Clock size={15} />
          </span>
        </div>

        <div className="mt-2 space-y-0.5">
          {tracks.map((track, idx) => {
            const active = currentTrack.id === track.id
            return (
              <div
                key={track.id}
                onClick={() => onPlayTrack(track)}
                className="group grid h-14 cursor-pointer grid-cols-[28px_1fr_auto_64px] items-center gap-4 rounded-[4px] px-3 transition duration-300 ease-bento hover:bg-white/10"
              >
                <div className="flex items-center justify-center text-[13px] text-[#b3b3b3]">
                  {active && isPlaying ? (
                    <EqualizerBars />
                  ) : (
                    <>
                      <span className="group-hover:hidden">{idx + 1}</span>
                      <Play size={14} fill="currentColor" className="hidden text-white group-hover:block" />
                    </>
                  )}
                </div>

                <div className="flex min-w-0 items-center gap-3">
                  <CoverArt variant={track.coverVariant} size="xs" />
                  <div className="min-w-0">
                    <p
                      className={`truncate text-[14px] font-medium ${
                        active ? "text-[#1ed760]" : "text-white"
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="truncate text-[12px] text-[#b3b3b3]">{track.artist}</p>
                  </div>
                </div>

                <div className="hidden items-center gap-2 sm:flex">
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[#b3b3b3]">
                    {track.plays}
                  </span>
                  {track.live && (
                    <a
                      href={track.live}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-full bg-[#1ed760]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#1ed760] hover:bg-[#1ed760]/25"
                    >
                      Live
                    </a>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 text-[12px] text-[#b3b3b3]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleLike(track.id)
                    }}
                    className="opacity-0 transition duration-300 ease-bento group-hover:opacity-100"
                  >
                    <Heart
                      size={14}
                      fill={likedIds.has(track.id) ? "#1ed760" : "none"}
                      className={likedIds.has(track.id) ? "text-[#1ed760]" : "text-[#b3b3b3]"}
                    />
                  </button>
                  <span className="font-mono">{track.duration}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function SearchBrowseView({
  query,
  matchedTracks,
  matchedCollections,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onOpenCollection,
  onSelectCategory,
}: {
  query: string
  matchedTracks: SpotifyTrack[]
  matchedCollections: SpotifyCollection[]
  currentTrack: SpotifyTrack
  isPlaying: boolean
  onPlayTrack: (t: SpotifyTrack) => void
  onOpenCollection: (id: string) => void
  onSelectCategory: (id: string) => void
}) {
  if (!query.trim()) {
    return (
      <div className="p-6">
        <h1 className="mb-4 text-[22px] font-bold tracking-tight">Browse all</h1>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {SPOTIFY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              style={{ backgroundColor: cat.color }}
              className="relative flex h-[142px] items-start justify-start overflow-hidden rounded-[8px] p-4 text-left transition duration-300 ease-bento hover:scale-[1.02]"
            >
              <span className="relative z-10 max-w-[72%] text-[17px] font-bold leading-snug text-white">
                {cat.title}
              </span>
              <div className="pointer-events-none absolute -right-2 -bottom-2 rotate-[25deg] shadow-xl">
                <CoverArt variant={cat.coverVariant} size="lg" className="!h-20 !w-20" />
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const topTrack = matchedTracks[0]

  return (
    <div className="p-6">
      {matchedTracks.length === 0 && matchedCollections.length === 0 ? (
        <div className="py-16 text-center">
          <FolderOpen size={36} className="mx-auto text-[#b3b3b3]" />
          <p className="mt-3 text-lg font-bold">No results found for &ldquo;{query}&rdquo;</p>
          <p className="mt-1 text-sm text-[#b3b3b3]">
            Try searching for .NET, RAG, React, Angular, Azure, or Hexaware.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {topTrack && (
            <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
              <div className="min-w-0">
                <h2 className="mb-3 text-[20px] font-bold">Top result</h2>
                <div
                  onClick={() => onPlayTrack(topTrack)}
                  className="group relative cursor-pointer rounded-[8px] bg-[#181818] p-5 transition duration-300 ease-bento hover:bg-[#282828]"
                >
                  <div className="w-24">
                    <CoverArt variant={topTrack.coverVariant} label={topTrack.coverLabel} size="lg" />
                  </div>
                  <h3 className="mt-4 truncate text-2xl font-bold">{topTrack.title}</h3>
                  <p className="mt-1 truncate text-[13px] text-[#b3b3b3]">{topTrack.artist}</p>
                  <button
                    type="button"
                    className="absolute right-5 bottom-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#1ed760] text-black opacity-0 shadow-xl transition duration-300 ease-bento group-hover:opacity-100"
                  >
                    {isPlaying && currentTrack.id === topTrack.id ? (
                      <Pause size={20} fill="currentColor" />
                    ) : (
                      <Play size={20} fill="currentColor" className="ml-0.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="min-w-0">
                <h2 className="mb-3 text-[20px] font-bold">Tracks</h2>
                <div className="space-y-1">
                  {matchedTracks.slice(0, 4).map((track) => (
                    <div
                      key={track.id}
                      onClick={() => onPlayTrack(track)}
                      className="flex h-14 min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-[4px] px-2 hover:bg-white/10"
                    >
                      <CoverArt variant={track.coverVariant} size="xs" />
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
                      <span className="shrink-0 font-mono text-[12px] text-[#b3b3b3]">
                        {track.duration}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {matchedCollections.length > 0 && (
            <div>
              <h2 className="mb-3 text-[20px] font-bold">Collections</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {matchedCollections.map((col) => (
                  <CollectionCard
                    key={col.id}
                    collection={col}
                    isPlaying={isPlaying && currentTrack.albumId === col.id}
                    onOpen={() => onOpenCollection(col.id)}
                    onPlay={() => {}}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function CategoryDetailView({
  categoryId,
  currentTrack,
  isPlaying,
  onBack,
  onPlayTrack,
}: {
  categoryId: string
  currentTrack: SpotifyTrack
  isPlaying: boolean
  onBack: () => void
  onPlayTrack: (t: SpotifyTrack) => void
}) {
  const cat = SPOTIFY_CATEGORIES.find((c) => c.id === categoryId)
  const tracks = ALL_TRACKS.filter((t) => t.categoryIds.includes(categoryId))

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/80"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-3xl font-black">{cat?.title ?? "Category"}</h1>
      </div>

      <div className="space-y-1">
        {tracks.map((track, idx) => (
          <div
            key={track.id}
            onClick={() => onPlayTrack(track)}
            className="flex h-14 cursor-pointer items-center gap-4 rounded-[4px] px-3 hover:bg-white/10"
          >
            <span className="w-5 text-center text-[13px] text-[#b3b3b3]">
              {isPlaying && currentTrack.id === track.id ? <EqualizerBars /> : idx + 1}
            </span>
            <CoverArt variant={track.coverVariant} size="xs" />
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
            <span className="font-mono text-[12px] text-[#b3b3b3]">{track.duration}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function SpotifyFooter({
  onOpenResume,
  onOpenContact,
}: {
  onOpenResume: () => void
  onOpenContact: () => void
}) {
  return (
    <footer className="mt-10 border-t border-white/10 px-6 pt-10 pb-12 text-[13px]">
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        <div>
          <h3 className="font-bold text-white">Portfolio</h3>
          <ul className="mt-3 space-y-2 text-[#b3b3b3]">
            <li>
              <button type="button" onClick={onOpenResume} className="hover:text-white hover:underline">
                Resume / CV
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenContact} className="hover:text-white hover:underline">
                Contact Sanjay
              </button>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white">Core Stack</h3>
          <ul className="mt-3 space-y-2 text-[#b3b3b3]">
            <li>.NET 10 &amp; C#</li>
            <li>React 19 &amp; Angular 22</li>
            <li>AI / RAG Systems</li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white">Profiles</h3>
          <ul className="mt-3 space-y-2 text-[#b3b3b3]">
            <li>
              <a
                href={SPOTIFY_STATS.profile.links.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={SPOTIFY_STATS.profile.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={SPOTIFY_STATS.profile.links.leetcode}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline"
              >
                LeetCode (200d)
              </a>
            </li>
          </ul>
        </div>
        <div className="flex items-start justify-start gap-3 sm:justify-end">
          <a
            href={SPOTIFY_STATS.profile.links.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#292929] text-white hover:bg-[#3e3e3e]"
          >
            <GithubIcon size={18} />
          </a>
          <a
            href={SPOTIFY_STATS.profile.links.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#292929] text-white hover:bg-[#3e3e3e]"
          >
            <LinkedinIcon size={18} />
          </a>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-6 text-[12px] text-[#b3b3b3]">
        © 2026 {SPOTIFY_STATS.profile.name} · Built with React 19 &amp; TypeScript
      </div>
    </footer>
  )
}
