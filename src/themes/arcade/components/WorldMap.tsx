import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { useReducedMotion } from "framer-motion"
import { useSvgNodeDrag } from "../../../hooks/useSvgDrag"
import {
  WORLD_LEVELS,
  type LevelId,
  type WorldLevel,
} from "../data/worldMap"

type Props = {
  activeId: LevelId
  visited: Set<LevelId>
  onSelect: (id: LevelId) => void
}

type DustPuff = {
  id: number
  x: number
  y: number
}

export function WorldMap({ activeId, visited, onSelect }: Props) {
  const reduced = useReducedMotion()
  const svgRef = useRef<SVGSVGElement | null>(null)
  const {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(WORLD_LEVELS, svgRef, { minX: 55, maxX: 945, minY: 60, maxY: 500 })

  const getCurrentLevel = (id: LevelId) => nodes.find((l) => l.id === id) ?? nodes[0]
  const nodesRef = useRef(nodes)
  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const [hero, setHero] = useState<{
    x: number
    y: number
    stepFrame: number
    jumping: boolean
  } | null>(null)
  const [dust, setDust] = useState<DustPuff[]>([])
  const [stageBanner, setStageBanner] = useState<string | null>(null)
  const prevIdRef = useRef<LevelId>(activeId)
  const dustCounter = useRef(0)

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId

    if (reduced) return

    const latest = nodesRef.current
    const fromIdx = latest.findIndex((n) => n.id === prevId)
    const toIdx = latest.findIndex((n) => n.id === activeId)
    if (fromIdx === -1 || toIdx === -1) return

    const target = latest[toIdx]
    const stepDir = fromIdx <= toIdx ? 1 : -1
    const waypoints: WorldLevel[] = []
    for (let i = fromIdx; i !== toIdx + stepDir; i += stepDir) {
      waypoints.push(latest[i])
    }

    // Compute cumulative segment lengths along the cobblestone path
    const segLens: number[] = []
    let totalLen = 0
    for (let i = 0; i < waypoints.length - 1; i++) {
      const len = Math.hypot(waypoints[i + 1].x - waypoints[i].x, waypoints[i + 1].y - waypoints[i].y) || 1
      segLens.push(len)
      totalLen += len
    }

    const duration = Math.min(1400, Math.max(480, segLens.length * 260))
    const start = performance.now()
    let rafId = 0

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration)
      let dist = t * totalLen
      let x = target.x
      let y = target.y - 30

      for (let i = 0; i < segLens.length; i++) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const local = segLens[i] ? Math.min(1, dist / segLens[i]) : 1
          x = waypoints[i].x + (waypoints[i + 1].x - waypoints[i].x) * local
          y = waypoints[i].y + (waypoints[i + 1].y - waypoints[i].y) * local - 30
          break
        }
        dist -= segLens[i]
      }

      const stepFrame = Math.floor(t * 14) % 2

      if (t < 1) {
        setHero({ x, y, stepFrame, jumping: false })
        if (Math.floor(t * 16) > Math.floor((t - 0.03) * 16)) {
          dustCounter.current += 1
          const id = dustCounter.current
          setDust((prev) => [...prev.slice(-8), { id, x, y: y + 20 }])
        }
        rafId = requestAnimationFrame(tick)
      } else {
        setHero({ x: target.x, y: target.y - 42, stepFrame: 0, jumping: true })
        setStageBanner(`WORLD ${target.worldCode} READY!`)
        setTimeout(() => {
          setHero(null)
          setDust([])
        }, 220)
        setTimeout(() => setStageBanner(null), 1300)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeId, reduced])

  const activeLevel = getCurrentLevel(activeId)
  const displayHero =
    !reduced && hero
      ? hero
      : { x: activeLevel.x, y: activeLevel.y - 30, stepFrame: 0, jumping: false }

  return (
    <div className="pixel-box relative flex h-full w-full items-center justify-center overflow-hidden bg-arcade-panel/70">
      <div className="pointer-events-none absolute left-3 top-3 z-10 font-pixel text-[9px] text-pixel-gold">
        CLICK OR DRAG STAGES // {visited.size}/{nodes.length} CLEARED
      </div>

      {dirty && (
        <button
          type="button"
          onClick={resetNodes}
          className="pixel-btn absolute bottom-3 left-3 z-20 bg-arcade-inset px-2.5 py-1 font-pixel text-[8px] text-pixel-cyan hover:border-pixel-gold hover:text-pixel-gold"
        >
          RESET MAP
        </button>
      )}

      {stageBanner && (
        <div className="pointer-events-none absolute right-3 top-3 z-10 border-2 border-pixel-green bg-arcade-inset px-2.5 py-1 font-pixel text-[9px] text-pixel-green">
          {stageBanner}
        </div>
      )}

      <svg
        ref={svgRef}
        onPointerMove={onSvgPointerMove}
        onPointerUp={() => onSvgPointerUp((id) => onSelect(id as LevelId))}
        viewBox="0 0 1000 560"
        className="h-full w-full max-h-[76svh] touch-none select-none"
        role="img"
        aria-label="8-bit world map level select"
      >
        {/* Winding cobblestone path connecting worlds */}
        <g fill="none">
          {nodes.slice(0, -1).map((lvl, idx) => {
            const next = nodes[idx + 1]
            const unlocked = visited.has(next.id) || visited.has(lvl.id)
            return (
              <line
                key={`${lvl.id}-${next.id}`}
                x1={lvl.x}
                y1={lvl.y}
                x2={next.x}
                y2={next.y}
                stroke={unlocked ? "#ffd541" : "#3a4485"}
                strokeWidth={unlocked ? 6 : 4}
                strokeDasharray="10 10"
                opacity={unlocked ? 0.9 : 0.55}
              />
            )
          })}
        </g>

        {/* Footstep dust puffs */}
        {dust.map((d, idx) => (
          <rect
            key={d.id}
            x={d.x - 4}
            y={d.y - 4}
            width={8}
            height={8}
            fill="#f7f4e8"
            opacity={(idx + 1) / dust.length * 0.65}
          />
        ))}

        {/* Level Nodes */}
        {nodes.map((lvl) => (
          <LevelNode
            key={lvl.id}
            level={lvl}
            isActive={lvl.id === activeId}
            isVisited={visited.has(lvl.id)}
            onPointerDown={(e) => onNodePointerDown(lvl.id, e)}
            onClick={() => onSelect(lvl.id)}
          />
        ))}

        {/* 8-bit Pixel Character Sprite */}
        <g
          transform={`translate(${displayHero.x}, ${displayHero.y}) scale(${
            displayHero.jumping ? "0.9, 1.15" : "1, 1"
          })`}
        >
          {/* Hat / Helmet */}
          <rect x="-8" y="-16" width="16" height="5" fill="#ff4757" />
          <rect x="-10" y="-11" width="20" height="3" fill="#ffd541" />
          {/* Face */}
          <rect x="-7" y="-8" width="14" height="8" fill="#ffd7b5" />
          <rect x="2" y="-6" width="3" height="3" fill="#0d0f24" />
          {/* Body */}
          <rect x="-8" y="0" width="16" height="10" fill="#2ee6d6" />
          {/* Legs (2-frame walk bob) */}
          <rect
            x="-7"
            y={displayHero.stepFrame === 0 ? 10 : 8}
            width="5"
            height="6"
            fill="#3a4485"
          />
          <rect
            x="2"
            y={displayHero.stepFrame === 1 ? 10 : 8}
            width="5"
            height="6"
            fill="#3a4485"
          />
        </g>
      </svg>
    </div>
  )
}

