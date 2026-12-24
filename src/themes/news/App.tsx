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
  Newspaper,
  Phone,
} from "lucide-react"
import { profile, highlights, achievements, trainings, activities } from "../../data/profile"
import { skillGroups } from "../../data/skills"
import { project } from "../../data/project"
import { sideProjects } from "../../data/sideProjects"
import { experience, education, certifications, hackathons } from "../../data/experience"
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram"
import { GitHubIcon, LinkedInIcon } from "../git/components/icons"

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
      className={`${spanClass} border bg-[var(--news-paper)] p-4 transition ${
        isOver
          ? "border-2 border-dashed border-[#991b1b] bg-[var(--news-card)]"
          : isDragging
            ? "border-[#991b1b] opacity-60"
            : "border-[var(--news-border)]/30"
      }`}
    >
      <div className="mb-2 flex cursor-grab items-center justify-between border-b border-[var(--news-border)]/15 pb-1 font-mono text-[10px] uppercase text-[var(--news-muted)] active:cursor-grabbing">
        <span className="flex items-center gap-1">
          <GripVertical size={12} /> Drag story anywhere
        </span>
        {isOver && <span className="font-bold text-[var(--news-accent)]">DROP HERE</span>}
      </div>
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
    new Date()
      .toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
      .toUpperCase(),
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
    <div className="min-h-svh bg-[var(--news-bg)] px-3 py-6 text-[var(--news-ink)] sm:px-6">
      <div
        className="mx-auto max-w-6xl border-2 border-[var(--news-border)] bg-[var(--news-paper)] p-5 shadow-[var(--ds-shadow-ink)] sm:p-8"
        style={{ perspective: "2000px" }}
      >
        {/* Masthead with Today's Date */}
        <header className="border-b-2 border-[var(--news-border)] pb-4 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 font-mono text-[10px] uppercase tracking-widest text-[var(--news-muted)]">
            <span>{todayStr}</span>
            <span className="flex items-center gap-1.5 font-bold text-[var(--news-accent)]">
              <Newspaper size={12} /> SPECIAL ENGINEERING EDITION
            </span>
            <span>VOL. XXVI · PAGE {pageIdx + 1} OF {pages.length}</span>
          </div>

          <h1
            className="mt-4 text-4xl font-black tracking-tight text-[var(--news-ink)] sm:text-6xl"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            THE SANJAY TIMES
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-[var(--news-muted)]">
            {profile.name} — {profile.title} · Drag stories horizontally or vertically to rearrange
          </p>

          {/* Draggable Page Tabs + Prev / Next Turn Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--news-border)]/30 pt-3">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => goTo(pageIdx - 1)}
              className="inline-flex items-center gap-1 border border-[var(--news-border)] bg-[var(--news-card)] px-2.5 py-1 font-mono text-[11px] font-bold disabled:opacity-35 hover:bg-[#1c1917] hover:text-white"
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
                      : "border-[var(--news-border)]/40 bg-[var(--news-card)] text-[var(--news-ink)] hover:border-[var(--news-border)]"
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
              className="inline-flex items-center gap-1 border border-[var(--news-border)] bg-[var(--news-card)] px-2.5 py-1 font-mono text-[11px] font-bold disabled:opacity-35 hover:bg-[#1c1917] hover:text-white"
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
            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-10 -translate-x-1/2 lg:block"
            style={{
              background:
                "linear-gradient(to right, rgba(28,25,23,0) 0%, rgba(28,25,23,0.02) 22%, rgba(28,25,23,0.08) 38%, rgba(28,25,23,0.20) 50%, rgba(28,25,23,0.08) 62%, rgba(28,25,23,0.02) 78%, rgba(28,25,23,0) 100%)",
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
              className="ds-fade-group relative bg-[var(--news-paper)]"
            >
              {/* PAGE 1: FRONT PAGE (Asymmetric Multi-Column 2D Editorial Grid) */}
              {currentPage.id === "front" && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {frontOrder.map((sec) => {
                    const spanClass =
                      sec === "lead"
                        ? "lg:col-span-7 lg:row-span-2"
                        : "lg:col-span-5"
                    return (
                      <EditorialStoryBox
                        key={sec}
                        id={sec}
                        spanClass={spanClass}
                        {...dragProps}
                        onDrop={(t) => handleDropString(frontOrder, setFrontOrder, t)}
                      >
                        {sec === "lead" && (
                          <article className="space-y-4">
                            <span className="inline-block bg-[#991b1b] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">
                              FRONT PAGE FEATURE · {project.tag}
                            </span>
                            <h2
                              className="text-2xl font-extrabold leading-tight text-[var(--news-ink)] sm:text-3xl"
                              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                            >
                              {project.name}
                            </h2>
                            <p className="font-mono text-xs text-[var(--news-muted)]">
                              By {profile.name}, {project.role} · Stack: {project.tech.slice(0, 6).join(", ")}
                            </p>
                            <p className="text-sm leading-relaxed text-[var(--news-ink)]">
                              {project.description}
                            </p>

                            <ArchitectureDiagram variant="news" />

                            <div className="space-y-2 pt-2">
                              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--news-accent)]">
                                Engineering Dispatches
                              </p>
                              {project.diffs.map((d, i) => {
                                const isOpen = openIdx === i
                                return (
                                  <div key={d.label} className="border border-[var(--news-border)]/40 bg-[var(--news-card)]">
                                    <button
                                      type="button"
                                      onClick={() => setOpenIdx(isOpen ? null : i)}
                                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-[var(--news-ink)]"
                                    >
                                      <span>{d.label}</span>
                                      <span className="font-mono text-xs">{isOpen ? "−" : "+"}</span>
                                    </button>
                                    {isOpen && (
                                      <div className="border-t border-[var(--news-border)]/20 px-3 py-2 text-xs leading-relaxed text-[var(--news-muted)]">
                                        {d.detail}
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </article>
                        )}

                        {sec === "editor" && (
                          <aside className="border border-[var(--news-border)] bg-[var(--news-card)] p-4">
                            <h3
                              className="border-b border-[var(--news-border)] pb-1.5 text-xl font-bold"
                              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                            >
                              Editor's Profile
                            </h3>
                            <p className="mt-2.5 text-xs leading-relaxed text-[var(--news-muted)]">
                              {profile.synopsis}
                            </p>
                            <ul className="mt-3 space-y-1.5 border-t border-[var(--news-border)]/20 pt-2.5">
                              {highlights.slice(0, 6).map((h) => (
                                <li key={h} className="text-xs text-[var(--news-ink)]">
                                  • {h}
                                </li>
                              ))}
                            </ul>
                          </aside>
                        )}

                        {sec === "quickstats" && (
                          <div className="border border-[var(--news-border)] bg-[var(--news-card)] p-4">
                            <h3
                              className="border-b border-[var(--news-border)] pb-1.5 text-lg font-bold"
                              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                            >
                              At A Glance
                            </h3>
                            <div className="mt-3 grid grid-cols-3 gap-2">
                              {achievements.map((a) => (
                                <div key={a.label} className="border border-[var(--news-border)]/40 bg-[var(--news-paper)] p-2 text-center">
                                  <p className="font-mono text-sm font-bold text-[var(--news-accent)]">{a.value}</p>
                                  <p className="font-mono text-[9px] uppercase text-[var(--news-muted)]">{a.label}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </EditorialStoryBox>
                    )
                  })}
                </div>
              )}

              {/* PAGE 2: THE BUILD WIRE (Asymmetric 12-Col Multi-Story Grid) */}
              {currentPage.id === "wire" && (
                <div>
                  <h2
                    className="mb-4 border-b-2 border-[var(--news-border)] pb-2 text-2xl font-extrabold uppercase"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    The Build Wire — Drag Stories Across Columns &amp; Rows
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {wireItems.map((p, idx) => {
                      const spanClass =
                        idx === 0 || idx === 3
                          ? "md:col-span-7"
                          : "md:col-span-5"
                      return (
                        <EditorialStoryBox
                          key={p.name}
                          id={p.name}
                          spanClass={spanClass}
                          {...dragProps}
                          onDrop={handleDropWire}
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-[var(--news-border)]/20 pb-1.5">
                            <span className="font-mono text-[10px] font-bold uppercase text-[var(--news-accent)]">
                              DISPATCH #{idx + 1}
                            </span>
                            <div className="flex gap-3 font-mono text-[11px] font-bold">
                              <a href={p.github} target="_blank" rel="noreferrer" className="text-[var(--news-accent)] underline">
                                GitHub
                              </a>
                              {p.live && (
                                <a href={p.live} target="_blank" rel="noreferrer" className="text-[var(--news-ink)] underline">
                                  Live Demo
                                </a>
                              )}
                            </div>
                          </div>
                          <h3
                            className="mt-2.5 text-lg font-bold text-[var(--news-ink)]"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            {p.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--news-muted)]">
                            {p.description}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--news-border)]/15 pt-2.5">
                            {p.tech.map((t) => (
                              <span key={t} className="border border-[var(--news-border)]/30 bg-[var(--news-card)] px-2 py-0.5 font-mono text-[10px]">
                                {t}
                              </span>
                            ))}
                          </div>
                        </EditorialStoryBox>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* PAGE 3: CAREER & ACADEMY (Multi-Column Broadsheet Grid) */}
              {currentPage.id === "career" && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {careerOrder.map((sec) => {
                    const spanClass =
                      sec === "industry" || sec === "academy"
                        ? "lg:col-span-6"
                        : "lg:col-span-6"
                    return (
                      <EditorialStoryBox
                        key={sec}
                        id={sec}
                        spanClass={spanClass}
                        {...dragProps}
                        onDrop={(t) => handleDropString(careerOrder, setCareerOrder, t)}
                      >
                        {sec === "industry" && (
                          <div className="space-y-3">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Industry Appointments
                            </h2>
                            {experience.map((e) => (
                              <div key={e.company} className="border border-[var(--news-border)] bg-[var(--news-card)] p-4">
                                <p className="text-lg font-bold">{e.company}</p>
                                <p className="font-mono text-xs font-bold text-[var(--news-accent)]">{e.role} · {e.period}</p>
                                <p className="mt-2 text-xs leading-relaxed text-[var(--news-muted)]">{e.summary}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {sec === "academy" && (
                          <div className="space-y-3">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Academic Gazette
                            </h2>
                            <div className="border border-[var(--news-border)] bg-[var(--news-card)] p-4">
                              <p className="text-base font-bold">{education.college}</p>
                              <p className="mt-1 text-xs text-[var(--news-muted)]">{education.degree}</p>
                              <p className="mt-0.5 font-mono text-xs text-[var(--news-muted)]">{education.university} · {education.year}</p>
                              <p className="mt-3 inline-block border border-[var(--news-border)] bg-[var(--news-bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--news-accent)]">
                                {education.cgpa} · {education.grades}
                              </p>
                            </div>
                          </div>
                        )}
                        {sec === "trainings" && (
                          <div className="space-y-2">
                            <h3 className="border-b border-[var(--news-border)] pb-1 text-lg font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Specialized Trainings
                            </h3>
                            <ul className="space-y-1.5 text-xs text-[var(--news-ink)]">
                              {trainings.map((t) => (
                                <li key={t} className="border border-[var(--news-border)]/25 bg-[var(--news-card)] p-2.5">{t}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {sec === "activities" && (
                          <div className="space-y-2">
                            <h3 className="border-b border-[var(--news-border)] pb-1 text-lg font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Field Activities
                            </h3>
                            <ul className="space-y-1.5 text-xs text-[var(--news-ink)]">
                              {activities.map((a) => (
                                <li key={a} className="border border-[var(--news-border)]/25 bg-[var(--news-card)] p-2.5">{a}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </EditorialStoryBox>
                    )
                  })}
                </div>
              )}

              {/* PAGE 4: BOX SCORES & CLASSIFIEDS (Asymmetric 12-Col Grid) */}
              {currentPage.id === "scores" && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {scoresOrder.map((sec) => {
                    const spanClass =
                      sec === "classifieds"
                        ? "lg:col-span-8"
                        : sec === "boxscores"
                          ? "lg:col-span-4"
                          : "lg:col-span-6"
                    return (
                      <EditorialStoryBox
                        key={sec}
                        id={sec}
                        spanClass={spanClass}
                        {...dragProps}
                        onDrop={(t) => handleDropString(scoresOrder, setScoresOrder, t)}
                      >
                        {sec === "boxscores" && (
                          <div className="space-y-3">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Box Scores
                            </h2>
                            <div className="grid grid-cols-1 gap-2">
                              {achievements.map((a) => (
                                <div key={a.label} className="flex items-center justify-between border border-[var(--news-border)] bg-[var(--news-card)] px-3 py-2">
                                  <span className="font-mono text-[10px] uppercase text-[var(--news-muted)]">{a.label}</span>
                                  <span className="font-mono text-sm font-bold text-[var(--news-accent)]">{a.value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {sec === "hackathons" && (
                          <div className="space-y-2.5">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Hackathon Honors
                            </h2>
                            {hackathons.map((h) => (
                              <div key={`${h.name}-${h.year}`} className="flex justify-between border border-[var(--news-border)] bg-[var(--news-card)] px-3 py-2.5 text-xs font-bold">
                                <span>{h.name} — {h.result}</span>
                                <span className="font-mono text-[var(--news-accent)]">{h.year}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {sec === "certs" && (
                          <div className="space-y-2">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Certified Clearances
                            </h2>
                            {certifications.map((c) => (
                              <div key={c.name} className="flex items-center justify-between border border-[var(--news-border)]/40 bg-[var(--news-card)] px-3 py-2 text-xs">
                                <span className="flex items-center gap-2 font-medium">
                                  <Award size={13} className="text-[var(--news-accent)]" /> {c.name}
                                </span>
                                <span className="font-mono text-xs font-bold">{c.year}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {sec === "classifieds" && (
                          <div className="space-y-3">
                            <h2 className="border-b-2 border-[var(--news-border)] pb-1 text-xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                              Tech Classifieds
                            </h2>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {skillGroups.map((g) => (
                                <div key={g.label} className="border border-[var(--news-border)] bg-[var(--news-card)] p-2.5">
                                  <p className="font-mono text-[10px] font-bold uppercase text-[var(--news-accent)]">
                                    {g.label.replace("_", " ")}
                                  </p>
                                  <p className="mt-1 font-mono text-xs font-semibold text-[var(--news-ink)]">
                                    {g.items.join(" · ")}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </EditorialStoryBox>
                    )
                  })}
                </div>
              )}

              {/* PAGE 5: LETTERS & TELEMETRY (Horizontal Side-by-Side Spread) */}
              {currentPage.id === "letters" && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {lettersOrder.map((sec) => (
                    <EditorialStoryBox
                      key={sec}
                      id={sec}
                      spanClass="lg:col-span-6"
                      {...dragProps}
                      onDrop={(t) => handleDropString(lettersOrder, setLettersOrder, t)}
                    >
                      {sec === "contact" ? (
                        <div className="space-y-3">
                          <h2 className="border-b-2 border-[var(--news-border)] pb-1.5 text-2xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                            Letters to the Editor // Contact
                          </h2>
                          <p className="text-xs leading-relaxed text-[var(--news-muted)]">
                            Available for Fullstack .NET, React, Angular, and AI/RAG engineering opportunities.
                          </p>
                          <div className="flex items-center justify-between border border-[var(--news-border)] bg-[var(--news-card)] px-4 py-3">
                            <span className="flex items-center gap-2 font-mono text-xs font-semibold">
                              <Mail size={14} /> {profile.links.email}
                            </span>
                            <button type="button" onClick={() => copy("email", profile.links.email)} className="inline-flex items-center gap-1 border border-[var(--news-border)] px-2.5 py-1 font-mono text-[10px] font-bold">
                              {copied === "email" ? <Check size={11} /> : <Copy size={11} />}
                              {copied === "email" ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <div className="flex items-center justify-between border border-[var(--news-border)] bg-[var(--news-card)] px-4 py-3">
                            <span className="flex items-center gap-2 font-mono text-xs font-semibold">
                              <Phone size={14} /> {profile.links.phone}
                            </span>
                            <button type="button" onClick={() => copy("phone", profile.links.phone)} className="inline-flex items-center gap-1 border border-[var(--news-border)] px-2.5 py-1 font-mono text-[10px] font-bold">
                              {copied === "phone" ? <Check size={11} /> : <Copy size={11} />}
                              {copied === "phone" ? "Copied" : "Copy"}
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <a href={profile.links.github} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[var(--news-border)] bg-[var(--news-card)] px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <GitHubIcon size={14} /> GitHub
                            </a>
                            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[var(--news-border)] bg-[var(--news-card)] px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <LinkedInIcon size={14} /> LinkedIn
                            </a>
                            <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 border border-[var(--news-border)] bg-[var(--news-card)] px-3 py-2.5 font-mono text-xs font-bold hover:bg-[#1c1917] hover:text-white">
                              <Code2 size={14} /> LeetCode
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <h2 className="border-b-2 border-[var(--news-border)] pb-1.5 text-2xl font-bold" style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                            Live Wire Telemetry
                          </h2>
                          <a href={profile.links.github} target="_blank" rel="noreferrer" className="block border border-[var(--news-border)] bg-[var(--news-card)] p-1.5">
                            <img loading="lazy" src={`https://github-readme-stats.vercel.app/api?username=${profile.githubUsername}&show_icons=true&theme=default&hide_border=true`} alt="GitHub stats" className="w-full" />
                          </a>
                          <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="block border border-[var(--news-border)] bg-[var(--news-card)] p-1.5">
                            <img loading="lazy" src={`https://leetcard.jacoblin.cool/${profile.leetcodeUsername}?theme=light&font=JetBrains%20Mono&extension=activity`} alt="LeetCode stats" className="w-full" />
                          </a>
                        </div>
                      )}
                    </EditorialStoryBox>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Dog-Ear Page-Turn Corners */}
          <div className="mt-6 flex items-center justify-between border-t border-[var(--news-border)]/25 pt-3">
            {pageIdx > 0 ? (
              <button
                type="button"
                onClick={() => goTo(pageIdx - 1)}
                className="inline-flex items-center gap-1.5 border border-[var(--news-border)] bg-[var(--news-bg)] px-3 py-1.5 font-mono text-[11px] font-bold text-[var(--news-ink)] transition hover:bg-[#1c1917] hover:text-white"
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
                className="inline-flex items-center gap-1.5 border border-[var(--news-border)] bg-[var(--news-bg)] px-3 py-1.5 font-mono text-[11px] font-bold text-[var(--news-ink)] shadow-[-3px_-3px_0_rgba(28,25,23,0.18)] transition hover:bg-[#991b1b] hover:text-white"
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
