import { domToCanvas } from "modern-screenshot"
import type { Theme } from "./theme"

export interface Snapshot {
  theme: Theme
  canvas: HTMLCanvasElement
  scale: number
  ms: number
}

const isCoarsePointer = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches

export function renderScale(): number {
  const cap = isCoarsePointer() ? 1.5 : 1.75
  return Math.min(window.devicePixelRatio || 1, cap)
}

const assetDataCache = new Map<string, Promise<string | false>>()
let cachedFontCss: string | null = null
let fontWarmPromise: Promise<string> | null = null

/**
 * Fetches an image URL once and compacts oversized source images (e.g. 2048px icons)
 * down to max 256px (or 1024px for hero photos) so SVG serialization stays <100 KB and runs in ~15ms.
 */
function cachedFetchAsset(url: string, maxDim = 512): Promise<string | false> {
  const key = `${url}#${maxDim}`
  const existing = assetDataCache.get(key)
  if (existing) return existing

  const job = fetch(url, { cache: "force-cache" })
    .then(async (res) => {
      if (!res.ok) return false as const
      const blob = await res.blob()
      const objUrl = URL.createObjectURL(blob)
      try {
        const img = new Image()
        img.decoding = "async"
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve()
          img.onerror = () => reject(new Error("img load error"))
          img.src = objUrl
        })
        const longest = Math.max(img.naturalWidth, img.naturalHeight, 1)
        if (longest <= maxDim && blob.size <= 48_000) {
          return await new Promise<string | false>((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : false)
            reader.onerror = () => resolve(false)
            reader.readAsDataURL(blob)
          })
        }
        const scale = Math.min(1, maxDim / longest)
        const c = document.createElement("canvas")
        c.width = Math.max(1, Math.round(img.naturalWidth * scale))
        c.height = Math.max(1, Math.round(img.naturalHeight * scale))
        const ctx = c.getContext("2d")
        if (!ctx) return false as const
        ctx.drawImage(img, 0, 0, c.width, c.height)
        return c.toDataURL("image/webp", 0.86)
      } finally {
        URL.revokeObjectURL(objUrl)
      }
    })
    .catch(() => false as const)

  assetDataCache.set(key, job)
  return job
}

/**
 * Resolves @font-face rules only once during idle rather than scanning/fetching 40+ font subsets on every click.
 */
