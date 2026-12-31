import { useState, type ReactNode } from "react"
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
  Phone,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"
import "./news.css"

type PageItem = { id: "front" | "wire" | "career" | "scores" | "letters"; label: string }

const INITIAL_PAGES: PageItem[] = [
  { id: "front", label: "Front Page" },
  { id: "wire", label: "The Build Wire" },
  { id: "career", label: "Career & Academy" },
  { id: "scores", label: "Box Scores & Classifieds" },
  { id: "letters", label: "Letters & Telemetry" },
]

function moveItem<T>(list: T[], fromIdx: number, toIdx: number): T[] {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return list
  const next = [...list]
  const [moved] = next.splice(fromIdx, 1)
  next.splice(toIdx, 0, moved)
  return next
}

const kicker = "font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--news-accent)]"
const sectionHead = "nws-serif text-2xl font-bold leading-8 text-[var(--news-ink)]"
const storyBody = "text-sm leading-6 text-[var(--news-ink)]"
const meta = "font-mono text-xs text-[var(--news-muted)]"
const inkButton =
  "nws-focus inline-flex min-h-10 items-center justify-center gap-1.5 border border-[var(--news-ink)] px-3 font-mono text-xs font-semibold text-[var(--news-ink)] transition-colors duration-300 ease-bento hover:bg-[var(--news-ink)] hover:text-[var(--news-paper)] active:translate-y-px disabled:pointer-events-none disabled:opacity-30"

function EditorialStoryBox({
  id,
  spanClass,
  dragId,
  overId,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  children,
}: {
  id: string
  spanClass: string
  dragId: string | null
  overId: string | null
  onDragStart: (id: string) => void
  onDragOver: (id: string) => void
  onDrop: (id: string) => void
  onDragEnd: () => void
  children: ReactNode
}) {
  const isDragging = dragId === id
  const isOver = overId === id && dragId !== id

  return (
    <div
      draggable
      onDragStart={() => onDragStart(id)}
      onDragOver={(e) => {
        e.preventDefault()
        onDragOver(id)
      }}
      onDrop={(e) => {
        e.preventDefault()
        onDrop(id)
      }}
      onDragEnd={onDragEnd}
      data-over={isOver}
      data-dragging={isDragging}
      className={`nws-story ${spanClass}`}
    >
      <div className="nws-hairline mb-3" aria-hidden="true" />
      <span
        title="Drag to rearrange this story"
        aria-hidden="true"
        className="nws-handle absolute right-0 top-3 flex h-8 w-6 cursor-grab items-center justify-center text-[var(--news-muted)] active:cursor-grabbing"
      >
        <GripVertical size={14} />
      </span>
      {isOver && (
        <span className="absolute right-7 top-4 font-mono text-xs text-[var(--news-accent)]">Drop here</span>
      )}
      {children}
    </div>
  )
}

