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

const LANDSCAPE = { w: 1000, h: 560 }
const PORTRAIT = { w: 560, h: 1000 }
const PORTRAIT_BELOW_PX = 640

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

// Portrait draws the map transposed (data x runs down the screen); swapping pointer
// axes keeps the drag hook working in data space.
function swapPointerAxes<E extends ReactPointerEvent<Element>>(e: E): E {
  return new Proxy(e, {
    get(target, key) {
      if (key === "clientX") return target.clientY
      if (key === "clientY") return target.clientX
      const value = Reflect.get(target, key)
      return typeof value === "function" ? value.bind(target) : value
    },
  })
}

export function WorldMap({ activeId, visited, onSelect }: Props) {
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(WORLD_LEVELS, svgRef, { minX: 55, maxX: 945, minY: 60, maxY: 500 })

  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const portrait = size.w > 0 && size.w < PORTRAIT_BELOW_PX
  const view = portrait ? PORTRAIT : LANDSCAPE
  const scale = size.w > 0 ? Math.min(size.w / view.w, (size.h || size.w) / view.h) : 1
  // Press Start 2P reads well from ~10px on screen; keep labels at or above that.
  const codeSize = clamp(10 / scale, 10, 20)
  const nameSize = clamp(10 / scale, 9, 19)
  const px = (x: number, y: number) => (portrait ? y : x)
  const py = (x: number, y: number) => (portrait ? x : y)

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
      let y = target.y

      for (let i = 0; i < segLens.length; i++) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const local = segLens[i] ? Math.min(1, dist / segLens[i]) : 1
          x = waypoints[i].x + (waypoints[i + 1].x - waypoints[i].x) * local
          y = waypoints[i].y + (waypoints[i + 1].y - waypoints[i].y) * local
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
          setDust((prev) => [...prev.slice(-8), { id, x, y }])
        }
        rafId = requestAnimationFrame(tick)
      } else {
        setHero({ x: target.x, y: target.y, stepFrame: 0, jumping: true })
        setStageBanner(`WORLD ${target.worldCode}`)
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
  const heroData =
    !reduced && hero
      ? hero
      : { x: activeLevel.x, y: activeLevel.y, stepFrame: 0, jumping: false }
  // Hero always stands just above its tile in screen space, whatever the orientation.
  const heroLift = heroData.jumping ? 44 : 32
  const heroX = px(heroData.x, heroData.y)
  const heroY = py(heroData.x, heroData.y) - heroLift

  const handleNodeDown = (id: LevelId, e: ReactPointerEvent<SVGGElement>) =>
    onNodePointerDown(id, portrait ? swapPointerAxes(e) : e)
  const handleSvgMove = (e: ReactPointerEvent<SVGSVGElement>) =>
    onSvgPointerMove(portrait ? swapPointerAxes(e) : e)

  return (
    <div
      ref={wrapRef}
      className="pixel-box relative flex h-full w-full items-center justify-center overflow-hidden bg-arcade-panel/80"
    >
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-3">
        <div>
          <p className="font-pixel text-[11px] leading-none text-pixel-gold">WORLD MAP</p>
          <p className="mt-2 font-mono text-xs text-pixel-dim">Tap a stage to enter, drag to move it</p>
        </div>
        <p className="flex items-center gap-2 border-2 border-arcade-border bg-arcade-inset px-2 py-1.5 font-pixel text-[11px] leading-none text-pixel-cream">
          <span aria-hidden="true" className="blink-coin inline-block h-2.5 w-2.5 bg-pixel-gold" />
          {visited.size}/{nodes.length}
        </p>
      </div>

      {dirty && (
        <button
          type="button"
          onClick={resetNodes}
          className="pixel-btn absolute bottom-3 left-3 z-20 h-10 bg-arcade-inset px-3 font-pixel text-[11px] text-pixel-cyan transition-colors duration-300 ease-bento hover:border-pixel-gold hover:text-pixel-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
        >
          RESET MAP
        </button>
      )}

      {stageBanner && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-3 right-3 z-10 border-2 border-pixel-green bg-arcade-inset px-3 py-2 font-pixel text-[11px] leading-none text-pixel-green"
        >
          {stageBanner}
        </div>
      )}

      <svg
        ref={svgRef}
        onPointerMove={handleSvgMove}
        onPointerUp={() => onSvgPointerUp((id) => onSelect(id as LevelId))}
        viewBox={`0 0 ${view.w} ${view.h}`}
        className="h-full w-full touch-none select-none"
        shapeRendering="crispEdges"
        role="img"
        aria-label="8-bit world map level select"
      >
        <defs>
          {/* Checkerboard overworld tiles, two close tones so it reads as terrain, not noise */}
          <pattern id="arcade-tiles" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="var(--color-arcade-panel)" />
            <rect width="20" height="20" fill="var(--color-arcade-inset)" opacity="0.35" />
            <rect x="20" y="20" width="20" height="20" fill="var(--color-arcade-inset)" opacity="0.35" />
            <rect x="8" y="28" width="4" height="4" fill="var(--color-arcade-border)" opacity="0.35" />
            <rect x="30" y="8" width="4" height="4" fill="var(--color-arcade-border)" opacity="0.35" />
          </pattern>
        </defs>

        <rect width={view.w} height={view.h} fill="url(#arcade-tiles)" opacity="0.9" />

        {/* Road between stages: dark outline under a bright tread, like an overworld path */}
        <g fill="none" strokeLinecap="square">
          {nodes.slice(0, -1).map((lvl, idx) => {
            const next = nodes[idx + 1]
            const unlocked = visited.has(next.id) || visited.has(lvl.id)
            const x1 = px(lvl.x, lvl.y)
            const y1 = py(lvl.x, lvl.y)
            const x2 = px(next.x, next.y)
            const y2 = py(next.x, next.y)
            return (
              <g key={`${lvl.id}-${next.id}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-arcade-inset)" strokeWidth={14} />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={unlocked ? "var(--color-pixel-gold)" : "var(--color-arcade-border)"}
                  strokeWidth={6}
                  strokeDasharray={unlocked ? "12 6" : "6 10"}
                />
              </g>
            )
          })}
        </g>

        {dust.map((d, idx) => (
          <rect
            key={d.id}
            x={px(d.x, d.y) - 4}
            y={py(d.x, d.y) - 14}
            width={8}
            height={8}
            fill="var(--color-pixel-cream)"
            opacity={((idx + 1) / dust.length) * 0.6}
          />
        ))}

        {nodes.map((lvl) => (
          <LevelNode
            key={lvl.id}
            level={lvl}
            x={px(lvl.x, lvl.y)}
            y={py(lvl.x, lvl.y)}
            viewW={view.w}
            codeSize={codeSize}
            nameSize={nameSize}
            isActive={lvl.id === activeId}
            isVisited={visited.has(lvl.id)}
            onPointerDown={(e) => handleNodeDown(lvl.id, e)}
            onClick={() => onSelect(lvl.id)}
          />
        ))}

        {/* Hero sprite */}
        <g
          transform={`translate(${heroX}, ${heroY}) scale(${heroData.jumping ? "0.9, 1.15" : "1, 1"})`}
          pointerEvents="none"
        >
          <rect x="-8" y="-16" width="16" height="5" fill="#ff4757" />
          <rect x="-10" y="-11" width="20" height="3" fill="#ffd541" />
          <rect x="-7" y="-8" width="14" height="8" fill="#ffd7b5" />
          <rect x="2" y="-6" width="3" height="3" fill="#0d0f24" />
          <rect x="-8" y="0" width="16" height="10" fill="#2ee6d6" />
          <rect x="-7" y={heroData.stepFrame === 0 ? 10 : 8} width="5" height="6" fill="#3a4485" />
          <rect x="2" y={heroData.stepFrame === 1 ? 10 : 8} width="5" height="6" fill="#3a4485" />
        </g>
      </svg>
    </div>
  )
}

function LevelNode({
  level,
  x,
  y,
  viewW,
  codeSize,
  nameSize,
  isActive,
  isVisited,
  onPointerDown,
  onClick,
}: {
  level: WorldLevel
  x: number
  y: number
  viewW: number
  codeSize: number
  nameSize: number
  isActive: boolean
  isVisited: boolean
  onPointerDown: (e: ReactPointerEvent<SVGGElement>) => void
  onClick: () => void
}) {
  const size = level.isBoss ? 34 : 26
  // Pixel text is wide; pin labels to the near edge so long names never clip.
  const approxHalf = (level.name.length * nameSize) / 2
  const anchor = x - approxHalf < 8 ? "start" : x + approxHalf > viewW - 8 ? "end" : "middle"
  const labelX = anchor === "start" ? -size / 2 : anchor === "end" ? size / 2 : 0
  const textFill = isActive ? "var(--color-pixel-gold)" : isVisited ? "var(--color-pixel-cream)" : "var(--color-pixel-dim)"

  return (
    <g
      transform={`translate(${x}, ${y})`}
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
      aria-current={isActive ? "location" : undefined}
      className="cursor-grab outline-none active:cursor-grabbing [&:focus-visible_.focus-ring]:opacity-100"
    >
      <rect x={-size / 2 - 16} y={-size / 2 - 16} width={size + 32} height={size + 32} fill="transparent" />

      <rect
        className="focus-ring opacity-0"
        x={-size / 2 - 11}
        y={-size / 2 - 11}
        width={size + 22}
        height={size + 22}
        fill="none"
        stroke="var(--color-pixel-cyan)"
        strokeWidth="3"
        strokeDasharray="6 4"
      />

      {isActive && (
        <rect
          x={-(size / 2 + 7)}
          y={-(size / 2 + 7)}
          width={size + 14}
          height={size + 14}
          fill="none"
          stroke="var(--color-pixel-gold)"
          strokeWidth="3"
          className="pixel-bob"
        />
      )}

      {/* Drop shadow, then the tile itself, with a light bevel on top left */}
      <rect x={-size / 2 + 4} y={-size / 2 + 4} width={size} height={size} fill="var(--color-arcade-inset)" />
      <rect
        x={-size / 2}
        y={-size / 2}
        width={size}
        height={size}
        fill={isVisited ? level.color : "var(--color-arcade-panel)"}
        stroke={isActive ? "var(--color-pixel-gold)" : isVisited ? "var(--color-pixel-cream)" : "var(--color-arcade-border)"}
        strokeWidth="3"
      />
      <rect x={-size / 2 + 3} y={-size / 2 + 3} width={size - 6} height={3} fill="#ffffff" opacity={isVisited ? 0.35 : 0.08} />

      {isVisited ? (
        // Cleared flag
        <g>
          <rect x={-1} y={-size / 2 + 6} width={3} height={size - 12} fill="var(--color-arcade-inset)" />
          <rect x={2} y={-size / 2 + 6} width={8} height={6} fill="var(--color-arcade-inset)" />
        </g>
      ) : (
        <rect x={-size / 4} y={-size / 4} width={size / 2} height={size / 2} fill="var(--color-arcade-inset)" opacity="0.5" />
      )}

      {level.isBoss && (
        // Castle crenellations mark the boss stage
        <g fill={isVisited ? level.color : "var(--color-arcade-border)"}>
          <rect x={-size / 2} y={-size / 2 - 8} width={7} height={8} />
          <rect x={-3.5} y={-size / 2 - 8} width={7} height={8} />
          <rect x={size / 2 - 7} y={-size / 2 - 8} width={7} height={8} />
        </g>
      )}

      <g transform={`translate(${labelX}, ${size / 2 + 14 + codeSize})`}>
        <text textAnchor={anchor} fill={textFill} fontSize={codeSize} className="font-pixel">
          {level.worldCode}
        </text>
        <text
          y={nameSize + 6}
          textAnchor={anchor}
          fill={isActive ? "var(--color-pixel-gold)" : "var(--color-pixel-dim)"}
          fontSize={nameSize}
          className="font-pixel"
        >
          {level.name}
        </text>
      </g>
    </g>
  )
}
