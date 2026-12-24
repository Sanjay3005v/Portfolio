import { useState } from "react"
import { TerminalBoot } from "./components/TerminalBoot"
import { GitGraphMap } from "./components/GitGraphMap"
import { MobileNav } from "./components/MobileNav"
import { EasterEggTerminal } from "./components/EasterEggTerminal"
import { AnimatedBackground } from "./components/AnimatedBackground"
import { KonamiOverlay } from "./components/KonamiOverlay"
import { useKonami } from "./hooks/useKonami"
import { HeroPanel } from "./components/panels/HeroPanel"
import { SkillsPanel } from "./components/panels/SkillsPanel"
import { ProjectPanel } from "./components/panels/ProjectPanel"
import { SideProjectsPanel } from "./components/panels/SideProjectsPanel"
import { ExperiencePanel } from "./components/panels/ExperiencePanel"
import { CertificationsPanel } from "./components/panels/CertificationsPanel"
import { LiveStatsPanel } from "./components/panels/LiveStatsPanel"
import { ContactPanel } from "./components/panels/ContactPanel"
import { InkCanvasHost, InkThemeToggle } from "./ink/InkThemeToggle"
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
    <div className="relative min-h-screen bg-bg text-text">
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-git" />
      <AnimatedBackground />
      <KonamiOverlay active={konami} />
      {!booted && <TerminalBoot onDone={() => setBooted(true)} />}

      <div className="relative z-10">
        <header className="flex items-center justify-between gap-2 border-b border-border bg-bg-elevated/90 px-4 py-2.5 text-xs text-text-dim backdrop-blur sm:text-sm">
          <div className="flex-1 text-center">
            <span className="text-accent-teal">sanjay@portfolio</span>
            <span className="mx-1">:</span>
            <span className="text-accent-blue">~/career</span>
            <span className="mx-1">$</span> git log --graph --all --oneline
          </div>
          <InkThemeToggle className="h-8 w-8 shrink-0 rounded-lg border border-border bg-bg-inset text-text hover:border-accent-blue hover:text-accent-blue" />
        </header>

        <MobileNav activeId={activeId} onSelect={setActiveId} />

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 p-4 md:grid-cols-[320px_1fr] md:gap-6 md:p-8">
          <aside className="hidden md:sticky md:top-6 md:block md:h-[calc(100vh-3rem)] md:overflow-y-auto">
            <GitGraphMap activeId={activeId} onSelect={setActiveId} />
          </aside>

          <section className="min-h-[70vh] md:h-[calc(100vh-3rem)]">
            <ActivePanel />
          </section>
        </main>

        <EasterEggTerminal navigate={setActiveId} />
      </div>
    </div>
  )
}

export default App
