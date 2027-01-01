import { useEffect, useState } from "react"
import { INFINITY_STONES } from "./data/gauntlet"
import { useGauntletStore } from "./store/useGauntletStore"
import { GauntletScene } from "./three/GauntletScene"
import { HudOverlay } from "./components/HudOverlay"
import { StoneModal } from "./components/StoneModal"
import { ClassicView } from "./components/ClassicView"
import { SnapFlashOverlay } from "./components/SnapFlashOverlay"
import { WebGLErrorBoundary } from "../../components/WebGLErrorBoundary"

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
      if (
        e.target instanceof Element &&
        e.target.closest("button, a, select, input, textarea, [role='dialog'], [role='menu'], [role='listbox']")
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return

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
      } else if ((e.key === "s" || e.key === "S") && !state.activeStoneId && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        state.triggerSnap()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div
      data-subtheme="gauntlet"
      className="relative min-h-svh bg-light-background text-light-on-background dark:bg-dark-background dark:text-dark-on-background font-body antialiased selection:bg-dark-primary-container selection:text-dark-on-primary-container overflow-x-hidden"
    >
      {classicView ? (
        <ClassicView />
      ) : (
        <WebGLErrorBoundary fallback={<ClassicView />}>
          <main className="relative min-h-svh w-full overflow-x-hidden">
            {/* Interactive 3D Infinity Gauntlet Canvas */}
            <div className="fixed inset-0 z-0 select-none">
              <GauntletScene isMobile={isMobile} />
            </div>

            {/* Subtle gradient scrim for top/bottom HUD readability */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-t from-light-background/80 via-transparent to-light-background/35 dark:from-dark-background/85 dark:via-transparent dark:to-dark-background/50"
            />

            <HudOverlay />
            <SnapFlashOverlay />
            <StoneModal />
          </main>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}

export default App
