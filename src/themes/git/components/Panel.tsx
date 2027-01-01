import type { ReactNode } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { GitBranch, GitCommitHorizontal } from "lucide-react"
import { useTypewriter } from "../hooks/useTypewriter"
import { graphNodes } from "../data/graph"

const EASE = [0.22, 1, 0.36, 1] as const

const LANGUAGE: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TypeScript JSX",
  json: "JSON",
  md: "Markdown",
  sh: "Shell Script",
  yml: "YAML",
  diff: "Diff",
}

function branchFor(nodeKey: string) {
  const node = graphNodes.find((n) => n.id === nodeKey)
  if (!node) return { branch: "main", hash: "HEAD" }
  if (node.branch === "main") return { branch: "main", hash: node.hash }
  const slug = node.message.replace(/^feat:\s*/, "")
  return { branch: `feature/${slug}`, hash: node.hash }
}

export function Panel({
  filename,
  icon,
  accent = "var(--color-accent-blue)",
  nodeKey,
  children,
}: {
  filename: string
  icon: ReactNode
  accent?: string
  nodeKey: string
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const ext = filename.split(".").pop() ?? ""
  const language = LANGUAGE[ext] ?? "Plain Text"
  const { branch, hash } = branchFor(nodeKey)

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated shadow-[0_24px_48px_-24px_rgba(0,0,0,0.55)]">
      <div className="relative flex items-stretch bg-bg-inset">
        <div className="relative flex min-w-0 items-center gap-2 bg-bg-elevated px-4 py-2.5 text-xs text-text">
          <span aria-hidden className="inline-flex shrink-0" style={{ color: accent }}>
            {icon}
          </span>
          <span className="truncate">{filename}</span>
          <AnimatePresence>
            <motion.span
              key={nodeKey}
              aria-hidden
              className="absolute inset-x-0 top-0 h-0.5 origin-left"
              style={{ background: accent }}
              initial={reduced ? { opacity: 0 } : { scaleX: 0 }}
              animate={reduced ? { opacity: 1 } : { scaleX: 1 }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </AnimatePresence>
        </div>
        <div className="flex-1" />
        <div className="hidden items-center gap-1.5 px-4 text-xs text-text-dim sm:flex">
          <GitBranch size={12} aria-hidden />
          <span className="max-w-[14rem] truncate">{branch}</span>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-1.5 border-y border-border px-5 py-1.5 text-xs text-text-dim sm:px-7">
        <span>career</span>
        <span aria-hidden>›</span>
        <span>src</span>
        <span aria-hidden>›</span>
        <span className="truncate text-text">{filename}</span>
      </div>

      <div className="relative flex-1 overflow-y-auto p-5 sm:p-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={nodeKey}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="flex min-w-0 items-center gap-4 border-t border-border bg-bg-inset px-4 py-1.5 text-xs text-text-dim">
        <span className="flex min-w-0 items-center gap-1.5">
          <GitBranch size={12} aria-hidden className="shrink-0" style={{ color: accent }} />
          <span className="truncate">{branch}</span>
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <GitCommitHorizontal size={12} aria-hidden />
          {hash}
        </span>
        <span className="flex-1" />
        <span className="hidden md:inline">UTF-8</span>
        <span className="hidden md:inline">LF</span>
        <span className="shrink-0">{language}</span>
      </footer>
    </div>
  )
}

export function Comment({ children }: { children: ReactNode }) {
  return <p className="text-accent-green">{children}</p>
}

export function TypedComment({ text }: { text: string }) {
  const { output } = useTypewriter(text, 16)
  return (
    <p className="text-accent-green">
      {output}
      <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-accent-green" />
    </p>
  )
}

export function Prop({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2 py-0.5 text-sm">
      <span className="text-accent-purple">{k}:</span>
      <span className="text-accent-orange">{v}</span>
    </div>
  )
}
