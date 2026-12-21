import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  ShieldAlert,
  Zap,
} from "lucide-react"
import { profile, highlights, achievements } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type BreachFilter = "ALL" | "SYSTEM" | "CODE" | "COMMS"

const HEX_STREAM = ["0x7A", "0xE9", "0x1C", "0xFF", "0x4B", "0x90", "0xD2", "0x3E"]

export function App() {
  const reduced = useReducedMotion()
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
    <div className="relative min-h-screen overflow-hidden bg-[#0a0214] text-slate-100">
      {/* Synthwave Retro Sunset + Scrolling Perspective Grid Horizon */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Sunset Orb */}
        <div
          className="absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full opacity-35 blur-[2px]"
          style={{
            background:
              "repeating-linear-gradient(to bottom, #fcee0a 0%, #ff007f 55%, #7c3aed 100%)",
            maskImage:
              "repeating-linear-gradient(to bottom, #000 0px, #000 10px, transparent 10px, transparent 14px)",
            WebkitMaskImage:
              "repeating-linear-gradient(to bottom, #000 0px, #000 10px, transparent 10px, transparent 14px)",
          }}
        />
        {/* Perspective Neon Grid Floor */}
        <div
          className="absolute inset-x-0 bottom-0 h-[55vh] opacity-35"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(0,240,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,0,127,0.45) 1px, transparent 1px)",
            backgroundSize: "48px 36px",
            transform: "perspective(420px) rotateX(62deg)",
            transformOrigin: "bottom center",
          }}
        />
      </div>

      {/* Cyberpunk Yellow & Magenta Top Bar */}
      <header className="relative z-10 border-b-2 border-[#fcee0a] bg-[#0d0319]/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center bg-[#fcee0a] text-black">
              <Zap size={19} />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff007f]">
                NIGHT_CITY // NETRUNNER BREACH HUD
              </p>
              <h1 className="font-mono text-sm font-bold text-[#00f0ff] sm:text-base">
                {profile.name} — {profile.title}
              </h1>
            </div>
          </div>

          {/* Animated Breach Hex Matrix */}
          <div className="hidden items-center gap-1.5 font-mono text-[10px] text-[#fcee0a] lg:flex">
            {HEX_STREAM.map((hex, i) => (
              <motion.span
                key={hex}
                animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.5, delay: i * 0.15, repeat: Infinity }}
                className="border border-[#fcee0a]/40 bg-black/50 px-1.5 py-0.5"
              >
                {hex}
              </motion.span>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[11px] font-bold">
            {(["ALL", "SYSTEM", "CODE", "COMMS"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 transition ${
                  filter === tab
                    ? "bg-[#fcee0a] text-black shadow-[0_0_15px_rgba(252,238,10,0.5)]"
                    : "border border-[#00f0ff]/40 bg-[#140529] text-[#00f0ff] hover:border-[#ff007f] hover:text-[#ff007f]"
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
          <motion.section
            initial={reduced ? undefined : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%)" }}
            className="relative overflow-hidden border-l-4 border-[#fcee0a] bg-[#120424]/92 p-5 shadow-[0_0_30px_rgba(255,0,127,0.18)]"
          >
            {/* Laser Sweep */}
            {!reduced && (
              <motion.div
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#00f0ff]/10 to-transparent"
              />
            )}
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#fcee0a]">
              SHARD_01 // IDENTITY & CORE SPECS
            </p>
            <p className="mt-2 font-mono text-xs text-[#00f0ff]">"{profile.tagline}"</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">{profile.synopsis}</p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {highlights.slice(0, 6).map((h) => (
                <p key={h} className="border-l-2 border-[#ff007f] bg-black/45 px-3 py-1.5 text-xs text-slate-200">
                  {h}
                </p>
              ))}
            </div>
          </motion.section>
        )}

        {show("CODE") && (
          <>
            <motion.section
              initial={reduced ? undefined : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              style={{ clipPath: "polygon(18px 0, 100% 0, 100% 100%, 0 100%, 0 18px)" }}
              className="border-r-4 border-[#00f0ff] bg-[#120424]/92 p-5 shadow-[0_0_30px_rgba(0,240,255,0.14)]"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00f0ff]">
                SHARD_02 // FLAGSHIP DAEMON — {project.name}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{project.description}</p>
              <div className="mt-4">
                <ArchitectureDiagram variant="cyber" />
              </div>
            </motion.section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="border-t-2 border-[#ff007f] bg-[#120424]/92 p-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff007f]">
                  SHARD_03 // CYBERWARE STACK
                </p>
                <div className="mt-3 space-y-2.5">
                  {skillGroups.map((g) => (
                    <div key={g.label}>
                      <span className="font-mono text-[11px] font-bold uppercase text-[#fcee0a]">
                        {g.label.replace("_", " ")}:
                      </span>{" "}
                      <span className="font-mono text-xs text-slate-200">{g.items.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t-2 border-[#00f0ff] bg-[#120424]/92 p-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00f0ff]">
                  SHARD_04 // DEPLOYED OUTPOSTS
                </p>
                <div className="mt-3 space-y-2.5">
                  {sideProjects.map((p) => (
                    <div key={p.name} className="flex items-center justify-between gap-2 border border-[#ff007f]/35 bg-black/50 px-3 py-2">
                      <div>
                        <p className="text-xs font-bold text-white">{p.name}</p>
                        <p className="font-mono text-[10px] text-[#00f0ff]">{p.tech.join(" · ")}</p>
                      </div>
                      <div className="flex gap-2">
                        <a href={p.github} target="_blank" rel="noreferrer" className="text-[#fcee0a] hover:opacity-80">
                          <GitHubIcon size={14} />
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="text-[#00f0ff] hover:opacity-80">
                            <ExternalLink size={14} />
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
            <div className="border-l-2 border-[#00f0ff] bg-[#120424]/92 p-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00f0ff]">
                SHARD_05 // CORP & ACADEMY
              </p>
              {experience.map((e) => (
                <div key={e.company} className="mt-2">
                  <p className="text-sm font-bold text-white">{e.company}</p>
                  <p className="font-mono text-xs text-[#ff007f]">{e.role} · {e.period}</p>
                  <p className="mt-1 text-xs text-slate-200">{e.summary}</p>
                </div>
              ))}
              <div className="mt-3 border-t border-[#ff007f]/30 pt-3">
                <p className="text-xs font-bold text-white">{education.college}</p>
                <p className="text-xs text-slate-200">{education.degree}</p>
                <p className="font-mono text-xs text-[#fcee0a]">{education.cgpa} · {education.grades}</p>
              </div>
            </div>

            <div className="border-l-2 border-[#fcee0a] bg-[#120424]/92 p-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#fcee0a]">
                SHARD_06 // ACHIEVEMENTS & CLEARANCES
              </p>
              <div className="mt-2 space-y-1.5">
                {hackathons.map((h) => (
                  <p key={`${h.name}-${h.year}`} className="flex items-center gap-2 text-xs font-semibold text-[#fcee0a]">
                    <ShieldAlert size={13} /> {h.name} — {h.result} ({h.year})
                  </p>
                ))}
                {certifications.map((c) => (
                  <p key={c.name} className="flex items-center gap-2 text-xs text-slate-200">
                    <Award size={13} className="text-[#00f0ff]" /> {c.name} ({c.year})
                  </p>
                ))}
                <p className="pt-1 font-mono text-xs text-[#ff007f]">
                  {achievements.map((a) => `${a.label}: ${a.value}`).join(" // ")}
                </p>
              </div>
            </div>
          </section>
        )}

        {show("COMMS") && (
          <section className="border-b-4 border-[#ff007f] bg-[#120424]/92 p-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff007f]">
              SHARD_07 // ENCRYPTED COMMS
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between border border-[#00f0ff]/40 bg-black/50 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Mail size={14} className="text-[#00f0ff]" /> {profile.links.email}</span>
                <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 bg-[#fcee0a] px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                  {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "email" ? "COPIED" : "COPY"}
                </button>
              </div>
              <div className="flex items-center justify-between border border-[#ff007f]/40 bg-black/50 p-3">
                <span className="flex items-center gap-2 font-mono text-xs"><Phone size={14} className="text-[#ff007f]" /> {profile.links.phone}</span>
                <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 bg-[#00f0ff] px-2.5 py-1 font-mono text-[10px] font-bold text-black">
                  {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                  {copied === "phone" ? "COPIED" : "COPY"}
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#00f0ff]/40 bg-black/50 p-2.5 font-mono text-xs text-[#00f0ff] hover:bg-[#00f0ff]/15"><GitHubIcon size={14} /> GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#ff007f]/40 bg-black/50 p-2.5 font-mono text-xs text-[#ff007f] hover:bg-[#ff007f]/15"><LinkedInIcon size={14} /> LinkedIn</a>
              <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#fcee0a]/40 bg-black/50 p-2.5 font-mono text-xs text-[#fcee0a] hover:bg-[#fcee0a]/15"><Code2 size={14} /> LeetCode</a>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
