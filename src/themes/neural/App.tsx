import { useState, type FormEvent } from "react"
import { motion } from "framer-motion"
import {
  Award,
  Brain,
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type NodeKey =
  | "bio"
  | "skills"
  | "flagship"
  | "projects"
  | "career"
  | "awards"
  | "stats"
  | "contact"

type GraphNode = {
  id: NodeKey
  label: string
  x: number
  y: number
  color: string
}

const NODES: GraphNode[] = [
  { id: "bio", label: "Sanjay V", x: 160, y: 240, color: "#38bdf8" },
  { id: "skills", label: "Skills Vector", x: 320, y: 110, color: "#a78bfa" },
  { id: "flagship", label: ".NET 10 Flagship", x: 480, y: 240, color: "#2dd4bf" },
  { id: "projects", label: "AI / RAG Builds", x: 320, y: 375, color: "#fbbf24" },
  { id: "career", label: "Hexaware & Edu", x: 645, y: 120, color: "#60a5fa" },
  { id: "awards", label: "Certs & Wins", x: 650, y: 365, color: "#f472b6" },
  { id: "stats", label: "Live Telemetry", x: 825, y: 185, color: "#34d399" },
  { id: "contact", label: "Ping / Hire", x: 825, y: 320, color: "#fb7185" },
]

const EDGES: [NodeKey, NodeKey][] = [
  ["bio", "skills"],
  ["bio", "projects"],
  ["bio", "flagship"],
  ["skills", "flagship"],
  ["skills", "career"],
  ["projects", "flagship"],
  ["projects", "awards"],
  ["flagship", "career"],
  ["flagship", "awards"],
  ["career", "stats"],
  ["awards", "contact"],
  ["stats", "contact"],
]

const SUGGESTIONS = [
  "What's his .NET 10 architecture?",
  "How did he build Multi-LLM fallback?",
  "Certifications & hackathon wins?",
  "LeetCode & GitHub stats?",
]

function runRagQuery(q: string): { answer: string; cited: NodeKey[] } {
  const lower = q.toLowerCase()
  if (lower.includes("rag") || lower.includes("llm") || lower.includes("ai") || lower.includes("fallback")) {
    return {
      answer:
        "Sanjay built Enterprise RAG Knowledge Assistant (RBAC, citation-grounded answers, and multi-LLM fallback reliability across Vercel, Render, and Neon) plus Maverick Mindset (AI onboarding with personalized learning plans). His AI stack includes Agentic AI, OpenAI LLM, Claude Code, RAG, and LangChain.",
      cited: ["projects", "skills"],
    }
  }
  if (lower.includes(".net") || lower.includes("architecture") || lower.includes("pet") || lower.includes("angular")) {
    return {
      answer:
        "His flagship Pet Insurance Quote Management System uses Clean Architecture + Repository Pattern on ASP.NET Core 10, EF Core + SQLite, JWT Bearer + BCrypt auth, ClosedXML Excel roundtrips, Scalar OpenAPI, Angular 22 SPA, and 21 passing NUnit + Moq tests.",
      cited: ["flagship", "skills"],
    }
  }
  if (lower.includes("cert") || lower.includes("hack") || lower.includes("win") || lower.includes("award")) {
    return {
      answer:
        "Sanjay won 1st Place twice in the Hexaware Mavericks Hackathon (2025 & 2026) and earned Anthropic Certified Claude Developer – Foundation (2026), Oracle Fusion AI Agent Studio Certified Foundations Associate (2026), and Microsoft Azure Fundamentals AZ-900 (2026).",
      cited: ["awards", "career"],
    }
  }
  if (lower.includes("leetcode") || lower.includes("github") || lower.includes("stat") || lower.includes("streak")) {
    return {
      answer:
        "He maintains a 200-day LeetCode streak with 350+ problems solved, plus live GitHub activity across full-stack .NET, React, Angular, and AI repositories.",
      cited: ["stats", "bio"],
    }
  }
  if (lower.includes("contact") || lower.includes("hire") || lower.includes("email") || lower.includes("phone")) {
    return {
      answer: `Reach Sanjay V directly at ${profile.links.email} or ${profile.links.phone}, or connect via GitHub, LinkedIn, and LeetCode.`,
      cited: ["contact", "bio"],
    }
  }
  return {
    answer: `${profile.name} is a ${profile.title} at Hexaware Technologies Ltd. (B.E. ECE, 8.6 CGPA) specializing in C# .NET 10, React 19, Angular 22, Python, SQL Server 2022, Azure, and AI/RAG systems.`,
    cited: ["bio", "career", "skills"],
  }
}

export function App() {
  const [selected, setSelected] = useState<NodeKey>("flagship")
  const [query, setQuery] = useState("")
  const [ragResult, setRagResult] = useState<{ answer: string; cited: NodeKey[] } | null>(() =>
    runRagQuery(SUGGESTIONS[0]),
  )
  const [copied, setCopied] = useState<string | null>(null)

  function ask(text: string) {
    if (!text.trim()) return
    const res = runRagQuery(text)
    setRagResult(res)
    setSelected(res.cited[0])
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    ask(query)
  }

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  const getN = (id: NodeKey) => NODES.find((n) => n.id === id) ?? NODES[0]

  return (
    <div className="min-h-screen bg-[#060916] text-slate-100">
      {/* Top Ask Sanjay-RAG Bar */}
      <header className="border-b border-slate-800/90 bg-slate-950/85 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-400/15 text-violet-300">
                <Brain size={17} />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                  AI NEURAL GRAPH // SANJAY-RAG
                </p>
                <p className="text-xs font-semibold text-white">
                  {profile.name} — Vector Knowledge Resume
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-1 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 sm:max-w-md"
            >
              <Search size={14} className="text-violet-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask Sanjay-RAG (e.g. 'multi-LLM fallback', '.NET 10')..."
                className="w-full bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded bg-violet-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-300 hover:bg-violet-500/35"
              >
                Retrieve
              </button>
            </form>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] text-slate-500">Suggested:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s)
                  ask(s)
                }}
                className="rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-0.5 font-mono text-[10px] text-slate-300 transition hover:border-violet-400/60 hover:text-violet-300"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Split: Knowledge Graph + Inspector */}
      <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-4 p-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Left: SVG Neural Graph + RAG Answer */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
            <svg viewBox="0 0 960 480" className="h-[340px] w-full sm:h-[420px]">
              {EDGES.map(([a, b]) => {
                const n1 = getN(a)
                const n2 = getN(b)
                const isLit =
                  selected === a ||
                  selected === b ||
                  (ragResult?.cited.includes(a) && ragResult?.cited.includes(b))
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={n1.x}
                    y1={n1.y}
                    x2={n2.x}
                    y2={n2.y}
                    stroke={isLit ? "#a78bfa" : "#1e293b"}
                    strokeWidth={isLit ? 2.2 : 1.3}
                    strokeDasharray={isLit ? "none" : "4 4"}
                  />
                )
              })}

              {NODES.map((node) => {
                const isSelected = node.id === selected
                const isCited = ragResult?.cited.includes(node.id)
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelected(node.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      r={isSelected ? 32 : isCited ? 27 : 22}
                      fill={node.color}
                      opacity={isSelected ? 0.25 : isCited ? 0.18 : 0.08}
                    />
                    <circle
                      r={isSelected ? 20 : 16}
                      fill="#0f172a"
                      stroke={node.color}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <circle r={5} fill={node.color} />
                    <text
                      y={34}
                      textAnchor="middle"
                      fill={isSelected ? "#ffffff" : "#cbd5e1"}
                      fontSize="12"
                      className="font-mono font-semibold"
                    >
                      {node.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {ragResult && (
            <motion.div
              key={ragResult.answer}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-violet-500/35 bg-violet-950/20 p-4"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-violet-300">
                <Sparkles size={13} /> RETRIEVED GROUNDED ANSWER
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                {ragResult.answer}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] text-slate-400">Sources:</span>
                {ragResult.cited.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelected(id)}
                    className="rounded border border-violet-400/40 bg-violet-500/15 px-2 py-0.5 font-mono text-[10px] text-violet-200 hover:bg-violet-500/30"
                  >
                    [{getN(id).label}]
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Node Inspector */}
        <section className="max-h-[78vh] overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/75 p-5">
          {selected === "bio" && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-white">{profile.name}</h2>
              <p className="font-mono text-xs text-sky-400">{profile.title}</p>
              <p className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-amber-300">
                "{profile.tagline}"
              </p>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                {profile.synopsis}
              </p>
              <ul className="space-y-1.5 pt-2">
                {highlights.map((h) => (
                  <li key={h} className="rounded border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selected === "skills" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.label} className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <h3 className="font-mono text-xs font-semibold uppercase text-violet-300">
                    {g.label.replace("_", " ")}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <span key={i} className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {selected === "flagship" && (
            <div className="space-y-4">
              <div>
                <span className="rounded bg-teal-500/15 px-2 py-0.5 font-mono text-[11px] text-teal-300">
                  {project.tag} · {project.role}
                </span>
                <h2 className="mt-2 text-lg font-bold text-white">{project.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{project.description}</p>
              </div>
              <ArchitectureDiagram />
              <div className="space-y-2">
                {project.diffs.map((d) => (
                  <div key={d.label} className="rounded-lg border border-slate-800 bg-slate-950/75 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                      <Rocket size={12} /> {d.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">{d.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selected === "projects" && (
            <div className="space-y-3">
              {sideProjects.map((p) => (
                <div key={p.name} className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="flex items-center justify-between gap-2">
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
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tech.map((t) => (
                      <span key={t} className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {selected === "career" && (
            <div className="space-y-4">
              {experience.map((e) => (
                <div key={e.company} className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <Briefcase size={14} className="text-sky-400" /> {e.company}
                  </p>
                  <p className="font-mono text-xs text-teal-300">{e.role} · {e.period}</p>
                  <p className="mt-2 text-xs text-slate-300">{e.summary}</p>
                </div>
              ))}
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <p className="text-sm font-bold text-white">{education.college}</p>
                <p className="text-xs text-slate-300">{education.degree}</p>
                <p className="mt-1 font-mono text-xs text-emerald-300">{education.cgpa} · {education.grades}</p>
              </div>
              <div className="space-y-1.5">
                {trainings.concat(activities).map((t) => (
                  <p key={t} className="rounded border border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-300">
                    {t}
                  </p>
                ))}
              </div>
            </div>
          )}

          {selected === "awards" && (
            <div className="space-y-3">
              {hackathons.map((h) => (
                <div key={`${h.name}-${h.year}`} className="flex items-center justify-between rounded-lg border border-amber-400/35 bg-amber-400/10 p-3">
                  <span className="text-xs font-semibold text-white">{h.name} — {h.result}</span>
                  <span className="font-mono text-xs text-amber-300">{h.year}</span>
                </div>
              ))}
              {certifications.map((c) => (
                <div key={c.name} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <span className="flex items-center gap-2 text-xs text-slate-200">
                    <Award size={14} className="text-pink-400" /> {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-sky-400">{c.year}</span>
                </div>
              ))}
            </div>
          )}

          {selected === "stats" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {achievements.map((a) => (
                  <div key={a.label} className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <p className="font-mono text-sm font-bold text-emerald-400">{a.value}</p>
                    <p className="font-mono text-[10px] text-slate-400">{a.label}</p>
                  </div>
                ))}
              </div>
              <img
                loading="lazy"
                src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=090d16&hide_border=true&text_color=e2e8f0&icon_color=34d399&title_color=a78bfa`}
                alt="GitHub stats"
                className="w-full rounded-lg border border-slate-800"
              />
              <img
                loading="lazy"
                src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`}
                alt="LeetCode stats"
                className="w-full rounded-lg border border-slate-800"
              />
            </div>
          )}

          {selected === "contact" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                <span className="flex items-center gap-2 font-mono text-xs text-slate-200">
                  <Mail size={14} className="text-sky-400" /> {profile.links.email}
                </span>
                <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 font-mono text-[10px]">
                  {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "email" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                <span className="flex items-center gap-2 font-mono text-xs text-slate-200">
                  <Phone size={14} className="text-teal-400" /> {profile.links.phone}
                </span>
                <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 font-mono text-[10px]">
                  {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "phone" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-sky-400">
                  <GitHubIcon size={14} /> GitHub
                </a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-sky-400">
                  <LinkedInIcon size={14} /> LinkedIn
                </a>
                <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs hover:border-amber-400">
                  <Code2 size={14} /> LeetCode
                </a>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
