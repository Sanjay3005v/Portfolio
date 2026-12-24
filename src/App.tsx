import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Gamepad2, Monitor } from "lucide-react"
import { ArcadeBackground } from "./components/ArcadeBackground"
import { CartridgeBoot } from "./components/CartridgeBoot"
import { WorldMap } from "./components/WorldMap"
import { SecretLevelOverlay } from "./components/SecretLevelOverlay"
import { useKonami } from "./hooks/useKonami"
import { WORLD_LEVELS, getLevel, type LevelId } from "./data/worldMap"
import { StartLevelPanel } from "./components/panels/StartLevelPanel"
import { SkillTreeLevelPanel } from "./components/panels/SkillTreeLevelPanel"
import { BossLevelPanel } from "./components/panels/BossLevelPanel"
import { SideQuestsLevelPanel } from "./components/panels/SideQuestsLevelPanel"
import { GuildHallLevelPanel } from "./components/panels/GuildHallLevelPanel"
import { TrophyRoomLevelPanel } from "./components/panels/TrophyRoomLevelPanel"
import { HighScoreLevelPanel } from "./components/panels/HighScoreLevelPanel"
import { ContinueLevelPanel } from "./components/panels/ContinueLevelPanel"
import { InkCanvasHost, InkThemeToggle } from "./ink/InkThemeToggle"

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
  const secretUnlocked = useKonami()

  const activeLevel = getLevel(activeId)
  const ActivePanel = LEVEL_PANELS[activeId]

  function handleSelect(id: LevelId) {
    setActiveId(id)
    setVisited((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
    setPanelOpen(true)
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-arcade-bg text-pixel-cream">
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-arcade" />
      <ArcadeBackground crtEnabled={crtEnabled} />
      <SecretLevelOverlay active={secretUnlocked} />

      <AnimatePresence>
        {!booted && <CartridgeBoot onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Top Arcade HUD Bar */}
      <header className="relative z-20 border-b-4 border-arcade-border bg-arcade-panel/90 px-4 py-2.5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-pixel-gold bg-arcade-inset text-pixel-gold">
              <Gamepad2 size={16} />
            </div>
            <div>
              <p className="font-pixel text-[9px] text-pixel-gold">
                SANJAY-V // SCORE {String(visited.size * 1250).padStart(6, "0")}
              </p>
              <p className="mt-0.5 font-mono text-xs text-pixel-cyan">
                WORLD {activeLevel.worldCode}: {activeLevel.name}
              </p>
            </div>
          </div>

          {/* Quick-Jump World Pills */}
          <nav
            aria-label="World stages"
            className="flex flex-1 items-center gap-1.5 overflow-x-auto py-1 lg:justify-center"
          >
            {WORLD_LEVELS.map((lvl) => {
              const isActive = lvl.id === activeId && panelOpen
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleSelect(lvl.id)}
                  className={`pixel-btn shrink-0 px-2.5 py-1 font-pixel text-[8px] transition ${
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

          {/* CRT & Ink Theme Controls */}
          <div className="flex items-center gap-2">
            <InkThemeToggle className="pixel-btn h-8 w-8 bg-arcade-inset text-pixel-cream hover:border-pixel-gold hover:text-pixel-gold" />
            <button
              type="button"
              onClick={() => setCrtEnabled((v) => !v)}
              className={`pixel-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 font-pixel text-[8px] transition ${
                crtEnabled
                  ? "border-pixel-green bg-pixel-green/15 text-pixel-green"
                  : "bg-arcade-inset text-pixel-dim"
              }`}
            >
              <Monitor size={12} />
              <span>CRT {crtEnabled ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main World Map + Level Panel */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 p-3 sm:p-5 lg:flex-row lg:items-stretch">
        <div
          className={`transition-all duration-300 ${
            panelOpen ? "h-[45vh] lg:h-[calc(100vh-5.5rem)] lg:w-[54%]" : "h-[76vh] w-full"
          }`}
        >
          <WorldMap activeId={activeId} visited={visited} onSelect={handleSelect} />
        </div>

        <AnimatePresence mode="wait">
          {panelOpen && (
            <div className="h-[58vh] lg:h-[calc(100vh-5.5rem)] lg:w-[46%]">
              <ActivePanel onClose={() => setPanelOpen(false)} />
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