function LevelNode({
  level,
  isActive,
  isVisited,
  onPointerDown,
  onClick,
}: {
  level: WorldLevel
  isActive: boolean
  isVisited: boolean
  onPointerDown: (e: ReactPointerEvent<SVGGElement>) => void
  onClick: () => void
}) {
  const size = level.isBoss ? 34 : 24

  return (
    <g
      transform={`translate(${level.x}, ${level.y})`}
      onPointerDown={onPointerDown}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Enter World ${level.worldCode}: ${level.name}`}
      className="cursor-grab rounded focus-visible:outline-2 focus-visible:outline-pixel-gold active:cursor-grabbing"
    >
      {/* Active pulsing halo */}
      {isActive && (
        <rect
          x={-(size / 2 + 7)}
          y={-(size / 2 + 7)}
          width={size + 14}
          height={size + 14}
          fill="none"
          stroke="#ffd541"
          strokeWidth="3"
          className="pixel-bob"
        />
      )}

      {/* Pixel Platform Node */}
      <rect
        x={-size / 2}
        y={-size / 2}
        width={size}
        height={size}
        fill={isVisited ? level.color : "var(--color-arcade-panel)"}
        stroke={isActive ? "var(--color-pixel-gold)" : isVisited ? "var(--color-pixel-cream)" : "var(--color-arcade-border)"}
        strokeWidth="3"
        opacity={isVisited || isActive ? 1 : 0.65}
      />

      {/* Inner pixel detail */}
      <rect
        x={-size / 4}
        y={-size / 4}
        width={size / 2}
        height={size / 2}
        fill="var(--color-arcade-inset)"
        opacity="0.45"
      />

      {/* World Code & Name */}
      <g transform={`translate(0, ${size / 2 + 18})`}>
        <text
          textAnchor="middle"
          fill={isActive ? "var(--color-pixel-gold)" : isVisited ? "var(--color-pixel-cream)" : "var(--color-pixel-dim)"}
          fontSize="9.5"
          className="font-pixel"
        >
          {level.worldCode}
        </text>
        <text
          y="14"
          textAnchor="middle"
          fill={isActive ? "var(--color-pixel-gold)" : "var(--color-pixel-dim)"}
          fontSize="8.5"
          className="font-pixel"
        >
          {level.name}
        </text>
      </g>
    </g>
  )
}
