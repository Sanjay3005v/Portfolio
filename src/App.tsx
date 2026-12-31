import { Suspense, lazy, useEffect, useState } from "react"
import "./data/portfolioStore"
import { DEFAULT_LANDING_THEME } from "./data/landingTheme"
import { Layers, Search } from "lucide-react"
import { VersionSelector, type ThemeId } from "./components/VersionSelector"
import { CommandPalette } from "./components/CommandPalette"
import { ResumeModal } from "./components/ResumeModal"
import { InkCanvasHost, InkThemeToggle } from "./ink/InkThemeToggle"

const GitThemeApp = lazy(() => import("./themes/git/App"))
const SpaceThemeApp = lazy(() => import("./themes/space/App"))
const ArcadeThemeApp = lazy(() => import("./themes/arcade/App"))
const OsThemeApp = lazy(() => import("./themes/os/App"))
const NeuralThemeApp = lazy(() => import("./themes/neural/App"))
const MetroThemeApp = lazy(() => import("./themes/metro/App"))
const CyberThemeApp = lazy(() => import("./themes/cyber/App"))
const NewsThemeApp = lazy(() => import("./themes/news/App"))
const YggdrasilThemeApp = lazy(() => import("./themes/yggdrasil/App"))
const BlackHoleThemeApp = lazy(() => import("./themes/blackhole/App"))
const ZodiacThemeApp = lazy(() => import("./themes/zodiac/App"))
const Ben10ThemeApp = lazy(() => import("./themes/ben10/App"))
const GauntletThemeApp = lazy(() => import("./themes/gauntlet/App"))
const FormFluxThemeApp = lazy(() => import("./themes/formflux/App"))
const SpotifyThemeApp = lazy(() => import("./themes/spotify/App"))

const VALID_THEMES = new Set<ThemeId>([
  "git",
  "space",
  "arcade",
  "os",
  "neural",
  "metro",
  "cyber",
  "news",
  "yggdrasil",
  "blackhole",
  "zodiac",
  "ben10",
  "gauntlet",
  "formflux",
  "spotify",
])

function readThemeFromUrl(): ThemeId | null {
  if (typeof window === "undefined") return DEFAULT_LANDING_THEME
  const param = new URLSearchParams(window.location.search).get("theme") as ThemeId | null
  return param && VALID_THEMES.has(param) ? param : DEFAULT_LANDING_THEME
}

function writeThemeToUrl(id: ThemeId | null) {
  if (typeof window === "undefined") return
  const url = new URL(window.location.href)
  if (id) {
    url.searchParams.set("theme", id)
  } else {
    url.searchParams.delete("theme")
  }
  const target = `${url.pathname}${url.search}${url.hash}`
  if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== target) {
    window.history.pushState({ theme: id }, "", target)
  }
}

function App() {
  const [theme, setThemeState] = useState<ThemeId | null>(readThemeFromUrl)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)

  function setTheme(next: ThemeId | null) {
    setThemeState(next)
    writeThemeToUrl(next)
  }

  useEffect(() => {
    function onSwitch(e: Event) {
      const next = (e as CustomEvent<ThemeId | null>).detail
      setThemeState(next ?? null)
      writeThemeToUrl(next ?? null)
    }
    function onOpenPalette() {
      setPaletteOpen(true)
    }
    function onPopState() {
      setThemeState(readThemeFromUrl())
    }
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener("switch-portfolio-theme", onSwitch)
    window.addEventListener("open-command-palette", onOpenPalette)
    window.addEventListener("popstate", onPopState)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("switch-portfolio-theme", onSwitch)
      window.removeEventListener("open-command-palette", onOpenPalette)
      window.removeEventListener("popstate", onPopState)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  return (
    <div className="relative min-h-svh">
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-main" />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTheme={setTheme}
        onOpenResume={() => setResumeOpen(true)}
      />
      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}

      {!theme ? (
        <VersionSelector
          onSelect={setTheme}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      ) : (
        <>
          <Suspense
            fallback={
              <div className="flex min-h-svh items-center justify-center bg-ds-void font-mono text-xs text-ds-text-dim">
                Loading portfolio experience...
              </div>
            }
          >
            {theme === "git" && <GitThemeApp />}
            {theme === "space" && <SpaceThemeApp />}
            {theme === "arcade" && <ArcadeThemeApp />}
            {theme === "os" && <OsThemeApp />}
            {theme === "neural" && <NeuralThemeApp />}
            {theme === "metro" && <MetroThemeApp />}
            {theme === "cyber" && <CyberThemeApp />}
            {theme === "news" && <NewsThemeApp />}
            {theme === "yggdrasil" && <YggdrasilThemeApp />}
            {theme === "blackhole" && <BlackHoleThemeApp />}
            {theme === "zodiac" && <ZodiacThemeApp />}
            {theme === "ben10" && <Ben10ThemeApp />}
            {theme === "gauntlet" && <GauntletThemeApp />}
            {theme === "formflux" && <FormFluxThemeApp />}
            {theme === "spotify" && <SpotifyThemeApp />}
          </Suspense>

          {theme !== "ben10" && theme !== "gauntlet" && theme !== "formflux" && theme !== "spotify" && (
            <div className="fixed bottom-16 right-4 z-50 flex items-center gap-2">
              {theme !== "zodiac" && (
                <InkThemeToggle className="h-8 w-8 rounded-full border border-ds-border bg-ds-surface/92 text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur hover:border-cyan hover:text-cyan" />
              )}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                title="Command Palette (Ctrl+K)"
                className="flex items-center gap-1.5 rounded-full border border-ds-border bg-ds-surface/92 px-3 py-1.5 font-mono text-[11px] text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur transition hover:border-violet-400 hover:text-violet-300"
              >
                <Search size={12} />
                <span className="hidden sm:inline">Ctrl+K</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme(null)}
                title="Switch portfolio version"
                className="flex items-center gap-1.5 rounded-full border border-ds-border bg-ds-surface/92 px-3 py-1.5 font-mono text-[11px] text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur transition hover:border-cyan hover:text-cyan"
              >
                <Layers size={13} />
                <span>Switch Version</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default App
