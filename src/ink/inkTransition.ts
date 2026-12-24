import gsap from "gsap"
import { captureViewport, renderScale } from "./capture"
import { inkParams } from "./params"
import { InkRenderer, type InkFrame } from "./renderer"
import { applyTheme, getTheme, otherTheme, type Theme } from "./theme"
import { ThemeIcon } from "./themeIcon"

export interface Point {
  x: number
  y: number
}

const EASE = "power3.out"
const FADE_OUT = 0.14
const CSS_FADE_S = 0.45

export const SPREAD = { growth: 0.7, cleanupFrom: 0.45, cleanupReach: 0.4, cleanupPow: 2 }

type ActiveFrame = Omit<InkFrame, "progress" | "radius" | "time" | "cleanup">

/**
 * Orchestrates the WebGL2 ink-bleed theme reveal from click origin, with mid-spread
 * interruption support and graceful CSS fade fallback when WebGL2 is disabled or
 * reduced motion is requested.
 */
export class InkTransition {
  private readonly renderer: InkRenderer | null
  private toggleButton: HTMLButtonElement | null = null
  private icon: ThemeIcon | null = null
  private readonly state = { progress: 0, time: 0 }
  private tween: gsap.core.Tween | null = null
  private fade: gsap.core.Tween | null = null
  private frame: ActiveFrame | null = null
  private cssFadeTimer = 0
  private toggleSeq = 0
  private capturing = false
  private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

  constructor(canvas: HTMLCanvasElement, opts: { webgl?: boolean } = {}) {
    this.renderer = opts.webgl === false ? null : InkRenderer.create(canvas)
    if (!this.renderer) {
      document.documentElement.dataset.ink = "css"
      return
    }
    document.documentElement.dataset.ink = "webgl"

    this.renderer.resize(renderScale())
    this.renderer.watchContext(
      () => this.cancel(),
      () => this.renderer?.resize(renderScale()),
    )

    window.addEventListener("resize", () => {
      this.renderer?.resize(renderScale())
      if (this.frame) this.draw()
    })
  }

  bindToggle(button: HTMLButtonElement | null): void {
    if (this.toggleButton === button) return
    this.icon?.kill()
    this.toggleButton = button
    this.icon = button ? new ThemeIcon(button) : null
    this.icon?.set(getTheme())
  }

  syncIcon(theme: Theme): void {
    if (!this.frame) {
      this.icon?.set(theme)
    }
  }

  destroy(): void {
    this.cancel()
    this.icon?.kill()
    window.clearTimeout(this.cssFadeTimer)
  }

  async toggle(point?: Point): Promise<void> {
    const renderer = this.renderer
    const seq = ++this.toggleSeq
    const fromTheme = getTheme()
    const toTheme = otherTheme(fromTheme)
    const center = point ?? this.toggleCenter()

    const forceCss = new URLSearchParams(window.location.search).get("gl") === "0"
    if (!renderer || renderer.isLost || this.reducedMotion.matches || forceCss) {
      this.cancel()
      this.crossFade(toTheme)
      return
    }

    if (this.capturing) return
    this.capturing = true

    const scale = renderScale()
    const interrupting = this.frame !== null
    let snap: Awaited<ReturnType<typeof captureViewport>> | null = null

    try {
      // Hold tween steady during brief capture if interrupting mid-spread
      if (interrupting) {
        this.tween?.pause()
        this.fade?.pause()
      }
      snap = await captureViewport(fromTheme, scale, renderer.maxTextureSize, interrupting)
    } catch (err) {
      console.warn("[ink] Viewport capture unavailable, using CSS transition", err)
    } finally {
      this.capturing = false
    }

    if (seq !== this.toggleSeq) return

    if (!snap) {
      this.cancel()
      this.crossFade(toTheme)
      return
    }

    if (interrupting) {
      this.tween?.kill()
      this.fade?.kill()
      this.tween = this.fade = null
    }

    const chromeFrom = this.icon?.readChrome()
    const maxDist = farthestCorner(center)
    const seed = randomSeed()

    renderer.resize(scale)
    renderer.upload(snap)
    this.frame = { to: toTheme, center, maxDist, seed }
    this.state.progress = 0
    this.state.time = 0

    this.draw()
    gsap.set(renderer.canvas, { opacity: 1 })
    renderer.canvas.classList.add("is-active")

    applyTheme(toTheme, this.toggleButton)

    const duration = inkParams.duration
    this.icon?.morphTo(toTheme, {
      duration,
      ease: EASE,
      timeScale: inkParams.timeScale,
      chromeFrom,
      chromeDelay: this.inkArrival(center, maxDist, this.toggleCenter()) * duration,
    })

    this.tween = gsap.to(this.state, {
      progress: 1,
      duration,
      ease: EASE,
      onUpdate: () => {
        this.state.time = this.tween?.time() ?? 0
        this.draw()
      },
      onComplete: () => this.finish(),
    })
    this.tween.timeScale(inkParams.timeScale)
  }

