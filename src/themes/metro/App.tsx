import { useState } from "react"
import { motion } from "framer-motion"
import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  TrainFront,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type StationId =
  | "central"
  | "skills"
  | "flagship"
  | "builds"
  | "hexaware"
  | "awards"
  | "metrics"
  | "terminal"

type Station = {
  id: StationId
  name: string
  line: string
  color: string
  x: number
  y: number
}

const STATIONS: Station[] = [
  { id: "central", name: "Central Bio", line: "Main Line", color: "#38bdf8", x: 110, y: 220 },
  { id: "skills", name: "Stack Junction", line: "Frontend Line", color: "#a78bfa", x: 265, y: 120 },
  { id: "flagship", name: ".NET 10 Express", line: "Backend Line", color: "#38bdf8", x: 430, y: 220 },
  { id: "builds", name: "RAG & Builds", line: "AI & Cloud Line", color: "#2dd4bf", x: 280, y: 340 },
  { id: "hexaware", name: "Hexaware Plaza", line: "Backend Line", color: "#38bdf8", x: 610, y: 140 },
  { id: "awards", name: "Trophy Square", line: "Express Line", color: "#fbbf24", x: 615, y: 335 },
  { id: "metrics", name: "Telemetry Bay", line: "AI & Cloud Line", color: "#2dd4bf", x: 800, y: 190 },
  { id: "terminal", name: "Signal Gate", line: "Express Line", color: "#fbbf24", x: 815, y: 315 },
]

