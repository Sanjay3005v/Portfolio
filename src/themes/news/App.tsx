import { useState } from "react"
import { Award, Check, Code2, Copy, Mail, Newspaper, Phone } from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

export function App() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const [copied, setCopied] = useState<string | null>(null)

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="min-h-screen bg-[#f6f1e7] px-3 py-6 text-[#1c1917] sm:px-6">
      <div className="mx-auto max-w-6xl border-2 border-[#1c1917] bg-[#faf6ed] p-5 shadow-[8px_8px_0_#1c1917] sm:p-8">
        {/* Masthead */}
        <header className="border-b-4 border-double border-[#1c1917] pb-4 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1c1917] pb-2 font-mono text-[10px] uppercase tracking-widest text-[#57534e]">
            <span>VOL. XXVI · NO. 01</span>
            <span className="flex items-center gap-1.5 font-bold text-[#991b1b]">
              <Newspaper size={12} /> SPECIAL ENGINEERING EDITION
            </span>
            <span>CHENNAI · FULLSTACK &amp; AI</span>
          </div>

          <h1
            className="mt-4 text-4xl font-black tracking-tight text-[#1c1917] sm:text-6xl"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            THE SANJAY TIMES
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-[#57534e]">
            {profile.name} — {profile.title} · "{profile.tagline}"
          </p>
        </header>

        {/* Front Page Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-b-2 border-[#1c1917] pb-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Lead Story: Flagship Project */}
          <article className="space-y-4 lg:border-r lg:border-[#1c1917]/30 lg:pr-6">
            <span className="inline-block bg-[#991b1b] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
              FRONT PAGE FEATURE · {project.tag}
            </span>
            <h2
              className="text-2xl font-extrabold leading-tight text-[#1c1917] sm:text-3xl"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {project.name}
            </h2>
            <p className="font-mono text-xs text-[#57534e]">
              By {profile.name}, {project.role} · Stack: {project.tech.slice(0, 6).join(", ")}
            </p>
            <p className="text-sm leading-relaxed text-[#292524]">{project.description}</p>

            <ArchitectureDiagram variant="news" />

            <div className="space-y-2 pt-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#991b1b]">
                Engineering Dispatches
              </p>
              {project.diffs.map((d, i) => {
                const isOpen = openIdx === i
                return (
                  <div key={d.label} className="border border-[#1c1917]/40 bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-[#1c1917]"
                    >
                      <span>{d.label}</span>
                      <span className="font-mono text-xs">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#1c1917]/20 px-3 py-2 text-xs leading-relaxed text-[#44403c]">
                        {d.detail}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </article>

          {/* Right Column: The Wire (Side Projects + Bio Synopsis) */}
          <aside className="space-y-5">
            <div className="border border-[#1c1917] bg-white p-4">
              <h3
                className="border-b border-[#1c1917] pb-1.5 text-lg font-bold"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                Editor's Profile
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#44403c]">{profile.synopsis}</p>
              <ul className="mt-3 space-y-1 border-t border-[#1c1917]/20 pt-2">
                {highlights.slice(0, 5).map((h) => (
                  <li key={h} className="text-[11px] text-[#292524]">
                    • {h}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3
                className="border-b-2 border-[#1c1917] pb-1 text-lg font-bold uppercase"
                style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
              >
                The Build Wire
              </h3>
              <div className="mt-3 divide-y divide-[#1c1917]/25">
                {sideProjects.map((p) => (
                  <div key={p.name} className="py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#1c1917]">{p.name}</h4>
                      <div className="flex gap-2 font-mono text-[10px]">
                        <a href={p.github} target="_blank" rel="noreferrer" className="text-[#991b1b] underline">
                          Code
                        </a>
                        {p.live && (
                          <a href={p.live} target="_blank" rel="noreferrer" className="text-[#1c1917] underline">
                            Live
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-[#44403c]">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Lower Broadsheet: Box Scores, Career, Classifieds */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-b-2 border-[#1c1917] pb-6 md:grid-cols-3">
          {/* Career & Academy */}
          <div className="space-y-3">
            <h3
              className="border-b-2 border-[#1c1917] pb-1 text-lg font-bold"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              Career &amp; Academy
            </h3>
            {experience.map((e) => (
              <div key={e.company} className="border border-[#1c1917]/30 bg-white p-3">
                <p className="text-sm font-bold">{e.company}</p>
                <p className="font-mono text-[11px] text-[#991b1b]">
                  {e.role} · {e.period}
                </p>
                <p className="mt-1.5 text-xs text-[#44403c]">{e.summary}</p>
              </div>
            ))}
            <div className="border border-[#1c1917]/30 bg-white p-3">
              <p className="text-xs font-bold">{education.college}</p>
              <p className="text-xs text-[#44403c]">{education.degree}</p>
              <p className="mt-1 font-mono text-[11px] font-bold text-[#1c1917]">
                {education.cgpa} · {education.grades}
              </p>
            </div>
            <ul className="space-y-1 text-xs text-[#44403c]">
              {trainings.concat(activities).map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>

          {/* Box Scores & Honors */}
          <div className="space-y-3">
            <h3
              className="border-b-2 border-[#1c1917] pb-1 text-lg font-bold"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              Box Scores &amp; Honors
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {achievements.map((a) => (
                <div key={a.label} className="border border-[#1c1917] bg-white p-2 text-center">
                  <p className="font-mono text-sm font-bold text-[#991b1b]">{a.value}</p>
                  <p className="font-mono text-[9px] uppercase text-[#57534e]">{a.label}</p>
                </div>
              ))}
            </div>
            {hackathons.map((h) => (
              <div key={`${h.name}-${h.year}`} className="flex justify-between border border-[#1c1917] bg-white px-3 py-2 text-xs font-bold">
                <span>{h.name} ({h.result})</span>
                <span className="font-mono text-[#991b1b]">{h.year}</span>
              </div>
            ))}
            {certifications.map((c) => (
              <div key={c.name} className="flex items-center justify-between border border-[#1c1917]/30 bg-white px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5">
                  <Award size={13} className="text-[#991b1b]" /> {c.name}
                </span>
                <span className="font-mono text-[10px]">{c.year}</span>
              </div>
            ))}
          </div>

          {/* Classifieds: Tech Stack */}
          <div className="space-y-3">
            <h3
              className="border-b-2 border-[#1c1917] pb-1 text-lg font-bold"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              Tech Classifieds
            </h3>
            <div className="space-y-2">
              {skillGroups.map((g) => (
                <div key={g.label} className="border border-[#1c1917]/30 bg-white p-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase text-[#991b1b]">
                    {g.label.replace("_", " ")}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#292524]">
                    {g.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer: Contact & Live Embeds */}
        <footer className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#991b1b]">
              Letters to the Editor // Contact
            </p>
            <div className="flex items-center justify-between border border-[#1c1917] bg-white px-3 py-2">
              <span className="flex items-center gap-2 font-mono text-xs">
                <Mail size={13} /> {profile.links.email}
              </span>
              <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 border border-[#1c1917] px-2 py-0.5 font-mono text-[10px]">
                {copied === "email" ? <Check size={10} /> : <Copy size={10} />}
                {copied === "email" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="flex items-center justify-between border border-[#1c1917] bg-white px-3 py-2">
              <span className="flex items-center gap-2 font-mono text-xs">
                <Phone size={13} /> {profile.links.phone}
              </span>
              <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 border border-[#1c1917] px-2 py-0.5 font-mono text-[10px]">
                {copied === "phone" ? <Check size={10} /> : <Copy size={10} />}
                {copied === "phone" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="flex gap-2 pt-1">
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-[#1c1917] bg-white px-3 py-1.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                <GitHubIcon size={13} /> GitHub
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-[#1c1917] bg-white px-3 py-1.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                <LinkedInIcon size={13} /> LinkedIn
              </a>
              <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-[#1c1917] bg-white px-3 py-1.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                <Code2 size={13} /> LeetCode
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="border border-[#1c1917] bg-white p-1">
              <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=default&hide_border=true`} alt="GitHub stats" className="w-full" />
            </a>
            <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="border border-[#1c1917] bg-white p-1">
              <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=light&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
