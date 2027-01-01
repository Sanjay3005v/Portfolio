import { useCallback, useEffect, useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Gamepad2, Monitor, Volume2, VolumeX } from "lucide-react"
import { ArcadeBackground } from "./components/ArcadeBackground"
import { CartridgeBoot } from "./components/CartridgeBoot"
import { WorldMap } from "./components/WorldMap"
import { SecretLevelOverlay } from "./components/SecretLevelOverlay"
import { useKonami } from "../../hooks/useKonami"
import { WORLD_LEVELS, getLevel, type LevelId } from "./data/worldMap"
import { playStageJump } from "./sfx"
import { StartLevelPanel } from "./components/panels/StartLevelPanel"
import { SkillTreeLevelPanel } from "./components/panels/SkillTreeLevelPanel"
import { BossLevelPanel } from "./components/panels/BossLevelPanel"
import { SideQuestsLevelPanel } from "./components/panels/SideQuestsLevelPanel"
import { GuildHallLevelPanel } from "./components/panels/GuildHallLevelPanel"
import { TrophyRoomLevelPanel } from "./components/panels/TrophyRoomLevelPanel"
import { HighScoreLevelPanel } from "./components/panels/HighScoreLevelPanel"
import { ContinueLevelPanel } from "./components/panels/ContinueLevelPanel"

const LEVEL_PANELS: Record<LevelId, React.ComponentType<{ onClose: () => void }>> = {
  start: StartLevelPanel,
  skilltree: SkillTreeLevelPanel,
  boss: BossLevelPanel,
  quests: SideQuestsLevelPanel,
  guild: GuildHallLevelPanel,
  trophies: TrophyRoomLevelPanel,
  highscore: HighScoreLevelPanel,
  continue: ContinueLevelPanel,
}

export function App() {
  const [booted, setBooted] = useState(false)
  const [activeId, setActiveId] = useState<LevelId>("start")
  const [visited, setVisited] = useState<Set<LevelId>>(() => new Set(["start"]))
  const [panelOpen, setPanelOpen] = useState(true)
  const [crtEnabled, setCrtEnabled] = useState(true)
  const [sfxEnabled, setSfxEnabled] = useState(false)
  const secretUnlocked = useKonami()

  const activeLevel = getLevel(activeId)
  const ActivePanel = LEVEL_PANELS[activeId]

  const handleSelect = useCallback(
    (id: LevelId) => {
      if (sfxEnabled) playStageJump()
      setActiveId(id)
      setVisited((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })
      setPanelOpen(true)
    },
    [sfxEnabled],
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === "d" || e.key === "D") {
        const idx = WORLD_LEVELS.findIndex((l) => l.id === activeId)
        const next = WORLD_LEVELS[(idx + 1) % WORLD_LEVELS.length].id
        handleSelect(next)
      } else if (e.key === "a" || e.key === "A") {
        const idx = WORLD_LEVELS.findIndex((l) => l.id === activeId)
        const prev = WORLD_LEVELS[(idx - 1 + WORLD_LEVELS.length) % WORLD_LEVELS.length].id
        handleSelect(prev)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeId, handleSelect])

  return (
    <div className="relative flex min-h-svh flex-col bg-arcade-bg text-pixel-cream">
      <ArcadeBackground crtEnabled={crtEnabled} />
      <SecretLevelOverlay active={secretUnlocked} />

      <AnimatePresence>
        {!booted && <CartridgeBoot onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Top Arcade HUD Bar */}
      <header className="relative z-20 border-b-4 border-arcade-border bg-arcade-panel/92 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
              <Gamepad2 size={16} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-pixel text-[10px] leading-tight text-pixel-gold">
                SANJAY-V // SCORE {String(visited.size * 1250).padStart(6, "0")}
              </p>
              <p className="mt-0.5 truncate font-mono text-xs text-pixel-cyan">
                WORLD {activeLevel.worldCode}: {activeLevel.name}
                <span className="hidden sm:inline"> (A/D TO WALK)</span>
              </p>
            </div>
          </div>

          {/* Quick-Jump World Pills */}
          <nav
            aria-label="World stages"
            className="order-last -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-1.5 overflow-x-auto px-3 py-1 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)] [scrollbar-width:none] sm:-mx-5 sm:w-[calc(100%+2.5rem)] sm:px-5 lg:order-none lg:mx-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:justify-center lg:px-3 [&::-webkit-scrollbar]:hidden"
          >
            {WORLD_LEVELS.map((lvl) => {
              const isActive = lvl.id === activeId && panelOpen
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelect(lvl.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`pixel-btn inline-flex h-11 sm:h-9 shrink-0 items-center px-3 font-pixel text-[10px] transition-[color,background-color,border-color,transform] duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold ${
                    isActive
                      ? "border-pixel-gold bg-pixel-gold/20 text-pixel-gold"
                      : "bg-arcade-inset text-pixel-dim hover:border-pixel-cyan hover:text-pixel-cyan"
                  }`}
                >
                  {lvl.worldCode}
                </button>
              )
            })}
          </nav>

          {/* CRT & SFX Toggles */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              aria-pressed={sfxEnabled}
              className={`pixel-btn inline-flex h-11 sm:h-9 items-center gap-1.5 px-2.5 font-pixel text-[10px] transition-[color,background-color,border-color,transform] duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold ${
                sfxEnabled
                  ? "border-pixel-gold bg-pixel-gold/15 text-pixel-gold"
                  : "bg-arcade-inset text-pixel-dim hover:text-pixel-cream"
              }`}
            >
              {sfxEnabled ? <Volume2 size={13} aria-hidden="true" /> : <VolumeX size={13} aria-hidden="true" />}
              <span>SFX {sfxEnabled ? "ON" : "OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCrtEnabled((v) => !v)}
              aria-pressed={crtEnabled}
              className={`pixel-btn inline-flex h-11 sm:h-9 items-center gap-1.5 px-2.5 font-pixel text-[10px] transition-[color,background-color,border-color,transform] duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold ${
                crtEnabled
                  ? "border-pixel-green bg-pixel-green/15 text-pixel-green"
                  : "bg-arcade-inset text-pixel-dim hover:text-pixel-cream"
              }`}
            >
              <Monitor size={13} aria-hidden="true" />
              <span>CRT {crtEnabled ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main World Map + Level Panel */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 p-3 pb-24 sm:gap-4 sm:p-5 sm:pb-24 lg:flex-row lg:items-stretch lg:pb-5">
        <div
          className={`transition-[height] duration-500 ease-bento ${
            panelOpen
              ? "h-[min(125vw,50svh)] sm:h-[46svh] lg:h-[calc(100svh-5.5rem)] lg:w-[54%]"
              : "h-[min(155vw,76svh)] w-full sm:h-[76svh]"
          }`}
        >
          <WorldMap activeId={activeId} visited={visited} onSelect={handleSelect} />
        </div>

        <AnimatePresence mode="wait">
          {panelOpen && (
            <div className="ds-fade-group h-[64svh] lg:h-[calc(100svh-5.5rem)] lg:w-[46%]">
              <ActivePanel onClose={() => setPanelOpen(false)} />
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
