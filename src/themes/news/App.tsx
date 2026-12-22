import { useState } from "react"
import { AnimatePresence, Reorder, motion, useReducedMotion } from "framer-motion"
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  GripVertical,
  Mail,
  Newspaper,
  Phone,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { ThemeBoot } from "../../components/ThemeBoot"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

type PageItem = { id: "front" | "wire" | "career" | "scores" | "letters"; label: string }

const INITIAL_PAGES: PageItem[] = [
  { id: "front", label: "Front Page" },
  { id: "wire", label: "The Build Wire" },
  { id: "career", label: "Career & Academy" },
  { id: "scores", label: "Box Scores & Classifieds" },
  { id: "letters", label: "Letters & Telemetry" },
]

export function App() {
  const reduced = useReducedMotion()
  const [booted, setBooted] = useState(false)
  const [pages, setPages] = useState<PageItem[]>(INITIAL_PAGES)
  const [pageIdx, setPageIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [todayStr] = useState(() =>
    new Date()
      .toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      .toUpperCase(),
  )

  // Rearrangeable sections inside each newspaper page
  const [frontOrder, setFrontOrder] = useState(["lead", "editor"])
  const [wireItems, setWireItems] = useState(sideProjects)
  const [careerOrder, setCareerOrder] = useState(["industry", "academy"])
  const [scoresOrder, setScoresOrder] = useState(["boxscores", "classifieds"])
  const [lettersOrder, setLettersOrder] = useState(["contact", "telemetry"])

  const currentPage = pages[pageIdx] ?? pages[0]

  function goTo(nextIdx: number) {
    if (nextIdx < 0 || nextIdx >= pages.length || nextIdx === pageIdx) return
    setDirection(nextIdx > pageIdx ? 1 : -1)
    setPageIdx(nextIdx)
  }

  function copy(key: string, val: string) {
    navigator.clipboard?.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="min-h-screen bg-[#f6f1e7] px-3 py-6 text-[#1c1917] sm:px-6">
      <AnimatePresence>
        {!booted && <ThemeBoot variant="news" onDone={() => setBooted(true)} />}
      </AnimatePresence>
      <div
        className="mx-auto max-w-6xl border-2 border-[#1c1917] bg-[#faf6ed] p-5 shadow-[8px_8px_0_#1c1917] sm:p-8"
        style={{ perspective: "2000px" }}
      >
        {/* Masthead with Today's Date */}
        <header className="border-b-4 border-double border-[#1c1917] pb-4 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1c1917] pb-2 font-mono text-[10px] uppercase tracking-widest text-[#57534e]">
            <span>{todayStr}</span>
            <span className="flex items-center gap-1.5 font-bold text-[#991b1b]">
              <Newspaper size={12} /> SPECIAL ENGINEERING EDITION
            </span>
            <span>VOL. XXVI · PAGE {pageIdx + 1} OF {pages.length}</span>
          </div>

          <h1
            className="mt-4 text-4xl font-black tracking-tight text-[#1c1917] sm:text-6xl"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            THE SANJAY TIMES
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-[#57534e]">
            {profile.name} — {profile.title} · Drag pages or sections to rearrange
          </p>

          {/* Draggable Page Tabs + Prev / Next Turn Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1c1917]/30 pt-3">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => goTo(pageIdx - 1)}
              className="inline-flex items-center gap-1 border border-[#1c1917] bg-white px-2.5 py-1 font-mono text-[11px] font-bold disabled:opacity-35 hover:bg-[#1c1917] hover:text-white"
            >
              <ChevronLeft size={13} /> Prev Page
            </button>

            <Reorder.Group
              axis="x"
              values={pages}
              onReorder={setPages}
              className="flex flex-wrap justify-center gap-1.5"
            >
              {pages.map((p, idx) => (
                <Reorder.Item
                  key={p.id}
                  value={p}
                  onClick={() => goTo(idx)}
                  className={`inline-flex cursor-grab items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-bold transition active:cursor-grabbing ${
                    pageIdx === idx
                      ? "border-[#991b1b] bg-[#991b1b] text-white"
                      : "border-[#1c1917]/40 bg-white text-[#1c1917] hover:border-[#1c1917]"
                  }`}
                >
                  <GripVertical size={10} className="opacity-60" />
                  <span>
                    P{idx + 1} · {p.label}
                  </span>
                </Reorder.Item>
              ))}
            </Reorder.Group>

            <button
              type="button"
              disabled={pageIdx === pages.length - 1}
              onClick={() => goTo(pageIdx + 1)}
              className="inline-flex items-center gap-1 border border-[#1c1917] bg-white px-2.5 py-1 font-mono text-[11px] font-bold disabled:opacity-35 hover:bg-[#1c1917] hover:text-white"
            >
              Next Page <ChevronRight size={13} />
            </button>
          </div>
        </header>

        {/* Center-Folded Broadsheet Spread */}
        <div
          className="relative mt-6 overflow-hidden"
          style={{ perspective: "2000px", transformStyle: "preserve-3d" }}
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-8 -translate-x-1/2 lg:block"
            style={{
              background:
                "linear-gradient(to right, transparent 0%, rgba(28,25,23,0.08) 46%, rgba(28,25,23,0.22) 50%, rgba(28,25,23,0.08) 54%, transparent 100%)",
            }}
          />

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPage.id}
              custom={direction}
              initial={
                reduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0.2,
                      rotateY: direction > 0 ? -90 : 90,
                      scaleX: 0.94,
                    }
              }
              animate={{ opacity: 1, rotateY: 0, scaleX: 1 }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0.15,
                      rotateY: direction > 0 ? 90 : -90,
                      scaleX: 0.94,
                    }
              }
              transition={{ duration: 0.52, ease: [0.32, 0.72, 0, 1] }}
              style={{
                transformOrigin: "center center",
                backfaceVisibility: "hidden",
              }}
              className="relative bg-[#faf6ed]"
            >
              {/* PAGE 1: FRONT PAGE (rearrangeable sections) */}
              {currentPage.id === "front" && (
                <Reorder.Group
                  axis="y"
                  values={frontOrder}
                  onReorder={setFrontOrder}
                  className="space-y-6"
                >
                  {frontOrder.map((sec) => (
                    <Reorder.Item
                      key={sec}
                      value={sec}
                      className="border border-[#1c1917]/25 bg-[#faf6ed] p-4"
                    >
                      <div className="mb-2 flex cursor-grab items-center gap-1.5 font-mono text-[10px] uppercase text-[#57534e] active:cursor-grabbing">
                        <GripVertical size={12} /> Drag section
                      </div>

                      {sec === "lead" ? (
                        <article className="space-y-4">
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
                          <p className="text-sm leading-relaxed text-[#292524]">
                            {project.description}
                          </p>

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
                      ) : (
                        <aside className="border-2 border-[#1c1917] bg-white p-4">
                          <h3
                            className="border-b border-[#1c1917] pb-1.5 text-xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Editor's Profile
                          </h3>
                          <p className="mt-2.5 text-xs leading-relaxed text-[#44403c]">
                            {profile.synopsis}
                          </p>
                          <ul className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#1c1917]/20 pt-2.5 sm:grid-cols-2">
                            {highlights.map((h) => (
                              <li key={h} className="text-xs text-[#292524]">
                                • {h}
                              </li>
                            ))}
                          </ul>
                        </aside>
                      )}
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* PAGE 2: THE BUILD WIRE (rearrangeable dispatch cards) */}
              {currentPage.id === "wire" && (
                <div>
                  <h2
                    className="border-b-2 border-[#1c1917] pb-2 text-2xl font-extrabold uppercase"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    The Build Wire — Drag to Rearrange Dispatches
                  </h2>
                  <Reorder.Group
                    axis="y"
                    values={wireItems}
                    onReorder={setWireItems}
                    className="mt-4 space-y-3"
                  >
                    {wireItems.map((p, idx) => (
                      <Reorder.Item
                        key={p.name}
                        value={p}
                        className="flex cursor-grab flex-col justify-between border border-[#1c1917] bg-white p-4 active:cursor-grabbing"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[#1c1917]/20 pb-2">
                            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#991b1b]">
                              <GripVertical size={12} /> WIRE DISPATCH #{idx + 1}
                            </span>
                            <div className="flex gap-3 font-mono text-[11px] font-bold">
                              <a href={p.github} target="_blank" rel="noreferrer" className="text-[#991b1b] underline">
                                GitHub
                              </a>
                              {p.live && (
                                <a href={p.live} target="_blank" rel="noreferrer" className="text-[#1c1917] underline">
                                  Live Demo
                                </a>
                              )}
                            </div>
                          </div>
                          <h3
                            className="mt-2.5 text-lg font-bold text-[#1c1917]"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            {p.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#44403c]">
                            {p.description}
                          </p>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#1c1917]/15 pt-2.5">
                          {p.tech.map((t) => (
                            <span key={t} className="border border-[#1c1917]/30 bg-[#f6f1e7] px-2 py-0.5 font-mono text-[10px]">
                              {t}
                            </span>
                          ))}
                        </div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>
                </div>
              )}

              {/* PAGE 3: CAREER & ACADEMY (rearrangeable sections) */}
              {currentPage.id === "career" && (
                <Reorder.Group
                  axis="y"
                  values={careerOrder}
                  onReorder={setCareerOrder}
                  className="space-y-5"
                >
                  {careerOrder.map((sec) => (
                    <Reorder.Item
                      key={sec}
                      value={sec}
                      className="border border-[#1c1917]/25 bg-[#faf6ed] p-4"
                    >
                      <div className="mb-2 flex cursor-grab items-center gap-1.5 font-mono text-[10px] uppercase text-[#57534e] active:cursor-grabbing">
                        <GripVertical size={12} /> Drag section
                      </div>
                      {sec === "industry" ? (
                        <div className="space-y-4">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Industry Appointments &amp; Field Activities
                          </h2>
                          {experience.map((e) => (
                            <div key={e.company} className="border border-[#1c1917] bg-white p-4">
                              <p className="text-lg font-bold">{e.company}</p>
                              <p className="font-mono text-xs font-bold text-[#991b1b]">
                                {e.role} · {e.period}
                              </p>
                              <p className="mt-2 text-sm leading-relaxed text-[#44403c]">{e.summary}</p>
                            </div>
                          ))}
                          <ul className="grid grid-cols-1 gap-2 text-xs text-[#292524] sm:grid-cols-2">
                            {activities.map((a) => (
                              <li key={a} className="border border-[#1c1917]/25 bg-white p-3">
                                {a}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Academic Gazette &amp; Trainings
                          </h2>
                          <div className="border border-[#1c1917] bg-white p-4">
                            <p className="text-base font-bold">{education.college}</p>
                            <p className="mt-1 text-sm text-[#44403c]">{education.degree}</p>
                            <p className="mt-0.5 font-mono text-xs text-[#57534e]">{education.university} · {education.year}</p>
                            <p className="mt-3 inline-block border border-[#1c1917] bg-[#f6f1e7] px-3 py-1 font-mono text-xs font-bold text-[#991b1b]">
                              {education.cgpa} · {education.grades}
                            </p>
                          </div>
                          <ul className="grid grid-cols-1 gap-2 text-xs text-[#292524] sm:grid-cols-3">
                            {trainings.map((t) => (
                              <li key={t} className="border border-[#1c1917]/25 bg-white p-3">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* PAGE 4: BOX SCORES & CLASSIFIEDS (rearrangeable sections) */}
              {currentPage.id === "scores" && (
                <Reorder.Group
                  axis="y"
                  values={scoresOrder}
                  onReorder={setScoresOrder}
                  className="space-y-5"
                >
                  {scoresOrder.map((sec) => (
                    <Reorder.Item
                      key={sec}
                      value={sec}
                      className="border border-[#1c1917]/25 bg-[#faf6ed] p-4"
                    >
                      <div className="mb-2 flex cursor-grab items-center gap-1.5 font-mono text-[10px] uppercase text-[#57534e] active:cursor-grabbing">
                        <GripVertical size={12} /> Drag section
                      </div>
                      {sec === "boxscores" ? (
                        <div className="space-y-4">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Box Scores &amp; Honors
                          </h2>
                          <div className="grid grid-cols-3 gap-2.5">
                            {achievements.map((a) => (
                              <div key={a.label} className="border-2 border-[#1c1917] bg-white p-3 text-center">
                                <p className="font-mono text-base font-bold text-[#991b1b]">{a.value}</p>
                                <p className="mt-0.5 font-mono text-[10px] uppercase text-[#57534e]">{a.label}</p>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {hackathons.map((h) => (
                              <div key={`${h.name}-${h.year}`} className="flex justify-between border border-[#1c1917] bg-white px-4 py-3 text-xs font-bold">
                                <span>{h.name} — {h.result}</span>
                                <span className="font-mono text-[#991b1b]">{h.year}</span>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-2">
                            {certifications.map((c) => (
                              <div key={c.name} className="flex items-center justify-between border border-[#1c1917]/40 bg-white px-4 py-3 text-xs">
                                <span className="flex items-center gap-2 font-medium">
                                  <Award size={14} className="text-[#991b1b]" /> {c.name}
                                </span>
                                <span className="font-mono text-xs font-bold">{c.year}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Tech Classifieds
                          </h2>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            {skillGroups.map((g) => (
                              <div key={g.label} className="border border-[#1c1917] bg-white p-3">
                                <p className="font-mono text-[10px] font-bold uppercase text-[#991b1b]">
                                  {g.label.replace("_", " ")}
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-[#57534e]">{g.comment}</p>
                                <p className="mt-1.5 font-mono text-xs font-semibold text-[#1c1917]">
                                  {g.items.join(" · ")}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* PAGE 5: LETTERS & TELEMETRY (rearrangeable sections) */}
              {currentPage.id === "letters" && (
                <Reorder.Group
                  axis="y"
                  values={lettersOrder}
                  onReorder={setLettersOrder}
                  className="space-y-5"
                >
                  {lettersOrder.map((sec) => (
                    <Reorder.Item
                      key={sec}
                      value={sec}
                      className="border border-[#1c1917]/25 bg-[#faf6ed] p-4"
                    >
                      <div className="mb-2 flex cursor-grab items-center gap-1.5 font-mono text-[10px] uppercase text-[#57534e] active:cursor-grabbing">
                        <GripVertical size={12} /> Drag section
                      </div>
                      {sec === "contact" ? (
                        <div className="space-y-3">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Letters to the Editor // Contact
                          </h2>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex items-center justify-between border border-[#1c1917] bg-white px-4 py-3">
                              <span className="flex items-center gap-2 font-mono text-xs font-semibold">
                                <Mail size={14} /> {profile.links.email}
                              </span>
                              <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 border border-[#1c1917] px-2.5 py-1 font-mono text-[10px] font-bold">
                                {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                                {copied === "email" ? "Copied" : "Copy"}
                              </button>
                            </div>
                            <div className="flex items-center justify-between border border-[#1c1917] bg-white px-4 py-3">
                              <span className="flex items-center gap-2 font-mono text-xs font-semibold">
                                <Phone size={14} /> {profile.links.phone}
                              </span>
                              <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 border border-[#1c1917] px-2.5 py-1 font-mono text-[10px] font-bold">
                                {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                                {copied === "phone" ? "Copied" : "Copy"}
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#1c1917] bg-white px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <GitHubIcon size={14} /> GitHub
                            </a>
                            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#1c1917] bg-white px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <LinkedInIcon size={14} /> LinkedIn
                            </a>
                            <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[#1c1917] bg-white px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <Code2 size={14} /> LeetCode
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <h2
                            className="border-b-2 border-[#1c1917] pb-1.5 text-2xl font-bold"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Live Wire Telemetry
                          </h2>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <a href={profile.links.github} target="_blank" rel="noreferrer" className="block border border-[#1c1917] bg-white p-1.5">
                              <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=default&hide_border=true`} alt="GitHub stats" className="w-full" />
                            </a>
                            <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="block border border-[#1c1917] bg-white p-1.5">
                              <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=light&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full" />
                            </a>
                          </div>
                        </div>
                      )}
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Dog-Ear Page-Turn Corners */}
          <div className="mt-6 flex items-center justify-between border-t border-[#1c1917]/25 pt-3">
            {pageIdx > 0 ? (
              <button
                type="button"
                onClick={() => goTo(pageIdx - 1)}
                className="inline-flex items-center gap-1.5 border border-[#1c1917] bg-[#f6f1e7] px-3 py-1.5 font-mono text-[11px] font-bold text-[#1c1917] transition hover:bg-[#1c1917] hover:text-white"
              >
                <ChevronLeft size={13} /> Flip Back ({pages[pageIdx - 1].label})
              </button>
            ) : (
              <span />
            )}

            {pageIdx < pages.length - 1 && (
              <button
                type="button"
                onClick={() => goTo(pageIdx + 1)}
                className="inline-flex items-center gap-1.5 border border-[#1c1917] bg-[#f6f1e7] px-3 py-1.5 font-mono text-[11px] font-bold text-[#1c1917] shadow-[-3px_-3px_0_rgba(28,25,23,0.18)] transition hover:bg-[#991b1b] hover:text-white"
              >
                Turn to {pages[pageIdx + 1].label} <ChevronRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
