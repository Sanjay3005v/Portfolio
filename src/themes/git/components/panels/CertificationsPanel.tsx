import { motion } from "framer-motion"
import { BadgeCheck, Trophy, Medal } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { ConfettiBurst } from "../ConfettiBurst"
import { certifications, hackathons } from "../../../../data/experience"

export function CertificationsPanel() {
  return (
    <Panel
      filename="certifications.md"
      icon={<BadgeCheck size={14} />}
      accent="var(--color-accent-purple)"
      nodeKey="certifications"
    >
      <ConfettiBurst />
      <TypedComment text="// feat: certifications" />

      <h3 className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent-teal">
        <Trophy size={15} /> hackathon_wins
      </h3>
      <div className="mt-2 flex flex-wrap gap-3">
        {hackathons.map((h, i) => (
          <motion.div
            key={`${h.name}-${h.year}`}
            initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.1 + i * 0.15, type: "spring", stiffness: 200, damping: 14 }}
            className="relative overflow-hidden rounded-lg border border-accent-yellow/50 bg-gradient-to-br from-accent-yellow/10 to-transparent px-4 py-3"
          >
            <motion.div
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ translateX: ["-100%", "200%"] }}
              transition={{ delay: 0.6 + i * 0.15, duration: 1.1, ease: "easeInOut" }}
            />
            <p className="flex items-center gap-1.5 text-sm font-bold text-accent-yellow">
              <Medal size={14} /> {h.result}
            </p>
            <p className="text-xs text-text-dim">
              {h.name} Â· {h.year}
            </p>
          </motion.div>
        ))}
      </div>

      <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold text-accent-teal">
        <BadgeCheck size={15} /> certifications
      </h3>
      <ul className="mt-2 space-y-2">
        {certifications.map((c) => (
          <li
            key={c.name}
            className="flex items-start justify-between gap-3 rounded border border-border bg-bg-inset px-3 py-2 text-sm"
          >
            <span className="text-text">{c.name}</span>
            <span className="shrink-0 text-xs text-accent-orange">{c.year}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