export function App() {
  const reduced = useReducedMotion()
  const [pages, setPages] = useState<PageItem[]>(INITIAL_PAGES)
  const [pageIdx, setPageIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [todayStr] = useState(() =>
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  )

  // 2D broadsheet section orders (horizontal + vertical grid)
  const [frontOrder, setFrontOrder] = useState(["lead", "editor", "quickstats"])
  const [wireItems, setWireItems] = useState(sideProjects)
  const [careerOrder, setCareerOrder] = useState(["industry", "academy", "trainings", "activities"])
  const [scoresOrder, setScoresOrder] = useState(["boxscores", "hackathons", "certs", "classifieds"])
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

  function handleDropString(list: string[], setList: (v: string[]) => void, targetId: string) {
    if (!dragId || dragId === targetId) return
    const from = list.indexOf(dragId)
    const to = list.indexOf(targetId)
    if (from !== -1 && to !== -1) {
      setList(moveItem(list, from, to))
    }
    setDragId(null)
    setOverId(null)
  }

  function handleDropWire(targetName: string) {
    if (!dragId || dragId === targetName) return
    const from = wireItems.findIndex((w) => w.name === dragId)
    const to = wireItems.findIndex((w) => w.name === targetName)
    if (from !== -1 && to !== -1) {
      setWireItems(moveItem(wireItems, from, to))
    }
    setDragId(null)
    setOverId(null)
  }

  const dragProps = {
    dragId,
    overId,
    onDragStart: (id: string) => setDragId(id),
    onDragOver: (id: string) => setOverId(id),
    onDragEnd: () => {
      setDragId(null)
      setOverId(null)
    },
  }

  return (
    <div className="nws min-h-svh bg-[var(--news-bg)] px-2 pb-24 pt-4 text-[var(--news-ink)] sm:px-6 sm:pt-8">
      <div
        className="mx-auto max-w-6xl border border-[var(--news-border)] bg-[var(--news-paper)] px-4 py-5 shadow-[var(--ds-shadow-ink)] sm:px-8 sm:py-8"
        style={{ perspective: "2000px" }}
      >
        {/* Masthead */}
        <header>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-xs text-[var(--news-muted)]">
            <span>{todayStr}</span>
            <span className="hidden font-semibold uppercase tracking-[0.14em] text-[var(--news-accent)] md:inline">
              Special Engineering Edition
            </span>
            <span>Vol. XXVI · Page {pageIdx + 1} of {pages.length}</span>
          </div>

          <div className="nws-thick mt-3" aria-hidden="true" />
          <h1 className="nws-serif py-3 text-center text-5xl font-bold leading-none tracking-tight text-[var(--news-ink)] [text-wrap:balance] sm:py-4 sm:text-7xl lg:text-8xl">
            The Sanjay Times
          </h1>
          <div className="nws-double" aria-hidden="true" />

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center font-mono text-xs text-[var(--news-muted)]">
            <span>{profile.name}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.title}</span>
            <span className="text-[var(--news-accent)] md:hidden">· Engineering Edition</span>
          </div>
          <div className="nws-hairline" aria-hidden="true" />

          {/* Section index */}
          <nav aria-label="Sections" className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
            <Reorder.Group
              axis="x"
              values={pages}
              onReorder={setPages}
              className="order-1 flex flex-wrap items-center gap-x-1 gap-y-1 md:order-2 md:justify-center"
            >
              {pages.map((p, idx) => {
                const active = pageIdx === idx
                return (
                  <Reorder.Item
                    key={p.id}
                    value={p}
                    onClick={() => goTo(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        goTo(idx)
                      }
                    }}
                    tabIndex={0}
                    aria-current={active ? "page" : undefined}
                    title="Click to open, drag to reorder"
                    className={`nws-focus flex min-h-10 cursor-pointer select-none items-center gap-1.5 px-2 text-sm transition-colors duration-300 ease-bento active:cursor-grabbing ${
                      active
                        ? "text-[var(--news-ink)] underline decoration-[var(--news-accent)] decoration-2 underline-offset-[6px]"
                        : "text-[var(--news-muted)] hover:text-[var(--news-ink)]"
                    }`}
                  >
                    <span className="font-mono text-xs text-[var(--news-accent)]">{String.fromCharCode(65 + idx)}</span>
                    <span className="nws-serif font-semibold">{p.label}</span>
                  </Reorder.Item>
                )
              })}
            </Reorder.Group>

            <div className="order-2 flex items-center justify-between gap-2 md:contents">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => goTo(pageIdx - 1)}
                className={`${inkButton} md:order-1`}
              >
                <ChevronLeft size={14} aria-hidden="true" /> Previous
              </button>
              <button
                type="button"
                disabled={pageIdx === pages.length - 1}
                onClick={() => goTo(pageIdx + 1)}
                className={`${inkButton} md:order-3`}
              >
                Next <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </nav>
          <div className="nws-thick" aria-hidden="true" />
        </header>

        {/* Page spread */}
        <div className="relative mt-5 overflow-hidden sm:mt-6" style={{ perspective: "2000px", transformStyle: "preserve-3d" }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPage.id}
              custom={direction}
              initial={reduced ? { opacity: 0 } : { opacity: 0.2, rotateY: direction > 0 ? -90 : 90, scaleX: 0.94 }}
              animate={{ opacity: 1, rotateY: 0, scaleX: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0.15, rotateY: direction > 0 ? 90 : -90, scaleX: 0.94 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "center center", backfaceVisibility: "hidden" }}
              className="ds-fade-group relative bg-[var(--news-paper)]"
            >
              {/* PAGE 1: FRONT PAGE */}
              {currentPage.id === "front" && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                  {frontOrder.map((sec) => {
                    const spanClass = sec === "lead" ? "lg:col-span-7 lg:row-span-2" : "lg:col-span-5"
                    return (
                      <EditorialStoryBox
                        key={sec}
                        id={sec}
                        spanClass={spanClass}
                        {...dragProps}
                        onDrop={(t) => handleDropString(frontOrder, setFrontOrder, t)}
                      >
                        {sec === "lead" && (
                          <article className="space-y-4 pr-6">
                            <p className={kicker}>Front page feature · {project.tag}</p>
                            <h2 className="nws-serif text-3xl font-bold leading-9 text-[var(--news-ink)] [text-wrap:balance] sm:text-4xl sm:leading-10">
                              {project.name}
                            </h2>
                            <p className={meta}>
                              By {profile.name}, {project.role} · {project.tech.slice(0, 6).join(", ")}
                            </p>
                            <p className={`nws-dropcap ${storyBody} [text-wrap:pretty]`}>{project.description}</p>

                            <ArchitectureDiagram variant="news" />

                            <div className="pt-2">
                              <p className={`${kicker} mb-2`}>Engineering dispatches</p>
                              <div className="divide-y divide-[var(--nws-rule)] border border-[var(--nws-rule)]">
                                {project.diffs.map((d, i) => {
                                  const isOpen = openIdx === i
                                  return (
                                    <div key={d.label}>
                                      <button
                                        type="button"
                                        onClick={() => setOpenIdx(isOpen ? null : i)}
                                        aria-expanded={isOpen}
                                        className="nws-focus flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm font-semibold text-[var(--news-ink)] transition-colors duration-300 ease-bento hover:bg-[var(--news-card)]"
                                      >
                                        <span>{d.label}</span>
                                        <span className="font-mono text-base leading-none text-[var(--news-muted)]" aria-hidden="true">
                                          {isOpen ? "−" : "+"}
                                        </span>
                                      </button>
                                      {isOpen && (
                                        <p className="px-3 pb-3 text-sm leading-6 text-[var(--news-muted)]">{d.detail}</p>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </article>
                        )}

                        {sec === "editor" && (
                          <aside className="pr-6">
                            <h3 className={sectionHead}>Editor's Profile</h3>
                            <p className={`mt-2 ${storyBody} text-[var(--news-muted)]`}>{profile.synopsis}</p>
                            <ul className="mt-3 divide-y divide-[var(--nws-rule)]">
                              {highlights.slice(0, 6).map((h) => (
                                <li key={h} className="py-1.5 text-sm leading-6 text-[var(--news-ink)]">{h}</li>
                              ))}
                            </ul>
                          </aside>
                        )}

                        {sec === "quickstats" && (
                          <div className="pr-6">
                            <h3 className={sectionHead}>At A Glance</h3>
                            <dl className="mt-3 grid grid-cols-3 divide-x divide-[var(--nws-rule)] border border-[var(--nws-rule)]">
                              {achievements.map((a) => (
                                <div key={a.label} className="px-2 py-3 text-center">
                                  <dd className="nws-serif text-xl font-bold leading-7 text-[var(--news-accent)]">{a.value}</dd>
                                  <dt className="mt-1 text-xs leading-4 text-[var(--news-muted)]">{a.label}</dt>
                                </div>
                              ))}
                            </dl>
                          </div>
                        )}
                      </EditorialStoryBox>
                    )
                  })}
                </div>
              )}

              {/* PAGE 2: THE BUILD WIRE */}
              {currentPage.id === "wire" && (
                <div>
                  <h2 className="nws-serif mb-1 text-3xl font-bold leading-9">The Build Wire</h2>
                  <p className={`${meta} mb-4`}>Shipped side projects, filed from the workshop.</p>
                  <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-12">
                    {wireItems.map((p, idx) => {
                      const spanClass = idx === 0 || idx === 3 ? "md:col-span-7" : "md:col-span-5"
                      return (
                        <EditorialStoryBox
                          key={p.name}
                          id={p.name}
                          spanClass={spanClass}
                          {...dragProps}
                          onDrop={handleDropWire}
                        >
                          <div className="pr-6">
                            <p className={kicker}>Dispatch no. {idx + 1}</p>
                            <h3 className="nws-serif mt-1.5 text-xl font-bold leading-7 text-[var(--news-ink)] [text-wrap:balance]">{p.name}</h3>
                            <p className="mt-2 text-sm leading-6 text-[var(--news-muted)] [text-wrap:pretty]">{p.description}</p>
                            <p className="mt-3 font-mono text-xs leading-5 text-[var(--news-muted)]">{p.tech.join(" · ")}</p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                              <a href={p.github} target="_blank" rel="noreferrer" className="nws-focus inline-flex min-h-10 items-center font-mono text-xs font-semibold text-[var(--news-accent)] underline underline-offset-4 transition-opacity duration-300 ease-bento hover:opacity-75">
                                Read the source on GitHub
                              </a>
                              {p.live && (
                                <a href={p.live} target="_blank" rel="noreferrer" className="nws-focus inline-flex min-h-10 items-center font-mono text-xs font-semibold text-[var(--news-ink)] underline underline-offset-4 transition-opacity duration-300 ease-bento hover:opacity-75">
                                  Live demo
                                </a>
                              )}
                            </div>
                          </div>
                        </EditorialStoryBox>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* PAGE 3: CAREER & ACADEMY */}
              {currentPage.id === "career" && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                  {careerOrder.map((sec) => (
                    <EditorialStoryBox
                      key={sec}
                      id={sec}
                      spanClass="lg:col-span-6"
                      {...dragProps}
                      onDrop={(t) => handleDropString(careerOrder, setCareerOrder, t)}
                    >
                      <div className="pr-6">
                        {sec === "industry" && (
                          <div className="space-y-3">
                            <h2 className={sectionHead}>Industry Appointments</h2>
                            {experience.map((e) => (
                              <div key={e.company}>
                                <p className="nws-serif text-lg font-bold leading-7">{e.company}</p>
                                <p className="font-mono text-xs font-semibold text-[var(--news-accent)]">{e.role} · {e.period}</p>
                                <p className={`mt-2 ${storyBody} text-[var(--news-muted)]`}>{e.summary}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {sec === "academy" && (
                          <div className="space-y-2">
                            <h2 className={sectionHead}>Academic Gazette</h2>
                            <p className="nws-serif text-lg font-bold leading-7">{education.college}</p>
                            <p className="text-sm leading-6 text-[var(--news-muted)]">{education.degree}</p>
                            <p className={meta}>{education.university} · {education.year}</p>
                            <p className="inline-block border border-[var(--news-ink)] px-3 py-1 font-mono text-xs font-semibold text-[var(--news-accent)]">
                              {education.cgpa} · {education.grades}
                            </p>
                          </div>
                        )}
                        {sec === "trainings" && (
                          <div>
                            <h3 className={sectionHead}>Specialized Trainings</h3>
                            <ul className="mt-2 divide-y divide-[var(--nws-rule)]">
                              {trainings.map((t) => (
                                <li key={t} className="py-2 text-sm leading-6">{t}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {sec === "activities" && (
                          <div>
                            <h3 className={sectionHead}>Field Activities</h3>
                            <ul className="mt-2 divide-y divide-[var(--nws-rule)]">
                              {activities.map((a) => (
                                <li key={a} className="py-2 text-sm leading-6">{a}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </EditorialStoryBox>
                  ))}
                </div>
              )}

              {/* PAGE 4: BOX SCORES & CLASSIFIEDS */}
              {currentPage.id === "scores" && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                  {scoresOrder.map((sec) => {
                    const spanClass =
                      sec === "classifieds" ? "lg:col-span-8" : sec === "boxscores" ? "lg:col-span-4" : "lg:col-span-6"
                    return (
                      <EditorialStoryBox
                        key={sec}
                        id={sec}
                        spanClass={spanClass}
                        {...dragProps}
                        onDrop={(t) => handleDropString(scoresOrder, setScoresOrder, t)}
                      >
                        <div className="pr-6">
                          {sec === "boxscores" && (
                            <div>
                              <h2 className={sectionHead}>Box Scores</h2>
                              <table className="mt-2 w-full border-collapse font-mono text-sm">
                                <tbody>
                                  {achievements.map((a) => (
                                    <tr key={a.label} className="border-b border-[var(--nws-rule)] last:border-b-0">
                                      <th scope="row" className="py-2 text-left text-xs font-normal text-[var(--news-muted)]">{a.label}</th>
                                      <td className="py-2 text-right font-semibold text-[var(--news-accent)]">{a.value}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                          {sec === "hackathons" && (
                            <div>
                              <h2 className={sectionHead}>Hackathon Honors</h2>
                              <ul className="mt-2 divide-y divide-[var(--nws-rule)]">
                                {hackathons.map((h) => (
                                  <li key={`${h.name}-${h.year}`} className="flex justify-between gap-3 py-2 text-sm font-semibold leading-6">
                                    <span>{h.name} — {h.result}</span>
                                    <span className="shrink-0 font-mono text-xs leading-6 text-[var(--news-accent)]">{h.year}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {sec === "certs" && (
                            <div>
                              <h2 className={sectionHead}>Certified Clearances</h2>
                              <ul className="mt-2 divide-y divide-[var(--nws-rule)]">
                                {certifications.map((c) => (
                                  <li key={c.name} className="flex items-start justify-between gap-3 py-2 text-sm leading-6">
                                    <span className="flex items-start gap-2">
                                      <Award size={14} className="mt-1 shrink-0 text-[var(--news-accent)]" aria-hidden="true" /> {c.name}
                                    </span>
                                    <span className="shrink-0 font-mono text-xs leading-6 font-semibold">{c.year}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {sec === "classifieds" && (
                            <div>
                              <h2 className={sectionHead}>Tech Classifieds</h2>
                              <div className="mt-3 grid grid-cols-1 gap-px border border-[var(--nws-rule)] bg-[var(--nws-rule)] sm:grid-cols-2 lg:grid-cols-3">
                                {skillGroups.map((g) => (
                                  <div key={g.label} className="bg-[var(--news-paper)] p-3">
                                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--news-accent)]">
                                      {g.label.replace("_", " ")}
                                    </p>
                                    <p className="mt-1 text-sm leading-6 text-[var(--news-ink)]">{g.items.join(" · ")}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </EditorialStoryBox>
                    )
                  })}
                </div>
              )}

              {/* PAGE 5: LETTERS & TELEMETRY */}
              {currentPage.id === "letters" && (
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-12">
                  {lettersOrder.map((sec) => (
                    <EditorialStoryBox
                      key={sec}
                      id={sec}
                      spanClass="lg:col-span-6"
                      {...dragProps}
                      onDrop={(t) => handleDropString(lettersOrder, setLettersOrder, t)}
                    >
                      <div className="pr-6">
                        {sec === "contact" ? (
                          <div className="space-y-3">
                            <h2 className={sectionHead}>Letters to the Editor</h2>
                            <p className="text-sm leading-6 text-[var(--news-muted)]">
                              Available for Fullstack .NET, React, Angular, and AI/RAG engineering opportunities.
                            </p>
                            <div className="divide-y divide-[var(--nws-rule)] border border-[var(--nws-rule)]">
                              {[
                                { key: "email", icon: <Mail size={14} aria-hidden="true" />, value: profile.links.email },
                                { key: "phone", icon: <Phone size={14} aria-hidden="true" />, value: profile.links.phone },
                              ].map((row) => (
                                <div key={row.key} className="flex items-center justify-between gap-3 py-1.5 pl-3 pr-1.5">
                                  <span className="flex min-w-0 items-center gap-2 font-mono text-sm">
                                    <span className="shrink-0 text-[var(--news-muted)]">{row.icon}</span>
                                    <span className="truncate">{row.value}</span>
                                  </span>
                                  <button type="button" onClick={() => copy(row.key, row.value)} className={inkButton}>
                                    {copied === row.key ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                                    {copied === row.key ? "Copied" : "Copy"}
                                  </button>
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                              <a href={profile.links.github} target="_blank" rel="noreferrer" className={inkButton}>
                                <GitHubIcon size={14} /> GitHub
                              </a>
                              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={inkButton}>
                                <LinkedInIcon size={14} /> LinkedIn
                              </a>
                              <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className={inkButton}>
                                <Code2 size={14} aria-hidden="true" /> LeetCode
                              </a>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <h2 className={sectionHead}>Live Wire Telemetry</h2>
                            <a href={profile.links.github} target="_blank" rel="noreferrer" className="nws-focus block border border-[var(--nws-rule)] bg-white p-1.5">
                              <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=default&hide_border=true`} alt="GitHub stats" className="w-full" />
                            </a>
                            <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="nws-focus block border border-[var(--nws-rule)] bg-white p-1.5">
                              <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=light&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full" />
                            </a>
                          </div>
                        )}
                      </div>
                    </EditorialStoryBox>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Page turn footer */}
          <div className="nws-hairline mt-8" aria-hidden="true" />
          <div className="flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between">
            {pageIdx > 0 ? (
              <button type="button" onClick={() => goTo(pageIdx - 1)} className={inkButton}>
                <ChevronLeft size={14} aria-hidden="true" /> Back to {pages[pageIdx - 1].label}
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            {pageIdx < pages.length - 1 && (
              <button
                type="button"
                onClick={() => goTo(pageIdx + 1)}
                className={`${inkButton} hover:border-[var(--news-accent)] hover:bg-[var(--news-accent)] hover:text-white`}
              >
                Continued on {pages[pageIdx + 1].label} <ChevronRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
