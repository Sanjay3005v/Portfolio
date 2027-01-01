import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { usePortfolioConfig } from "../../../data/portfolioStore"

const LINE_SPEED = 5
const LINE_PAUSE = 55

export function TerminalBoot({ onDone }: { onDone: () => void }) {
  const { config } = usePortfolioConfig()
  const handle = config.profile.name.toLowerCase().replace(/\s+/g, "_")
  const lines = [
    { prompt: "$ ", text: "whoami" },
    { prompt: "> ", text: `${handle} — ${config.profile.title.toLowerCase()}` },
    { prompt: "$ ", text: "git log --graph --all --oneline" },
    { prompt: "> ", text: "rendering commit graph..." },
  ]
  const [visibleLines, setVisibleLines] = useState<string[]>([])
  const [skipped, setSkipped] = useState(false)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (skipped) return
    let cancelled = false
    let lineIdx = 0

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setSkipped(true)
        onDoneRef.current()
      }
    }
    window.addEventListener("keydown", onKey)

    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) onDoneRef.current()
    }, 850)

    async function typeNext() {
      if (cancelled || lineIdx >= lines.length) {
        if (!cancelled) setTimeout(() => onDoneRef.current(), 120)
        return
      }
      const { prompt, text } = lines[lineIdx]
      for (let c = 0; c <= text.length; c += 3) {
        if (cancelled) return
        await new Promise((r) => setTimeout(r, LINE_SPEED))
        setVisibleLines((prev) => {
          const next = [...prev]
          next[lineIdx] = prompt + text.slice(0, Math.min(text.length, c))
          return next
        })
      }
      setVisibleLines((prev) => {
        const next = [...prev]
        next[lineIdx] = prompt + text
        return next
      })
      lineIdx += 1
      await new Promise((r) => setTimeout(r, LINE_PAUSE))
      typeNext()
    }

    typeNext()
    return () => {
      cancelled = true
      clearTimeout(safetyTimeout)
      window.removeEventListener("keydown", onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipped])

  function handleSkip() {
    setSkipped(true)
    onDoneRef.current()
  }

  return (
    <AnimatePresence>
      {!skipped && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg px-4"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleSkip}
        >
          <div className="w-full max-w-xl rounded-lg border border-border bg-bg-elevated shadow-2xl">
            <div className="flex items-center gap-1.5 rounded-t-lg border-b border-border bg-bg-inset px-3 py-2">
              <span className="h-3 w-3 rounded-full bg-accent-red/80" />
              <span className="h-3 w-3 rounded-full bg-accent-yellow/80" />
              <span className="h-3 w-3 rounded-full bg-accent-green/80" />
              <span className="ml-3 text-xs text-text-dim">bash — {handle}@portfolio</span>
            </div>
            <div className="min-h-[160px] p-4 text-sm leading-relaxed sm:text-base">
              {visibleLines.map((l, i) => (
                <div key={i} className={l.startsWith("$") ? "text-accent-teal" : "text-text-dim"}>
                  {l}
                  {i === visibleLines.length - 1 && (
                    <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-accent-blue" />
                  )}
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleSkip()
            }}
            className="absolute bottom-6 min-h-11 rounded border border-border bg-bg-elevated px-4 py-2 text-xs text-text-dim underline decoration-dotted hover:text-accent-blue focus-visible:outline-2 focus-visible:outline-accent-blue"
          >
            skip [ESC] ↵
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
