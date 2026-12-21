import type { ReactNode } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTypewriter } from "../hooks/useTypewriter"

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
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-bg-elevated shadow-2xl">
      <div className="relative flex items-center border-b border-border bg-bg-inset">
        <div
          className="flex items-center gap-2 border-r border-border px-4 py-2.5 text-xs"
          style={{ color: accent, borderBottom: `2px solid ${accent}` }}
        >
          <span aria-hidden className="inline-flex">{icon}</span>
          <span>{filename}</span>
        </div>
        <AnimatePresence>
          <motion.div
            key={nodeKey}
            className="absolute bottom-[-1px] left-0 h-[2px]"
            style={{ background: accent }}
            initial={{ width: "0%", opacity: 1 }}
            animate={{ width: "100%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        </AnimatePresence>
      </div>
      <div className="relative flex-1 overflow-y-auto p-5 sm:p-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={nodeKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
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
