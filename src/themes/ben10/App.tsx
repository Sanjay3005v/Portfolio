import { useEffect, useState } from "react"
import { startDialHum, stopDialHum } from "./audio/omnitrixSfx"
import { useOmnitrixStore } from "./store/useOmnitrixStore"
import { OmnitrixScene } from "./three/OmnitrixScene"
import { HudOverlay } from "./components/HudOverlay"
import { AlienDataModal } from "./components/AlienDataModal"
import { ClassicView } from "./components/ClassicView"
import { TransformationFlash } from "./components/TransformationFlash"
import { WebGLErrorBoundary } from "../../components/WebGLErrorBoundary"
import { useInkTheme } from "../../ink/theme"

export function App() {
  const isLight = useInkTheme() === "light"
  const classicView = useOmnitrixStore((s) => s.classicView)
  const phase = useOmnitrixStore((s) => s.phase)
  const muted = useOmnitrixStore((s) => s.muted)
  const [videoFailed, setVideoFailed] = useState(false)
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
      if (
        e.target instanceof Element &&
        e.target.closest("button, a, select, input, textarea, [role='dialog'], [role='menu'], [role='listbox']")
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return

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
    <div data-subtheme="ben10" className="relative min-h-svh bg-ink-void text-ink-text">
      {!videoFailed && !isLight ? (
        <video
          src="/video/ben10-transform-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          onError={() => setVideoFailed(true)}
          className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover opacity-100"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background: isLight
              ? "radial-gradient(circle at 50% 40%, rgba(34, 197, 94, 0.14), rgba(225, 239, 230, 0.95) 68%)"
              : "radial-gradient(circle at 50% 40%, rgba(34, 197, 94, 0.18), rgba(6, 18, 11, 0.98) 68%)",
          }}
        />
      )}
      {classicView ? (
        <div className="relative z-10">
          <ClassicView />
        </div>
      ) : (
        <WebGLErrorBoundary fallback={<div className="relative z-10"><ClassicView /></div>}>
          <main className="relative z-10 h-svh w-full overflow-hidden bg-transparent text-ink-text">
            <div className="relative h-full w-full select-none">
              <OmnitrixScene isMobile={isMobile} />
            </div>
            <HudOverlay isMobile={isMobile} />
            <TransformationFlash />
            <AlienDataModal />
          </main>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}

export default App
