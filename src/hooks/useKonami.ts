import { useEffect, useRef, useState } from "react"

const SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
]

export function useKonami() {
  const [active, setActive] = useState(false)
  const progress = useRef(0)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const expected = SEQUENCE[progress.current]
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === expected) {
        progress.current += 1
        if (progress.current === SEQUENCE.length) {
          progress.current = 0
          setActive(true)
          setTimeout(() => setActive(false), 3200)
        }
      } else {
        progress.current = key === SEQUENCE[0] ? 1 : 0
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return active
}
