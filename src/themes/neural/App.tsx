import { useEffect, useState, type FormEvent } from "react"
import { AnimatePresence, Reorder, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Brain,
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  GripVertical,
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
import { ThemeBoot } from "../../components/ThemeBoot"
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

const VECTOR_TOPICS: { id: NodeKey; label: string; score: string; color: string }[] = [
  { id: "flagship", label: ".NET 10 Architecture", score: "0.96", color: "#2dd4bf" },
  { id: "projects", label: "AI / Multi-LLM RAG", score: "0.95", color: "#fbbf24" },
  { id: "skills", label: "Tech Stack Vectors", score: "0.94", color: "#c084fc" },
  { id: "bio", label: "Commander Synopsis", score: "0.93", color: "#38bdf8" },
  { id: "career", label: "Hexaware & Academy", score: "0.92", color: "#60a5fa" },
  { id: "awards", label: "Certs & Hackathons", score: "0.91", color: "#f472b6" },
  { id: "stats", label: "GitHub & LeetCode", score: "0.90", color: "#34d399" },
  { id: "contact", label: "Direct Contact", score: "0.89", color: "#fb7185" },
]

const SUGGESTIONS = [
  "What's his .NET 10 architecture?",
  "How did he build Multi-LLM fallback?",
  "Certifications & hackathon wins?",
  "LeetCode & GitHub stats?",
]

function runRagQuery(q: string): { prompt: string; answer: string; cited: NodeKey[]; score: string } {
  const lower = q.toLowerCase()
  if (lower.includes("rag") || lower.includes("llm") || lower.includes("ai") || lower.includes("fallback")) {
    return {
      prompt: q,
      answer:
        "Sanjay built Enterprise RAG Knowledge Assistant (RBAC, citation-grounded answers, and multi-LLM fallback reliability across Vercel, Render, and Neon) plus Maverick Mindset (AI onboarding with personalized learning plans). His AI stack includes Agentic AI, OpenAI LLM, Claude Code, RAG, and LangChain.",
      cited: ["projects", "skills"],
      score: "0.96",
    }
  }
  if (lower.includes(".net") || lower.includes("architecture") || lower.includes("pet") || lower.includes("angular")) {
    return {
      prompt: q,
      answer:
        "His flagship Pet Insurance Quote Management System uses Clean Architecture + Repository Pattern on ASP.NET Core 10, EF Core + SQLite, JWT Bearer + BCrypt auth, ClosedXML Excel roundtrips, Scalar OpenAPI, Angular 22 SPA, and 21 passing NUnit + Moq tests.",
      cited: ["flagship", "skills"],
      score: "0.95",
    }
  }
  if (lower.includes("cert") || lower.includes("hack") || lower.includes("win") || lower.includes("award")) {
    return {
      prompt: q,
      answer:
        "Sanjay won 1st Place twice in the Hexaware Mavericks Hackathon (2025 & 2026) and earned Anthropic Certified Claude Developer – Foundation (2026), Oracle Fusion AI Agent Studio Certified Foundations Associate (2026), and Microsoft Azure Fundamentals AZ-900 (2026).",
      cited: ["awards", "career"],
      score: "0.94",
    }
  }
  if (lower.includes("leetcode") || lower.includes("github") || lower.includes("stat") || lower.includes("streak")) {
    return {
      prompt: q,
      answer:
        "He maintains a 200-day LeetCode streak with 350+ problems solved, plus live GitHub activity across full-stack .NET, React, Angular, and AI repositories.",
      cited: ["stats", "bio"],
      score: "0.93",
    }
  }
  return {
    prompt: q,
    answer: `${profile.name} is a ${profile.title} at Hexaware Technologies Ltd. (B.E. ECE, 8.6 CGPA) specializing in C# .NET 10, React 19, Angular 22, Python, SQL Server 2022, Azure, and AI/RAG systems.`,
    cited: ["bio", "career", "skills"],
    score: "0.91",
  }
}

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const [topics, setTopics] = useState(VECTOR_TOPICS)
  const [selected, setSelected] = useState<NodeKey>("flagship")
  const [query, setQuery] = useState("")
  const [ragResult, setRagResult] = useState(() => runRagQuery(SUGGESTIONS[0]))
  const [streamedText, setStreamedText] = useState(ragResult.answer)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (reduced) return
    let idx = 0
    const id = setInterval(() => {
      idx += 4
      setStreamedText(ragResult.answer.slice(0, idx))
      if (idx >= ragResult.answer.length) clearInterval(id)
    }, 15)
    return () => clearInterval(id)
  }, [ragResult, reduced])

  const displayStream = reduced ? ragResult.answer : streamedText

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

  const getTopic = (id: NodeKey) => VECTOR_TOPICS.find((t) => t.id === id) ?? VECTOR_TOPICS[0]

  return (
    <div className="relative min-h-svh bg-[var(--neural-bg)] text-[var(--neural-ink)]">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="neural" onDone={() => setBooted(true)} />}
      </AnimatePresence>
      <div
        className="pointer-events-none fixed right-1/4 top-0 h-[520px] w-[580px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(147,51,234,0.22) 0%, rgba(147,51,234,0.11) 28%, rgba(147,51,234,0.03) 54%, transparent 74%)",
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-[1400px] grid-cols-1 gap-5 p-4 lg:grid-cols-[270px_1fr]">
        {/* Left AI Vector Index Sidebar */}
        <aside className="flex flex-col gap-3 rounded-2xl border border-purple-500/25 bg-[var(--neural-panel)] p-4 shadow-[var(--ds-shadow-violet)] backdrop-blur-xl">
          <div className="flex items-center gap-2.5 pb-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
              <Brain size={18} />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-purple-300">
                SANJAY-RAG
              </p>
              <p className="text-xs font-bold text-[var(--neural-ink)]">Vector Knowledge</p>
            </div>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--neural-muted)]">
            Indexed Embeddings ({topics.length}) · Drag to reorder
          </p>

          <Reorder.Group
            axis="y"
            values={topics}
            onReorder={setTopics}
            className="flex flex-col gap-1.5"
          >
            {topics.map((t) => {
              const isAct = selected === t.id
              const isCited = ragResult.cited.includes(t.id)
              return (
                <Reorder.Item
                  key={t.id}
                  value={t}
                  onClick={() => setSelected(t.id)}
                  className={`flex cursor-grab items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition active:cursor-grabbing ${
                    isAct
                      ? "border-purple-400 bg-purple-500/20 text-[var(--neural-ink)]"
                      : isCited
                        ? "border-purple-500/40 bg-purple-950/40 text-purple-200"
                        : "border-transparent bg-[var(--neural-inset)] text-[var(--neural-muted)] hover:bg-purple-950/30 hover:text-[var(--neural-ink)]"
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-medium">
                    <GripVertical size={12} className="shrink-0 opacity-45" />
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: t.color }}
                    />
                    {t.label}
                  </span>
                  <span className="font-mono text-[10px] opacity-70">{t.score}</span>
                </Reorder.Item>
              )
            })}
          </Reorder.Group>
        </aside>

        {/* Main Copilot Workspace */}
        <div className="flex flex-col gap-4">
          {/* Prompt Input Bar */}
          <div className="rounded-2xl border border-purple-500/30 bg-[var(--neural-panel)] p-4 backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <Search size={16} className="shrink-0 text-purple-300" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask Sanjay-RAG anything about his .NET, AI/RAG, or career..."
                className="min-w-0 flex-1 rounded bg-transparent px-1.5 py-0.5 font-mono text-xs text-[var(--neural-ink)] placeholder:text-[var(--neural-muted)] sm:text-sm"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-purple-500 px-4 py-2 font-mono text-xs font-semibold text-[var(--neural-ink)] transition hover:bg-purple-400"
              >
                Ask AI
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQuery(s)
                    ask(s)
                  }}
                  className="rounded-full border border-purple-500/30 bg-purple-950/40 px-3 py-1 font-mono text-[10px] text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/25"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Streaming Answer Bubble */}
          <div className="rounded-2xl border border-purple-500/35 bg-[var(--neural-panel)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-purple-300">
                <Sparkles size={14} /> Query: "{ragResult.prompt}"
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                COSINE {ragResult.score}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--neural-ink)] sm:text-sm">
              {displayStream}
              {displayStream.length < ragResult.answer.length && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-purple-400" />
              )}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] text-[var(--neural-muted)]">Citations:</span>
              {ragResult.cited.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected(id)}
                  className="rounded-full border border-purple-400/40 bg-purple-500/20 px-2.5 py-0.5 font-mono text-[10px] text-purple-200 hover:bg-purple-500/35"
                >
                  [{getTopic(id).label}]
                </button>
              ))}
            </div>
          </div>

          {/* Active Cited Source Card */}
          <AnimatePresence mode="wait">
            <motion.section
              key={selected}
              initial={reduced ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="ds-fade-group rounded-2xl border border-purple-500/25 bg-[var(--neural-panel)] p-5 shadow-[var(--ds-shadow-violet)]"
            >
              <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-purple-300">
                SOURCE DOCUMENT // {getTopic(selected).label}
              </p>

              {selected === "bio" && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[var(--neural-ink)]">{profile.name}</h2>
                  <p className="font-mono text-xs text-sky-400">{profile.title}</p>
                  <blockquote className="ds-quote rounded-xl bg-[var(--neural-inset)] p-3 font-mono text-xs text-purple-200">
                    <mark className="ds-highlight bg-purple-500/25 text-purple-100">
                      {profile.tagline}
                    </mark>
                  </blockquote>
                  <p className="text-xs leading-relaxed text-[var(--neural-muted)] sm:text-sm">{profile.synopsis}</p>
                  <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {highlights.map((h) => (
                      <li key={h} className="rounded-lg border border-purple-500/20 bg-[var(--neural-inset)] px-3 py-1.5 text-xs text-[var(--neural-muted)]">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected === "skills" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {skillGroups.map((g) => (
                    <div key={g.label} className="rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3">
                      <h3 className="font-mono text-xs font-semibold uppercase text-purple-300">
                        {g.label.replace("_", " ")}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.items.map((i) => (
                          <span key={i} className="rounded-md bg-purple-950/60 px-2 py-0.5 font-mono text-[11px] text-[var(--neural-ink)]">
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
                  <h2 className="text-lg font-bold text-[var(--neural-ink)]">{project.name}</h2>
                  <p className="text-xs leading-relaxed text-[var(--neural-muted)]">{project.description}</p>
                  <ArchitectureDiagram variant="neural" />
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {project.diffs.map((d) => (
                      <div key={d.label} className="rounded-xl border border-purple-500/20 bg-[var(--neural-inset)] p-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                          <Rocket size={12} /> {d.label}
                        </p>
                        <p className="mt-1 text-xs text-[var(--neural-muted)]">{d.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected === "projects" && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--neural-ink)]">{p.name}</h3>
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
                      <p className="mt-1.5 text-xs text-[var(--neural-muted)]">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {selected === "career" && (
                <div className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.company} className="rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3.5">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--neural-ink)]">
                        <Briefcase size={14} className="text-sky-400" /> {e.company}
                      </p>
                      <p className="font-mono text-xs text-teal-300">{e.role} · {e.period}</p>
                      <p className="mt-1.5 text-xs text-[var(--neural-muted)]">{e.summary}</p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3.5">
                    <p className="text-sm font-bold text-[var(--neural-ink)]">{education.college}</p>
                    <p className="text-xs text-[var(--neural-muted)]">{education.degree}</p>
                    <p className="mt-1 font-mono text-xs text-emerald-300">{education.cgpa} · {education.grades}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {trainings.concat(activities).map((t) => (
                      <p key={t} className="rounded-lg border border-purple-500/20 bg-[var(--neural-inset)] px-3 py-1.5 text-xs text-[var(--neural-muted)]">
                        {t}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {selected === "awards" && (
                <div className="space-y-2.5">
                  {hackathons.map((h) => (
                    <div key={`${h.name}-${h.year}`} className="flex items-center justify-between rounded-xl border border-amber-400/35 bg-amber-400/10 p-3">
                      <span className="text-xs font-semibold text-[var(--neural-ink)]">{h.name} — {h.result}</span>
                      <span className="font-mono text-xs text-amber-300">{h.year}</span>
                    </div>
                  ))}
                  {certifications.map((c) => (
                    <div key={c.name} className="flex items-center justify-between rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3">
                      <span className="flex items-center gap-2 text-xs text-[var(--neural-ink)]">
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
                      <div key={a.label} className="rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-2.5 text-center">
                        <p className="font-mono text-sm font-bold text-emerald-400">{a.value}</p>
                        <p className="font-mono text-[10px] text-[var(--neural-muted)]">{a.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=dark&bg_color=080414&hide_border=true&text_color=e2e8f0&icon_color=c084fc&title_color=e879f9`} alt="GitHub stats" className="w-full rounded-xl border border-purple-500/25" />
                    <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=dark&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full rounded-xl border border-purple-500/25" />
                  </div>
                </div>
              )}

              {selected === "contact" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3">
                    <span className="flex items-center gap-2 font-mono text-xs text-[var(--neural-ink)]">
                      <Mail size={14} className="text-sky-400" /> {profile.links.email}
                    </span>
                    <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 rounded border border-purple-400/40 px-2 py-1 font-mono text-[10px]">
                      {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "email" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-3">
                    <span className="flex items-center gap-2 font-mono text-xs text-[var(--neural-ink)]">
                      <Phone size={14} className="text-teal-400" /> {profile.links.phone}
                    </span>
                    <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 rounded border border-purple-400/40 px-2 py-1 font-mono text-[10px]">
                      {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                      {copied === "phone" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-2.5 font-mono text-xs hover:border-purple-400">
                      <GitHubIcon size={14} /> GitHub
                    </a>
                    <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-2.5 font-mono text-xs hover:border-purple-400">
                      <LinkedInIcon size={14} /> LinkedIn
                    </a>
                    <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/25 bg-[var(--neural-inset)] p-2.5 font-mono text-xs hover:border-amber-400">
                      <Code2 size={14} /> LeetCode
                    </a>
                  </div>
                </div>
              )}
            </motion.section>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default App
