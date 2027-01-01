import { useEffect, useMemo, useRef, useState, type RefObject } from "react"
import "./blackhole.css"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  Atom,
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  Pause,
  Play,
  Phone,
  X,
} from "lucide-react"
import { usePortfolioConfig } from "../../data/portfolioStore"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { TelemetryCardImg } from "../../components/TelemetryCards"
import { ThemeBoot } from "../../components/ThemeBoot"
import { getTheme, useInkTheme } from "../../ink/theme"
import { copyTextSafe } from "../../utils/clipboard"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type ElectronId =
  | "bio"
  | "skills"
  | "flagship"
  | "builds"
  | "career"
  | "awards"
  | "telemetry"
  | "contact"

type ElectronSpec = {
  id: ElectronId
  label: string
  sub: string
  shell: number
  rx: number
  ry: number
  tiltDeg: number
  speed: number
  phase: number
  color: string
}

const CX = 600
const CY = 360

const ELECTRONS: ElectronSpec[] = [
  { id: "bio", label: "Bio", sub: "Sanjay V", shell: 0, rx: 225, ry: 95, tiltDeg: -26, speed: 0.36, phase: 0.2, color: "#38bdf8" },
  { id: "skills", label: "Skills", sub: "Tech Stack", shell: 0, rx: 225, ry: 95, tiltDeg: -26, speed: 0.36, phase: 0.2 + Math.PI, color: "#a78bfa" },
  { id: "flagship", label: ".NET 10 Flagship", sub: "Pet Insurance", shell: 1, rx: 330, ry: 125, tiltDeg: 26, speed: -0.28, phase: 0.8, color: "#fb923c" },
  { id: "builds", label: "Side Builds", sub: "6 Projects", shell: 1, rx: 330, ry: 125, tiltDeg: 26, speed: -0.28, phase: 0.8 + Math.PI, color: "#fbbf24" },
  { id: "career", label: "Hexaware & Edu", sub: "Experience", shell: 2, rx: 435, ry: 150, tiltDeg: 4, speed: 0.22, phase: 1.4, color: "#34d399" },
  { id: "awards", label: "Certs & Wins", sub: "Achievements", shell: 2, rx: 435, ry: 150, tiltDeg: 4, speed: 0.22, phase: 1.4 + Math.PI, color: "#f472b6" },
  { id: "telemetry", label: "Telemetry", sub: "GitHub & LC", shell: 3, rx: 285, ry: 225, tiltDeg: 72, speed: -0.2, phase: 2.1, color: "#2dd4bf" },
  { id: "contact", label: "Contact", sub: "Signal Core", shell: 3, rx: 285, ry: 225, tiltDeg: 72, speed: -0.2, phase: 2.1 + Math.PI, color: "#fb7185" },
]

const ORBIT_SHELLS = [
  { shell: 0, rx: 225, ry: 95, tiltDeg: -26, color: "#38bdf8" },
  { shell: 1, rx: 330, ry: 125, tiltDeg: 26, color: "#fb923c" },
  { shell: 2, rx: 435, ry: 150, tiltDeg: 4, color: "#34d399" },
  { shell: 3, rx: 285, ry: 225, tiltDeg: 72, color: "#f472b6" },
]

function getElectronPos(e: ElectronSpec, angleRad: number, portrait: boolean) {
  const rad = (e.tiltDeg * Math.PI) / 180
  const lx = e.rx * Math.cos(angleRad)
  const ly = e.ry * Math.sin(angleRad)
  const x = CX + lx * Math.cos(rad) - ly * Math.sin(rad)
  const y = CY + lx * Math.sin(rad) + ly * Math.cos(rad)
  // Portrait screens rotate the atom 90deg and stretch it so the shells fill a tall screen.
  return portrait ? { x: CX - (y - CY), y: CY + (x - CX) * PORTRAIT_STRETCH } : { x, y }
}

