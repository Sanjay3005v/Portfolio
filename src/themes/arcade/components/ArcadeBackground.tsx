import { useMemo } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useInkTheme } from "../../../ink/theme"

function seeded(seed: number) {
  const x = Math.sin(seed * 7919 + 104729) * 233280
  return x - Math.floor(x)
}

export function ArcadeBackground({ crtEnabled }: { crtEnabled: boolean }) {
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"

  const stars = useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => ({
        id: i,
        x: seeded(i + 1) * 100,
        y: seeded(i + 101) * 78,
        size: i % 5 === 0 ? 4 : 2,
        color:
          i % 7 === 0
            ? "var(--color-pixel-gold)"
            : i % 5 === 0
              ? "var(--color-pixel-cyan)"
              : "var(--color-pixel-cream)",
        delay: seeded(i + 301) * 3,
      })),
    [],
  )

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-arcade-bg">
      {/* Twinkling pixel stars */}
      {stars.map((s) => (
        <motion.span
          key={s.id}
          className="absolute"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.color,
          }}
          animate={
            reduced
              ? undefined
              : {
                  opacity: [0.25, 0.95, 0.25],
                }
          }
          transition={{
            duration: 2.4,
            delay: s.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}

      {/* Distant pixel mountain silhouette */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 opacity-35"
        style={{
          background: isLight
            ? "repeating-linear-gradient(90deg, #d8d0be 0px, #d8d0be 40px, #c9bfa9 40px, #c9bfa9 80px)"
            : "repeating-linear-gradient(90deg, #151938 0px, #151938 40px, #1b2048 40px, #1b2048 80px)",
          clipPath:
            "polygon(0% 100%, 0% 45%, 8% 45%, 8% 20%, 16% 20%, 16% 55%, 28% 55%, 28% 12%, 38% 12%, 38% 48%, 52% 48%, 52% 24%, 64% 24%, 64% 52%, 78% 52%, 78% 16%, 90% 16%, 90% 42%, 100% 42%, 100% 100%)",
        }}
      />

      {/* Toggleable CRT scanline + chromatic aberration vignette */}
      {crtEnabled && (
        <>
          <div className="crt-scanlines fixed inset-0 z-40" />
          <div className="crt-vignette fixed inset-0 z-40" />
        </>
      )}
    </div>
  )
}
