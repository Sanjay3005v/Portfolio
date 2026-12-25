import { useEffect, useState } from "react"
import { startDialHum, stopDialHum } from "./audio/omnitrixSfx"
import { useOmnitrixStore } from "./store/useOmnitrixStore"
import { OmnitrixScene } from "./three/OmnitrixScene"
import { HudOverlay } from "./components/HudOverlay"
import { AlienDataModal } from "./components/AlienDataModal"
import { ClassicView } from "./components/ClassicView"
import { TransformationFlash } from "./components/TransformationFlash"
import { InkCanvasHost } from "./ink/InkThemeToggle"

export function App() {
  const classicView = useOmnitrixStore((s) => s.classicView)
  const phase = useOmnitrixStore((s) => s.phase)
  const muted = useOmnitrixStore((s) => s.muted)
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

  // Keyboard Omnitrix controls: Space/Enter to activate or transform, Arrows to turn dial, Esc to retract
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return

      const state = useOmnitrixStore.getState()
      if (state.classicView) return

      if (e.key === "ArrowRight") {
        e.preventDefault()
        if (state.phase === "transformed") {
          state.switchTransformedAlien(1)
        } else {
          state.stepDial(1)
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        if (state.phase === "transformed") {
          state.switchTransformedAlien(-1)
        } else {
          state.stepDial(-1)
        }
      } else if (e.key === "Enter" || e.key === " ") {
        if (state.phase === "idle") {
          e.preventDefault()
          state.activateDial()
        } else if (state.phase === "selecting") {
          e.preventDefault()
          state.triggerTransform()
        }
      } else if (e.key === "Escape") {
        if (state.phase === "selecting" || state.phase === "transformed") {
          e.preventDefault()
          state.detransform(false)
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Keep continuous Omnitrix core hum playing the whole time the dial is popped up
  useEffect(() => {
    if (phase === "selecting" && !muted && !classicView) {
      startDialHum()
    } else {
      stopDialHum()
    }
    return () => stopDialHum()
  }, [phase, muted, classicView])

  return (
    <div className="relative min-h-svh bg-ink-void text-ink-text">
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-omnitrix" />
      <video
        src="/video/ben10-transform-bg.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover opacity-100"
      />
      {classicView ? (
        <div className="relative z-10">
          <ClassicView />
        </div>
      ) : (
        <main className="relative z-10 h-svh w-full overflow-hidden bg-transparent text-ink-text">
          <div className="relative h-full w-full select-none">
            <OmnitrixScene isMobile={isMobile} />
          </div>
          <HudOverlay isMobile={isMobile} />
          <TransformationFlash />
          <AlienDataModal />
        </main>
      )}
    </div>
  )
}

export default App