const PORTRAIT_STRETCH = 1.35

function shellTransform(tiltDeg: number, portrait: boolean) {
  if (!portrait) return `rotate(${tiltDeg} ${CX} ${CY})`
  return `translate(${CX} ${CY}) scale(1 ${PORTRAIT_STRETCH}) rotate(${tiltDeg + 90}) translate(${-CX} ${-CY})`
}

// Landscape keeps the original stage; portrait swaps to a tall stage sized to the rotated shells.
const LANDSCAPE_VIEW = { x: 0, y: 0, w: 1200, h: 720 }
const PORTRAIT_VIEW = { x: CX - 380, y: CY - 750, w: 760, h: 1500 }
const LABEL_HALF_W = 56
const MIN_LABEL_PX = 11

function useStageGeometry(svgRef: RefObject<SVGSVGElement | null>) {
  const [size, setSize] = useState({ w: 1200, h: 720 })
  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const sync = () => setSize({ w: el.clientWidth || 1200, h: el.clientHeight || 720 })
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [svgRef])

  const portrait = size.h > size.w
  const view = portrait ? PORTRAIT_VIEW : LANDSCAPE_VIEW
  const pxPerUnit = Math.min(size.w / view.w, size.h / view.h)
  // Scale node chrome up when the stage shrinks so sub-labels never render under 11px.
  const nodeScale = Math.min(2.6, Math.max(1, MIN_LABEL_PX / (9 * pxPerUnit)))
  return { portrait, view, pxPerUnit, nodeScale }
}

