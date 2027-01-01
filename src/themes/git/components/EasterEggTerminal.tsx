import { useState, type FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, TerminalSquare } from "lucide-react"
import { profile } from "../../../data/profile"
import type { NodeId } from "../data/graph"

type Line = { kind: "in" | "out"; text: string }

function getResponse(raw: string, navigate: (id: NodeId) => void): string[] {
  const cmd = raw.trim().toLowerCase()
  switch (cmd) {
    case "":
      return []
    case "help":
      return [
        "available commands:",
        "  whoami        — who you're looking at",
        "  ls            — list sections",
        "  cd <section>  — jump to a section (hero, skills, project, sideprojects, experience, certifications, livestats, contact)",
        "  git checkout <theme> — switch theme (space, arcade, os, selector)",
        "  sudo make-coffee",
        "  git blame",
        "  clear",
        "",
        "psst — there's also a classic konami code hidden on this page.",
      ]
    case "whoami":
      return [profile.name + " — " + profile.title]
    case "ls":
      return ["hero  skills  project  sideprojects  experience  certifications  livestats  contact"]
    case "sudo make-coffee":
      return ["brewing...", "here you go. back to work."]
    case "git blame":
      return ["it's always a merge conflict between sleep and shipping features."]
    case "git status":
      return ["On branch main", "Your career is ahead of 'junior-dev' by 10000 commits.", "nothing to commit, working tree clean"]
    case "clear":
      return ["__CLEAR__"]
    case "sudo rm -rf /":
      return ["nice try. this isn't that kind of portfolio."]
    default: {
      if (cmd.startsWith("git checkout ")) {
        const branch = cmd.slice(13).trim()
        const map: Record<string, string | null> = {
          space: "space",
          "space-mission-control": "space",
          arcade: "arcade",
          "retro-arcade": "arcade",
          os: "os",
          "sanjay-os": "os",
          selector: null,
        }
        if (branch in map) {
          window.dispatchEvent(
            new CustomEvent("switch-portfolio-theme", { detail: map[branch] }),
          )
          return [`Switched to '${branch}'`]
        }
        return [`error: pathspec '${branch}' did not match (try: space, arcade, os, selector)`]
      }
      if (cmd.startsWith("cd ")) {
        const target = cmd.slice(3).trim() as NodeId
        const valid: NodeId[] = [
          "hero",
          "skills",
          "project",
          "sideprojects",
          "experience",
          "certifications",
          "livestats",
          "contact",
        ]
        if (valid.includes(target)) {
          navigate(target)
          return [`switched to '${target}'`]
        }
        return [`cd: no such section: ${target}`]
      }
      return [`command not found: ${cmd} — try 'help'`]
    }
  }
}

export function EasterEggTerminal({ navigate }: { navigate: (id: NodeId) => void }) {
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<Line[]>([{ kind: "out", text: "type 'help' to get started." }])
  const [value, setValue] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    const response = getResponse(value, navigate)
    if (response[0] === "__CLEAR__") {
      setLines([])
    } else {
      setLines((prev) => [
        ...prev,
        { kind: "in", text: value },
        ...response.map((text) => ({ kind: "out" as const, text })),
      ])
    }
    setValue("")
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 w-[min(360px,calc(100vw-5.5rem))]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="ds-fade-group mb-2 flex h-72 flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated shadow-[0_18px_40px_-10px_rgba(24,24,28,0.8)]"
          >
            <div className="flex items-center justify-between bg-bg-inset px-3 py-1.5 text-xs text-text-dim">
              <span>easter-egg — zsh</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close terminal"
                className="rounded p-0.5 hover:text-accent-red"
              >
                <X size={13} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2 text-xs leading-relaxed">
              {lines.map((l, i) => (
                <div key={i} className={l.kind === "in" ? "text-accent-teal" : "whitespace-pre-wrap text-text-dim"}>
                  {l.kind === "in" ? `$ ${l.text}` : l.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-1 border-t border-border px-3 py-2">
              <span className="text-accent-teal">$</span>
              <input
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="min-w-0 flex-1 rounded bg-transparent px-1 text-xs text-text"
                placeholder="help"
                aria-label="easter egg terminal input"
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mr-auto flex h-10 items-center gap-2 rounded-full border border-border bg-bg-elevated px-4 text-xs text-text-dim shadow-lg transition-colors duration-300 ease-bento hover:border-accent-teal hover:text-accent-teal active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-teal"
      >
        <TerminalSquare size={14} />
        {open ? "close terminal" : "open terminal"}
      </button>
    </div>
  )
}
