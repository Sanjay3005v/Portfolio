import { useState } from "react"
import {
  Check,
  Code2,
  Coins,
  Copy,
  ExternalLink,
  Mail,
  Phone,
} from "lucide-react"
import { copyTextSafe } from "../../../../utils/clipboard"
import { PixelPanel } from "../PixelPanel"
import { GitHubIcon, LinkedInIcon } from "../icons"
import { getLevel } from "../../data/worldMap"
import { profile } from "../../../../data/profile"

export function ContinueLevelPanel({ onClose }: { onClose: () => void }) {
  const level = getLevel("continue")
  const [copied, setCopied] = useState<string | null>(null)

  async function copyValue(key: string, value: string) {
    const ok = await copyTextSafe(value)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1800)
  }

  return (
    <PixelPanel level={level} icon={<Coins size={16} />} onClose={onClose}>
      <div className="border-2 border-pixel-gold bg-arcade-inset p-5 text-center shadow-[0_12px_28px_-10px_rgba(255,213,65,0.28)]">
        <p className="font-pixel text-sm text-pixel-red sm:text-base">
          GAME OVER — ACTION REQUIRED: CONTINUE?
        </p>
        <p className="blink-coin mt-2 font-pixel text-[10px] text-pixel-gold">
          INSERT COIN TO START A PROJECT
        </p>
        <p className="mt-3 text-xs leading-relaxed text-pixel-cream">
          Ready for Fullstack .NET, React/Angular, and AI/RAG engineering
          quests. Choose a channel below to continue!
        </p>
      </div>

      {/* Insert Coin Direct Buttons */}
      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-2 border-arcade-border bg-arcade-inset p-3">
          <a
            href={`mailto:${profile.links.email}`}
            className="flex min-w-0 items-center gap-2.5 font-mono text-xs text-pixel-cream transition-colors duration-300 ease-bento hover:text-pixel-gold sm:text-sm"
          >
            <Mail size={16} className="shrink-0 text-pixel-gold" aria-hidden="true" />
            <span className="truncate">{profile.links.email}</span>
          </a>
          <button
            type="button"
            onClick={() => copyValue("email", profile.links.email)}
            className="pixel-btn inline-flex min-h-9 shrink-0 items-center gap-1.5 bg-arcade-panel px-2.5 py-1 font-pixel text-[10px] text-pixel-cyan transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
          >
            {copied === "email" ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
            {copied === "email" ? "COPIED" : "COPY"}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-2 border-arcade-border bg-arcade-inset p-3">
          <a
            href={`tel:${profile.links.phone.replace(/\s+/g, "")}`}
            className="flex min-w-0 items-center gap-2.5 font-mono text-xs text-pixel-cream transition-colors duration-300 ease-bento hover:text-pixel-green sm:text-sm"
          >
            <Phone size={16} className="shrink-0 text-pixel-green" aria-hidden="true" />
            <span className="truncate">{profile.links.phone}</span>
          </a>
          <button
            type="button"
            onClick={() => copyValue("phone", profile.links.phone)}
            className="pixel-btn inline-flex min-h-9 shrink-0 items-center gap-1.5 bg-arcade-panel px-2.5 py-1 font-pixel text-[10px] text-pixel-green transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
          >
            {copied === "phone" ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
            {copied === "phone" ? "COPIED" : "COPY"}
          </button>
        </div>
      </div>

      {/* Insert Coin External Links */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <a
          href={profile.links.github}
          target="_blank"
          rel="noreferrer"
          className="pixel-btn flex min-h-11 items-center justify-between bg-arcade-inset p-3 font-pixel text-[10px] text-pixel-cream transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-cyan hover:text-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
        >
          <span className="flex items-center gap-2">
            <GitHubIcon size={14} /> GITHUB
          </span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>

        <a
          href={profile.links.linkedin}
          target="_blank"
          rel="noreferrer"
          className="pixel-btn flex min-h-11 items-center justify-between bg-arcade-inset p-3 font-pixel text-[10px] text-pixel-cream transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-cyan hover:text-pixel-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
        >
          <span className="flex items-center gap-2">
            <LinkedInIcon size={14} /> LINKEDIN
          </span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>

        <a
          href={profile.links.leetcode}
          target="_blank"
          rel="noreferrer"
          className="pixel-btn flex min-h-11 items-center justify-between bg-arcade-inset p-3 font-pixel text-[10px] text-pixel-cream transition-[color,border-color,transform] duration-300 ease-bento hover:border-pixel-gold hover:text-pixel-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-gold"
        >
          <span className="flex items-center gap-2">
            <Code2 size={14} aria-hidden="true" /> LEETCODE
          </span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </PixelPanel>
  )
}