  private currentFrame(): InkFrame | null {
    if (!this.frame) return null
    const { progress, time } = this.state
    const { maxDist } = this.frame
    const linear = Math.min(1, time / inkParams.duration)
    const ramp = Math.max(0, (linear - SPREAD.cleanupFrom) / (1 - SPREAD.cleanupFrom))
    const cleanup =
      ramp ** SPREAD.cleanupPow * maxDist * SPREAD.cleanupReach +
      Math.max(0, (linear - 0.97) / 0.03) * maxDist
    return {
      ...this.frame,
      progress,
      time,
      radius: 36 * Math.min(1, progress * 6) + progress * maxDist * SPREAD.growth,
      cleanup,
    }
  }

  private draw(): void {
    const frame = this.currentFrame()
    if (this.renderer && frame) {
      this.renderer.draw(frame)
    }
  }

  private finish(): void {
    const canvas = this.renderer?.canvas
    this.tween = null
    if (!canvas) {
      this.hide()
      return
    }
    this.fade = gsap
      .to(canvas, { opacity: 0, duration: FADE_OUT, ease: "none", onComplete: () => this.hide() })
      .timeScale(inkParams.timeScale)
  }

  private hide(): void {
    this.fade = null
    this.frame = null
    this.renderer?.canvas.classList.remove("is-active")
  }

  private cancel(): void {
    if (!this.frame) return
    this.tween?.kill()
    this.fade?.kill()
    this.tween = null
    this.hide()
  }

  private crossFade(to: Theme): void {
    const root = document.documentElement
    const motion = !this.reducedMotion.matches
    root.classList.add("theme-fade")
    root.style.setProperty("--theme-fade", `${CSS_FADE_S}s`)
    applyTheme(to, this.toggleButton)
    if (motion) {
      this.icon?.morphTo(to, { duration: CSS_FADE_S * 1.4, ease: "power2.inOut", timeScale: 1 })
    } else {
      this.icon?.set(to)
    }
    window.clearTimeout(this.cssFadeTimer)
    this.cssFadeTimer = window.setTimeout(() => {
      root.classList.remove("theme-fade")
    }, CSS_FADE_S * 1000 + 50)
  }

  private inkArrival(center: Point, maxDist: number, target: Point): number {
    const dist = Math.hypot(target.x - center.x, target.y - center.y)
    if (dist < 28) return 0
    const p = Math.min(1, dist / (maxDist * SPREAD.growth * 1.15))
    return Math.min(0.85, 1 - Math.cbrt(1 - p))
  }

  private toggleCenter(): Point {
    const r = this.toggleButton?.getBoundingClientRect()
    if (!r) return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
}

function farthestCorner(p: Point): number {
  const w = document.documentElement.clientWidth
  const h = document.documentElement.clientHeight
  return (
    Math.max(
      Math.hypot(p.x, p.y),
      Math.hypot(w - p.x, p.y),
      Math.hypot(p.x, h - p.y),
      Math.hypot(w - p.x, h - p.y),
    ) + 4
  )
}

function randomSeed(): InkFrame["seed"] {
  return {
    x: Math.random() * 64 - 32,
    y: Math.random() * 64 - 32,
    angle: Math.random() * Math.PI * 2,
  }
}
