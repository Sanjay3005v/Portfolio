import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { useReducedMotion } from "framer-motion"
import { RotateCcw } from "lucide-react"
import { useSvgNodeDrag } from "../../../hooks/useSvgDrag"
import {
  STAR_NODES,
  STAR_ROUTES,
  type SectorId,
  type StarNode,
} from "../data/starChart"

type Props = {
  activeId: SectorId
  onSelect: (id: SectorId) => void
  onTravelEnd?: () => void
}

type TrailDot = {
  id: number
  x: number
  y: number
}

const LANDSCAPE = { w: 1000, h: 600 }
const PORTRAIT = { w: 600, h: 1000 }
const PORTRAIT_BELOW_PX = 640

function quadBezier(t: number, p0: number, p1: number, p2: number) {
  const u = 1 - t
  return u * u * p0 + 2 * u * t * p1 + t * t * p2
}

function quadTangent(t: number, p0: number, p1: number, p2: number) {
  return 2 * (1 - t) * (p1 - p0) + 2 * t * (p2 - p1)
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

// In portrait the chart is drawn transposed (data x runs down the screen), so pointer
// axes are swapped before they reach the drag hook, which works in data space.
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

function findStarChain(from: SectorId, to: SectorId): SectorId[] {
  if (from === to) return [from]
  const adj = new Map<SectorId, SectorId[]>()
  for (const r of STAR_ROUTES) {
    adj.set(r.from, [...(adj.get(r.from) ?? []), r.to])
    adj.set(r.to, [...(adj.get(r.to) ?? []), r.from])
  }
  const queue: SectorId[][] = [[from]]
  const seen = new Set<SectorId>([from])
  while (queue.length > 0) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of adj.get(last) ?? []) {
      if (next === to) return [...path, next]
      if (!seen.has(next)) {
        seen.add(next)
        queue.push([...path, next])
      }
    }
  }
  return [from, to]
}

