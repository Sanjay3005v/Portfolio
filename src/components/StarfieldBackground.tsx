import { useEffect, useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useInkTheme } from "../ink/theme"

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
      {/* Deep space nebula glows */}
      <div
        className="absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full opacity-25 blur-[120px]"
        style={{ background: "radial-gradient(circle, #1d4ed8 0%, transparent 70%)" }}
      />
      <div
        className="absolute -bottom-40 right-1/4 h-[560px] w-[560px] rounded-full opacity-20 blur-[140px]"
        style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)" }}
      />
      <div
        className="absolute right-[-120px] top-1/4 h-[440px] w-[440px] rounded-full opacity-20 blur-[120px]"
        style={{ background: "radial-gradient(circle, #0d9488 0%, transparent 70%)" }}
      />

      {/* Parallax star layers */}
      {([1, 2, 3] as const).map((layer) => {
        const factor = layer * 6
        return (
          <div
            key={layer}
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{
              transform: reduced
                ? undefined
                : `translate3d(${-pointer.x * factor}px, ${-pointer.y * factor}px, 0)`,
            }}
          >
            {layerStars(layer).map((star) => (
              <motion.span
                key={star.id}
                className={`absolute rounded-full ${isLight ? "bg-cyan/45" : "bg-slate-100"}`}
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  opacity: star.opacity,
                }}
                animate={
                  reduced
                    ? undefined
                    : {
                        opacity: [star.opacity * 0.4, star.opacity, star.opacity * 0.4],
                      }
                }
                transition={{
                  duration: star.duration,
                  delay: star.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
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
          initial={{ x: "15vw", y: "12vh", opacity: 0 }}
          animate={{ x: "82vw", y: "48vh", opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.15, ease: "easeOut" }}
          className="absolute h-[2px] w-28 -rotate-[24deg] rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-white shadow-[0_0_10px_#38bdf8]"
        />
      )}

      {/* Subtle grid vignette */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: isLight
            ? "radial-gradient(circle at center, transparent 50%, rgba(184, 205, 232, 0.55) 100%)"
            : "radial-gradient(circle at center, transparent 45%, #02040a 100%)",
        }}
      />
    </div>
  )
}
