import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import { TREE_H, TREE_W, warpTreePoint, type BranchAnchor } from "../warp"

const WIDTH = TREE_W
const HEIGHT = TREE_H
const COLS = 44
const ROWS = 26

const VERT_SHADER = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  varying vec2 v_uv;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
    v_uv = a_uv;
  }
`

const FRAG_SHADER = `
  precision mediump float;
  uniform sampler2D u_tex;
  varying vec2 v_uv;
  void main() {
    gl_FragColor = texture2D(u_tex, v_uv);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

export function YggdrasilMeshCanvas({
  anchors,
  src,
}: {
  anchors: BranchAnchor[]
  src: string
}) {
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const anchorsRef = useRef(anchors)

  useEffect(() => {
    anchorsRef.current = anchors
  }, [anchors])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: false, antialias: true })
    if (!gl) {
      const ctx2d = canvas.getContext("2d")
      if (!ctx2d) return
      const fallback = new Image()
      fallback.src = src
      fallback.onload = () => ctx2d.drawImage(fallback, 0, 0, WIDTH, HEIGHT)
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    // Prebuild UV coordinates and triangle indices
    const vertCount = (COLS + 1) * (ROWS + 1)
    const uvs = new Float32Array(vertCount * 2)
    const positions = new Float32Array(vertCount * 2)
    let p = 0
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        uvs[p] = c / COLS
        uvs[p + 1] = r / ROWS
        p += 2
      }
    }

    const indices: number[] = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tl = r * (COLS + 1) + c
        const tr = tl + 1
        const bl = tl + (COLS + 1)
        const br = bl + 1
        indices.push(tl, bl, tr, tr, bl, br)
      }
    }
    const idxArray = new Uint16Array(indices)

    const uvBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf)
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW)
    const aUv = gl.getAttribLocation(prog, "a_uv")
    gl.enableVertexAttribArray(aUv)
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0)

    const posBuf = gl.createBuffer()
    const aPos = gl.getAttribLocation(prog, "a_pos")
    gl.enableVertexAttribArray(aPos)

    const idxBuf = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxArray, gl.STATIC_DRAW)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let loaded = false
    const img = new Image()
    img.src = src
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      loaded = true
    }

    let rafId = 0
    const startMs = performance.now()

    function render(now: number) {
      if (loaded && gl) {
        const timeSec = (now - startMs) / 1000
        const currentAnchors = anchorsRef.current
        let k = 0
        for (let r = 0; r <= ROWS; r++) {
          const py = (r / ROWS) * HEIGHT
          for (let c = 0; c <= COLS; c++) {
            const px = (c / COLS) * WIDTH
            const warped = warpTreePoint(px, py, currentAnchors, timeSec, !reduced)
            // Convert pixel coords to WebGL clip space [-1, 1]
            positions[k] = (warped.x / WIDTH) * 2 - 1
            positions[k + 1] = 1 - (warped.y / HEIGHT) * 2
            k += 2
          }
        }

        gl.viewport(0, 0, WIDTH, HEIGHT)
        gl.clearColor(0.008, 0.039, 0.035, 1)
        gl.clear(gl.COLOR_BUFFER_BIT)

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW)
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

        gl.drawElements(gl.TRIANGLES, idxArray.length, gl.UNSIGNED_SHORT, 0)
      }
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [src, reduced])

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      className="h-full w-full object-cover"
    />
  )
}
