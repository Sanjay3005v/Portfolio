import { useEffect, useState } from "react"
import { INFINITY_STONES } from "./data/gauntlet"
import { useGauntletStore } from "./store/useGauntletStore"
import { GauntletScene } from "./three/GauntletScene"
import { HudOverlay } from "./components/HudOverlay"
import { StoneModal } from "./components/StoneModal"
import { ClassicView } from "./components/ClassicView"
import { SnapFlashOverlay } from "./components/SnapFlashOverlay"
import { WebGLErrorBoundary } from "./components/WebGLErrorBoundary"
import { InkCanvasHost } from "./ink/InkThemeToggle"

export function App() {
  const classicView = useGauntletStore((s) => s.classicView)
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

  // Keyboard navigation across the 6 Infinity Stones + Enter to inspect + Esc to close
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return

      const state = useGauntletStore.getState()
      if (state.classicView) return

      if (e.key === "ArrowRight") {
        e.preventDefault()
        state.stepStone(1)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        state.stepStone(-1)
      } else if (e.key === "Enter" && !state.activeStoneId) {
        e.preventDefault()
        const stone = INFINITY_STONES[state.focusedIndex]
        if (stone) state.selectStone(stone.id)
      } else if (e.key === "Escape" && state.activeStoneId) {
        e.preventDefault()
        state.closeStone()
      } else if ((e.key === "s" || e.key === "S") && !state.activeStoneId) {
        e.preventDefault()
        state.triggerSnap()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-gauntlet" />
      {classicView ? (
        <ClassicView />
      ) : (
        <main className="relative h-svh w-full overflow-hidden bg-ink-void text-ink-text">
          <div className="h-full w-full select-none">
            <WebGLErrorBoundary
              fallback={<ClassicView />}
              onError={() => useGauntletStore.getState().setClassicView(true)}
            >
              <GauntletScene isMobile={isMobile} />
            </WebGLErrorBoundary>
          </div>
          <HudOverlay />
          <SnapFlashOverlay />
          <StoneModal />
        </main>
      )}
    </>
  )
}

export default App
