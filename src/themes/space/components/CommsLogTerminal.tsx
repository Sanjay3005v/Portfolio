import { useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Terminal, X } from "lucide-react"
import { STAR_NODES, type SectorId } from "../data/starChart"
import { profile } from "../../../data/profile"

type Props = {
  navigate: (id: SectorId) => void
  onWarp: () => void
}

type LogEntry = {
  id: number
  cmd?: string
  out: string
}

export function CommsLogTerminal({ navigate, onWarp }: Props) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      out: "COMMS-LOG v2.6 READY. Type 'help' for mission commands.",
    },
  ])

  function appendLog(cmd: string, out: string) {
    setLogs((prev) => [...prev.slice(-18), { id: Date.now() + Math.random(), cmd, out }])
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const raw = input.trim()
    if (!raw) return
    setInput("")

    const lower = raw.toLowerCase()
    const [head, arg] = lower.split(/\s+/)

    if (head === "clear") {
      setLogs([])
      return
    }

    if (head === "help") {
      appendLog(
        raw,
        "Commands: help | status | scan | whoami | dock <sector> | warp | coffee | clear",
      )
      return
    }

    if (head === "status") {
      appendLog(
        raw,
        "REACTOR: 100% | SHIELDS: NOMINAL | 8 SECTORS MAPPED | MULTI-LLM FALLBACK: ARMED",
      )
      return
    }

    if (head === "whoami") {
      appendLog(raw, `${profile.name} — ${profile.title} (${profile.links.github})`)
      return
    }

    if (head === "scan") {
      appendLog(
        raw,
        "SCAN COMPLETE: .NET 10, Angular 22, React 19, Python, SQL Server, Azure, RAG/LangChain. 350+ LeetCode solved.",
      )
      return
    }

    if (head === "coffee") {
      appendLog(
        raw,
        "REPLICATOR: Synthesizing zero-G dark roast... Telemetry productivity +42%.",
      )
      return
    }

    if (head === "warp") {
      appendLog(raw, "ENGAGING HYPERDRIVE // WARP FACTOR 9.9!")
      onWarp()
      return
    }

    if (head === "dock") {
      const match = STAR_NODES.find(
        (n) =>
          n.id === arg ||
          n.name.toLowerCase().includes(arg ?? "") ||
          n.designation.toLowerCase().includes(arg ?? ""),
      )
      if (match) {
        navigate(match.id)
        appendLog(raw, `COURSE PLOTTED -> DOCKING AT ${match.name.toUpperCase()} (${match.designation})`)
      } else {
        appendLog(
          raw,
          `UNKNOWN SECTOR '${arg ?? ""}'. Try: ${STAR_NODES.map((n) => n.id).join(", ")}`,
        )
      }
      return
    }

    appendLog(raw, `UNRECOGNIZED TRANSMISSION '${raw}'. Type 'help' for valid commands.`)
  }

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mb-2.5 w-[min(calc(100vw-2rem),380px)] overflow-hidden rounded-lg border border-hud-border bg-hud-panel/95 shadow-[var(--ds-shadow-surface)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-hud-border bg-hud-inset px-3 py-2">
              <span className="flex items-center gap-2 font-mono text-[11px] font-semibold text-cyan">
                <Terminal size={13} aria-hidden="true" /> Subspace comms log
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close comms terminal"
                className="flex h-8 w-8 items-center justify-center rounded-md text-text-dim transition-colors duration-300 ease-bento hover:bg-hud-panel hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <X size={14} />
              </button>
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto p-3 font-mono text-[11px]">
              {logs.map((entry) => (
                <div key={entry.id} className="space-y-0.5">
                  {entry.cmd && (
                    <p className="text-teal">
                      <span className="text-cyan">$</span> {entry.cmd}
                    </p>
                  )}
                  <p className="leading-relaxed text-ds-text-dim">{entry.out}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-hud-border bg-hud-inset/90 px-3 py-2"
            >
              <span className="font-mono text-xs text-cyan">&gt;</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type 'help', 'dock mission', 'warp'..."
                aria-label="Comms command"
                className="h-8 min-w-0 flex-1 rounded bg-transparent px-1 font-mono text-xs text-ds-text placeholder:text-text-dim/75 focus-visible:outline-1 focus-visible:outline-cyan"
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-full border border-hud-border bg-hud-panel/92 px-4 font-mono text-xs text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur transition-colors duration-300 ease-bento hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan active:translate-y-px"
      >
        <Terminal size={14} aria-hidden="true" className="text-cyan" />
        <span>Comms log</span>
      </button>
    </div>
  )
}
