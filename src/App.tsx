import { useEffect, useState } from "react"
import { PORTFOLIO_NODES } from "./data/zodiac"
import { useVaultStore } from "./store/useVaultStore"
import { ZodiacScene } from "./three/ZodiacScene"
import { HudOverlay } from "./components/HudOverlay"
import { ScrollModal } from "./components/ScrollModal"
import { ClassicView } from "./components/ClassicView"
import { InkCanvasHost } from "./ink/InkThemeToggle"

export function App() {
  const classicView = useVaultStore((s) => s.classicView)
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  )

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const onChange = () => setIsMobile(mq.matches)
    onChange()
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  // Keyboard ring navigation: Left/Right arrows + Enter
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return

      const state = useVaultStore.getState()
      if (state.classicView || state.activeId) return

      if (e.key === "ArrowRight") {
        e.preventDefault()
        state.stepFocus(1)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        state.stepFocus(-1)
      } else if (e.key === "Enter") {
        e.preventDefault()
        const spec = PORTFOLIO_NODES[state.focusedIndex]
        if (spec) state.openSection(spec.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-zodiac" />
      {classicView ? (
        <ClassicView />
      ) : (
        <main className="relative h-svh w-full overflow-hidden bg-ink-void text-ink-text">
          <div className="h-full w-full select-none">
            <ZodiacScene isMobile={isMobile} />
          </div>
          <HudOverlay isMobile={isMobile} />
          <ScrollModal />
        </main>
      )}
    </>
  )
}

export default App
