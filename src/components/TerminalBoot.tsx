import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

const LINES = [
  { prompt: "$ ", text: "whoami" },
  { prompt: "> ", text: "sanjay_v — fullstack .net developer" },
  { prompt: "$ ", text: "cd ~/career && git log --graph --all --oneline" },
  { prompt: "> ", text: "rendering commit graph..." },
]

const LINE_SPEED = 28
const LINE_PAUSE = 260

export function TerminalBoot({ onDone }: { onDone: () => void }) {
  const [visibleLines, setVisibleLines] = useState<string[]>([])
  const [skipped, setSkipped] = useState(false)

  useEffect(() => {
    if (skipped) return
    let cancelled = false
    let lineIdx = 0

    async function typeNext() {
      if (cancelled || lineIdx >= LINES.length) {
        if (!cancelled) setTimeout(onDone, 500)
        return
      }
      const { prompt, text } = LINES[lineIdx]
      for (let c = 0; c <= text.length; c++) {
        if (cancelled) return
        await new Promise((r) => setTimeout(r, LINE_SPEED))
        setVisibleLines((prev) => {
          const next = [...prev]
          next[lineIdx] = prompt + text.slice(0, c)
          return next
        })
      }
      lineIdx += 1
      await new Promise((r) => setTimeout(r, LINE_PAUSE))
      typeNext()
    }

    typeNext()
    return () => {
      cancelled = true
    }
  }, [skipped, onDone])

  function handleSkip() {
    setSkipped(true)
    onDone()
  }

  return (
    <AnimatePresence>
      {!skipped && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg px-4"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={handleSkip}
        >
          <div className="w-full max-w-xl rounded-lg border border-border bg-bg-elevated shadow-2xl">
            <div className="flex items-center gap-1.5 rounded-t-lg border-b border-border bg-bg-inset px-3 py-2">
              <span className="h-3 w-3 rounded-full bg-accent-red/80" />
              <span className="h-3 w-3 rounded-full bg-accent-yellow/80" />
              <span className="h-3 w-3 rounded-full bg-accent-green/80" />
              <span className="ml-3 text-xs text-text-dim">bash — sanjay@portfolio</span>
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
            onClick={handleSkip}
            className="absolute bottom-6 text-xs text-text-dim underline decoration-dotted hover:text-accent-blue"
          >
            skip ↵
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
