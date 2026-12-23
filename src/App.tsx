import { useEffect, useRef, useState } from "react"
import { AnimatePresence } from "framer-motion"
import { ZODIAC_SPECS } from "./data/zodiac"
import { useVaultStore } from "./store/useVaultStore"
import { ZodiacScene } from "./three/ZodiacScene"
import { IntroSequence } from "./components/IntroSequence"
import { ScreenEffectsOverlay } from "./components/ScreenEffectsOverlay"
import { HudOverlay } from "./components/HudOverlay"
import { ScrollModal } from "./components/ScrollModal"
import { CreditsModal } from "./components/CreditsModal"
import { ClassicView } from "./components/ClassicView"
import { playSfx } from "./utils/sound"

export function App() {
  const classicView = useVaultStore((s) => s.classicView)
  const unlocked = useVaultStore((s) => s.unlocked)
  const showIntro = useVaultStore((s) => s.showIntro)
  const triggerFinale = useVaultStore((s) => s.triggerFinale)
  const stopFinale = useVaultStore((s) => s.stopFinale)

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  )
  const finalePlayedRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const onChange = () => setIsMobile(mq.matches)
    onChange()
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  // Keyboard navigation ring: Left/Right arrows + Enter
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return

      const state = useVaultStore.getState()
      if (state.classicView || state.creditsOpen || state.showIntro) return
      if (state.activeId || state.phase !== "idle") return

      if (e.key === "ArrowRight") {
        e.preventDefault()
        state.stepFocus(1)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        state.stepFocus(-1)
      } else if (e.key === "Enter") {
        e.preventDefault()
        const spec = ZODIAC_SPECS[state.focusedIndex]
        if (spec) state.requestActivate(spec.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  // Automatically trigger the 12-Talisman Sky-Beam Finale once all 12 are unlocked
  useEffect(() => {
    if (unlocked.length === 12 && !finalePlayedRef.current) {
      finalePlayedRef.current = true
      playSfx("gong", 0.7)
      triggerFinale()
      const timer = setTimeout(() => stopFinale(), 6500)
      return () => clearTimeout(timer)
    }
  }, [unlocked.length, triggerFinale, stopFinale])

  if (classicView) {
    return <ClassicView />
  }

  return (
    <main className="relative h-svh w-full overflow-hidden bg-ink-void text-ink-text">
      <div className="h-full w-full select-none">
        <ZodiacScene isMobile={isMobile} />
      </div>
      <ScreenEffectsOverlay />
      <HudOverlay isMobile={isMobile} />
      <ScrollModal />
      <CreditsModal />

      <AnimatePresence>{showIntro && <IntroSequence />}</AnimatePresence>
    </main>
  )
}

export default App