export function App() {
  const [activeId, setActiveId] = useState<StationId>("central")
  const [copied, setCopied] = useState<string | null>(null)
  const active = STATIONS.find((s) => s.id === activeId) ?? STATIONS[0]

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90 px-4 py-3">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <TrainFront size={18} />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                CAREER METRO // TRANSIT MAP
              </p>
              <p className="text-xs font-semibold text-white">
                {profile.name} — Next Stop: {active.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-[10px]">
            <span className="flex items-center gap-1.5 text-sky-400">
              <span className="h-2 w-4 rounded-full bg-sky-400" /> Backend
            </span>
            <span className="flex items-center gap-1.5 text-violet-400">
              <span className="h-2 w-4 rounded-full bg-violet-400" /> Frontend
            </span>
            <span className="flex items-center gap-1.5 text-teal-400">
              <span className="h-2 w-4 rounded-full bg-teal-400" /> AI & Cloud
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="h-2 w-4 rounded-full bg-amber-400" /> Express
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1380px] grid-cols-1 gap-4 p-4 lg:grid-cols-[1.1fr_1fr]">
        {/* Transit Map */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <svg viewBox="0 0 920 440" className="h-[340px] w-full sm:h-[460px]">
            {/* Color-coded Metro Lines */}
            <path d="M 110 220 L 430 220 L 610 140 L 800 190" stroke="#38bdf8" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
            <path d="M 110 220 L 265 120 L 610 140" stroke="#a78bfa" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            <path d="M 110 220 L 280 340 L 430 220 L 800 190" stroke="#2dd4bf" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            <path d="M 280 340 L 615 335 L 815 315" stroke="#fbbf24" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />

            {/* Stations */}
            {STATIONS.map((s) => {
              const isAct = s.id === activeId
              return (
                <g
                  key={s.id}
                  transform={`translate(${s.x}, ${s.y})`}
                  onClick={() => setActiveId(s.id)}
                  className="cursor-pointer"
                >
                  <circle
                    r={isAct ? 16 : 11}
                    fill="#090d16"
                    stroke={s.color}
                    strokeWidth={isAct ? 4 : 3}
                  />
                  <text
                    y={28}
                    textAnchor="middle"
                    fill={isAct ? "#ffffff" : "#94a3b8"}
                    fontSize="11.5"
                    className="font-mono font-semibold"
                  >
                    {s.name}
                  </text>
                </g>
              )
            })}

            {/* Gliding Metro Train */}
            <motion.g
              initial={false}
              animate={{ x: active.x, y: active.y }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
            >
              <rect x="-14" y="-9" width="28" height="18" rx="5" fill="#ffffff" stroke="#38bdf8" strokeWidth="2.5" />
              <circle cx="-6" cy="0" r="2.5" fill="#090d16" />
              <circle cx="6" cy="0" r="2.5" fill="#090d16" />
            </motion.g>
          </svg>
        </div>

        {/* Station Timetable / Content */}
        <section className="max-h-[78vh] overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: active.color }}>
                {active.line}
              </span>
              <h2 className="text-lg font-bold text-white">{active.name}</h2>
            </div>
            <span className="rounded bg-slate-950 px-2.5 py-1 font-mono text-[10px] text-slate-400">
              ON TIME
            </span>
          </div>

          {activeId === "central" && (
            <div className="space-y-3">
              <p className="font-mono text-xs text-amber-300">"{profile.tagline}"</p>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">{profile.synopsis}</p>
              <ul className="space-y-1.5">
                {highlights.map((h) => (
                  <li key={h} className="rounded border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeId === "skills" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.label} className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <p className="font-mono text-xs font-semibold uppercase text-violet-300">{g.label.replace("_", " ")}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <span key={i} className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200">{i}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeId === "flagship" && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white">{project.name}</h3>
              <p className="text-xs leading-relaxed text-slate-300">{project.description}</p>
              <ArchitectureDiagram />
              <div className="space-y-2">
                {project.diffs.map((d) => (
                  <div key={d.label} className="rounded border border-slate-800 bg-slate-950 p-3">
                    <p className="text-xs font-semibold text-sky-300">{d.label}</p>
                    <p className="mt-1 text-xs text-slate-300">{d.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeId === "builds" && (
            <div className="space-y-3">
              {sideProjects.map((p) => (
                <div key={p.name} className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">{p.name}</h3>
                    <div className="flex gap-2">
                      <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-sky-400">
                        <GitHubIcon size={12} /> Code
                      </a>
                      {p.live && (
                        <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[11px] text-teal-400">
                          <ExternalLink size={12} /> Live
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{p.description}</p>
                </div>
              ))}
            </div>
          )}

          {activeId === "hexaware" && (
            <div className="space-y-3">
              {experience.map((e) => (
                <div key={e.company} className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                  <p className="text-sm font-bold text-white">{e.company}</p>
                  <p className="font-mono text-xs text-sky-400">{e.role} · {e.period}</p>
                  <p className="mt-2 text-xs text-slate-300">{e.summary}</p>
                </div>
              ))}
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <p className="text-sm font-bold text-white">{education.college}</p>
                <p className="text-xs text-slate-300">{education.degree}</p>
                <p className="mt-1 font-mono text-xs text-emerald-300">{education.cgpa} · {education.grades}</p>
              </div>
              {trainings.concat(activities).map((t) => (
                <p key={t} className="rounded border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300">{t}</p>
              ))}
            </div>
          )}

          {activeId === "awards" && (
            <div className="space-y-3">
              {hackathons.map((h) => (
                <div key={`${h.name}-${h.year}`} className="flex justify-between rounded-lg border border-amber-400/35 bg-amber-400/10 p-3">
                  <span className="text-xs font-semibold text-white">{h.name} — {h.result}</span>
                  <span className="font-mono text-xs text-amber-300">{h.year}</span>
                </div>
              ))}
              {certifications.map((c) => (
                <div key={c.name} className="flex justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <span className="flex items-center gap-2 text-xs text-slate-200"><Award size={14} className="text-amber-300" /> {c.name}</span>
                  <span className="font-mono text-xs text-sky-400">{c.year}</span>
                </div>
              ))}
            </div>
          )}

          {activeId === "metrics" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {achievements.map((a) => (
                  <div key={a.label} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <p className="font-mono text-sm font-bold text-teal-400">{a.value}</p>
                    <p className="font-mono text-[10px] text-slate-400">{a.label}</p>
                  </div>
                ))}
              </div>
              <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=090d16&hide_border=true&text_color=e2e8f0&icon_color=2dd4bf&title_color=38bdf8`} alt="GitHub stats" className="w-full rounded-lg border border-slate-800" />
              <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full rounded-lg border border-slate-800" />
            </div>
          )}

          {activeId === "terminal" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Mail size={14} className="text-sky-400" /> {profile.links.email}</span>
                <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 font-mono text-[10px]">
                  {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "email" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Phone size={14} className="text-teal-400" /> {profile.links.phone}</span>
                <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 font-mono text-[10px]">
                  {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "phone" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-sky-400"><GitHubIcon size={14} /> GitHub</a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-sky-400"><LinkedInIcon size={14} /> LinkedIn</a>
                <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-amber-400"><Code2 size={14} /> LeetCode</a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
