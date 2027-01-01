import { useEffect, useState } from "react"
import { EPISODE_LIST } from "./episodes"
import { useFormFluxStore } from "./store/useFormFluxStore"
import { FormFluxScene } from "./three/FormFluxScene"
import { HudOverlay } from "./components/HudOverlay"
import { ChapterModal } from "./components/ChapterModal"
import { ClassicView } from "./components/ClassicView"
import { WebGLErrorBoundary } from "../../components/WebGLErrorBoundary"

export function App() {
  const classicView = useFormFluxStore((s) => s.classicView)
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

  // Keyboard shortcuts: Left/Right switches sculpture, Space toggles play, R replays, Enter opens chapter
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("button, a, select, input, textarea, [role='dialog'], [role='menu'], [role='listbox']")
      ) {
        return
      }
      if (document.querySelector('[role="dialog"]')) return

      const state = useFormFluxStore.getState()
      if (state.classicView) return

      if (e.key === "ArrowRight") {
        e.preventDefault()
        const idx = EPISODE_LIST.findIndex((item) => item.id === state.episodeId)
        state.setEpisode(EPISODE_LIST[(idx + 1) % EPISODE_LIST.length].id)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        const idx = EPISODE_LIST.findIndex((item) => item.id === state.episodeId)
        state.setEpisode(EPISODE_LIST[(idx - 1 + EPISODE_LIST.length) % EPISODE_LIST.length].id)
      } else if (e.key === " " && !state.chapterOpen) {
        e.preventDefault()
        state.togglePlay()
      } else if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        state.replayAssembly()
      } else if (e.key === "Enter" && !state.chapterOpen) {
        e.preventDefault()
        state.setChapterOpen(true)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div
      data-subtheme="formflux"
      className="relative min-h-svh overflow-x-hidden bg-[#f4f1ea] text-slate-900 dark:bg-[#030408] dark:text-slate-100"
    >
      {classicView ? (
        <ClassicView />
      ) : (
        <WebGLErrorBoundary fallback={<ClassicView />}>
          <main className="relative min-h-svh w-full overflow-x-hidden">
            <div className="fixed inset-0 z-0 select-none">
              <FormFluxScene isMobile={isMobile} />
            </div>
            <HudOverlay />
            <ChapterModal />
          </main>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}

export default App
