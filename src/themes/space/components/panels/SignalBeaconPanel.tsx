import { useState } from "react"
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Radio,
  Send,
} from "lucide-react"
import { copyTextSafe } from "../../../../utils/clipboard"
import { HudPanel, TelemetryLabel } from "../HudPanel"
import { GitHubIcon, LinkedInIcon } from "../icons"
import { getNode } from "../../data/starChart"
import { profile } from "../../../../data/profile"

export function SignalBeaconPanel({ onClose }: { onClose: () => void }) {
  const node = getNode("beacon")
  const [copied, setCopied] = useState<string | null>(null)

  async function copyValue(key: string, value: string) {
    const ok = await copyTextSafe(value)
    setCopied(ok ? key : `err:${key}`)
    setTimeout(() => setCopied(null), 1800)
  }

  return (
    <HudPanel node={node} icon={<Radio size={16} />} onClose={onClose}>
      <TelemetryLabel text="ping-tx // open subspace channels" />

      <div className="mt-3 rounded-xl border border-rose/35 bg-rose/10 p-4 shadow-[0_10px_28px_-10px_rgba(251,113,133,0.28)]">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-rose">
          <Send size={14} /> PRIORITY STATUS: IMMEDIATE TRANSMISSION READY
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ds-text">
          Open to Fullstack .NET / React / Angular roles, AI/RAG engineering, and
          ambitious builds. Hailing frequencies are open.
        </p>
      </div>

      {/* Direct channels with copy */}
      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-hud-border bg-hud-inset/85 p-3.5">
          <a
            href={`mailto:${profile.links.email}`}
            className="flex min-w-0 items-center gap-3 text-xs text-ds-text transition duration-300 ease-bento hover:text-cyan sm:text-sm"
          >
            <Mail size={16} className="shrink-0 text-cyan" />
            <span className="truncate font-mono">{profile.links.email}</span>
          </a>
          <button
            type="button"
            onClick={() => copyValue("email", profile.links.email)}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-hud-border bg-hud-panel px-2.5 py-1 font-mono text-[11px] text-text-dim transition duration-300 ease-bento hover:border-cyan hover:text-cyan"
          >
            {copied === "email" ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
            {copied === "email" ? "COPIED" : "COPY"}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-hud-border bg-hud-inset/85 p-3.5">
          <a
            href={`tel:${profile.links.phone.replace(/\s+/g, "")}`}
            className="flex min-w-0 items-center gap-3 text-xs text-ds-text transition duration-300 ease-bento hover:text-teal sm:text-sm"
          >
            <Phone size={16} className="shrink-0 text-teal" />
            <span className="truncate font-mono">{profile.links.phone}</span>
          </a>
          <button
            type="button"
            onClick={() => copyValue("phone", profile.links.phone)}
            className="inline-flex shrink-0 items-center gap-1 rounded border border-hud-border bg-hud-panel px-2.5 py-1 font-mono text-[11px] text-text-dim transition duration-300 ease-bento hover:border-teal hover:text-teal"
          >
            {copied === "phone" ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
            {copied === "phone" ? "COPIED" : "COPY"}
          </button>
        </div>
      </div>

      {/* External Beacon Links */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <a
          href={profile.links.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-hud-border bg-hud-inset/85 p-3.5 text-xs font-semibold text-ds-text transition duration-300 ease-bento hover:border-cyan hover:text-cyan"
        >
          <span className="flex items-center gap-2">
            <GitHubIcon size={15} /> GitHub
          </span>
          <ExternalLink size={13} className="text-text-dim" />
        </a>

        <a
          href={profile.links.linkedin}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-hud-border bg-hud-inset/85 p-3.5 text-xs font-semibold text-ds-text transition duration-300 ease-bento hover:border-cyan hover:text-cyan"
        >
          <span className="flex items-center gap-2">
            <LinkedInIcon size={15} /> LinkedIn
          </span>
          <ExternalLink size={13} className="text-text-dim" />
        </a>

        <a
          href={profile.links.leetcode}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-hud-border bg-hud-inset/85 p-3.5 text-xs font-semibold text-ds-text transition duration-300 ease-bento hover:border-amber hover:text-amber"
        >
          <span className="flex items-center gap-2">
            <Code2 size={15} /> LeetCode
          </span>
          <ExternalLink size={13} className="text-text-dim" />
        </a>
      </div>
    </HudPanel>
  )
}
