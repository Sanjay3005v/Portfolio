import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import { TREE_H, TREE_W, warpTreePoint, type BranchAnchor } from "../warp"

const WIDTH = TREE_W
const HEIGHT = TREE_H
const COLS = 48
const ROWS = 28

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
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  uniform sampler2D u_tex;
  uniform vec2 u_texSize;
  uniform float u_quality;
  varying vec2 v_uv;

  vec4 catmullWeights(float t) {
    float t2 = t * t;
    float t3 = t2 * t;
    return vec4(
      -0.5 * t + t2 - 0.5 * t3,
      1.0 - 2.5 * t2 + 1.5 * t3,
      0.5 * t + 2.0 * t2 - 1.5 * t3,
      -0.5 * t2 + 0.5 * t3
    );
  }

  vec4 sampleCatmullRom(vec2 uv) {
    vec2 px = uv * u_texSize - 0.5;
    vec2 f = fract(px);
    vec2 base = floor(px);
    vec4 wx = catmullWeights(f.x);
    vec4 wy = catmullWeights(f.y);
    vec2 inv = 1.0 / u_texSize;

    vec4 col = vec4(0.0);
    for (int j = -1; j <= 2; j++) {
      float wyj = (j == -1) ? wy.x : (j == 0) ? wy.y : (j == 1) ? wy.z : wy.w;
      vec4 row = vec4(0.0);
      for (int i = -1; i <= 2; i++) {
        float wxi = (i == -1) ? wx.x : (i == 0) ? wx.y : (i == 1) ? wx.z : wx.w;
        vec2 sampleUv = clamp((base + vec2(float(i) + 0.5, float(j) + 0.5)) * inv, 0.0, 1.0);
        row += texture2D(u_tex, sampleUv) * wxi;
      }
      col += row * wyj;
    }
    return clamp(col, 0.0, 1.0);
  }

  void main() {
    vec4 center = u_quality > 0.5 ? sampleCatmullRom(v_uv) : texture2D(u_tex, v_uv);
    vec2 inv = 1.0 / u_texSize;
    vec4 blur = (
      texture2D(u_tex, clamp(v_uv + vec2(-inv.x, 0.0), 0.0, 1.0)) +
      texture2D(u_tex, clamp(v_uv + vec2(inv.x, 0.0), 0.0, 1.0)) +
      texture2D(u_tex, clamp(v_uv + vec2(0.0, -inv.y), 0.0, 1.0)) +
      texture2D(u_tex, clamp(v_uv + vec2(0.0, inv.y), 0.0, 1.0))
    ) * 0.25;
    gl_FragColor = clamp(center + (center - blur) * 0.22, 0.0, 1.0);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s)
    return null
  }
  return s
}

