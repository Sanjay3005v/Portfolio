import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react"
import { AnimatePresence, Reorder, motion, useReducedMotion } from "framer-motion"
import {
  ArrowUp,
  Award,
  Brain,
  Briefcase,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  GripVertical,
  Mail,
  Phone,
  Search,
  Trophy,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { TelemetryCardImg } from "../../components/TelemetryCards"
import { ThemeBoot } from "../../components/ThemeBoot"
import { copyTextSafe } from "../../utils/clipboard"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"
import "./neural.css"

type NodeKey =
  | "bio"
  | "skills"
  | "flagship"
  | "projects"
  | "career"
  | "awards"
  | "stats"
  | "contact"

const VECTOR_TOPICS: { id: NodeKey; label: string; file: string; score: string }[] = [
  { id: "flagship", label: ".NET 10 Architecture", file: "pet-insurance.md", score: "0.96" },
  { id: "projects", label: "AI / Multi-LLM RAG", file: "side-projects.md", score: "0.95" },
  { id: "skills", label: "Tech Stack Vectors", file: "skills.json", score: "0.94" },
  { id: "bio", label: "Commander Synopsis", file: "profile.md", score: "0.93" },
  { id: "career", label: "Hexaware & Academy", file: "career.md", score: "0.92" },
  { id: "awards", label: "Certs & Hackathons", file: "awards.md", score: "0.91" },
  { id: "stats", label: "GitHub & LeetCode", file: "stats.json", score: "0.90" },
  { id: "contact", label: "Direct Contact", file: "contact.vcf", score: "0.89" },
]

const SUGGESTIONS = [
  "What's his .NET 10 architecture?",
  "How did he build Multi-LLM fallback?",
  "Certifications & hackathon wins?",
  "LeetCode & GitHub stats?",
]

const EASE = [0.22, 1, 0.36, 1] as const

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

const label = "font-mono text-xs text-[var(--n-faint)]"
const cardTitle = "text-sm font-medium text-[var(--n-ink)]"
const body = "text-sm leading-6 text-[var(--n-dim)]"
const linkBtn =
  "nrl-focus inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[var(--n-line)] bg-[var(--n-raised)] px-3 text-sm text-[var(--n-ink)] transition-colors duration-300 ease-bento hover:border-[var(--n-line-strong)] active:translate-y-px"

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
  const streaming = displayStream.length < ragResult.answer.length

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

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1600)
  }

  function onTopicKey(e: KeyboardEvent<HTMLLIElement>, id: NodeKey) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setSelected(id)
    }
  }

  const getTopic = (id: NodeKey) => VECTOR_TOPICS.find((t) => t.id === id) ?? VECTOR_TOPICS[0]
  const active = getTopic(selected)

  return (
    <div className="nrl relative min-h-svh">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="neural" onDone={() => setBooted(true)} />}
      </AnimatePresence>

      <header className="sticky top-0 z-20 border-b border-[var(--n-line)] bg-[var(--n-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--n-line-strong)] text-[var(--n-accent)]">
              <Brain size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">sanjay-rag</p>
              <p className="truncate font-mono text-xs text-[var(--n-faint)]">Vector Knowledge</p>
            </div>
          </div>
          <p className="flex shrink-0 items-center gap-2 font-mono text-xs text-[var(--n-dim)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--n-good)]" aria-hidden="true" />
            {topics.length} documents indexed
          </p>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1240px] grid-cols-1 gap-4 px-4 pb-24 pt-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-6 lg:pt-6">
        {/* Query */}
        <section aria-label="Ask" className="nrl-panel p-3 sm:p-4 lg:col-start-2 lg:row-start-1">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-xl border border-[var(--n-line-strong)] bg-[var(--n-bg)] py-1.5 pl-3 pr-1.5 transition-colors duration-300 ease-bento focus-within:border-[var(--n-accent)]"
          >
            <Search size={16} className="shrink-0 text-[var(--n-faint)]" aria-hidden="true" />
            <label htmlFor="nrl-q" className="sr-only">Ask about Sanjay</label>
            <input
              id="nrl-q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about his .NET, AI/RAG work or career"
              aria-label="Ask about Sanjay's engineering background"
              className="min-w-0 flex-1 rounded px-1 py-1.5 text-sm text-[var(--n-ink)] placeholder:text-[var(--n-faint)] focus-visible:outline-2 focus-visible:outline-[var(--n-accent)]"
            />
            <button
              type="submit"
              aria-label="Ask AI"
              className="nrl-focus inline-flex h-11 sm:h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--n-accent)] px-3.5 text-sm font-semibold text-[var(--n-accent-ink)] transition-[opacity,transform] duration-300 ease-bento hover:opacity-90 active:scale-[0.98]"
            >
              <span className="hidden sm:inline">Ask AI</span>
              <ArrowUp size={15} aria-hidden="true" className="sm:hidden" />
            </button>
          </form>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:[mask-image:none]">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s)
                  ask(s)
                }}
                className="nrl-focus min-h-11 sm:min-h-0 shrink-0 rounded-lg border border-[var(--n-line)] px-3 py-2 text-xs text-[var(--n-dim)] transition-colors duration-300 ease-bento hover:border-[var(--n-line-strong)] hover:text-[var(--n-ink)] active:translate-y-px"
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        {/* Answer */}
        <section aria-live="polite" aria-label="Answer" className="nrl-panel p-4 sm:p-5 lg:col-start-2 lg:row-start-2">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h1 className="min-w-0 text-base font-medium text-[var(--n-ink)] [text-wrap:balance]">
              {ragResult.prompt}
            </h1>
            <span className="shrink-0 rounded-md border border-[var(--n-line)] px-2 py-1 font-mono text-xs text-[var(--n-dim)]">
              top match <span className="text-[var(--n-good)]">{ragResult.score}</span> cosine
            </span>
          </div>
          <p className="mt-3 text-sm leading-7 text-[var(--n-ink)] [text-wrap:pretty]">
            {displayStream}
            {streaming && <span className="nrl-caret" aria-hidden="true" />}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--n-line)] pt-3">
            <span className={label}>Sources</span>
            {ragResult.cited.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelected(id)}
                aria-pressed={selected === id}
                className={`nrl-focus inline-flex min-h-8 items-center gap-2 rounded-md border px-2 py-1 text-xs transition-colors duration-300 ease-bento active:translate-y-px ${
                  selected === id
                    ? "border-[var(--n-accent)] bg-[var(--n-accent-soft)] text-[var(--n-ink)]"
                    : "border-[var(--n-line)] text-[var(--n-dim)] hover:border-[var(--n-line-strong)] hover:text-[var(--n-ink)]"
                }`}
              >
                <span className="font-mono text-[var(--n-faint)]">{i + 1}</span>
                {getTopic(id).label}
              </button>
            ))}
          </div>
        </section>

        {/* Index */}
        <aside className="nrl-panel self-start p-3 lg:sticky lg:top-20 lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <div className="flex items-baseline justify-between px-1 pb-2">
            <h2 className="text-sm font-medium">Index</h2>
            <span className={label}>drag to reorder</span>
          </div>
          <Reorder.Group axis="y" values={topics} onReorder={setTopics} className="flex flex-col gap-1">
            {topics.map((t) => {
              const isAct = selected === t.id
              const isCited = ragResult.cited.includes(t.id)
              return (
                <Reorder.Item
                  key={t.id}
                  value={t}
                  onClick={() => setSelected(t.id)}
                  onKeyDown={(e) => onTopicKey(e, t.id)}
                  tabIndex={0}
                  aria-current={isAct ? "true" : undefined}
                  className={`nrl-focus group cursor-grab select-none rounded-lg border px-2.5 py-2 transition-colors duration-300 ease-bento active:cursor-grabbing ${
                    isAct
                      ? "border-[var(--n-line-strong)] bg-[var(--n-raised)]"
                      : "border-transparent hover:bg-[var(--n-raised)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <GripVertical size={14} className="shrink-0 text-[var(--n-faint)] opacity-60 transition-opacity duration-300 ease-bento group-hover:opacity-100" aria-hidden="true" />
                    <span className={`min-w-0 flex-1 truncate text-sm ${isAct ? "text-[var(--n-ink)]" : "text-[var(--n-dim)]"}`}>
                      {t.label}
                    </span>
                    {isCited && (
                      <span className="shrink-0 rounded border border-[var(--n-line)] px-1.5 font-mono text-[11px] text-[var(--n-dim)]">cited</span>
                    )}
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--n-faint)]">{t.score}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 pl-[22px]">
                    <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[var(--n-faint)]">{t.file}</span>
                    <div className="nrl-bar w-16 shrink-0" data-active={isAct}>
                      <span style={{ width: `${Number(t.score) * 100}%` }} />
                    </div>
                  </div>
                </Reorder.Item>
              )
            })}
          </Reorder.Group>
        </aside>

        {/* Source document */}
        <AnimatePresence mode="wait">
          <motion.section
            key={selected}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="nrl-panel overflow-hidden lg:col-start-2 lg:row-start-3"
          >
            <div className="flex items-center gap-2 border-b border-[var(--n-line)] px-4 py-2.5 sm:px-5">
              <FileText size={14} className="shrink-0 text-[var(--n-faint)]" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--n-dim)]">{active.file}</span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--n-faint)]">{active.score}</span>
            </div>

            <div className="p-4 sm:p-5">
              {selected === "bio" && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-[var(--n-ink)]">{profile.name}</h2>
                    <p className="mt-1 text-sm text-[var(--n-dim)]">{profile.title}</p>
                  </div>
                  <blockquote className="nrl-inset p-3 text-sm leading-6 text-[var(--n-ink)]">
                    {profile.tagline}
                  </blockquote>
                  <p className={body}>{profile.synopsis}</p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {highlights.map((h) => (
                      <li key={h} className="flex gap-2 text-sm leading-6 text-[var(--n-dim)]">
                        <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--n-accent)]" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected === "skills" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {skillGroups.map((g) => (
                    <div key={g.label} className="nrl-inset p-3">
                      <h3 className="font-mono text-xs text-[var(--n-faint)]">{g.label.replace("_", " ")}</h3>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.items.map((i) => (
                          <span key={i} className="rounded-md border border-[var(--n-line)] bg-[var(--n-panel)] px-2 py-0.5 text-xs text-[var(--n-ink)]">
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
                  <h2 className="text-xl font-semibold text-[var(--n-ink)] [text-wrap:balance]">{project.name}</h2>
                  <p className={body}>{project.description}</p>
                  <ArchitectureDiagram variant="neural" />
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {project.diffs.map((d) => (
                      <div key={d.label} className="nrl-inset p-3">
                        <p className={cardTitle}>{d.label}</p>
                        <p className="mt-1 text-sm leading-6 text-[var(--n-dim)]">{d.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected === "projects" && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="nrl-inset flex flex-col p-3.5">
                      <h3 className={cardTitle}>{p.name}</h3>
                      <p className="mt-1.5 flex-1 text-sm leading-6 text-[var(--n-dim)]">{p.description}</p>
                      <div className="mt-3 flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className={linkBtn}>
                          <GitHubIcon size={14} /> Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className={linkBtn}>
                            <ExternalLink size={14} aria-hidden="true" /> Live
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selected === "career" && (
                <div className="space-y-3">
                  {experience.map((e) => (
                    <div key={e.company} className="nrl-inset p-3.5">
                      <p className={`flex items-center gap-2 ${cardTitle}`}>
                        <Briefcase size={14} className="text-[var(--n-faint)]" aria-hidden="true" /> {e.company}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-[var(--n-dim)]">{e.role} · {e.period}</p>
                      <p className="mt-2 text-sm leading-6 text-[var(--n-dim)]">{e.summary}</p>
                    </div>
                  ))}
                  <div className="nrl-inset p-3.5">
                    <p className={`flex items-center gap-2 ${cardTitle}`}>
                      <GraduationCap size={14} className="text-[var(--n-faint)]" aria-hidden="true" /> {education.college}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--n-dim)]">{education.degree}</p>
                    <p className="mt-1 font-mono text-xs text-[var(--n-good)]">{education.cgpa} · {education.grades}</p>
                  </div>
                  <ul className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                    {trainings.concat(activities).map((t) => (
                      <li key={t} className="flex gap-2 text-sm leading-6 text-[var(--n-dim)]">
                        <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--n-faint)]" aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selected === "awards" && (
                <div className="space-y-2">
                  {hackathons.map((h) => (
                    <div key={`${h.name}-${h.year}`} className="nrl-inset flex items-center justify-between gap-3 p-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-[var(--n-ink)]">
                        <Trophy size={14} className="shrink-0 text-[var(--n-warn)]" aria-hidden="true" />
                        {h.name} — {h.result}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-[var(--n-dim)]">{h.year}</span>
                    </div>
                  ))}
                  {certifications.map((c) => (
                    <div key={c.name} className="nrl-inset flex items-center justify-between gap-3 p-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-[var(--n-ink)]">
                        <Award size={14} className="shrink-0 text-[var(--n-faint)]" aria-hidden="true" /> {c.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-[var(--n-dim)]">{c.year}</span>
                    </div>
                  ))}
                </div>
              )}

              {selected === "stats" && (
                <div className="space-y-4">
                  <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {achievements.map((a) => (
                      <div key={a.label} className="nrl-inset p-3">
                        <dt className={label}>{a.label}</dt>
                        <dd className="mt-1 text-xl font-semibold tabular-nums text-[var(--n-ink)]">{a.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <TelemetryCardImg kind="github-stats" alt="GitHub stats" className="w-full rounded-lg border border-[var(--n-line)]" fallbackClassName="rounded-lg border border-[var(--n-line)] p-3 text-xs text-[var(--n-ink)]" />
                    <TelemetryCardImg kind="leetcode" alt="LeetCode stats" className="w-full rounded-lg border border-[var(--n-line)]" fallbackClassName="rounded-lg border border-[var(--n-line)] p-3 text-xs text-[var(--n-ink)]" />
                  </div>
                </div>
              )}

              {selected === "contact" && (
                <div className="space-y-2">
                  {[
                    { key: "email", icon: <Mail size={14} aria-hidden="true" />, value: profile.links.email },
                    { key: "phone", icon: <Phone size={14} aria-hidden="true" />, value: profile.links.phone },
                  ].map((row) => (
                    <div key={row.key} className="nrl-inset flex items-center justify-between gap-3 p-2 pl-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm text-[var(--n-ink)]">
                        <span className="shrink-0 text-[var(--n-faint)]">{row.icon}</span>
                        <span className="truncate font-mono">{row.value}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => copy(row.key, row.value)}
                        className="nrl-focus inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-[var(--n-line)] px-2.5 text-xs text-[var(--n-dim)] transition-colors duration-300 ease-bento hover:border-[var(--n-line-strong)] hover:text-[var(--n-ink)] active:translate-y-px"
                      >
                        {copied === row.key ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                        {copied === row.key ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ))}
                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                    <a href={profile.links.github} target="_blank" rel="noreferrer" className={linkBtn}>
                      <GitHubIcon size={14} /> GitHub
                    </a>
                    <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={linkBtn}>
                      <LinkedInIcon size={14} /> LinkedIn
                    </a>
                    <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className={linkBtn}>
                      <Code2 size={14} aria-hidden="true" /> LeetCode
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
