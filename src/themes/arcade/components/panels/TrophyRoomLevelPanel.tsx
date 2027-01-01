import { motion, useReducedMotion } from "framer-motion"
import { Award, ShieldCheck, Trophy } from "lucide-react"
import { PixelPanel } from "../PixelPanel"
import { getLevel } from "../../data/worldMap"
import { certifications, hackathons } from "../../../../data/experience"
import { achievements } from "../../../../data/profile"

export function TrophyRoomLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("trophies")
  const reduced = useReducedMotion()

  return (
    <PixelPanel level={level} icon={<Trophy size={16} />} onClose={onClose}>
      {/* Pop-in Achievement Unlocked Banner */}
      <motion.div
        initial={reduced ? undefined : { scale: 0.85, y: -10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 18 }}
        className="border-2 border-pixel-gold bg-pixel-gold/15 p-3 text-center"
      >
        <p className="font-pixel text-[10px] text-pixel-gold">
          ACHIEVEMENT UNLOCKED!
        </p>
        <p className="mt-1 font-mono text-xs text-pixel-cream">
          All trophies & verified clearances loaded
        </p>
      </motion.div>

      {/* Stat Counters */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {achievements.map((a) => (
          <div
            key={a.label}
            className="border-2 border-arcade-border bg-arcade-inset p-3 text-center"
          >
            <p className="font-pixel text-sm text-pixel-cyan">{a.value}</p>
            <p className="mt-1 font-mono text-[11px] text-pixel-dim">{a.label}</p>
          </div>
        ))}
      </div>

      {/* Hackathon Wins */}
      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-gold">
        <Trophy size={13} /> BOSS TROPHIES // HACKATHONS
      </h3>
      <div className="mt-2.5 space-y-2.5">
        {hackathons.map((h, i) => (
          <motion.div
            key={`${h.name}-${h.year}`}
            initial={reduced ? undefined : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center justify-between gap-3 border-2 border-pixel-gold/70 bg-arcade-inset p-3"
          >
            <div>
              <p className="text-sm font-bold text-pixel-cream">{h.name}</p>
              <p className="mt-0.5 font-pixel text-[10px] text-pixel-gold">{h.result}</p>
            </div>
            <span className="shrink-0 border-2 border-pixel-gold bg-pixel-gold/20 px-2.5 py-1 font-pixel text-[10px] text-pixel-gold">
              {h.year}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Certifications */}
      <h3 className="mt-6 flex items-center gap-2 font-pixel text-[10px] text-pixel-pink">
        <ShieldCheck size={13} aria-hidden="true" /> UNLOCKED MEDALS // CERTS
      </h3>
      <div className="mt-2.5 space-y-2.5">
        {certifications.map((cert, i) => (
          <motion.div
            key={cert.name}
            initial={reduced ? undefined : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="flex items-center justify-between gap-3 border-2 border-pixel-pink/60 bg-arcade-inset p-3"
          >
            <div className="flex items-center gap-2.5">
              <Award size={16} className="shrink-0 text-pixel-pink" aria-hidden="true" />
              <p className="text-xs font-medium text-pixel-cream sm:text-sm">
                {cert.name}
              </p>
            </div>
            <span className="shrink-0 border border-pixel-pink px-2 py-0.5 font-pixel text-[10px] text-pixel-pink">
              {cert.year}
            </span>
          </motion.div>
        ))}
      </div>
    </PixelPanel>
  )
}