export function YggdrasilMeshCanvas({
  anchors,
  src,
  fitMode = "slice",
}: {
  anchors: BranchAnchor[]
  src: string
  fitMode?: "slice" | "meet" | "focus"
}) {
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const anchorsRef = useRef(anchors)
  const fitModeRef = useRef<"slice" | "meet" | "focus">(fitMode)
  const reducedRef = useRef(Boolean(reduced))

  useEffect(() => {
    anchorsRef.current = anchors
  }, [anchors])

  useEffect(() => {
    fitModeRef.current = fitMode
  }, [fitMode])

  useEffect(() => {
    reducedRef.current = Boolean(reduced)
  }, [reduced])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const getEffectiveDpr = () => {
      const zoomScale = window.visualViewport?.scale ?? 1
      return Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * zoomScale))
    }

    const gl = canvas.getContext("webgl", { alpha: false, antialias: true, preserveDrawingBuffer: true })
    if (!gl) {
      const ctx2d = canvas.getContext("2d")
      if (!ctx2d) return
      const fallback = new Image()
      fallback.src = src
      const paint2d = () => {
        const rect = canvas.getBoundingClientRect()
        const cw = rect.width || window.innerWidth
        const ch = rect.height || window.innerHeight
        const dpr = getEffectiveDpr()
        canvas.width = Math.min(4096, Math.max(1, Math.round(cw * dpr)))
        canvas.height = Math.min(4096, Math.max(1, Math.round(ch * dpr)))
        const scaleX = canvas.width / Math.max(1, cw)
        ctx2d.setTransform(scaleX, 0, 0, scaleX, 0, 0)
        ctx2d.imageSmoothingEnabled = true
        ctx2d.imageSmoothingQuality = "high"
        const mode = fitModeRef.current
        const vbX = mode === "focus" ? 165 : 0
        const vbW = mode === "focus" ? 630 : WIDTH
        const scale = mode === "slice" ? Math.max(cw / vbW, ch / HEIGHT) : Math.min(cw / vbW, ch / HEIGHT)
        const dw = WIDTH * scale
        const dh = HEIGHT * scale
        ctx2d.fillStyle = "#020a09"
        ctx2d.fillRect(0, 0, cw, ch)
        ctx2d.drawImage(
          fallback,
          (cw - vbW * scale) / 2 - vbX * scale,
          (ch - dh) / 2,
          dw,
          dh,
        )
      }
      fallback.onload = paint2d
      window.addEventListener("resize", paint2d)
      return () => window.removeEventListener("resize", paint2d)
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const maxDims = gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array | null
    const maxDim = maxDims ? Math.min(4096, maxDims[0], maxDims[1]) : 4096

    const syncBackingSize = () => {
      const rect = canvas.getBoundingClientRect()
      const cw = rect.width > 0 ? rect.width : window.innerWidth
      const ch = rect.height > 0 ? rect.height : window.innerHeight
      const dpr = getEffectiveDpr()
      const bw = Math.min(maxDim, Math.max(1, Math.round(cw * dpr)))
      const bh = Math.min(maxDim, Math.max(1, Math.round(ch * dpr)))
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
      }
      return { cw, ch, bw, bh }
    }
    syncBackingSize()

    const ro = new ResizeObserver(syncBackingSize)
    ro.observe(canvas)
    window.addEventListener("resize", syncBackingSize)
    window.visualViewport?.addEventListener("resize", syncBackingSize)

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

    const uTexSize = gl.getUniformLocation(prog, "u_texSize")
    const uQuality = gl.getUniformLocation(prog, "u_quality")
    gl.uniform2f(uTexSize, 1344, 756)
    gl.uniform1f(uQuality, 1)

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
      gl.uniform2f(uTexSize, img.naturalWidth || 1344, img.naturalHeight || 756)
      loaded = true
    }

    let rafId = 0
    const startMs = performance.now()
    let prevNow = startMs
    let avgFrameMs = 16.7

    function render(now: number) {
      const dtMs = Math.min(41.6, Math.max(4, now - prevNow))
      prevNow = now
      avgFrameMs = avgFrameMs * 0.88 + dtMs * 0.12

      if (loaded && gl) {
        const { cw, ch, bw, bh } = syncBackingSize()
        // Guarantee >= 24 FPS by dropping from 16-tap bicubic to fast 5-tap sharpen if frame time rises above ~30ms
        gl.uniform1f(uQuality, avgFrameMs > 30 ? 0 : 1)
        const timeSec = (now - startMs) / 1000
        const currentAnchors = anchorsRef.current
        const mode = fitModeRef.current
        const vbX = mode === "focus" ? 165 : 0
        const vbW = mode === "focus" ? 630 : WIDTH
        const scale =
          mode === "slice"
            ? Math.max(cw / vbW, ch / HEIGHT)
            : Math.min(cw / vbW, ch / HEIGHT)
        const offX = (cw - vbW * scale) / 2 - vbX * scale
        const offY = (ch - HEIGHT * scale) / 2

        let k = 0
        for (let r = 0; r <= ROWS; r++) {
          const py = (r / ROWS) * HEIGHT
          for (let c = 0; c <= COLS; c++) {
            const px = (c / COLS) * WIDTH
            const warped = warpTreePoint(px, py, currentAnchors, timeSec, !reducedRef.current)
            const vx = offX + warped.x * scale
            const vy = offY + warped.y * scale
            positions[k] = (vx / cw) * 2 - 1
            positions[k + 1] = 1 - (vy / ch) * 2
            k += 2
          }
        }

        gl.viewport(0, 0, bw, bh)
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
    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      window.removeEventListener("resize", syncBackingSize)
      window.visualViewport?.removeEventListener("resize", syncBackingSize)
      gl.deleteTexture(tex)
      gl.deleteBuffer(uvBuf)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(idxBuf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [src])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}
