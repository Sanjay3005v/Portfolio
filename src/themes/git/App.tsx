import { useState } from "react"
import "./git.css"
import { TerminalBoot } from "./components/TerminalBoot"
import { GitGraphMap } from "./components/GitGraphMap"
import { MobileNav } from "./components/MobileNav"
import { EasterEggTerminal } from "./components/EasterEggTerminal"
import { AnimatedBackground } from "./components/AnimatedBackground"
import { KonamiOverlay } from "./components/KonamiOverlay"
import { useKonami } from "../../hooks/useKonami"
import { HeroPanel } from "./components/panels/HeroPanel"
import { SkillsPanel } from "./components/panels/SkillsPanel"
import { ProjectPanel } from "./components/panels/ProjectPanel"
import { SideProjectsPanel } from "./components/panels/SideProjectsPanel"
import { ExperiencePanel } from "./components/panels/ExperiencePanel"
import { CertificationsPanel } from "./components/panels/CertificationsPanel"
import { LiveStatsPanel } from "./components/panels/LiveStatsPanel"
import { ContactPanel } from "./components/panels/ContactPanel"
import type { NodeId } from "./data/graph"

const PANELS: Record<NodeId, React.ComponentType> = {
  hero: HeroPanel,
  skills: SkillsPanel,
  project: ProjectPanel,
  sideprojects: SideProjectsPanel,
  experience: ExperiencePanel,
  certifications: CertificationsPanel,
  livestats: LiveStatsPanel,
  contact: ContactPanel,
}

function App() {
  const [booted, setBooted] = useState(false)
  const [activeId, setActiveId] = useState<NodeId>("hero")
  const konami = useKonami()

  const ActivePanel = PANELS[activeId]

  return (
    <div className="relative min-h-svh bg-bg">
      <AnimatedBackground />
      <KonamiOverlay active={konami} />
      {!booted && <TerminalBoot onDone={() => setBooted(true)} />}

      <div className="relative z-10">
        <header className="truncate border-b border-border bg-bg-elevated px-4 py-2.5 text-center text-xs text-text-dim sm:text-sm">
          <span className="text-accent-teal">sanjay@portfolio</span>
          <span className="mx-1">:</span>
          <span className="text-accent-blue">~/career</span>
          <span className="mx-1">$</span> git log --graph --all --oneline
        </header>

        <MobileNav activeId={activeId} onSelect={setActiveId} />

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-4 pb-32 md:grid-cols-[320px_1fr] md:gap-6 md:p-8">
          <aside className="hidden md:sticky md:top-6 md:block md:h-[calc(100svh-3rem)] md:overflow-y-auto">
            <GitGraphMap activeId={activeId} onSelect={setActiveId} />
          </aside>

          <section className="min-h-[70svh] md:h-[calc(100svh-3rem)]">
            <ActivePanel />
          </section>
        </main>

        <EasterEggTerminal navigate={setActiveId} />
      </div>
    </div>
  )
}

export default App
