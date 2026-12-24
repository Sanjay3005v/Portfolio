import { useEffect, useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useInkTheme } from "../../../ink/theme"

type Star = {
  id: number
  x: number
  y: number
  size: number
  opacity: number
  duration: number
  delay: number
  layer: 1 | 2 | 3
}

function seeded(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

export function StarfieldBackground() {
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const [shootingKey, setShootingKey] = useState(0)

  const stars = useMemo<Star[]>(() => {
    const list: Star[] = []
    for (let i = 0; i < 110; i++) {
      const layer = ((i % 3) + 1) as 1 | 2 | 3
      list.push({
        id: i,
        x: seeded(i + 1) * 100,
        y: seeded(i + 200) * 100,
        size: layer === 1 ? 1.1 : layer === 2 ? 1.7 : 2.3,
        opacity: layer === 1 ? 0.35 : layer === 2 ? 0.55 : 0.8,
        duration: 4 + seeded(i + 400) * 5,
        delay: seeded(i + 600) * 4,
        layer,
      })
    }
    return list
  }, [])

  useEffect(() => {
    if (reduced) return
    function onMove(e: MouseEvent) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      setPointer({ x: nx, y: ny })
    }
    window.addEventListener("mousemove", onMove, { passive: true })
    return () => window.removeEventListener("mousemove", onMove)
  }, [reduced])

  useEffect(() => {
    if (reduced) return
    const interval = setInterval(() => {
      setShootingKey((k) => k + 1)
    }, 6500)
    return () => clearInterval(interval)
  }, [reduced])

  const layerStars = (layer: 1 | 2 | 3) => stars.filter((s) => s.layer === layer)

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-space-void">
      {/* Deep space nebula glows using compositor-friendly eased radial gradients (no heavy blur repaints) */}
      <div
        className="absolute -left-32 -top-32 h-[540px] w-[540px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(29,78,216,0.24) 0%, rgba(29,78,216,0.13) 26%, rgba(29,78,216,0.04) 52%, rgba(29,78,216,0) 74%)",
        }}
      />
      <div
        className="absolute -bottom-40 right-1/4 h-[580px] w-[580px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(124,58,237,0.20) 0%, rgba(124,58,237,0.10) 28%, rgba(124,58,237,0.03) 54%, rgba(124,58,237,0) 74%)",
        }}
      />
      <div
        className="absolute right-[-120px] top-1/4 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(13,148,136,0.20) 0%, rgba(13,148,136,0.10) 28%, rgba(13,148,136,0.03) 54%, rgba(13,148,136,0) 74%)",
        }}
      />

      {/* Parallax star layers */}
      {([1, 2, 3] as const).map((layer) => {
        const factor = layer * 6
        return (
          <div
            key={layer}
            className="ds-fade-group absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: reduced
                ? undefined
                : `translate3d(${-pointer.x * factor}px, ${-pointer.y * factor}px, 0)`,
            }}
          >
            {layerStars(layer).map((star) => (
              <span
                key={star.id}
                className={`absolute rounded-full ${isLight ? "bg-cyan/45" : "bg-slate-100"}`}
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  opacity: star.opacity,
                }}
              />
            ))}
          </div>
        )
      })}

      {/* Occasional shooting star */}
      {!reduced && shootingKey > 0 && (
        <motion.div
          key={shootingKey}
          initial={{ x: "15vw", y: "12svh", opacity: 0 }}
          animate={{ x: "82vw", y: "48svh", opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.15, ease: "easeOut" }}
          className="absolute h-[2px] w-28 -rotate-[24deg] rounded-full shadow-[0_0_10px_#38bdf8]"
          style={{
            background:
              "linear-gradient(90deg, rgba(103,232,249,0) 0%, rgba(103,232,249,0.22) 30%, rgba(103,232,249,0.75) 68%, #ffffff 100%)",
          }}
        />
      )}

      {/* Subtle eased vignette */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: isLight
            ? "radial-gradient(circle at center, rgba(238,244,252,0) 45%, rgba(184,205,232,0.55) 100%)"
            : "radial-gradient(circle at center, rgba(5,9,21,0) 40%, rgba(5,9,21,0.35) 68%, rgba(5,9,21,0.82) 100%)",
        }}
      />
    </div>
  )
}
