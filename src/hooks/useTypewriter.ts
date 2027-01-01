import { useEffect, useState } from "react"

export function useTypewriter(text: string, speed = 18, startDelay = 0) {
  const [progress, setProgress] = useState({ target: text, count: 0 })

  useEffect(() => {
    if (text.length === 0) return
    let i = 0
    let interval: ReturnType<typeof setInterval> | undefined

    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1
        setProgress({ target: text, count: i })
        if (i >= text.length) {
          clearInterval(interval)
        }
      }, speed)
    }, startDelay)

    return () => {
      clearTimeout(start)
      if (interval !== undefined) clearInterval(interval)
    }
  }, [text, speed, startDelay])

  const count = progress.target === text ? progress.count : 0
  return {
    output: text.slice(0, count),
    done: count >= text.length,
  }
}
