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
  const navRef = useRef<HTMLElement | null>(null)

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

  useEffect(() => {
    const nav = navRef.current
    const btn = nav?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollTo({
      left: btn.offsetLeft - nav.clientWidth / 2 + btn.offsetWidth / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    })
  }, [activeId, panelOpen])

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

      <header className="relative z-20 border-b border-hud-border bg-hud-panel/80 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hud-border bg-hud-inset text-cyan">
              <Telescope size={16} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-text-dim">
                Nav console <span className="text-cyan">USS Sanjay V</span>
              </p>
              <p className="truncate text-sm font-semibold text-ds-text">
                <span className="font-mono text-xs font-normal text-text-dim">{activeNode.sector}</span>{" "}
                {activeNode.name}
                {queuedSectors.length > 0 && (
                  <span className="ml-2 font-mono text-[11px] font-normal text-amber">
                    next {getNode(queuedSectors[0]).name}
                  </span>
                )}
              </p>
            </div>
          </div>

          <nav
            ref={navRef}
            aria-label="Star chart sectors"
            className="relative order-last -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-1 overflow-x-auto px-3 py-0.5 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)] [scrollbar-width:none] sm:-mx-5 sm:w-[calc(100%+2.5rem)] sm:px-5 lg:order-none lg:mx-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:flex-wrap lg:justify-center lg:overflow-visible lg:[mask-image:none] lg:px-2 [&::-webkit-scrollbar]:hidden"
          >
            {STAR_NODES.map((node) => {
              const isActive = node.id === activeId && panelOpen
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelect(node.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md px-2.5 font-mono text-[11px] transition-colors duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan active:translate-y-px lg:h-8 ${
                    isActive
                      ? "bg-hud-inset text-ds-text"
                      : "text-text-dim hover:bg-hud-inset/60 hover:text-ds-text"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full transition-opacity duration-300 ease-bento"
                    style={{ backgroundColor: node.color, opacity: isActive ? 1 : 0.45 }}
                  />
                  {node.name}
                  {isActive && (
                    <span aria-hidden="true" className="absolute inset-x-3 bottom-1 h-px" style={{ backgroundColor: node.color }} />
                  )}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAutopilot((a) => !a)}
              aria-pressed={autopilot}
              className={`inline-flex h-11 items-center gap-2 rounded-md border px-3 font-mono text-xs transition-colors duration-300 ease-bento focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan active:translate-y-px lg:h-9 ${
                autopilot
                  ? "border-amber/60 bg-amber/10 text-amber"
                  : "border-hud-border bg-hud-inset text-text-dim hover:border-cyan hover:text-cyan"
              }`}
            >
              {autopilot ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{autopilot ? "Autopilot on" : "Tour"}</span>
            </button>

            <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text-dim xl:flex">
              <Rocket size={13} aria-hidden="true" className="text-emerald" />
              Systems nominal
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 p-3 pb-20 sm:gap-4 sm:p-5 sm:pb-20 lg:flex-row lg:items-stretch lg:pb-5">
        <div
          className={`transition-[height] duration-500 ease-bento ${
            panelOpen
              ? "h-[min(150vw,64svh)] sm:h-[48svh] lg:h-[calc(100svh-5.5rem)] lg:w-[54%]"
              : "h-[min(166vw,78svh)] w-full sm:h-[78svh]"
          }`}
        >
          <StarChartMap activeId={activeId} onSelect={handleSelect} onTravelEnd={handleTravelEnd} />
        </div>

        <AnimatePresence mode="wait">
          {panelOpen && (
            <div className="ds-fade-group h-[72svh] lg:h-[calc(100svh-5.5rem)] lg:w-[46%]">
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
