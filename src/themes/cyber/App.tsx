import { useState } from "react"
import { Award, Check, Code2, Copy, ExternalLink, Mail, Phone, ShieldAlert, Zap } from "lucide-react"
import { profile, highlights, achievements } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type BreachFilter = "ALL" | "SYSTEM" | "CODE" | "COMMS"

export function App() {
  const [filter, setFilter] = useState<BreachFilter>("ALL")
  const [copied, setCopied] = useState<string | null>(null)

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  const show = (cat: Exclude<BreachFilter, "ALL">) =>
    filter === "ALL" || filter === cat

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080312] text-slate-100">
      {/* Synthwave Neon Horizon Grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(236,72,153,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.28) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        className="pointer-events-none fixed -top-32 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full opacity-25 blur-[130px]"
        style={{ background: "radial-gradient(circle, #ec4899 0%, #22d3ee 60%, transparent 80%)" }}
      />

      <header className="relative z-10 border-b border-fuchsia-500/35 bg-[#0d051c]/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border border-fuchsia-400 bg-fuchsia-500/15 text-fuchsia-300">
              <Zap size={17} />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-fuchsia-400">
                NETRUNNER HUD // BREACH PROTOCOL
              </p>
              <h1 className="font-mono text-sm font-bold text-cyan-300">
                {profile.name} — {profile.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {(["ALL", "SYSTEM", "CODE", "COMMS"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`border px-3 py-1 transition ${
                  filter === tab
                    ? "border-cyan-400 bg-cyan-400/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)]"
                    : "border-fuchsia-500/30 bg-[#120726] text-slate-400 hover:border-fuchsia-400 hover:text-fuchsia-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
        {show("SYSTEM") && (
          <section className="border border-cyan-400/40 bg-[#0e0720]/90 p-5 shadow-[0_0_30px_rgba(34,211,238,0.12)]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-fuchsia-400">
              SHARD_01 // IDENTITY & CORE SPECS
            </p>
            <p className="mt-2 font-mono text-xs text-amber-300">"{profile.tagline}"</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">{profile.synopsis}</p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {highlights.slice(0, 6).map((h) => (
                <p key={h} className="border-l-2 border-cyan-400 bg-black/35 px-3 py-1.5 text-xs text-slate-200">
                  {h}
                </p>
              ))}
            </div>
          </section>
        )}

        {show("CODE") && (
          <>
            <section className="border border-fuchsia-500/40 bg-[#0e0720]/90 p-5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                SHARD_02 // FLAGSHIP DAEMON — {project.name}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{project.description}</p>
              <div className="mt-4">
                <ArchitectureDiagram />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="border border-cyan-400/35 bg-[#0e0720]/90 p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-fuchsia-400">
                  SHARD_03 // CYBERWARE STACK
                </p>
                <div className="mt-3 space-y-2.5">
                  {skillGroups.map((g) => (
                    <div key={g.label}>
                      <span className="font-mono text-[11px] font-semibold uppercase text-cyan-300">
                        {g.label.replace("_", " ")}:
                      </span>{" "}
                      <span className="font-mono text-xs text-slate-300">{g.items.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-fuchsia-500/35 bg-[#0e0720]/90 p-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  SHARD_04 // DEPLOYED OUTPOSTS
                </p>
                <div className="mt-3 space-y-2.5">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="flex items-center justify-between gap-2 border border-fuchsia-500/25 bg-black/35 px-3 py-2">
                      <div>
                        <p className="text-xs font-bold text-white">{p.name}</p>
                        <p className="font-mono text-[10px] text-cyan-300">{p.tech.join(" · ")}</p>
                      </div>
                      <div className="flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className="font-mono text-[10px] text-fuchsia-300 hover:underline">
                          <GitHubIcon size={13} />
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="font-mono text-[10px] text-cyan-300 hover:underline">
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {show("SYSTEM") && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-cyan-400/35 bg-[#0e0720]/90 p-5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                SHARD_05 // CORP & ACADEMY
              </p>
              {experience.map((e) => (
                <div key={e.company} className="mt-2">
                  <p className="text-sm font-bold text-white">{e.company}</p>
                  <p className="font-mono text-xs text-fuchsia-300">{e.role} · {e.period}</p>
                  <p className="mt-1 text-xs text-slate-300">{e.summary}</p>
                </div>
              ))}
              <div className="mt-3 border-t border-fuchsia-500/25 pt-3">
                <p className="text-xs font-bold text-white">{education.college}</p>
                <p className="text-xs text-slate-300">{education.degree}</p>
                <p className="font-mono text-xs text-amber-300">{education.cgpa} · {education.grades}</p>
              </div>
            </div>

            <div className="border border-amber-400/35 bg-[#0e0720]/90 p-5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                SHARD_06 // ACHIEVEMENTS & CLEARANCES
              </p>
              <div className="mt-2 space-y-1.5">
                {hackathons.map((h) => (
                  <p key={`${h.name}-${h.year}`} className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                    <ShieldAlert size={13} /> {h.name} — {h.result} ({h.year})
                  </p>
                ))}
                {certifications.map((c) => (
                  <p key={c.name} className="flex items-center gap-2 text-xs text-slate-200">
                    <Award size={13} className="text-cyan-300" /> {c.name} ({c.year})
                  </p>
                ))}
                <p className="pt-1 font-mono text-xs text-fuchsia-300">
                  {achievements.map((a) => `${a.label}: ${a.value}`).join(" // ")}
                </p>
              </div>
            </div>
          </section>
        )}

        {show("COMMS") && (
          <section className="border border-cyan-400/40 bg-[#0e0720]/90 p-5">
            <p className="font-mono text-[10px] uppercase tracking-widest text-fuchsia-400">
              SHARD_07 // ENCRYPTED COMMS
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between border border-cyan-400/30 bg-black/40 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Mail size={14} className="text-cyan-300" /> {profile.links.email}</span>
                <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 border border-fuchsia-400/40 px-2 py-1 font-mono text-[10px] text-fuchsia-300">
                  {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "email" ? "COPIED" : "COPY"}
                </button>
              </div>
              <div className="flex items-center justify-between border border-cyan-400/30 bg-black/40 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Phone size={14} className="text-fuchsia-300" /> {profile.links.phone}</span>
                <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 border border-cyan-400/40 px-2 py-1 font-mono text-[10px] text-cyan-300">
                  {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "phone" ? "COPIED" : "COPY"}
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-cyan-400/35 bg-black/40 p-2.5 font-mono text-xs text-cyan-300 hover:bg-cyan-400/15"><GitHubIcon size={14} /> GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-fuchsia-400/35 bg-black/40 p-2.5 font-mono text-xs text-fuchsia-300 hover:bg-fuchsia-400/15"><LinkedInIcon size={14} /> LinkedIn</a>
              <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-amber-400/35 bg-black/40 p-2.5 font-mono text-xs text-amber-300 hover:bg-amber-400/15"><Code2 size={14} /> LeetCode</a>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
