import {
  BookOpen,
  Code2,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
} from "lucide-react"
import { InkThemeToggle } from "../../../ink/InkThemeToggle"
import { EPISODE_LIST, instantiateEpisode } from "../episodes"
import { useFormFluxStore } from "../store/useFormFluxStore"
import { playEpisodeChime, playKeyTick } from "../audio/soundEngine"

export function HudOverlay() {
  const episodeId = useFormFluxStore((s) => s.episodeId)
  const playing = useFormFluxStore((s) => s.playing)
  const uiTime = useFormFluxStore((s) => s.uiTime)
  const duration = useFormFluxStore((s) => s.duration)
  const activeCueIdx = useFormFluxStore((s) => s.activeCueIdx)
  const glyphCount = useFormFluxStore((s) => s.glyphCount)
  const rampMode = useFormFluxStore((s) => s.rampMode)
  const chapterOpen = useFormFluxStore((s) => s.chapterOpen)
  const codeRibbonOpen = useFormFluxStore((s) => s.codeRibbonOpen)
  const muted = useFormFluxStore((s) => s.muted)

  const setEpisode = useFormFluxStore((s) => s.setEpisode)
  const togglePlay = useFormFluxStore((s) => s.togglePlay)
  const seekTo = useFormFluxStore((s) => s.seekTo)
  const replayAssembly = useFormFluxStore((s) => s.replayAssembly)
  const cycleRampMode = useFormFluxStore((s) => s.cycleRampMode)
  const setChapterOpen = useFormFluxStore((s) => s.setChapterOpen)
  const toggleCodeRibbon = useFormFluxStore((s) => s.toggleCodeRibbon)
  const setClassicView = useFormFluxStore((s) => s.setClassicView)
  const toggleMuted = useFormFluxStore((s) => s.toggleMuted)

  const ep = instantiateEpisode(episodeId)
  const cues = ep.cues()
  const activeCue = cues[Math.min(activeCueIdx, cues.length - 1)] ?? cues[0]

  const rampLabel =
    rampMode === "auto"
      ? "SHADER: AUTO"
      : rampMode === "ramp"
        ? "RAMP: .:=+*#%@"
        : "SOURCE: CODE"

  return (
    <div className="pointer-events-none relative z-10 flex min-h-svh flex-col justify-between p-3 sm:p-5 gap-3 max-w-screen-2xl mx-auto">
      {/* Top Studio Header */}
      <header className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Studio Plaque */}
        <div className="pointer-events-auto flex min-w-0 max-w-full items-center gap-3 rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest/85 px-3.5 py-2 backdrop-blur-md dark:border-slate-700/70 dark:bg-[#070a14]/82">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold"
            style={{
              borderColor: `${ep.accentHex}70`,
              color: ep.accentHex,
              backgroundColor: `${ep.accentHex}18`,
            }}
          >
            {"//"}
          </div>
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-widest text-light-on-surface dark:text-slate-100">
                FORM//FLUX
              </span>
              <span
                className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: ep.accentHex }}
              >
                {ep.code} // {ep.title}
              </span>
            </div>
            <p className="truncate font-mono text-[11px] text-light-on-surface-variant dark:text-slate-400">
              {glyphCount > 0 ? `${glyphCount.toLocaleString()} GLYPHS` : "INITIALIZING"} ·{" "}
              {uiTime.toFixed(1)}s / {duration.toFixed(0)}s · {ep.chapter.badge}
            </p>
          </div>
        </div>

        {/* Top-Right Studio Controls */}
        <nav
          aria-label="FormFlux studio controls"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            onClick={() => {
              cycleRampMode()
              playKeyTick(muted, 2)
            }}
            title="Cycle character shader mode (Auto / Light-Ramp .:=+*#%@ / Source Code)"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest/85 px-2.5 font-mono text-[11px] text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/70 dark:bg-[#070a14]/82 dark:text-slate-200"
          >
            <Code2 size={13} style={{ color: ep.accentHex }} />
            <span>{rampLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleCodeRibbon}
            title="Toggle Live Typing Code Terminal"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest/85 px-2.5 font-mono text-[11px] text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/70 dark:bg-[#070a14]/82 dark:text-slate-200"
          >
            <Terminal size={13} />
            <span className="hidden sm:inline">{codeRibbonOpen ? "Hide Code" : "Show Code"}</span>
          </button>

          <button
            type="button"
            onClick={toggleMuted}
            title={muted ? "Enable typing SFX" : "Mute typing SFX"}
            aria-label={muted ? "Enable typing SFX" : "Mute typing SFX"}
            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest/85 text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/70 dark:bg-[#070a14]/82 dark:text-slate-200"
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <InkThemeToggle className="h-11 w-11 sm:h-9 sm:w-9 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest/85 text-light-on-surface backdrop-blur-md hover:border-current dark:border-slate-700/70 dark:bg-[#070a14]/82 dark:text-slate-200" />

          <button
            type="button"
            onClick={() => setClassicView(true)}
            title="Classic Resume View"
            aria-label="Classic Resume View"
            className="inline-flex h-11 min-w-11 sm:h-9 sm:min-w-9 justify-center items-center gap-1.5 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-lowest/85 px-2.5 font-mono text-[11px] text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/70 dark:bg-[#070a14]/82 dark:text-slate-200"
          >
            <BookOpen size={13} />
            <span className="hidden sm:inline">Classic View</span>
          </button>
        </nav>
      </header>

      {/* Center Stage Spacer (keeps 3D sculpture unobstructed and draggable) */}
      <div className="flex-1 pointer-events-none" />

      {/* Bottom Studio Console */}
      <footer className="flex flex-col gap-2.5">
        {/* Live Typing Code Ribbon + Timeline Scrubber */}
        {codeRibbonOpen && activeCue && (
          <div
            className={`pointer-events-auto w-full rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest/88 px-3.5 py-2.5 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#060911]/86 ${
              chapterOpen ? "md:mr-auto md:max-w-xl" : "mx-auto max-w-3xl"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/40 pb-2 dark:border-slate-800/80">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="inline-block h-2 w-2 rounded-full animate-pulse"
                  style={{ backgroundColor: ep.accentHex }}
                />
                <span className="truncate font-mono text-[11px] font-bold text-light-on-surface dark:text-slate-100">
                  {activeCue.fnName}
                </span>
                <span
                  className="hidden sm:inline-block rounded px-1.5 py-0.5 font-mono text-[11px]"
                  style={{ color: ep.accentHex, backgroundColor: `${ep.accentHex}18` }}
                >
                  {activeCue.status}
                </span>
              </div>

              {/* Playback & Scrubber */}
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    togglePlay()
                    playKeyTick(muted, 0)
                  }}
                  title={playing ? "Pause sculpture timeline" : "Play sculpture timeline"}
                  aria-label={playing ? "Pause sculpture timeline" : "Play sculpture timeline"}
                  className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-light-outline-variant/60 text-light-on-surface hover:border-current dark:border-slate-700 dark:text-slate-200"
                >
                  {playing ? <Pause size={11} /> : <Play size={11} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    replayAssembly()
                    playKeyTick(muted, 3)
                  }}
                  title="Replay code assembly from 0.0s"
                  aria-label="Replay code assembly"
                  className="inline-flex h-10 min-w-10 sm:h-8 sm:min-w-8 justify-center items-center gap-1 rounded-md border border-light-outline-variant/60 px-2 font-mono text-[11px] text-light-on-surface hover:border-current dark:border-slate-700 dark:text-slate-200"
                >
                  <RotateCcw size={10} />
                  <span className="hidden sm:inline">Replay</span>
                </button>
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.05}
                  value={Math.min(uiTime, duration)}
                  onChange={(e) => seekTo(parseFloat(e.target.value))}
                  aria-label="Timeline scrubber"
                  className="h-7 sm:h-2 w-24 sm:w-36 cursor-pointer accent-current"
                  style={{ color: ep.accentHex }}
                />
              </div>
            </div>

            <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-snug text-light-on-surface-variant dark:text-slate-300">
              {activeCue.codeLines.join("\n")}
            </pre>
          </div>
        )}

        {/* Episode Selector Dock + Portfolio Chapter Inspect + Global Nav */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-2">
          {/* 6 Sculptures Dock */}
          <div
            role="group"
            aria-label="FormFlux sculptures"
            className="pointer-events-auto flex w-full lg:w-auto items-center gap-1.5 overflow-x-auto rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest/90 p-1.5 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#070a14]/88"
          >
            {EPISODE_LIST.map((item, idx) => {
              const active = item.id === episodeId
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setEpisode(item.id)
                    playEpisodeChime(muted, 392 + idx * 44)
                  }}
                  style={
                    active
                      ? {
                          borderColor: `${item.accentHex}90`,
                          backgroundColor: `${item.accentHex}1c`,
                        }
                      : undefined
                  }
                  className={`flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition duration-300 ease-bento ${
                    active
                      ? "text-light-on-surface dark:text-white"
                      : "border-transparent text-light-on-surface-variant hover:border-light-outline-variant/70 hover:text-light-on-surface dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: item.accentHex,
                      boxShadow: active ? `0 0 8px ${item.accentHex}` : undefined,
                    }}
                  />
                  <div className="leading-tight">
                    <div className="font-mono text-[11px] font-bold">
                      {item.code} {item.title}
                    </div>
                    <div className="font-mono text-[11px] opacity-75">{item.chapterTitle}</div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Inspect Chapter + Ctrl+K + Switch Version */}
          <div className="pointer-events-auto flex w-full lg:w-auto items-center justify-between lg:justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setChapterOpen(!chapterOpen)
                playKeyTick(muted, 1)
              }}
              style={{
                borderColor: `${ep.accentHex}90`,
                backgroundColor: `${ep.accentHex}24`,
                color: ep.accentHex,
              }}
              className="inline-flex h-11 sm:h-9 min-w-0 flex-1 lg:flex-initial items-center justify-center gap-2 rounded-xl border px-3.5 font-mono text-xs font-bold backdrop-blur-md transition duration-300 ease-bento hover:brightness-110"
            >
              <Eye size={14} className="shrink-0" />
              <span className="truncate">{chapterOpen ? "Hide Data" : `Inspect ${ep.chapter.title.split("—")[0].trim()}`}</span>
              <Sparkles size={12} className="shrink-0" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-command-palette"))}
                title="Command Palette (Ctrl+K)"
                aria-label="Search portfolio"
                className="inline-flex h-11 min-w-11 sm:h-9 sm:min-w-0 items-center justify-center gap-1.5 rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest/90 px-3 font-mono text-[11px] text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/80 dark:bg-[#070a14]/88 dark:text-slate-200"
              >
                <Search size={12} />
                <span className="hidden sm:inline">Ctrl+K</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("switch-portfolio-theme", { detail: null }))
                }
                title="Switch portfolio version"
                aria-label="Switch portfolio version"
                className="inline-flex h-11 min-w-11 sm:h-9 sm:min-w-0 items-center justify-center gap-1.5 rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest/90 px-3 font-mono text-[11px] text-light-on-surface backdrop-blur-md transition duration-300 ease-bento hover:border-current dark:border-slate-700/80 dark:bg-[#070a14]/88 dark:text-slate-200"
              >
                <Layers size={13} />
                <span className="hidden sm:inline">Switch Version</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
