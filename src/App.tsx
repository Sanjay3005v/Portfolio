import { Suspense, lazy, useState } from "react"
import { Layers } from "lucide-react"
import { VersionSelector, type ThemeId } from "./components/VersionSelector"

const GitThemeApp = lazy(() => import("./themes/git/App"))
const SpaceThemeApp = lazy(() => import("./themes/space/App"))
const ArcadeThemeApp = lazy(() => import("./themes/arcade/App"))

function App() {
  const [theme, setTheme] = useState<ThemeId | null>(null)

  if (!theme) {
    return <VersionSelector onSelect={setTheme} />
  }

  return (
    <div className="relative min-h-screen">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#070b16] font-mono text-xs text-slate-400">
            Loading portfolio experience...
          </div>
        }
      >
        {theme === "git" && <GitThemeApp />}
        {theme === "space" && <SpaceThemeApp />}
        {theme === "arcade" && <ArcadeThemeApp />}
      </Suspense>

      <button
        type="button"
        onClick={() => setTheme(null)}
        title="Switch portfolio version"
        className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full border border-slate-600/80 bg-slate-900/90 px-3 py-1.5 font-mono text-[11px] text-slate-200 shadow-lg backdrop-blur transition hover:border-cyan hover:text-cyan"
      >
        <Layers size={13} />
        <span>Switch Version</span>
      </button>
    </div>
  )
}

export default App
