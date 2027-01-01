import { Check, Copy, ExternalLink, Mail, Phone, X } from "lucide-react"
import { useEffect, useState } from "react"
import { copyTextSafe } from "../../../utils/clipboard"
import { SPOTIFY_STATS } from "../data/spotifyData"
import { GithubIcon, LinkedinIcon } from "./SpotifyIcons"

interface ContactModalProps {
  onClose: () => void
  onOpenResume: () => void
}

export function ContactModal({ onClose, onOpenResume }: ContactModalProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle")
  const { profile } = SPOTIFY_STATS

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  async function copyEmail() {
    const ok = await copyTextSafe(profile.links.email)
    setCopyState(ok ? "copied" : "error")
    setTimeout(() => setCopyState("idle"), 2000)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Contact ${profile.name}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#2a2a2a] bg-[#121212] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1ed760] text-lg font-black text-black">
              SV
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">{profile.name}</h2>
              <p className="text-sm text-[#b3b3b3]">{profile.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="flex h-11 w-11 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#242424] text-[#b3b3b3] transition duration-300 ease-bento hover:bg-[#333333] hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#b3b3b3]">{profile.tagline}</p>

        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between rounded-lg bg-[#1f1f1f] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <Mail size={16} className="shrink-0 text-[#1ed760]" />
              <span className="truncate text-sm font-medium">{profile.links.email}</span>
            </div>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white transition duration-300 ease-bento hover:bg-white/20"
            >
              {copyState === "copied" ? <Check size={12} className="text-[#1ed760]" /> : <Copy size={12} />}
              {copyState === "copied" ? "Copied" : copyState === "error" ? "Blocked" : "Copy"}
            </button>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-[#1f1f1f] px-3.5 py-2.5 text-sm">
            <Phone size={16} className="shrink-0 text-[#1ed760]" />
            <span>{profile.links.phone}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-[#1f1f1f] px-4 py-2.5 text-sm font-bold text-white transition duration-300 ease-bento hover:bg-[#2a2a2a]"
          >
            <LinkedinIcon size={15} />
            LinkedIn
            <ExternalLink size={12} className="text-[#b3b3b3]" />
          </a>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-[#1f1f1f] px-4 py-2.5 text-sm font-bold text-white transition duration-300 ease-bento hover:bg-[#2a2a2a]"
          >
            <GithubIcon size={15} />
            GitHub
            <ExternalLink size={12} className="text-[#b3b3b3]" />
          </a>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenResume()
            }}
            className="w-full rounded-full bg-[#1ed760] py-3 text-sm font-bold text-black transition duration-300 ease-bento hover:scale-[1.02] hover:bg-[#1fdf64]"
          >
            View / Download Resume
          </button>
        </div>
      </div>
    </div>
  )
}
