import { useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react"

export function useSvgNodeDrag<T extends { id: string; x: number; y: number }>(
  initialNodes: T[],
  svgRef: RefObject<SVGSVGElement | null>,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
) {
  const [nodes, setNodes] = useState<T[]>(initialNodes)
  const [dirty, setDirty] = useState(false)
  const dragRef = useRef<{
    id: string
    startClientX: number
    startClientY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  function toSvgDelta(dxPx: number, dyPx: number) {
    const svg = svgRef.current
    if (!svg) return { dx: dxPx, dy: dyPx }
    const rect = svg.getBoundingClientRect()
    const vb = svg.viewBox.baseVal
    if (!rect.width || !rect.height || !vb.width || !vb.height) {
      return { dx: dxPx, dy: dyPx }
    }
    return {
      dx: (dxPx / rect.width) * vb.width,
      dy: (dyPx / rect.height) * vb.height,
    }
  }

  function onNodePointerDown(id: string, e: ReactPointerEvent<SVGGElement>) {
    const node = nodes.find((n) => n.id === id)
    if (!node) return
    e.stopPropagation()
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    dragRef.current = {
      id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: node.x,
      origY: node.y,
      moved: false,
    }
  }

  function onSvgPointerMove(e: ReactPointerEvent<SVGSVGElement>) {
    const d = dragRef.current
    if (!d) return
    const dxPx = e.clientX - d.startClientX
    const dyPx = e.clientY - d.startClientY
    if (!d.moved && Math.hypot(dxPx, dyPx) < 5) return
    d.moved = true
    const { dx, dy } = toSvgDelta(dxPx, dyPx)
    const nx = Math.max(bounds.minX, Math.min(bounds.maxX, d.origX + dx))
    const ny = Math.max(bounds.minY, Math.min(bounds.maxY, d.origY + dy))
    setDirty(true)
    setNodes((prev) =>
      prev.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n)),
    )
  }

  function onSvgPointerUp(onClickNode?: (id: string) => void) {
    const d = dragRef.current
    dragRef.current = null
    if (d && !d.moved && onClickNode) {
      onClickNode(d.id)
    }
  }

  function resetNodes() {
    setNodes(initialNodes)
    setDirty(false)
  }

  return {
    nodes,
    dirty,
    onNodePointerDown,
    onSvgPointerMove,
    onSvgPointerUp,
    resetNodes,
  }
}
