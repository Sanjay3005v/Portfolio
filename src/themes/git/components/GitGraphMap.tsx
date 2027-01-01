import { useEffect, useMemo, useRef } from "react"
import { animate, motion, useMotionValue } from "framer-motion"
import { useSvgNodeDrag } from "../../../hooks/useSvgDrag"
import { graphHeight, graphNodes, graphWidth, nodeIndex, type NodeId } from "../data/graph"

function edgePath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const midY = (a.y + b.y) / 2
  return `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`
}

const SIZE_R: Record<string, number> = { sm: 6, md: 8, lg: 11 }

export function GitGraphMap({
  activeId,
  onSelect,
}: {
  activeId: NodeId
  onSelect: (id: NodeId) => void
}) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  } = useSvgNodeDrag(graphNodes, svgRef, {
    minX: 25,
    maxX: graphWidth - 25,
    minY: 25,
    maxY: graphHeight - 35,
  })

  const cx = useMotionValue(nodes[0].x)
  const cy = useMotionValue(nodes[0].y)
  const prevIndex = useRef(0)
  const nodesRef = useRef(nodes)
  useEffect(() => {
    nodesRef.current = nodes
  }, [nodes])

  const edges = useMemo(
    () =>
      nodes.slice(1).map((n, i) => ({
        from: nodes[i],
        to: n,
        d: edgePath(nodes[i], n),
      })),
    [nodes],
  )

  useEffect(() => {
    const targetIndex = nodeIndex[activeId]
    const from = prevIndex.current
    const latest = nodesRef.current
    if (from === targetIndex) {
      cx.set(latest[targetIndex].x)
      cy.set(latest[targetIndex].y)
      return
    }
    const lo = Math.min(from, targetIndex)
    const hi = Math.max(from, targetIndex)
    const waypoints = latest.slice(lo, hi + 1)
    const ordered = from <= targetIndex ? waypoints : [...waypoints].reverse()
    const xs = ordered.map((n) => n.x)
    const ys = ordered.map((n) => n.y)

    if (xs.length > 1) {
      const controlsX = animate(cx, xs, { duration: Math.max(0.3, (xs.length - 1) * 0.35), ease: "easeInOut" })
      const controlsY = animate(cy, ys, { duration: Math.max(0.3, (xs.length - 1) * 0.35), ease: "easeInOut" })
      prevIndex.current = targetIndex
      return () => {
        controlsX.stop()
        controlsY.stop()
      }
    }
    prevIndex.current = targetIndex
  }, [activeId, cx, cy, nodes])

  return (
    <div className="relative mx-auto w-full max-w-[420px] select-none px-6 py-10">
      {dirty && (
        <button
          type="button"
          onClick={resetNodes}
          className="absolute right-2 top-2 z-10 rounded border border-border bg-bg-elevated px-2 py-0.5 font-mono text-xs text-accent-teal transition-colors duration-300 ease-bento hover:border-accent-teal"
        >
          reset graph
        </button>
      )}
      <svg
        ref={svgRef}
        onPointerMove={onSvgPointerMove}
        onPointerUp={() => onSvgPointerUp((id) => onSelect(id as NodeId))}
        viewBox={`0 0 ${graphWidth} ${graphHeight}`}
        className="h-auto w-full touch-none overflow-visible"
        role="img"
        aria-label="Interactive Git commit history graph"
      >
        <defs>
          <filter id="glow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {edges.map((e, i) => (
          <motion.path
            key={i}
            d={e.d}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={2}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 * i, ease: "easeInOut" }}
          />
        ))}

        {nodes.map((n) => {
          const r = SIZE_R[n.size]
          const isActive = n.id === activeId
          const color = n.branch === "main" ? "var(--color-accent-blue)" : "var(--color-accent-teal)"
          return (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={`Inspect commit ${n.hash}: ${n.message}`}
              aria-pressed={isActive}
              onPointerDown={(e) => onNodePointerDown(n.id, e)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onSelect(n.id)
                }
              }}
              className="cursor-grab outline-none active:cursor-grabbing [&:focus-visible_.git-focus-ring]:opacity-100"
            >
              <circle
                className="git-focus-ring pointer-events-none opacity-0"
                cx={n.x}
                cy={n.y}
                r={r + 8}
                fill="none"
                stroke="var(--color-accent-blue)"
                strokeWidth={2}
                strokeDasharray="3 2"
              />
              {isActive && (
                <motion.circle
                  cx={n.x}
                  cy={n.y}
                  r={r}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.5}
                  initial={{ opacity: 0.6, scale: 1 }}
                  animate={{ opacity: 0, scale: 2.2 }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  style={{ transformOrigin: `${n.x}px ${n.y}px` }}
                />
              )}
              <circle
                cx={n.x}
                cy={n.y}
                r={r + 10}
                fill="transparent"
              />
              <circle
                cx={n.x}
                cy={n.y}
                r={r}
                fill={isActive ? color : "var(--color-bg-elevated)"}
                stroke={color}
                strokeWidth={2}
                className="pointer-events-none transition-[fill] duration-300 ease-bento"
              />
              <text
                x={n.x}
                y={n.y + r + 16}
                textAnchor="middle"
                fontSize={11}
                className="pointer-events-none font-mono"
                fill={isActive ? "var(--color-text)" : "var(--color-text-dim)"}
              >
                {n.hash}
              </text>
              <text
                x={n.x}
                y={n.y + r + 29}
                textAnchor="middle"
                fontSize={10.5}
                className="pointer-events-none font-mono"
                fill={isActive ? color : "var(--color-text-dim)"}
              >
                {n.message}
              </text>
            </g>
          )
        })}

        <motion.circle
          r={5}
          fill="var(--color-accent-yellow)"
          filter="url(#glow)"
          style={{ cx, cy }}
          animate={{ r: [4, 6, 4] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
    </div>
  )
}
