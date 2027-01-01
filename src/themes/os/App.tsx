import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Activity,
  Award,
  Briefcase,
  Cpu,
  FolderOpen,
  Mail,
  Rocket,
  Terminal,
  User,
  Wifi,
} from "lucide-react"
import { usePortfolioConfig } from "../../data/portfolioStore"
import { OS_APPS, getAppMeta, type OsAppId } from "./data/apps"
import { OsWindow } from "./components/OsWindow"
import { ThemeBoot } from "../../components/ThemeBoot"
import { useInkTheme } from "../../ink/theme"
import {
  AboutApp,
  AwardsApp,
  CareerApp,
  ContactApp,
  FlagshipApp,
  MonitorApp,
  ProjectsApp,
  SkillsApp,
  TerminalApp,
} from "./components/OsApps"

const APP_ICONS: Record<OsAppId, React.ComponentType<{ size?: number }>> = {
  about: User,
  skills: Cpu,
  flagship: Rocket,
  projects: FolderOpen,
  career: Briefcase,
  awards: Award,
  monitor: Activity,
  contact: Mail,
  terminal: Terminal,
}

type WindowState = {
  id: OsAppId
  minimized: boolean
  maximized: boolean
  z: number
}

export function App() {
  const { config } = usePortfolioConfig()
  const firstName = config.profile.name.split(/\s+/)[0] || config.profile.name
  const isLight = useInkTheme() === "light"
  const [booted, setBooted] = useState(false)
  const constraintsRef = useRef<HTMLDivElement | null>(null)
  const [zTop, setZTop] = useState(10)
  const [windows, setWindows] = useState<WindowState[]>([
    { id: "about", minimized: false, maximized: false, z: 9 },
    { id: "flagship", minimized: false, maximized: false, z: 10 },
  ])
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  )

  useEffect(() => {
    const t = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      )
    }, 15000)
    return () => clearInterval(t)
  }, [])

  function openOrFocus(id: OsAppId) {
    const nextZ = zTop + 1
    setZTop(nextZ)
    setWindows((prev) => {
      const exists = prev.find((w) => w.id === id)
      if (exists) {
        return prev.map((w) =>
          w.id === id ? { ...w, minimized: false, z: nextZ } : w,
        )
      }
      return [...prev, { id, minimized: false, maximized: false, z: nextZ }]
    })
  }

  function focusWindow(id: OsAppId) {
    const nextZ = zTop + 1
    setZTop(nextZ)
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, z: nextZ } : w)),
    )
  }

  function closeWindow(id: OsAppId) {
    setWindows((prev) => prev.filter((w) => w.id !== id))
  }

  function minimizeWindow(id: OsAppId) {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true } : w)),
    )
  }

  function toggleMaximize(id: OsAppId) {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)),
    )
  }

  const activeWin = [...windows]
    .filter((w) => !w.minimized)
    .sort((a, b) => b.z - a.z)[0]

  return (
    <div className="relative flex h-svh w-full flex-col overflow-hidden bg-ds-void text-ds-text">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="os" onDone={() => setBooted(true)} />}
      </AnimatePresence>
      {/* OS Wallpaper (eased multi-stop radial + cobalt hue) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? "radial-gradient(circle at 20% 20%, rgba(14,165,233,0.16) 0%, rgba(14,165,233,0.05) 26%, transparent 50%), radial-gradient(circle at 80% 75%, rgba(99,102,241,0.14) 0%, rgba(99,102,241,0.04) 26%, transparent 50%), linear-gradient(135deg, #eef4fc 0%, #e7effb 45%, #dfe9f8 100%)"
            : "radial-gradient(circle at 20% 20%, rgba(56,189,248,0.16) 0%, rgba(56,189,248,0.06) 24%, transparent 48%), radial-gradient(circle at 80% 75%, rgba(129,140,248,0.16) 0%, rgba(129,140,248,0.06) 24%, transparent 48%), linear-gradient(135deg, #060914 0%, #070c1b 35%, #091024 68%, #0b142d 100%)",
        }}
      />

      {/* Top Menu Bar */}
      <header className="relative z-30 flex items-center justify-between border-b border-ds-border/70 bg-ds-surface/85 px-4 py-2 font-mono text-xs backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-bold text-cyan">{firstName}OS</span>
          <span className="hidden truncate text-ds-text-dim sm:inline">
            {activeWin ? getAppMeta(activeWin.id).title : "Desktop"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-ds-text-dim">
          <span className="hidden items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 sm:inline-flex">
            <Wifi size={12} aria-hidden="true" /> Connected
          </span>
          <span className="text-[11px]">{clock}</span>
        </div>
      </header>

      {/* Desktop Canvas */}
      <div ref={constraintsRef} className="relative flex-1 overflow-hidden">
        {/* Desktop Icons */}
        <div className="relative z-10 grid grid-cols-3 gap-2 p-3 sm:absolute sm:left-3 sm:top-3 sm:grid-flow-col sm:grid-cols-none sm:grid-rows-6 sm:gap-2 sm:p-0">
          {OS_APPS.map((app) => {
            const Icon = APP_ICONS[app.id]
            return (
              <motion.button
                key={app.id}
                drag
                dragMomentum={false}
                dragConstraints={constraintsRef}
                type="button"
                onClick={() => openOrFocus(app.id)}
                className="group flex w-full cursor-grab flex-col items-center gap-1.5 rounded-xl p-2 text-center transition-colors duration-300 ease-bento hover:bg-ds-surface/55 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:w-24"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-ds-border/80 bg-ds-surface/90 shadow-md transition-transform duration-300 ease-bento group-hover:scale-105 sm:h-10 sm:w-10"
                  style={{ color: app.accent }}
                >
                  <Icon size={20} />
                </div>
                <span className="w-full truncate font-mono text-[11px] text-ds-text">
                  {app.title}
                </span>
              </motion.button>
            )
          })}
        </div>

        {/* Open Windows */}
        <AnimatePresence>
          {windows
            .filter((w) => !w.minimized)
            .map((w) => {
              const meta = getAppMeta(w.id)
              const Icon = APP_ICONS[w.id]
              return (
                <OsWindow
                  key={w.id}
                  app={meta}
                  icon={<Icon size={13} />}
                  zIndex={w.z}
                  maximized={w.maximized}
                  constraintsRef={constraintsRef}
                  onFocus={() => focusWindow(w.id)}
                  onClose={() => closeWindow(w.id)}
                  onMinimize={() => minimizeWindow(w.id)}
                  onToggleMaximize={() => toggleMaximize(w.id)}
                >
                  {w.id === "about" && <AboutApp />}
                  {w.id === "skills" && <SkillsApp />}
                  {w.id === "flagship" && <FlagshipApp />}
                  {w.id === "projects" && <ProjectsApp />}
                  {w.id === "career" && <CareerApp />}
                  {w.id === "awards" && <AwardsApp />}
                  {w.id === "monitor" && <MonitorApp />}
                  {w.id === "contact" && <ContactApp />}
                  {w.id === "terminal" && <TerminalApp onOpenApp={openOrFocus} />}
                </OsWindow>
              )
            })}
        </AnimatePresence>
      </div>

      {/* Bottom Dock */}
      <footer className="relative z-30 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-ds-border bg-ds-surface/88 px-2.5 py-2 shadow-[var(--ds-shadow-surface)] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-1.5 sm:px-3">
          {OS_APPS.map((app) => {
            const Icon = APP_ICONS[app.id]
            const isOpen = windows.some((w) => w.id === app.id)
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => openOrFocus(app.id)}
                title={app.title}
                aria-label={`Open ${app.title}`}
                className="group relative flex h-11 w-9 shrink-0 items-center justify-center rounded-xl border border-ds-border/70 bg-ds-inset/90 transition-[transform,border-color] duration-300 ease-bento hover:-translate-y-1 hover:border-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan sm:h-10 sm:w-10"
                style={{ color: app.accent }}
              >
                <Icon size={18} />
                {isOpen && (
                  <span
                    className="absolute -bottom-1 h-1 w-1 rounded-full"
                    style={{ backgroundColor: app.accent }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </footer>
    </div>
  )
}

export default App