async function resolveFontCssOnce(): Promise<string> {
  if (cachedFontCss !== null) return cachedFontCss
  if (fontWarmPromise) return fontWarmPromise

  fontWarmPromise = (async () => {
    try {
      await document.fonts.ready
      // Collect active latin/primary font-face rules already loaded into document.fonts
      const loadedFamilies = new Set<string>()
      document.fonts.forEach((f) => {
        if (f.status === "loaded") {
          loadedFamilies.add(f.family.replace(/["']/g, "").toLowerCase())
        }
      })
      if (loadedFamilies.size === 0) {
        cachedFontCss = ""
        return ""
      }

      const chunks: string[] = []
      const sheets = Array.from(document.styleSheets)
      for (const sheet of sheets) {
        let rules: CSSRuleList
        try {
          rules = sheet.cssRules
        } catch {
          continue
        }
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSFontFaceRule) {
            const fam = rule.style.getPropertyValue("font-family").replace(/["']/g, "").toLowerCase()
            const range = rule.style.getPropertyValue("unicode-range")
            // Keep basic Latin / primary ranges to avoid fetching 30+ CJK/Cyrillic font files on click
            const isExtraSubset = range && !range.includes("U+0000") && !range.includes("U+0-FF") && !range.includes("U+20-")
            if (loadedFamilies.has(fam) && !isExtraSubset) {
              chunks.push(rule.cssText)
            }
          }
        }
      }
      cachedFontCss = chunks.join("\n")
    } catch {
      cachedFontCss = ""
    }
    return cachedFontCss ?? ""
  })()

  return fontWarmPromise
}

/**
 * Pre-warms thumbnail image data URLs and active font metadata silently after mount.
 */
export function prewarmInkCapture(): void {
  if (typeof window === "undefined") return
  void resolveFontCssOnce()
  document.querySelectorAll("img").forEach((img) => {
    const src = img.currentSrc || img.src
    if (!src || src.startsWith("data:")) return
    const r = img.getBoundingClientRect()
    const maxDim = Math.max(r.width, r.height) > 220 ? 1024 : 192
    void cachedFetchAsset(src, maxDim)
  })
}

function isOpaqueCssBg(bg: string): boolean {
  return Boolean(bg) && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)"
}

/**
 * Captures the currently visible browser viewport rapidly:
 * 1) Draws any background/fullscreen <canvas> directly via `drawImage` (0ms PNG overhead).
 * 2) Captures only the lightweight DOM overlay via `domToCanvas` using compacted cached images.
 */
export async function captureViewport(
  theme: Theme,
  scale: number,
  maxTextureSize: number,
  includeOverlay = false,
): Promise<Snapshot> {
  const t0 = performance.now()
  const vw = Math.max(1, window.innerWidth)
  const vh = Math.max(1, window.innerHeight)
  const safeScale = Math.min(scale, maxTextureSize / vw, maxTextureSize / vh)
  const scrollX = window.scrollX
  const scrollY = window.scrollY

  const bgCanvases: HTMLCanvasElement[] = []
  const skippedCanvases = new Set<Node>()
  const markedAncestors: HTMLElement[] = []

  document.querySelectorAll("canvas").forEach((c) => {
    if (c.dataset?.inkOverlay !== undefined) {
      if (!includeOverlay) skippedCanvases.add(c)
      else {
        bgCanvases.push(c)
        skippedCanvases.add(c)
      }
      return
    }
    const r = c.getBoundingClientRect()
    if (r.width >= vw * 0.85 && r.height >= vh * 0.85) {
      bgCanvases.push(c)
      skippedCanvases.add(c)
    }
  })

  let resolvedBg = getComputedStyle(document.documentElement).backgroundColor || "#000000"
  if (bgCanvases.length > 0) {
    const firstNonOverlay = bgCanvases.find((c) => c.dataset?.inkOverlay === undefined)
    if (firstNonOverlay) {
      let cur = firstNonOverlay.parentElement
      while (cur && cur !== document.documentElement) {
        if (!markedAncestors.includes(cur)) {
          const curBg = getComputedStyle(cur).backgroundColor
          if (isOpaqueCssBg(curBg) && resolvedBg === getComputedStyle(document.documentElement).backgroundColor) {
            resolvedBg = curBg
          }
          cur.dataset.inkBgClear = ""
          markedAncestors.push(cur)
        }
        cur = cur.parentElement
      }
    }
  }

  const flowChildren = new Set<number>()
  if (scrollX !== 0 || scrollY !== 0) {
    Array.from(document.body.children).forEach((child, idx) => {
      const pos = getComputedStyle(child).position
      if (pos !== "fixed") flowChildren.add(idx)
    })
  }

  // Cap large captures at 1x on click if viewport >1.2MP so DOM raster stays <80ms during animation
  const domScale = vw * vh > 900_000 ? Math.min(safeScale, 1.25) : safeScale
  const fontCss = cachedFontCss ?? ""

  let domLayer: HTMLCanvasElement
  try {
    domLayer = await domToCanvas(document.body, {
      width: vw,
      height: vh,
      scale: domScale,
      backgroundColor: null,
      maximumCanvasSize: maxTextureSize,
      font: fontCss ? { cssText: fontCss } : false,
      fetchFn: (url) => cachedFetchAsset(url, 192),
      features: {
        copyScrollbar: false,
        fixSvgXmlDecode: false,
        removeAbnormalAttributes: true,
        removeControlCharacter: true,
      },
      filter: (node) => !skippedCanvases.has(node),
      onCloneNode: (cloned) => {
        if (!(cloned instanceof HTMLElement)) return
        cloned.style.overflow = "hidden"
        if (scrollX !== 0 || scrollY !== 0) {
          Array.from(cloned.children).forEach((child, idx) => {
            if (flowChildren.has(idx) && child instanceof HTMLElement) {
              const existing = child.style.transform || ""
              child.style.transform = `translate(${-scrollX}px, ${-scrollY}px) ${existing}`.trim()
            }
          })
        }
      },
      onCloneEachNode: (cloned) => {
        if (!(cloned instanceof HTMLElement)) return
        if (cloned.dataset?.inkLive !== undefined) {
          cloned.style.visibility = "hidden"
        }
        if (cloned.dataset?.inkBgClear !== undefined) {
          cloned.style.background = "none"
          cloned.style.backgroundColor = "transparent"
        }
      },
    })
  } finally {
    for (const el of markedAncestors) {
      delete el.dataset.inkBgClear
    }
  }

  const out = document.createElement("canvas")
  out.width = Math.max(1, Math.round(vw * safeScale))
  out.height = Math.max(1, Math.round(vh * safeScale))
  const ctx = out.getContext("2d")
  if (!ctx) {
    return { theme, canvas: domLayer, scale: domScale, ms: performance.now() - t0 }
  }

  ctx.fillStyle = resolvedBg
  ctx.fillRect(0, 0, out.width, out.height)

  for (const c of bgCanvases) {
    if (c.dataset?.inkOverlay !== undefined) continue
    const r = c.getBoundingClientRect()
    try {
      ctx.drawImage(
        c,
        r.left * safeScale,
        r.top * safeScale,
        r.width * safeScale,
        r.height * safeScale,
      )
    } catch {
      // Ignore unavailable or tainted canvas
    }
  }

  ctx.drawImage(domLayer, 0, 0, out.width, out.height)

  if (includeOverlay) {
    const overlay = document.querySelector<HTMLCanvasElement>("canvas[data-ink-overlay]")
    if (overlay) {
      try {
        ctx.drawImage(overlay, 0, 0, out.width, out.height)
      } catch {
        // Ignore if unavailable
      }
    }
  }

  return {
    theme,
    canvas: out,
    scale: safeScale,
    ms: performance.now() - t0,
  }
}
