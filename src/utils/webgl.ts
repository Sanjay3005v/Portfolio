/**
 * Attaches a `webglcontextlost` listener to a Three.js canvas inside `onCreated`
 * so GPU context loss triggers the caller's ClassicView fallback cleanly.
 */
export function attachWebGLContextLossHandler(
  gl: { domElement: HTMLCanvasElement },
  onLost: () => void,
) {
  const canvas = gl.domElement
  const handleLost = (e: Event) => {
    e.preventDefault()
    onLost()
  }
  canvas.addEventListener("webglcontextlost", handleLost, false)
  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost, false)
  }
}