function GargantuaCanvas({ paused }: { paused: boolean }) {
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pausedRef = useRef(paused)
  const reducedRef = useRef(Boolean(reduced))

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    reducedRef.current = Boolean(reduced)
  }, [reduced])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = 1

    const getEffectiveDpr = () => {
      const zoomScale = window.visualViewport?.scale ?? 1
      return Math.min(4, Math.max(1, (window.devicePixelRatio || 1) * zoomScale))
    }

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      const nextW = rect.width > 0 ? rect.width : window.innerWidth
      const nextH = rect.height > 0 ? rect.height : window.innerHeight
      const wantedDpr = getEffectiveDpr()
      const bw = Math.min(4096, Math.max(1, Math.round(nextW * wantedDpr)))
      const bh = Math.min(4096, Math.max(1, Math.round(nextH * wantedDpr)))
      w = nextW
      h = nextH
      dpr = bw / Math.max(1, nextW)
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.fillStyle = "#020308"
        ctx.fillRect(0, 0, w, h)
      }
    }
    syncSize()

    const ro = new ResizeObserver(syncSize)
    ro.observe(canvas)
    window.addEventListener("resize", syncSize)
    window.visualViewport?.addEventListener("resize", syncSize)

    // Deep-space stars
    const stars = Array.from({ length: 180 }, (_, i) => ({
      angle: (i / 180) * Math.PI * 2 + (i % 7),
      radius: 130 + ((i * 89) % 760),
      speed: 0.0012 + (i % 5) * 0.0005,
      size: i % 5 === 0 ? 1.4 : 0.85,
      color: i % 6 === 0 ? "#fed7aa" : i % 4 === 0 ? "#7dd3fc" : "#e2e8f0",
    }))

    // Swirling superheated plasma particles in the Gargantua accretion disk
    const plasma = Array.from({ length: 380 }, (_, i) => {
      const rNorm = (i % 100) / 100
      return {
        angle: i * 0.6180339887 * Math.PI * 2,
        r: 68 + rNorm * 135,
        speed: 0.032 / (0.35 + rNorm * 1.4),
        len: 4.5 + (1 - rNorm) * 12,
        color:
          rNorm < 0.2
            ? "#fef9c3"
            : rNorm < 0.55
              ? "#fb923c"
              : rNorm < 0.85
                ? "#ea580c"
                : "#38bdf8",
        alpha: 0.22 + (1 - rNorm) * 0.55,
      }
    })

    let raf = 0
    let lastDraw = performance.now()
    let avgFrameMs = 16.7
    let lastLight = getTheme() === "light"
    function draw() {
      if (!ctx) return
      const isLight = getTheme() === "light"
      const now = performance.now()
      const frameMs = Math.min(41.6, Math.max(4, now - lastDraw))
      lastDraw = now
      avgFrameMs = avgFrameMs * 0.9 + frameMs * 0.1
      const stepScale = frameMs / 16.7

      const liveDpr = getEffectiveDpr()
      if (Math.abs(liveDpr - dpr) > 0.02) {
        syncSize()
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      if (isLight !== lastLight) {
        lastLight = isLight
        ctx.fillStyle = isLight ? "#f6f2e8" : "#020308"
      } else {
        ctx.fillStyle = isLight ? "rgba(246, 242, 232, 0.36)" : "rgba(2, 3, 8, 0.34)"
      }
      ctx.fillRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const scale = Math.min(w / 1200, h / 720)
      const tilt = -0.24 // ~ -14 deg
      const isPaused = pausedRef.current
      const isReduced = reducedRef.current
      const particleStride = avgFrameMs > 30 ? 2 : 1

      // 1. Deep-space infalling starfield
      for (const s of stars) {
        if (!isReduced && !isPaused) {
          s.angle += s.speed * stepScale * (220 / Math.max(120, s.radius))
          s.radius -= 0.1 * stepScale
          if (s.radius < 78) s.radius = Math.max(w, h) * 0.65
        }
        const x = cx + Math.cos(s.angle) * s.radius
        const y = cy + Math.sin(s.angle) * s.radius * 0.65
        ctx.fillStyle = isLight ? "#475569" : s.color
        ctx.globalAlpha = Math.min(isLight ? 0.45 : 0.85, Math.max(0.14, (s.radius - 75) / 300))
        ctx.beginPath()
        ctx.arc(x, y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. Gravitational lensing glow & Gargantua plasma disk
      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter"
      ctx.lineCap = "round"
      const diskScale = Math.max(0.7, scale)

      const haloGrad = ctx.createRadialGradient(cx, cy, 42 * diskScale, cx, cy, 172 * diskScale)
      haloGrad.addColorStop(0, "rgba(0,0,0,0)")
      haloGrad.addColorStop(0.28, isLight ? "rgba(217, 119, 6, 0.28)" : "rgba(254, 240, 138, 0.48)")
      haloGrad.addColorStop(0.45, isLight ? "rgba(194, 65, 12, 0.16)" : "rgba(251, 146, 60, 0.28)")
      haloGrad.addColorStop(0.72, isLight ? "rgba(3, 105, 161, 0.08)" : "rgba(56, 189, 248, 0.09)")
      haloGrad.addColorStop(1, "rgba(0,0,0,0)")
      ctx.globalAlpha = 1
      ctx.fillStyle = haloGrad
      ctx.beginPath()
      ctx.arc(cx, cy, 172 * diskScale, 0, Math.PI * 2)
      ctx.fill()

      for (let i = 0; i < plasma.length; i += particleStride) {
        const p = plasma[i]
        if (!isReduced && !isPaused) {
          p.angle += p.speed * stepScale * particleStride
        }
        const lx = Math.cos(p.angle) * p.r * diskScale
        const ly = Math.sin(p.angle) * p.r * 0.25 * diskScale
        const rx = lx * Math.cos(tilt) - ly * Math.sin(tilt)
        const ry = lx * Math.sin(tilt) + ly * Math.cos(tilt)

        const lensLift = Math.sin(p.angle) < 0 ? -Math.abs(Math.sin(p.angle)) * 28 * diskScale : 0
        const px = cx + rx
        const py = cy + ry + lensLift
        const dopplerBoost = 0.72 + 0.35 * Math.max(0, -Math.cos(p.angle))

        ctx.strokeStyle = isLight && p.color === "#fef9c3" ? "#d97706" : p.color
        ctx.globalAlpha = Math.min(1, p.alpha * dopplerBoost * (isLight ? 0.85 : 1))
        ctx.lineWidth = 1.6 * diskScale
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px - Math.sin(p.angle) * p.len * diskScale, py + Math.cos(p.angle) * 2.2 * diskScale)
        ctx.stroke()
      }

      // 3. Event Horizon Core Shadow
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.fillStyle = isLight ? "#0f111a" : "#000000"
      ctx.beginPath()
      ctx.arc(cx, cy, 50 * diskScale, 0, Math.PI * 2)
      ctx.fill()

      // Razor-sharp photon ring
      ctx.strokeStyle = isLight ? "#ea580c" : "#fef08a"
      ctx.lineWidth = 1.8 * diskScale
      ctx.globalAlpha = 0.88
      ctx.beginPath()
      ctx.arc(cx, cy, 51 * diskScale, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1

      if (!isReduced) {
        raf = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("resize", syncSize)
      window.visualViewport?.removeEventListener("resize", syncSize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  )
}

export function App() {
  const { config } = usePortfolioConfig()
  const { profile, highlights, achievements, trainings, activities, skillGroups, project, sideProjects, experience, education, certifications, hackathons } =
    config
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"
  const [booted, setBooted] = useState(false)
  const [classicView, setClassicView] = useState(false)
  const [activeId, setActiveId] = useState<ElectronId | null>(null)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [timeSec, setTimeSec] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)

  const electrons = useMemo(
    () =>
      ELECTRONS.map((e) =>
        e.id === "bio"
          ? { ...e, sub: profile.name }
          : e.id === "builds"
            ? { ...e, sub: `${sideProjects.length} Projects` }
            : e,
      ),
    [profile.name, sideProjects.length],
  )

  const svgRef = useRef<SVGSVGElement | null>(null)
  const { portrait, view, pxPerUnit, nodeScale } = useStageGeometry(svgRef)

  const pauseOrbit = !booted || paused || hovered || Boolean(reduced) || classicView

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveId(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (pauseOrbit) return
    let raf = 0
    let last = performance.now()
    function tick(now: number) {
      const dt = Math.min(1 / 24, (now - last) / 1000)
      last = now
      setTimeSec((t) => t + dt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [pauseOrbit])

  const positions = useMemo(() => {
    const raw = electrons.map((e) => {
      const pos = getElectronPos(e, e.phase + timeSec * e.speed, portrait)
      // Push label radially outward from center to reduce mid-orbit label crossing
      const vx = pos.x - CX
      const vy = pos.y - CY
      const dist = Math.hypot(vx, vy) || 1
      return {
        spec: e,
        x: pos.x,
        y: pos.y,
        labelOffsetX: (vx / dist) * 18 * nodeScale,
        labelOffsetY: vy < -20 ? -48 : 0,
      }
    })
    return raw
  }, [electrons, timeSec, portrait, nodeScale])

  const activeSpec = electrons.find((e) => e.id === activeId) ?? null

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1800)
  }

  if (classicView) {
    return (
      <div className="min-h-svh bg-[var(--bh-bg)] px-4 pb-24 pt-6 text-[var(--bh-ink)] sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-400/35 bg-[var(--bh-panel)] p-6">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                BLACK HOLE ATOM // CLASSIC DOSSIER
              </p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{profile.name}</h1>
              <p className="font-mono text-sm text-sky-700 dark:text-sky-300">{profile.title}</p>
              <p className="mt-1.5 text-xs text-[var(--bh-muted)]">{profile.tagline}</p>
            </div>
            <button
              type="button"
              onClick={() => setClassicView(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-orange-500/45 bg-orange-500/15 px-4 font-mono text-xs font-semibold text-orange-700 transition hover:bg-orange-500/25 dark:text-orange-300 sm:min-h-9"
            >
              <Atom size={14} /> Return to Black Hole
            </button>
          </header>
          <section className="rounded-2xl border border-orange-400/25 bg-[var(--bh-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              About &amp; Metrics
            </h2>
            <p className="text-sm leading-relaxed text-[var(--bh-muted)]">{profile.synopsis}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {achievements.map((a) => (
                <div key={a.label} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3 text-center">
                  <p className="font-mono text-base font-bold text-orange-700 dark:text-orange-300">{a.value}</p>
                  <p className="font-mono text-[11px] text-[var(--bh-muted)]">{a.label}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-orange-400/25 bg-[var(--bh-panel)] p-6 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Flagship Architecture — {project.name}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--bh-muted)]">{project.description}</p>
            <ArchitectureDiagram variant="blackhole" />
          </section>
          <section className="rounded-2xl border border-orange-400/25 bg-[var(--bh-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Side Builds ({sideProjects.length})
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {sideProjects.map((p) => (
                <div key={p.name} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">{p.name}</h3>
                    <a href={p.github} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                      GitHub
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-[var(--bh-muted)]">{p.description}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-orange-400/25 bg-[var(--bh-panel)] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Skills, Experience &amp; Contact
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.label} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                  <p className="font-mono text-xs font-bold uppercase">{g.label.replace("_", " ")}</p>
                  <p className="mt-1 text-xs text-[var(--bh-muted)]">{g.items.join(" · ")}</p>
                </div>
              ))}
            </div>
            {experience.map((e) => (
              <div key={e.company} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3.5">
                <p className="text-sm font-bold">{e.company} — {e.role}</p>
                <p className="mt-1 text-xs text-[var(--bh-muted)]">{e.summary}</p>
              </div>
            ))}
            <p className="font-mono text-xs text-[var(--bh-muted)]">
              {education.degree} · {education.college} ({education.year}) · {profile.links.email}
            </p>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-svh w-full overflow-hidden bg-[var(--bh-bg)] text-[var(--bh-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="blackhole" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Realistic Gargantua Black Hole & Gravitational Accretion Disk Canvas */}
      <GargantuaCanvas paused={paused || hovered} />

      {/* Minimal Top HUD Bar */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5 rounded-full border border-orange-400/35 bg-[var(--bh-panel)] px-3.5 py-1.5 backdrop-blur-md">
          <Atom size={16} className="text-orange-500" />
          <span className="font-mono text-xs font-semibold text-[var(--bh-ink)]">
            {profile.name}
          </span>
          <span className="hidden font-mono text-xs text-[var(--bh-muted)] sm:inline">
            Singularity atom
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setClassicView(true)}
            aria-label="Classic View"
            title="Classic View"
            className="inline-flex min-h-11 sm:h-9 sm:min-h-0 items-center gap-1.5 rounded-full border border-ds-border bg-[var(--bh-panel)] px-3 font-mono text-xs text-[var(--bh-ink)] backdrop-blur-md transition-colors duration-300 ease-bento hover:border-orange-400 hover:text-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <FileText size={12} aria-hidden="true" />
            <span className="hidden sm:inline">Classic View</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex min-h-11 sm:h-9 sm:min-h-0 items-center gap-1.5 rounded-full border border-ds-border bg-[var(--bh-panel)] px-3.5 font-mono text-xs text-[var(--bh-ink)] backdrop-blur-md transition-colors duration-300 ease-bento hover:border-orange-400 hover:text-orange-400 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            <span>{paused ? "Resume Orbit" : "Pause Orbit"}</span>
          </button>
        </div>
      </header>

      {/* Fullscreen Atomic Electron Shells & Clickable Nodes */}
      <svg
        ref={svgRef}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className="relative z-10 h-full w-full select-none"
        role="img"
        aria-label="Black hole singularity with revolving atomic electron portfolio nodes"
      >
        <defs>
          <filter id="atom-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Atomic Elliptical Orbit Paths */}
        {ORBIT_SHELLS.map((o) => (
          <ellipse
            key={o.shell}
            cx={CX}
            cy={CY}
            rx={o.rx}
            ry={o.ry}
            transform={shellTransform(o.tiltDeg, portrait)}
            vectorEffect="non-scaling-stroke"
            fill="none"
            stroke={o.color}
            strokeWidth="1.2"
            strokeOpacity="0.28"
            strokeDasharray="6 5"
          />
        ))}

        {/* Event Horizon Center Label */}
        <text
          x={CX}
          y={CY}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fed7aa"
          fontSize={MIN_LABEL_PX / pxPerUnit}
          fontWeight="600"
          className="pointer-events-none font-mono"
        >
          {profile.name}
        </text>

        {/* Revolving Electron Nodes */}
        {positions.map(({ spec, x, y, labelOffsetX, labelOffsetY }) => {
          const isAct = spec.id === activeId
          const halfW = LABEL_HALF_W * nodeScale
          const labelX = Math.min(view.x + view.w - halfW - 4, Math.max(view.x + halfW + 4, x + labelOffsetX))
          const labelDx = (labelX - x) / nodeScale
          return (
            <g
              key={spec.id}
              transform={`translate(${x}, ${y}) scale(${nodeScale})`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHovered(true)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setHovered(false)
              }}
              onClick={() => setActiveId(spec.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setActiveId(spec.id)
                }
              }}
              aria-label={`Open ${spec.label}`}
              aria-pressed={isAct}
              className="bh-node cursor-pointer focus-visible:outline-2 focus-visible:outline-orange-300"
            >
              <circle r="22" fill="transparent" />
              <circle
                r={isAct ? 26 : 18}
                fill={spec.color}
                opacity={isAct ? 0.3 : 0.14}
                filter={isAct ? "url(#atom-glow)" : undefined}
              />
              <circle
                r={isAct ? 13 : 10}
                fill="#050711"
                stroke={spec.color}
                strokeWidth={isAct ? 3 : 2}
              />
              <circle r="4.2" fill="#ffffff" />
              <circle className="bh-node-ring" r="17" fill="none" stroke="#fed7aa" strokeWidth="1.5" />

              <g transform={`translate(${labelDx}, ${labelOffsetY})`}>
                <rect
                  x={-LABEL_HALF_W}
                  y="16"
                  width={LABEL_HALF_W * 2}
                  height="28"
                  rx="6"
                  fill="rgba(3, 5, 12, 0.86)"
                  stroke={isAct ? spec.color : "rgba(255,255,255,0.18)"}
                  strokeWidth="1"
                />
                <text y="28.5" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="600" className="font-sans">
                  {spec.label}
                </text>
                <text y="39.5" textAnchor="middle" fill={spec.color} fontSize="9" className="font-mono">
                  {spec.sub}
                </text>
              </g>
            </g>
          )
        })}
      </svg>

      {!activeSpec && (
        <>
          <div className={`pointer-events-none fixed bottom-4 left-4 z-20 hidden max-w-[calc(100vw-2rem)] truncate rounded-full border px-3.5 py-1.5 font-mono text-xs backdrop-blur-md md:block ${isLight ? "border-orange-600/35 bg-[var(--bh-panel)] text-orange-700" : "border-orange-400/30 bg-black/70 text-orange-200"}`}>
            Hover a node to pause the orbit, click it to open
          </div>
          <nav
            aria-label="Electron sections"
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-orange-400/30 bg-[var(--bh-panel)] px-3 py-2 backdrop-blur-md [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
          >
            {electrons.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setActiveId(e.id)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-orange-400/25 bg-[var(--bh-inset)] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[var(--bh-ink)]"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: e.color }} />
                <span>{e.label}</span>
              </button>
            ))}
          </nav>
        </>
      )}

      {/* Side-Top Pop-up Content Drawer when an Electron Node is Clicked */}
      <AnimatePresence>
        {activeSpec && (
          <motion.aside
            key={activeSpec.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -18, x: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -14, x: 14, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="ds-fade-group fixed inset-x-3 top-16 z-30 flex max-h-[calc(100svh-12rem)] flex-col overflow-hidden rounded-2xl border border-orange-400/40 bg-[var(--bh-panel)] shadow-[var(--ds-shadow-orange)] backdrop-blur-xl sm:inset-x-auto sm:right-4 sm:w-[min(92vw,520px)] md:max-h-[calc(100svh-5.5rem)]"
          >
            <div className="flex items-center justify-between gap-3 bg-[var(--bh-inset)] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs" style={{ color: activeSpec.color }}>
                  Shell {activeSpec.shell + 1} · {activeSpec.sub}
                </p>
                <h2 className="text-base font-semibold text-[var(--bh-ink)]">{activeSpec.label}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                aria-label="Close panel"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ds-border bg-[var(--bh-inset)] text-[var(--bh-muted)] transition-colors duration-300 ease-bento hover:border-orange-400 hover:text-orange-300 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {activeSpec.id === "bio" && (
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-sky-700 dark:text-sky-300">{profile.name}</h3>
                  <p className="font-mono text-xs text-orange-700 dark:text-orange-300">{profile.title}</p>
                  <blockquote className="ds-quote rounded-xl bg-[var(--bh-inset)] p-3 font-mono text-xs text-amber-900 dark:text-amber-200">
                    <mark className="ds-highlight bg-orange-500/18 text-amber-900 dark:text-amber-200">
                      {profile.tagline}
                    </mark>
                  </blockquote>
                  <p className="text-xs leading-relaxed text-[var(--bh-muted)] sm:text-sm">{profile.synopsis}</p>
                  <ul className="space-y-1.5 pt-1">
                    {highlights.map((h) => (
                      <li key={h} className="rounded-lg border border-ds-border/60 bg-[var(--bh-inset)] px-3 py-1.5 text-xs text-[var(--bh-muted)]">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeSpec.id === "skills" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {skillGroups.map((g) => (
                    <div key={g.label} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                      <p className="font-mono text-xs font-semibold uppercase text-violet-700 dark:text-violet-300">
                        {g.label.replace("_", " ")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.items.map((i) => (
                          <span key={i} className="rounded border border-ds-border/60 bg-[var(--bh-panel)] px-2 py-0.5 font-mono text-[11px] text-[var(--bh-ink)]">
                            {i}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSpec.id === "flagship" && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-orange-700 dark:text-orange-300">{project.name}</h3>
                  <p className="text-xs leading-relaxed text-[var(--bh-muted)]">{project.description}</p>
                  <ArchitectureDiagram variant="blackhole" />
                  <div className="space-y-2">
                    {project.diffs.map((d) => (
                      <div key={d.label} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                        <p className="font-mono text-xs font-semibold text-orange-700 dark:text-orange-300">{d.label}</p>
                        <p className="mt-1 text-xs text-[var(--bh-muted)]">{d.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSpec.id === "builds" && (
                <div className="space-y-3">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--bh-ink)]">{p.name}</h3>
                        <div className="flex gap-2">
                          <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-700 dark:text-amber-300">
                            <GitHubIcon size={12} /> Code
                          </a>
                          {p.live && (
                            <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-700 dark:text-sky-300">
                              <ExternalLink size={12} /> Live
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--bh-muted)]">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSpec.id === "career" && (
                <div className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.company} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3.5">
                      <p className="text-sm font-bold text-[var(--bh-ink)]">{e.company}</p>
                      <p className="font-mono text-xs text-emerald-700 dark:text-emerald-300">{e.role} · {e.period}</p>
                      <p className="mt-1.5 text-xs text-[var(--bh-muted)]">{e.summary}</p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3.5">
                    <p className="text-sm font-bold text-[var(--bh-ink)]">{education.college}</p>
                    <p className="text-xs text-[var(--bh-muted)]">{education.degree}</p>
                    <p className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-300">{education.cgpa} · {education.grades}</p>
                  </div>
                  {trainings.concat(activities).map((t) => (
                    <p key={t} className="rounded-lg border border-ds-border/60 bg-[var(--bh-inset)] px-3 py-1.5 text-xs text-[var(--bh-muted)]">
                      {t}
                    </p>
                  ))}
                </div>
              )}

              {activeSpec.id === "awards" && (
                <div className="space-y-3">
                  {hackathons.map((h) => (
                    <div key={`${h.name}-${h.year}`} className="flex justify-between gap-2 rounded-xl border border-orange-500/35 bg-orange-500/12 p-3">
                      <span className="text-xs font-bold text-orange-900 dark:text-orange-200">{h.name} — {h.result}</span>
                      <span className="shrink-0 font-mono text-xs text-orange-700 dark:text-orange-300">{h.year}</span>
                    </div>
                  ))}
                  {certifications.map((c) => (
                    <div key={c.name} className="flex justify-between gap-2 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                      <span className="flex items-center gap-2 text-xs text-[var(--bh-ink)]">
                        <Award size={14} className="shrink-0 text-pink-600 dark:text-pink-400" /> {c.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-sky-700 dark:text-sky-300">{c.year}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSpec.id === "telemetry" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                    {achievements.map((a) => (
                      <div key={a.label} className="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-2.5 text-center">
                        <p className="font-mono text-sm font-bold text-orange-700 dark:text-orange-300">{a.value}</p>
                        <p className="font-mono text-[11px] text-[var(--bh-muted)]">{a.label}</p>
                      </div>
                    ))}
                  </div>
                  <TelemetryCardImg
                    kind="github-stats"
                    alt="GitHub stats"
                    className="w-full rounded-xl border border-ds-border/60"
                    fallbackClassName="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3 text-xs text-[var(--bh-ink)]"
                  />
                  <TelemetryCardImg
                    kind="leetcode"
                    alt="LeetCode stats"
                    className="w-full rounded-xl border border-ds-border/60"
                    fallbackClassName="rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3 text-xs text-[var(--bh-ink)]"
                  />
                </div>
              )}

              {activeSpec.id === "contact" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-xs"><Mail size={14} className="shrink-0 text-orange-600 dark:text-orange-300" /> <span className="truncate">{profile.links.email}</span></span>
                    <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex min-h-11 sm:min-h-8 shrink-0 items-center gap-1 rounded border border-orange-500/40 px-2.5 py-1 font-mono text-[11px] transition-colors duration-300 ease-bento hover:bg-orange-500/10">
                      {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "email" ? "Copied" : copied === "err:email" ? "Blocked" : "Copy"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-3">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-xs"><Phone size={14} className="shrink-0 text-sky-600 dark:text-sky-300" /> <span className="truncate">{profile.links.phone}</span></span>
                    <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex min-h-11 sm:min-h-8 shrink-0 items-center gap-1 rounded border border-sky-500/40 px-2.5 py-1 font-mono text-[11px] transition-colors duration-300 ease-bento hover:bg-orange-500/10">
                      {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "phone" ? "Copied" : copied === "err:phone" ? "Blocked" : "Copy"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                    <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-orange-400"><GitHubIcon size={14} /> GitHub</a>
                    <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-orange-400"><LinkedInIcon size={14} /> LinkedIn</a>
                    <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-ds-border/60 bg-[var(--bh-inset)] p-2.5 font-mono text-xs transition-colors duration-300 ease-bento hover:border-sky-400"><Code2 size={14} /> LeetCode</a>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
