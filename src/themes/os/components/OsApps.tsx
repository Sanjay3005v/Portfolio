import { useState, type FormEvent } from "react"
import {
  Activity,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  Mail,
  Phone,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  User,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../../data/profile"
import { skillGroups } from "../../../data/skills"
import { project } from "../../../data/project"
import { sideProjects } from "../../../data/sideProjects"
import { experience, certifications, hackathons, education } from "../../../data/experience"
import { GitHubIcon, LinkedInIcon } from "../../git/components/icons"
import { ArchitectureDiagram } from "../../../components/ArchitectureDiagram"
import { TelemetryCardImg } from "../../../components/TelemetryCards"
import { copyTextSafe } from "../../../utils/clipboard"
import { OS_APPS, type OsAppId } from "../data/apps"

export function AboutApp() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pb-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan/40 bg-cyan/15 text-cyan">
          <User size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ds-text">{profile.name}</h1>
          <p className="font-mono text-xs text-teal">{profile.title}</p>
        </div>
      </div>

      <blockquote className="ds-quote rounded-lg bg-ds-inset/70 p-3 font-mono text-xs leading-relaxed text-amber">
        <mark className="ds-highlight bg-amber/15 text-amber">
          {profile.tagline}
        </mark>
      </blockquote>

      <p className="text-xs leading-relaxed text-ds-text-dim sm:text-sm">
        {profile.synopsis}
      </p>

      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="rounded-lg border border-ds-border bg-ds-inset/80 p-2.5 text-center"
          >
            <p className="font-mono text-sm font-bold text-cyan">{a.value}</p>
            <p className="mt-0.5 font-mono text-[11px] text-ds-text-dim">{a.label}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold text-teal">
          <Sparkles size={13} /> Highlights
        </h3>
        <ul className="mt-2 space-y-1.5">
          {highlights.map((h) => (
            <li
              key={h}
              className="rounded-md border border-ds-border/80 bg-ds-inset/50 px-3 py-1.5 text-xs text-ds-text-dim"
            >
              {h}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function SkillsApp() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {skillGroups.map((g) => (
        <div
          key={g.label}
          className="rounded-lg border border-ds-border bg-ds-inset/75 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-semibold uppercase text-violet">
              {g.label.replace("_", " ")}
            </h3>
            <span className="font-mono text-[11px] text-ds-text-dim">{g.comment}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {g.items.map((item) => (
              <span
                key={item}
                className="rounded border border-ds-border bg-ds-surface px-2 py-0.5 font-mono text-[11px] text-ds-text"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function FlagshipApp() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <span className="rounded bg-teal/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal">
            {project.tag}
          </span>
          <span className="font-mono text-xs text-amber">{project.role}</span>
        </div>
        <h2 className="mt-2 text-lg font-bold text-ds-text">{project.name}</h2>
        <p className="mt-2 text-xs leading-relaxed text-ds-text-dim">
          {project.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {project.tech.map((t) => (
          <span
            key={t}
            className="rounded border border-teal/35 bg-teal/10 px-2 py-0.5 font-mono text-[11px] text-teal"
          >
            {t}
          </span>
        ))}
      </div>

      <ArchitectureDiagram variant="os" />

      <div className="space-y-2">
        {project.diffs.map((d, i) => {
          const isOpen = openIdx === i
          return (
            <div
              key={d.label}
              className="rounded-lg border border-ds-border bg-ds-inset/80"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex min-h-10 w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-ds-text transition-colors duration-300 ease-bento hover:bg-ds-elevated/40"
              >
                <span className="flex items-center gap-2">
                  <Rocket size={12} className="shrink-0 text-teal" />
                  {d.label}
                </span>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {isOpen && (
                <div className="border-t border-ds-border px-3 py-2.5 text-xs leading-relaxed text-ds-text-dim">
                  {d.detail}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ProjectsApp() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {sideProjects.map((p) => (
        <div
          key={p.name}
          className="flex flex-col justify-between rounded-lg border border-ds-border bg-ds-inset/80 p-3.5"
        >
          <div>
            <div className="flex items-center gap-2">
              <FolderOpen size={14} className="shrink-0 text-amber" />
              <h3 className="text-sm font-semibold text-ds-text">{p.name}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ds-text-dim">
              {p.description}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {p.tech.map((t) => (
                <span
                  key={t}
                  className="rounded bg-ds-surface px-1.5 py-0.5 font-mono text-[11px] text-cyan"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-ds-border pt-2.5">
            <a
              href={p.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded border border-ds-border bg-ds-surface px-2.5 py-1 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan"
            >
              <GitHubIcon size={12} /> GitHub
            </a>
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded border border-teal/40 bg-teal/15 px-2.5 py-1 font-mono text-xs text-teal transition-colors duration-300 ease-bento hover:bg-teal/25"
              >
                <ExternalLink size={12} /> Live
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export function CareerApp() {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold text-cyan">
          <Briefcase size={13} /> Experience
        </h3>
        {experience.map((e) => (
          <div
            key={e.company}
            className="mt-2 rounded-lg border border-ds-border bg-ds-inset/80 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-ds-text">{e.company}</p>
              <span className="font-mono text-[11px] text-teal">{e.period}</span>
            </div>
            <p className="font-mono text-xs text-cyan">{e.role}</p>
            <p className="mt-2 text-xs leading-relaxed text-ds-text-dim">{e.summary}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold text-violet">
          <GraduationCap size={13} /> Education
        </h3>
        <div className="mt-2 rounded-lg border border-ds-border bg-ds-inset/80 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-ds-text">{education.college}</p>
            <span className="font-mono text-[11px] text-amber">{education.year}</span>
          </div>
          <p className="mt-1 text-xs text-ds-text-dim">{education.degree}</p>
          <p className="font-mono text-[11px] text-ds-text-dim">{education.university}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <span className="rounded bg-emerald/15 px-2 py-0.5 font-mono text-xs text-emerald">
              {education.cgpa}
            </span>
            <span className="rounded bg-ds-surface px-2 py-0.5 font-mono text-xs text-ds-text-dim">
              {education.grades}
            </span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-mono text-xs font-semibold text-amber">Trainings</h3>
        <ul className="mt-1.5 space-y-1.5">
          {trainings.map((t) => (
            <li
              key={t}
              className="rounded border border-ds-border bg-ds-inset/75 px-3 py-1.5 text-xs text-ds-text-dim"
            >
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-mono text-xs font-semibold text-teal">Activities</h3>
        <ul className="mt-1.5 space-y-1.5">
          {activities.map((a) => (
            <li
              key={a}
              className="rounded border border-ds-border bg-ds-inset/75 px-3 py-1.5 text-xs text-ds-text-dim"
            >
              {a}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function AwardsApp() {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold text-amber">
          <Trophy size={13} /> Hackathon Wins
        </h3>
        <div className="mt-2 space-y-2">
          {hackathons.map((h) => (
            <div
              key={`${h.name}-${h.year}`}
              className="flex items-center justify-between rounded-lg border border-amber/35 bg-amber/10 p-3"
            >
              <div>
                <p className="text-sm font-semibold text-ds-text">{h.name}</p>
                <p className="font-mono text-xs text-amber">{h.result}</p>
              </div>
              <span className="font-mono text-xs font-bold text-amber">{h.year}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="flex items-center gap-1.5 font-mono text-xs font-semibold text-rose">
          <Award size={13} /> Certifications
        </h3>
        <div className="mt-2 space-y-2">
          {certifications.map((c) => (
            <div
              key={c.name}
              className="flex items-center justify-between gap-2 rounded-lg border border-ds-border bg-ds-inset/80 p-3"
            >
              <p className="text-xs font-medium text-ds-text">{c.name}</p>
              <span className="shrink-0 font-mono text-[11px] text-cyan">{c.year}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MonitorApp() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 font-mono text-xs text-emerald">
        <Activity size={14} /> LIVE DEVELOPER TELEMETRY
      </div>

      <a
        href={profile.links.github}
        target="_blank"
        rel="noreferrer"
        className="block overflow-hidden rounded-lg border border-ds-border bg-ds-inset transition-colors duration-300 ease-bento hover:border-emerald"
      >
        <TelemetryCardImg
          kind="github-stats"
          alt={`GitHub stats for ${profile.githubUsername}`}
          className="w-full"
          fallbackClassName="p-3 text-xs text-ds-text"
        />
      </a>

      <a
        href={profile.links.leetcode}
        target="_blank"
        rel="noreferrer"
        className="block overflow-hidden rounded-lg border border-ds-border bg-ds-inset transition-colors duration-300 ease-bento hover:border-cyan"
      >
        <TelemetryCardImg
          kind="leetcode"
          alt={`LeetCode stats for ${profile.leetcodeUsername}`}
          className="w-full"
          fallbackClassName="p-3 text-xs text-ds-text"
        />
      </a>
    </div>
  )
}

export function ContactApp() {
  const [copied, setCopied] = useState<string | null>(null)

  async function copy(key: string, val: string) {
    const ok = await copyTextSafe(val)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-ds-border bg-ds-inset/80 p-3">
        <a
          href={`mailto:${profile.links.email}`}
          className="flex min-w-0 items-center gap-2 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:text-cyan"
        >
          <Mail size={15} className="shrink-0 text-cyan" />
          <span className="truncate">{profile.links.email}</span>
        </a>
        <button
          type="button"
          onClick={() => copy("email", profile.links.email)}
          className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded border border-ds-border bg-ds-surface px-2.5 py-1 font-mono text-[11px] text-ds-text-dim transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan"
        >
          {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
          {copied === "email" ? "Copied" : copied === "err:email" ? "Blocked" : "Copy"}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-lg border border-ds-border bg-ds-inset/80 p-3">
        <a
          href={`tel:${profile.links.phone.replace(/\s+/g, "")}`}
          className="flex min-w-0 items-center gap-2 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:text-teal"
        >
          <Phone size={15} className="shrink-0 text-teal" />
          <span className="truncate">{profile.links.phone}</span>
        </a>
        <button
          type="button"
          onClick={() => copy("phone", profile.links.phone)}
          className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded border border-ds-border bg-ds-surface px-2.5 py-1 font-mono text-[11px] text-ds-text-dim transition-colors duration-300 ease-bento hover:border-teal hover:text-teal"
        >
          {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
          {copied === "phone" ? "Copied" : copied === "err:phone" ? "Blocked" : "Copy"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 pt-2 min-[420px]:grid-cols-3">
        <a
          href={profile.links.github}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-ds-border bg-ds-inset p-2.5 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan"
        >
          <GitHubIcon size={14} /> GitHub
        </a>
        <a
          href={profile.links.linkedin}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-ds-border bg-ds-inset p-2.5 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan"
        >
          <LinkedInIcon size={14} /> LinkedIn
        </a>
        <a
          href={profile.links.leetcode}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-ds-border bg-ds-inset p-2.5 font-mono text-xs text-ds-text transition-colors duration-300 ease-bento hover:border-amber hover:text-amber"
        >
          <Code2 size={14} /> LeetCode
        </a>
      </div>
    </div>
  )
}

export function TerminalApp({ onOpenApp }: { onOpenApp: (id: OsAppId) => void }) {
  const [input, setInput] = useState("")
  const [lines, setLines] = useState<string[]>([
    "SanjayOS 2.6.0 (zsh) — Type 'help' for commands.",
  ])

  function submit(e: FormEvent) {
    e.preventDefault()
    const raw = input.trim()
    if (!raw) return
    setInput("")
    const [cmd, arg] = raw.toLowerCase().split(/\s+/)

    if (cmd === "clear") {
      setLines([])
      return
    }
    if (cmd === "help") {
      setLines((p) => [
        ...p,
        `$ ${raw}`,
        "Commands: help | ls | open <app> | whoami | neofetch | clear",
      ])
      return
    }
    if (cmd === "ls") {
      setLines((p) => [
        ...p,
        `$ ${raw}`,
        OS_APPS.map((a) => a.title).join("  "),
      ])
      return
    }
    if (cmd === "whoami") {
      setLines((p) => [...p, `$ ${raw}`, `${profile.name} — ${profile.title}`])
      return
    }
    if (cmd === "neofetch") {
      setLines((p) => [
        ...p,
        `$ ${raw}`,
        "OS: SanjayOS 2.6 | Stack: .NET 10 / React 19 / Angular 22 / Python | Streak: 200d LeetCode",
      ])
      return
    }
    if (cmd === "open") {
      const match = OS_APPS.find(
        (a) => a.id === arg || a.title.toLowerCase().includes(arg ?? ""),
      )
      if (match) {
        onOpenApp(match.id)
        setLines((p) => [...p, `$ ${raw}`, `Launched ${match.title}`])
      } else {
        setLines((p) => [
          ...p,
          `$ ${raw}`,
          `App not found. Try: ${OS_APPS.map((a) => a.id).join(", ")}`,
        ])
      }
      return
    }
    setLines((p) => [...p, `$ ${raw}`, `zsh: command not found: ${cmd}`])
  }

  return (
    <div className="flex h-full flex-col font-mono text-xs">
      <div className="flex-1 space-y-1.5 overflow-y-auto rounded-lg border border-ds-border bg-ds-inset p-3 text-ds-text-dim">
        {lines.map((l, i) => (
          <p key={i} className={l.startsWith("$") ? "text-emerald" : ""}>
            {l}
          </p>
        ))}
      </div>
      <form onSubmit={submit} className="mt-2 flex items-center gap-2 rounded-lg border border-ds-border bg-ds-inset px-3 py-2 focus-within:border-cyan">
        <Terminal size={13} className="shrink-0 text-emerald" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="open flagship | neofetch | ls"
          aria-label="SanjayOS terminal command"
          className="min-w-0 flex-1 rounded bg-transparent px-1 text-ds-text focus-visible:outline-2 focus-visible:outline-cyan placeholder:text-ds-text-dim"
        />
      </form>
    </div>
  )
}
