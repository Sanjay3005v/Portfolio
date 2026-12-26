import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Pause, Play, Rocket, Telescope } from "lucide-react"
import { StarfieldBackground } from "./components/StarfieldBackground"
import { MissionBoot } from "./components/MissionBoot"
import { StarChartMap } from "./components/StarChartMap"
import { CommsLogTerminal } from "./components/CommsLogTerminal"
import { WarpOverlay } from "./components/WarpOverlay"
import { useKonami } from "../../hooks/useKonami"
import { STAR_NODES, getNode, type SectorId } from "./data/starChart"
import { HomeBasePanel } from "./components/panels/HomeBasePanel"
import { SkillsNebulaPanel } from "./components/panels/SkillsNebulaPanel"
import { MissionLogPanel } from "./components/panels/MissionLogPanel"
import { OutpostsPanel } from "./components/panels/OutpostsPanel"
import { StationHexawarePanel } from "./components/panels/StationHexawarePanel"
import { TrophyBeltPanel } from "./components/panels/TrophyBeltPanel"
import { CommsArrayPanel } from "./components/panels/CommsArrayPanel"
import { SignalBeaconPanel } from "./components/panels/SignalBeaconPanel"

const PANELS: Record<SectorId, React.ComponentType<{ onClose: () => void }>> = {
  home: HomeBasePanel,
  skills: SkillsNebulaPanel,
  mission: MissionLogPanel,
  outposts: OutpostsPanel,
  station: StationHexawarePanel,
  trophies: TrophyBeltPanel,
  comms: CommsArrayPanel,
  beacon: SignalBeaconPanel,
}

export function App() {
  const [booted, setBooted] = useState(false)
  const [activeId, setActiveId] = useState<SectorId>("home")
  const [queuedSectors, setQueuedSectors] = useState<SectorId[]>([])
  const [panelOpen, setPanelOpen] = useState(true)
  const [autopilot, setAutopilot] = useState(false)
  const [manualWarp, setManualWarp] = useState(false)
  const konamiWarp = useKonami()
  const travelingRef = useRef(false)
  const queueRef = useRef<SectorId[]>([])

  const activeNode = getNode(activeId)
  const ActivePanel = PANELS[activeId]

  useEffect(() => {
    if (!autopilot) return
    const timer = setInterval(() => {
      if (travelingRef.current) return
      setActiveId((curr) => {
        const idx = STAR_NODES.findIndex((n) => n.id === curr)
        travelingRef.current = true
        return STAR_NODES[(idx + 1) % STAR_NODES.length].id
      })
      setPanelOpen(true)
    }, 4500)
    return () => clearInterval(timer)
  }, [autopilot])

  const handleTravelEnd = useCallback(() => {
    travelingRef.current = false
    const next = queueRef.current.shift()
    if (next) {
      setQueuedSectors([...queueRef.current])
      travelingRef.current = true
      setActiveId(next)
      setPanelOpen(true)
    }
  }, [])

  function handleSelect(id: SectorId) {
    setAutopilot(false)
    if (travelingRef.current) {
      const lastTarget =
        queueRef.current.length > 0
          ? queueRef.current[queueRef.current.length - 1]
          : activeId
      if (id !== lastTarget) {
        queueRef.current.push(id)
        setQueuedSectors([...queueRef.current])
      }
      return
    }
    if (id !== activeId) {
      travelingRef.current = true
      setActiveId(id)
    }
    setPanelOpen(true)
  }

  function triggerWarp() {
    setManualWarp(true)
    setTimeout(() => setManualWarp(false), 3000)
  }

  return (
    <div className="relative flex min-h-svh flex-col bg-space-void text-text">
      <StarfieldBackground />
      <WarpOverlay active={konamiWarp || manualWarp} />

      <AnimatePresence>
        {!booted && <MissionBoot onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Top Mission Control HUD Bar */}
      <header className="relative z-20 border-b border-hud-border/80 bg-hud-panel/75 px-4 py-2.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan/40 bg-cyan/10 text-cyan">
              <Telescope size={16} />
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-widest text-cyan">
                USS SANJAY-V // NAV-CONSOLE
              </p>
              <p className="text-xs font-semibold text-ds-text">
                {activeNode.sector}: {activeNode.name}
                {queuedSectors.length > 0 && (
                  <span className="ml-2 font-mono text-[10px] text-amber">
                    → NEXT: {getNode(queuedSectors[0]).name}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Quick-Jump Sector Navigation */}
          <nav
            aria-label="Star chart sectors"
            className="flex flex-1 items-center gap-1.5 overflow-x-auto py-1 lg:justify-center"
          >
            {STAR_NODES.map((node) => {
              const isActive = node.id === activeId && panelOpen
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelect(node.id)}
                  className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                    isActive
                      ? "border-cyan bg-cyan/15 text-ds-text shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                      : "border-hud-border/80 bg-hud-inset/70 text-text-dim hover:border-cyan/45 hover:text-ds-text"
                  }`}
                >
                  {node.name}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAutopilot((a) => !a)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                autopilot
                  ? "border-amber bg-amber/15 text-amber"
                  : "border-hud-border bg-hud-inset/70 text-text-dim hover:border-cyan hover:text-cyan"
              }`}
            >
              {autopilot ? <Pause size={12} /> : <Play size={12} />}
              <span>{autopilot ? "AUTOPILOT ON" : "TOUR"}</span>
            </button>

            <div className="hidden items-center gap-1.5 font-mono text-[11px] text-emerald xl:flex">
              <Rocket size={13} />
              <span>NOMINAL</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Navigation Console & Docking HUD */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 p-3 sm:p-5 lg:flex-row lg:items-stretch">
        <div
          className={`transition-all duration-300 ${
            panelOpen ? "h-[46svh] lg:h-[calc(100svh-5.5rem)] lg:w-[54%]" : "h-[78svh] w-full"
          }`}
        >
          <StarChartMap activeId={activeId} onSelect={handleSelect} onTravelEnd={handleTravelEnd} />
        </div>

        <AnimatePresence mode="wait">
          {panelOpen && (
            <div className="ds-fade-group h-[58svh] lg:h-[calc(100svh-5.5rem)] lg:w-[46%]">
              <ActivePanel onClose={() => setPanelOpen(false)} />
            </div>
          )}
        </AnimatePresence>
      </main>

      <CommsLogTerminal navigate={handleSelect} onWarp={triggerWarp} />
    </div>
  )
}

export default App