export function StarChartMap({ activeId, onSelect, onTravelEnd }: Props) {
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const onTravelEndRef = useRef(onTravelEnd)
  useEffect(() => {
    onTravelEndRef.current = onTravelEnd
  }, [onTravelEnd])
  const {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(STAR_NODES, svgRef, { minX: 60, maxX: 940, minY: 60, maxY: 530 })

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
  const nameSize = clamp(12 / scale, 12.5, 22)
  const metaSize = clamp(11 / scale, 10, 19)
  const px = (x: number, y: number) => (portrait ? y : x)
  const py = (x: number, y: number) => (portrait ? x : y)

  const getCurrentNode = (id: SectorId) => nodes.find((n) => n.id === id) ?? nodes[0]
  const nodesRef = useRef(nodes)
  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const [hoveredId, setHoveredId] = useState<SectorId | null>(null)
  const [ship, setShip] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null)
  const [trail, setTrail] = useState<TrailDot[]>([])
  const prevIdRef = useRef<SectorId>(activeId)
  const trailCounter = useRef(0)

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId

    if (reduced) {
      onTravelEndRef.current?.()
      return
    }

    const latest = nodesRef.current
    const getLatest = (id: SectorId) => latest.find((n) => n.id === id) ?? latest[0]
    const chain = findStarChain(prevId, activeId)
    const waypoints = chain.map((id) => getLatest(id)).filter((n): n is StarNode => Boolean(n))
    const segments = waypoints.slice(0, -1).map((from, i) => {
      const to = waypoints[i + 1]
      const mx = (from.x + to.x) / 2
      const my = (from.y + to.y) / 2
      return {
        from,
        to,
        cx: mx - (to.y - from.y) * 0.16,
        cy: my + (to.x - from.x) * 0.16,
      }
    })
    if (segments.length === 0) {
      onTravelEndRef.current?.()
      return
    }

    const duration = Math.min(1500, Math.max(550, segments.length * 420))
    let start: number | null = null
    let rafId = 0
    let trailTimer = 0

    function tick(now: number) {
      if (start === null) start = now
      const raw = clamp((now - start) / duration, 0, 1)
      const scaled = raw * segments.length
      const segIdx = clamp(Math.floor(scaled), 0, segments.length - 1)
      const seg = segments[segIdx]
      if (!seg) {
        setShip(null)
        onTravelEndRef.current?.()
        return
      }
      const t = easeInOutCubic(clamp(scaled - segIdx, 0, 1))

      const x = quadBezier(t, seg.from.x, seg.cx, seg.to.x)
      const y = quadBezier(t, seg.from.y, seg.cy, seg.to.y)
      const dx = quadTangent(t, seg.from.x, seg.cx, seg.to.x)
      const dy = quadTangent(t, seg.from.y, seg.cy, seg.to.y)

      if (raw < 1) {
        setShip({ x, y, dx, dy })
        trailCounter.current += 1
        const dotId = trailCounter.current
        setTrail((prev) => [...prev.slice(-16), { id: dotId, x, y }])
        rafId = requestAnimationFrame(tick)
      } else {
        setShip(null)
        trailTimer = window.setTimeout(() => setTrail([]), 260)
        onTravelEndRef.current?.()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(trailTimer)
    }
  }, [activeId, reduced])

  const activeNode = getCurrentNode(activeId)
  const shipScreen = (() => {
    if (!reduced && ship) {
      const angle = (Math.atan2(py(ship.dx, ship.dy), px(ship.dx, ship.dy)) * 180) / Math.PI
      return { x: px(ship.x, ship.y), y: py(ship.x, ship.y), angle }
    }
    return {
      x: px(activeNode.x, activeNode.y),
      y: py(activeNode.x, activeNode.y) - activeNode.radius - 14,
      angle: -45,
    }
  })()

  const handleNodeDown = (id: SectorId, e: ReactPointerEvent<SVGGElement>) =>
    onNodePointerDown(id, portrait ? swapPointerAxes(e) : e)
  const handleSvgMove = (e: ReactPointerEvent<SVGSVGElement>) =>
    onSvgPointerMove(portrait ? swapPointerAxes(e) : e)

  return (
    <div
      ref={wrapRef}
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg border border-hud-border bg-space-deep/55 backdrop-blur-sm"
    >
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan">Star chart</p>
          <p className="mt-0.5 text-xs text-text-dim">Tap a body to plot a course, drag to reposition</p>
        </div>
      </div>

      {dirty && (
        <button
          type="button"
          onClick={resetNodes}
          className="absolute right-3 top-3 z-20 inline-flex h-9 items-center gap-1.5 rounded-md border border-hud-border bg-hud-panel px-3 font-mono text-[11px] text-text-dim transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan active:translate-y-px"
        >
          <RotateCcw size={12} aria-hidden="true" />
          Reset chart
        </button>
      )}

      <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 rounded-md border border-hud-border/70 bg-hud-inset/80 px-2.5 py-1 font-mono text-[11px] text-text-dim">
        <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />
        <span className="text-teal">{activeNode.designation}</span>
        <span className="hidden sm:inline">{activeNode.coords}</span>
      </div>

      <svg
        ref={svgRef}
        onPointerMove={handleSvgMove}
        onPointerUp={() => onSvgPointerUp((id) => onSelect(id as SectorId))}
        viewBox={`0 0 ${view.w} ${view.h}`}
        className="h-full w-full touch-none select-none"
        role="img"
        aria-label="Interactive space navigation star chart"
      >
        <defs>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {STAR_NODES.map((node) => (
            <radialGradient key={`grad-${node.id}`} id={`grad-${node.id}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="35%" stopColor={node.color} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#060b1a" stopOpacity="0.98" />
            </radialGradient>
          ))}
        </defs>

        {/* Polar plotting grid with bearing ticks */}
        <g stroke="var(--color-hud-border)" fill="none" opacity="0.6">
          {[110, 220, 340].map((r) => (
            <circle key={r} cx={view.w / 2} cy={view.h / 2} r={r} strokeWidth="0.8" strokeDasharray="2 6" />
          ))}
          <line x1={view.w / 2} y1={24} x2={view.w / 2} y2={view.h - 24} strokeWidth="0.6" />
          <line x1={24} y1={view.h / 2} x2={view.w - 24} y2={view.h / 2} strokeWidth="0.6" />
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2
            const r0 = 340
            const r1 = i % 3 === 0 ? 352 : 346
            return (
              <line
                key={i}
                x1={view.w / 2 + Math.cos(a) * r0}
                y1={view.h / 2 + Math.sin(a) * r0}
                x2={view.w / 2 + Math.cos(a) * r1}
                y2={view.h / 2 + Math.sin(a) * r1}
                strokeWidth="1"
              />
            )
          })}
        </g>

        {/* Travel routes */}
        <g fill="none">
          {STAR_ROUTES.map((route) => {
            const from = getCurrentNode(route.from)
            const to = getCurrentNode(route.to)
            const mx = (from.x + to.x) / 2
            const my = (from.y + to.y) / 2
            const cx = mx - (to.y - from.y) * 0.16
            const cy = my + (to.x - from.x) * 0.16
            const isConnected =
              route.from === activeId ||
              route.to === activeId ||
              route.from === hoveredId ||
              route.to === hoveredId

            return (
              <path
                key={`${route.from}-${route.to}`}
                d={`M ${px(from.x, from.y)} ${py(from.x, from.y)} Q ${px(cx, cy)} ${py(cx, cy)} ${px(to.x, to.y)} ${py(to.x, to.y)}`}
                stroke={isConnected ? "#38bdf8" : "var(--color-hud-border)"}
                strokeWidth={isConnected ? 1.6 : 1.1}
                strokeDasharray={isConnected ? "none" : "4 6"}
                opacity={isConnected ? 0.85 : 0.75}
                style={{ transition: "stroke 300ms cubic-bezier(0.22,1,0.36,1), opacity 300ms cubic-bezier(0.22,1,0.36,1)" }}
              />
            )
          })}
        </g>

        {/* Thruster trail */}
        <g>
          {trail.map((dot, idx) => {
            const ratio = (idx + 1) / trail.length
            return (
              <circle
                key={dot.id}
                cx={px(dot.x, dot.y)}
                cy={py(dot.x, dot.y)}
                r={1.4 + ratio * 2}
                fill="#fbbf24"
                opacity={ratio * 0.6}
              />
            )
          })}
        </g>

        {nodes.map((node) => (
          <StarNodeItem
            key={node.id}
            node={node}
            x={px(node.x, node.y)}
            y={py(node.x, node.y)}
            nameSize={nameSize}
            metaSize={metaSize}
            isActive={node.id === activeId}
            isHovered={node.id === hoveredId}
            onHover={(hover) => setHoveredId(hover ? node.id : null)}
            onPointerDown={(e) => handleNodeDown(node.id, e)}
            onClick={() => onSelect(node.id)}
          />
        ))}

        {/* Probe */}
        <g transform={`translate(${shipScreen.x}, ${shipScreen.y}) rotate(${shipScreen.angle})`}>
          <polygon points="-12,-3 -19,0 -12,3" fill="#fbbf24" opacity="0.85" />
          <polygon
            points="12,0 -8,-6 -5,0 -8,6"
            fill="#e2e8f0"
            stroke="#38bdf8"
            strokeWidth="1.4"
          />
          <circle cx="1" cy="0" r="2" fill="#38bdf8" />
        </g>
      </svg>
    </div>
  )
}

function StarNodeItem({
  node,
  x,
  y,
  nameSize,
  metaSize,
  isActive,
  isHovered,
  onHover,
  onPointerDown,
  onClick,
}: {
  node: StarNode
  x: number
  y: number
  nameSize: number
  metaSize: number
  isActive: boolean
  isHovered: boolean
  onHover: (hover: boolean) => void
  onPointerDown: (e: ReactPointerEvent<SVGGElement>) => void
  onClick: () => void
}) {
  const scale = isActive || isHovered ? 1.08 : 1
  const labelTop = node.radius + 10 + nameSize

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onPointerDown={onPointerDown}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Navigate to ${node.name}: ${node.subtitle}`}
      aria-current={isActive ? "location" : undefined}
      className="cursor-grab outline-none active:cursor-grabbing [&:focus-visible_.focus-ring]:opacity-100"
    >
      {/* Invisible hit area so small bodies stay easy to tap */}
      <circle r={node.radius + 18} fill="transparent" />

      <circle
        className="focus-ring opacity-0"
        r={node.radius + 16}
        fill="none"
        stroke="var(--ds-focus-ring)"
        strokeWidth="2"
      />

      {/* Target lock brackets */}
      {isActive && (
        <g stroke={node.color} strokeWidth="1.6" fill="none">
          {[0, 90, 180, 270].map((rot) => {
            const r = node.radius + 11
            return (
              <path
                key={rot}
                transform={`rotate(${rot})`}
                d={`M ${-r} ${-r + 8} L ${-r} ${-r} L ${-r + 8} ${-r}`}
              />
            )
          })}
        </g>
      )}

      <g
        style={{
          transform: `scale(${scale})`,
          transition: "transform 300ms cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        {node.hasRing && (
          <ellipse
            rx={node.radius + 13}
            ry={node.radius * 0.42}
            transform="rotate(-18)"
            fill="none"
            stroke={node.color}
            strokeWidth={node.kind === "belt" ? "2.2" : "1.3"}
            strokeDasharray={node.kind === "belt" ? "3 4" : "none"}
            opacity="0.65"
          />
        )}

        {node.kind === "station" ? (
          <g>
            <polygon
              points={`0,${-node.radius} ${node.radius * 0.86},${-node.radius * 0.5} ${node.radius * 0.86},${node.radius * 0.5} 0,${node.radius} ${-node.radius * 0.86},${node.radius * 0.5} ${-node.radius * 0.86},${-node.radius * 0.5}`}
              fill={`url(#grad-${node.id})`}
              stroke={node.color}
              strokeWidth="1.5"
              filter={isActive ? "url(#node-glow)" : undefined}
            />
            <circle r={node.radius * 0.35} fill="#060b1a" stroke={node.color} strokeWidth="1.2" />
          </g>
        ) : node.kind === "beacon" ? (
          <g>
            <circle
              r={node.radius + 7}
              fill="none"
              stroke={node.color}
              strokeWidth="1"
              opacity="0.5"
              className="planet-pulse"
            />
            <circle
              r={node.radius}
              fill={`url(#grad-${node.id})`}
              stroke={node.color}
              strokeWidth="1.4"
              filter={isActive ? "url(#node-glow)" : undefined}
            />
          </g>
        ) : (
          <circle
            r={node.radius}
            fill={`url(#grad-${node.id})`}
            stroke={node.color}
            strokeWidth="1.3"
            filter={isActive ? "url(#node-glow)" : undefined}
          />
        )}

        {node.kind === "nebula" && (
          <g className="orbit-spin">
            <circle
              r={node.radius + 12}
              fill="none"
              stroke={node.color}
              strokeWidth="0.9"
              strokeDasharray="2 5"
              opacity="0.55"
            />
            <circle cx={node.radius + 12} cy={0} r="3" fill="#e2e8f0" />
          </g>
        )}
      </g>

      <text
        y={labelTop}
        textAnchor="middle"
        fill="var(--color-ds-text)"
        fontSize={nameSize}
        fontWeight={isActive ? 650 : 550}
        className="font-sans"
        style={{ paintOrder: "stroke", stroke: "var(--color-space-void)", strokeWidth: nameSize * 0.28, strokeLinejoin: "round" }}
      >
        {node.name}
      </text>
      <text
        y={labelTop + metaSize + 3}
        textAnchor="middle"
        fill={isActive ? node.color : "var(--color-ds-text-dim)"}
        fontSize={metaSize}
        letterSpacing="0.06em"
        className="font-mono"
        style={{ paintOrder: "stroke", stroke: "var(--color-space-void)", strokeWidth: metaSize * 0.28, strokeLinejoin: "round" }}
      >
        {node.designation}
      </text>
    </g>
  )
}
