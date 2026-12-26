import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { useReducedMotion } from "framer-motion"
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

  const getCurrentNode = (id: SectorId) => nodes.find((n) => n.id === id) ?? nodes[0]
  const nodesRef = useRef(nodes)
  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const [hoveredId, setHoveredId] = useState<SectorId | null>(null)
  const [ship, setShip] = useState<{ x: number; y: number; angle: number } | null>(null)
  const [trail, setTrail] = useState<TrailDot[]>([])
  const prevIdRef = useRef<SectorId>(activeId)
  const trailCounter = useRef(0)

  useEffect(() => {
    const prevId = prevIdRef.current
    if (prevId === activeId) return
    prevIdRef.current = activeId

    if (reduced) return

    const latest = nodesRef.current
    const getLatest = (id: SectorId) => latest.find((n) => n.id === id) ?? latest[0]
    const chain = findStarChain(prevId, activeId)
    const waypoints = chain.map((id) => getLatest(id))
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
    const duration = Math.min(1500, Math.max(550, segments.length * 420))
    const start = performance.now()
    let rafId = 0

    function tick(now: number) {
      const raw = Math.min(1, (now - start) / duration)
      const scaled = raw * segments.length
      const segIdx = Math.min(segments.length - 1, Math.floor(scaled))
      const seg = segments[segIdx]
      const t = easeInOutCubic(Math.min(1, scaled - segIdx))

      const x = quadBezier(t, seg.from.x, seg.cx, seg.to.x)
      const y = quadBezier(t, seg.from.y, seg.cy, seg.to.y)
      const dx = quadTangent(t, seg.from.x, seg.cx, seg.to.x)
      const dy = quadTangent(t, seg.from.y, seg.cy, seg.to.y)
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI

      if (raw < 1) {
        setShip({ x, y, angle })
        trailCounter.current += 1
        const dotId = trailCounter.current
        setTrail((prev) => [...prev.slice(-16), { id: dotId, x, y }])
        rafId = requestAnimationFrame(tick)
      } else {
        setShip(null)
        setTimeout(() => setTrail([]), 260)
        onTravelEndRef.current?.()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [activeId, reduced])

  const activeNode = getCurrentNode(activeId)
  const displayShip =
    !reduced && ship
      ? ship
      : {
          x: activeNode.x,
          y: activeNode.y - activeNode.radius - 14,
          angle: -45,
        }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-hud-border/70 bg-space-deep/45 backdrop-blur-sm">
      {/* Corner telemetry */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[10px] tracking-widest text-cyan/80">
        CONSTELLATION NAV // CLICK OR DRAG NODES TO REARRANGE
      </div>
      {dirty && (
        <button
          type="button"
          onClick={resetNodes}
          className="absolute right-3 top-2.5 z-20 rounded border border-cyan/40 bg-hud-panel px-2 py-0.5 font-mono text-[10px] text-cyan hover:bg-cyan/15"
        >
          RESET CHART
        </button>
      )}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 font-mono text-[10px] text-text-dim">
        LOCKED: <span className="text-teal">{activeNode.designation}</span> ({activeNode.coords})
      </div>

      <svg
        ref={svgRef}
        onPointerMove={onSvgPointerMove}
        onPointerUp={() => onSvgPointerUp((id) => onSelect(id as SectorId))}
        viewBox="0 0 1000 600"
        className="h-full w-full max-h-[78svh] touch-none select-none"
        role="img"
        aria-label="Interactive space navigation star chart"
      >
        <defs>
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {STAR_NODES.map((node) => (
            <radialGradient key={`grad-${node.id}`} id={`grad-${node.id}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="35%" stopColor={node.color} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#060b1a" stopOpacity="0.98" />
            </radialGradient>
          ))}
        </defs>

        {/* Polar coordinate rings */}
        <g stroke="#1e3a5f" strokeWidth="0.7" strokeDasharray="3 6" fill="none" opacity="0.45">
          <circle cx="500" cy="300" r="110" />
          <circle cx="500" cy="300" r="220" />
          <circle cx="500" cy="300" r="340" />
          <circle cx="500" cy="300" r="460" />
          <line x1="500" y1="20" x2="500" y2="580" />
          <line x1="40" y1="300" x2="960" y2="300" />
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
                d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
                stroke={isConnected ? "#38bdf8" : "#1e3a5f"}
                strokeWidth={isConnected ? 1.8 : 1.1}
                strokeDasharray={isConnected ? "none" : "5 5"}
                opacity={isConnected ? 0.85 : 0.55}
                className="transition-all duration-300"
              />
            )
          })}
        </g>

        {/* Thruster trail particles */}
        <g>
          {trail.map((dot, idx) => {
            const ratio = (idx + 1) / trail.length
            return (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.y}
                r={1.5 + ratio * 2.4}
                fill={idx % 2 === 0 ? "#38bdf8" : "#fbbf24"}
                opacity={ratio * 0.75}
              />
            )
          })}
        </g>

        {/* Planet / Station Nodes */}
        {nodes.map((node) => {
          const isActive = node.id === activeId
          const isHovered = node.id === hoveredId
          return (
            <StarNodeItem
              key={node.id}
              node={node}
              isActive={isActive}
              isHovered={isHovered}
              onHover={(hover) => setHoveredId(hover ? node.id : null)}
              onPointerDown={(e) => onNodePointerDown(node.id, e)}
              onClick={() => onSelect(node.id)}
            />
          )
        })}

        {/* Traveling Spacecraft / Probe */}
        <g transform={`translate(${displayShip.x}, ${displayShip.y}) rotate(${displayShip.angle})`}>
          {/* Thruster glow */}
          <polygon
            points="-12,-3 -20,0 -12,3"
            fill="#fbbf24"
            opacity="0.85"
          />
          {/* Ship hull */}
          <polygon
            points="12,0 -8,-6 -5,0 -8,6"
            fill="#e2e8f0"
            stroke="#38bdf8"
            strokeWidth="1.4"
            filter="url(#node-glow)"
          />
          <circle cx="1" cy="0" r="2" fill="#38bdf8" />
        </g>
      </svg>
    </div>
  )
}

function StarNodeItem({
  node,
  isActive,
  isHovered,
  onHover,
  onPointerDown,
  onClick,
}: {
  node: StarNode
  isActive: boolean
  isHovered: boolean
  onHover: (hover: boolean) => void
  onPointerDown: (e: ReactPointerEvent<SVGGElement>) => void
  onClick: () => void
}) {
  const scale = isActive || isHovered ? 1.1 : 1

  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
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
      className="cursor-grab rounded focus-visible:outline-2 focus-visible:outline-cyan active:cursor-grabbing"
    >
      {/* Ambient aura */}
      <circle
        r={node.radius + (isActive ? 16 : isHovered ? 12 : 7)}
        fill={node.glow}
        opacity={isActive ? 0.28 : isHovered ? 0.2 : 0.08}
        className="transition-all duration-300"
      />

      {/* Active lock-on reticle */}
      {isActive && (
        <g stroke={node.color} strokeWidth="1.3" fill="none" opacity="0.9">
          <circle
            r={node.radius + 11}
            strokeDasharray="6 4"
            className="orbit-spin"
          />
        </g>
      )}

      {/* Node body by kind */}
      <g transform={`scale(${scale})`} className="transition-transform duration-200">
        {node.hasRing && (
          <ellipse
            rx={node.radius + 13}
            ry={node.radius * 0.42}
            transform="rotate(-18)"
            fill="none"
            stroke={node.color}
            strokeWidth={node.kind === "belt" ? "2.4" : "1.4"}
            strokeDasharray={node.kind === "belt" ? "3 4" : "none"}
            opacity="0.7"
          />
        )}

        {node.kind === "station" ? (
          <g>
            <polygon
              points={`0,${-node.radius} ${node.radius * 0.86},${-node.radius * 0.5} ${node.radius * 0.86},${node.radius * 0.5} 0,${node.radius} ${-node.radius * 0.86},${node.radius * 0.5} ${-node.radius * 0.86},${-node.radius * 0.5}`}
              fill={`url(#grad-${node.id})`}
              stroke={node.color}
              strokeWidth="1.6"
              filter="url(#node-glow)"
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
              opacity="0.55"
              className="planet-pulse"
            />
            <circle
              r={node.radius}
              fill={`url(#grad-${node.id})`}
              stroke={node.color}
              strokeWidth="1.5"
              filter="url(#node-glow)"
            />
          </g>
        ) : (
          <circle
            r={node.radius}
            fill={`url(#grad-${node.id})`}
            stroke={node.color}
            strokeWidth="1.3"
            filter="url(#node-glow)"
          />
        )}

        {/* Orbiting mini-satellite on Skills Nebula */}
        {node.kind === "nebula" && (
          <g className="orbit-spin">
            <circle
              r={node.radius + 12}
              fill="none"
              stroke={node.color}
              strokeWidth="0.9"
              strokeDasharray="2 5"
              opacity="0.6"
            />
            <circle cx={node.radius + 12} cy={0} r="3.2" fill="#e2e8f0" />
            <circle cx={-(node.radius + 12)} cy={0} r="2.6" fill="#38bdf8" />
          </g>
        )}
      </g>

      {/* Node Label */}
      <g transform={`translate(0, ${node.radius + 22})`}>
        <text
          textAnchor="middle"
          fill="var(--color-ds-text)"
          fontSize="12.5"
          fontWeight={isActive ? "700" : "600"}
          className="font-sans tracking-tight"
        >
          {node.name}
        </text>
        <text
          y="14"
          textAnchor="middle"
          fill={isActive ? node.color : "var(--color-ds-text-dim)"}
          fontSize="9.5"
          className="font-mono tracking-wider"
        >
          {node.designation}
        </text>
      </g>
    </g>
  )
}
