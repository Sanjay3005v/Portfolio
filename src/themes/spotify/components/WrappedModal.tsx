import { ChevronLeft, ChevronRight, ExternalLink, FileText, Pause, Play, Sparkles, X } from "lucide-react"
import { useEffect, useState } from "react"
import { SPOTIFY_STATS } from "../data/spotifyData"

interface WrappedModalProps {
  onClose: () => void
  onOpenCollection: (id: string) => void
  onOpenResume: () => void
}

const SLIDE_COUNT = 5

export function WrappedModal({ onClose, onOpenCollection, onOpenResume }: WrappedModalProps) {
  const [slide, setSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  useEffect(() => {
    if (!autoPlay) return
    const timer = window.setInterval(() => {
      setSlide((s) => (s + 1) % SLIDE_COUNT)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [autoPlay])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") {
        setAutoPlay(false)
        setSlide((s) => Math.min(SLIDE_COUNT - 1, s + 1))
      }
      if (e.key === "ArrowLeft") {
        setAutoPlay(false)
        setSlide((s) => Math.max(0, s - 1))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const { profile, achievements, hackathons, certifications, education } = SPOTIFY_STATS

  const topStacks = [
    { name: "C# & .NET 10.0", detail: "ASP.NET Core • EF Core • Clean Arch" },
    { name: "AI & RAG Systems", detail: "Multi-LLM Fallback • LangChain • Claude" },
    { name: "React 19 & Angular 22", detail: "TypeScript 6.0 • Tailwind • Next.js" },
    { name: "SQL Server & Postgres", detail: "SQLite • Neon • MongoDB • MySQL" },
    { name: "Azure & Google Cloud", detail: "AZ-900 • Vercel • CI/CD" },
  ]

  const topBuilds = [
    { name: "Pet Insurance Quote System", tag: "Flagship .NET 10 + Angular 22 POC" },
    { name: "Enterprise RAG Knowledge Assistant", tag: "Citation-grounded Multi-LLM Q&A" },
    { name: "Maverick Mindset", tag: "AI Onboarding & Code Evaluation" },
    { name: "Maverick Bank", tag: "National Codeathon Full-Stack App" },
    { name: "SyncCast", tag: "5–10ms Wi-Fi Multi-Device Audio Sync" },
  ]

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-0 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-full w-full flex-col overflow-hidden bg-[#121212] text-white shadow-2xl sm:h-[660px] sm:max-w-[440px] sm:rounded-2xl sm:border sm:border-white/15"
      >
        {/* Iridescent 2026 Wrapped Thermal / Sonar Aura Background */}
        <div
          className="pointer-events-none absolute inset-0 transition-all ease-bento duration-700"
          style={{
            background:
              slide === 0
                ? "radial-gradient(circle at 20% 20%, #8b8cf6 0%, #3b1d7a 40%, #121212 85%)"
                : slide === 1
                  ? "radial-gradient(circle at 80% 25%, #b8f347 0%, #0f766e 45%, #121212 88%)"
                  : slide === 2
                    ? "radial-gradient(circle at 30% 75%, #fb923c 0%, #7c3aed 48%, #121212 90%)"
                    : slide === 3
                      ? "radial-gradient(circle at 75% 20%, #99f6e4 0%, #4338ca 45%, #121212 88%)"
                      : "linear-gradient(155deg, #3b1d7a 0%, #164e63 45%, #121212 92%)",
          }}
        />

        {/* Concentric Sonic-Wave Arcs & Tilted Spiral SVG */}
        <svg
          viewBox="0 0 400 600"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <ellipse
            cx="280"
            cy="140"
            rx="210"
            ry="110"
            transform="rotate(-22 280 140)"
            stroke="#b8f347"
            strokeWidth="1.5"
          />
          <ellipse
            cx="280"
            cy="140"
            rx="165"
            ry="82"
            transform="rotate(-22 280 140)"
            stroke="#99f6e4"
            strokeWidth="1.5"
          />
          <ellipse
            cx="280"
            cy="140"
            rx="120"
            ry="56"
            transform="rotate(-22 280 140)"
            stroke="#c4b5fd"
            strokeWidth="1.5"
          />
          <circle cx="90" cy="490" r="180" stroke="#fb923c" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="90" cy="490" r="130" stroke="#b8f347" strokeWidth="1.2" />
        </svg>

        {/* Vertical Outlined 2026 Motif on Right Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 right-2 z-0 select-none font-black tracking-tighter text-transparent"
          style={{
            writingMode: "vertical-rl",
            fontSize: "76px",
            lineHeight: 0.9,
            WebkitTextStroke: "1.5px rgba(255,255,255,0.22)",
          }}
        >
          2026
        </div>

        {/* Top Story Progress Bars & Controls */}
        <div className="relative z-20 px-4 pt-3">
          <div className="flex gap-1.5">
            {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Wrapped slide ${i + 1}`}
                onClick={() => {
                  setAutoPlay(false)
                  setSlide(i)
                }}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
              >
                <div
                  className={`h-full rounded-full transition-all ease-bento duration-300 ${
                    i <= slide ? "w-full bg-[#b8f347]" : "w-0 bg-white"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#b8f347] px-2.5 py-0.5 text-[11px] font-black tracking-wider text-black uppercase">
                2026 Wrapped
              </span>
              <span className="text-xs font-bold text-white/80">{profile.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? "Pause story" : "Play story"}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white transition-colors duration-300 ease-bento hover:bg-black/60"
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close 2026 Wrapped"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white transition-colors duration-300 ease-bento hover:bg-black/60"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Slide Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-between px-6 py-6">
          {slide === 0 && (
            <div className="my-auto">
              <p className="font-mono text-xs font-bold tracking-widest text-[#b8f347] uppercase">
                Your Year in Code
              </p>
              <h2 className="mt-2 text-4xl font-black leading-[1.05] tracking-tight text-[#c4b5fd]">
                2026
                <br />
                Wrapped
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/90">
                From enterprise <span className="font-bold text-[#b8f347]">.NET 10</span>{" "}
                microservices to multi-LLM <span className="font-bold text-[#99f6e4]">RAG</span>{" "}
                systems — here is {profile.name}&rsquo;s engineering year in review.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
                {achievements.map((a) => (
                  <div
                    key={a.label}
                    className="rounded-xl border border-white/15 bg-black/45 p-3 backdrop-blur-sm"
                  >
                    <p className="text-lg font-black text-[#b8f347]">{a.value}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-white/75">{a.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 1 && (
            <div className="my-auto">
              <p className="font-mono text-xs font-bold tracking-widest text-[#b8f347] uppercase">
                Consistency Unmatched
              </p>
              <h2 className="mt-2 text-3xl font-black leading-tight tracking-tight">
                How many problems did you solve?
              </h2>
              <div className="mt-6 rounded-2xl border border-[#b8f347]/40 bg-black/50 p-5 backdrop-blur-sm">
                <p className="text-5xl font-black text-[#b8f347]">350+</p>
                <p className="mt-1 text-sm font-bold text-white">LeetCode Problems Solved</p>
                <p className="mt-3 text-xs leading-relaxed text-white/80">
                  Backed by a <span className="font-bold text-[#99f6e4]">200-day</span> daily
                  streak and mentoring peers on structured DSA roadmaps.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {hackathons.map((h) => (
                  <span
                    key={h.year}
                    className="rounded-full bg-[#b8f347] px-3 py-1 text-xs font-black text-black"
                  >
                    {h.result} · {h.name} ({h.year})
                  </span>
                ))}
              </div>
            </div>
          )}

          {slide === 2 && (
            <div className="my-auto">
              <p className="font-mono text-xs font-bold tracking-widest text-[#fdba74] uppercase">
                Top Tech Stack
              </p>
              <h2 className="mt-2 text-3xl font-black leading-tight tracking-tight">
                Which stack did you spend the most time with?
              </h2>
              <div className="mt-5 space-y-2.5">
                {topStacks.map((st, idx) => (
                  <div
                    key={st.name}
                    className="flex items-center gap-3 rounded-xl bg-black/50 px-3.5 py-2.5 backdrop-blur-sm"
                  >
                    <span className="w-5 text-lg font-black text-[#b8f347]">{idx + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{st.name}</p>
                      <p className="truncate text-[11px] text-white/70">{st.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 3 && (
            <div className="my-auto">
              <p className="font-mono text-xs font-bold tracking-widest text-[#99f6e4] uppercase">
                Your Top Builds 2026
              </p>
              <h2 className="mt-2 text-3xl font-black leading-tight tracking-tight">
                Top shipped projects on repeat
              </h2>
              <div className="mt-5 space-y-2.5">
                {topBuilds.map((b, idx) => (
                  <div
                    key={b.name}
                    className="flex items-center gap-3 rounded-xl bg-black/50 px-3.5 py-2.5 backdrop-blur-sm"
                  >
                    <span className="w-5 text-lg font-black text-[#99f6e4]">{idx + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{b.name}</p>
                      <p className="truncate text-[11px] text-white/70">{b.tag}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slide === 4 && (
            <div className="my-auto">
              <div className="rounded-2xl border border-white/20 bg-black/55 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b8f347]">
                    <Sparkles size={14} /> Developer Aura
                  </span>
                  <span className="font-mono text-[11px] text-white/60">2026 WRAPPED</span>
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
                  The Fullstack AI Architect
                </h2>
                <p className="mt-1 text-xs text-white/75">
                  {profile.title} · {education.cgpa} ({education.year})
                </p>

                <div className="mt-4 space-y-1.5 text-xs">
                  {certifications.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-1.5"
                    >
                      <span className="truncate font-medium text-white">{c.name}</span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] text-[#b8f347]">
                        {c.year}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenCollection("wrapped-2026")
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b8f347] py-2.5 text-xs font-black text-black transition duration-300 ease-bento hover:scale-[1.02]"
                  >
                    Explore Your Top Builds 2026 <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenResume()
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/30 py-2.5 text-xs font-bold text-white transition duration-300 ease-bento hover:border-white"
                  >
                    <FileText size={13} /> Open Full Resume
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Prev / Next Story Controls */}
          <div className="flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false)
                setSlide((s) => Math.max(0, s - 1))
              }}
              disabled={slide === 0}
              className="inline-flex items-center gap-1 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-30"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span className="font-mono text-[11px] text-white/70">
              {slide + 1} / {SLIDE_COUNT}
            </span>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false)
                if (slide === SLIDE_COUNT - 1) onClose()
                else setSlide((s) => s + 1)
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#b8f347] px-3.5 py-1.5 text-xs font-black text-black"
            >
              {slide === SLIDE_COUNT - 1 ? "Done" : "Next"} <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
