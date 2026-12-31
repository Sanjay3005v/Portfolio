import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Atom,
  Brain,
  Code2,
  Copy,
  FileText,
  Gamepad2,
  Gem,
  GitBranch,
  Layers,
  Monitor,
  Music,
  Newspaper,
  Rocket,
  Search,
  Shield,
  Sparkles,
  TrainFront,
  Watch,
  X,
  Zap,
} from "lucide-react"
import type { ThemeId } from "./VersionSelector"
import { profile } from "../data/profile"

type Props = {
  open: boolean
  onClose: () => void
  onSelectTheme: (id: ThemeId | null) => void
  onOpenResume: () => void
}

type CommandItem = {
  id: string
  label: string
  category: string
  keywords: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  action: () => void
}

export function CommandPalette({
  open,
  onClose,
  onSelectTheme,
  onOpenResume,
}: Props) {
  const [query, setQuery] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: "theme-git",
        label: "Switch to Git Commit Graph",
        category: "Theme",
        keywords: "git commit graph vscode terminal",
        icon: GitBranch,
        action: () => {
          onSelectTheme("git")
          onClose()
        },
      },
      {
        id: "theme-space",
        label: "Switch to Space Mission Control",
        category: "Theme",
        keywords: "space star chart rocket mission",
        icon: Rocket,
        action: () => {
          onSelectTheme("space")
          onClose()
        },
      },
      {
        id: "theme-arcade",
        label: "Switch to 8-Bit Arcade Quest",
        category: "Theme",
        keywords: "arcade retro 8bit game pixel",
        icon: Gamepad2,
        action: () => {
          onSelectTheme("arcade")
          onClose()
        },
      },
      {
        id: "theme-os",
        label: "Switch to SanjayOS Desktop",
        category: "Theme",
        keywords: "os desktop window mac linux",
        icon: Monitor,
        action: () => {
          onSelectTheme("os")
          onClose()
        },
      },
      {
        id: "theme-neural",
        label: "Switch to AI Neural Graph (Ask Sanjay-RAG)",
        category: "Theme",
        keywords: "ai neural rag graph ask",
        icon: Brain,
        action: () => {
          onSelectTheme("neural")
          onClose()
        },
      },
      {
        id: "theme-metro",
        label: "Switch to Career Metro Transit Map",
        category: "Theme",
        keywords: "metro subway transit train map",
        icon: TrainFront,
        action: () => {
          onSelectTheme("metro")
          onClose()
        },
      },
      {
        id: "theme-cyber",
        label: "Switch to Cyberpunk Netrunner HUD",
        category: "Theme",
        keywords: "cyberpunk synthwave neon netrunner",
        icon: Zap,
        action: () => {
          onSelectTheme("cyber")
          onClose()
        },
      },
      {
        id: "theme-news",
        label: "Switch to The Sanjay Times (Newspaper)",
        category: "Theme",
        keywords: "newspaper times editorial press print",
        icon: Newspaper,
        action: () => {
          onSelectTheme("news")
          onClose()
        },
      },
      {
        id: "theme-yggdrasil",
        label: "Switch to Yggdrasil (Cosmic World Tree)",
        category: "Theme",
        keywords: "yggdrasil world tree avengers marvel thor loki realms",
        icon: Sparkles,
        action: () => {
          onSelectTheme("yggdrasil")
          onClose()
        },
      },
      {
        id: "theme-blackhole",
        label: "Switch to Black Hole Atom",
        category: "Theme",
        keywords: "black hole singularity atom electrons orbit",
        icon: Atom,
        action: () => {
          onSelectTheme("blackhole")
          onClose()
        },
      },
      {
        id: "theme-zodiac-vault",
        label: "Switch to Zodiac Vault (3D Talismans)",
        category: "Theme",
        keywords: "zodiac vault talismans jackie chan 3d",
        icon: Shield,
        action: () => {
          onSelectTheme("zodiac")
          onClose()
        },
      },
      {
        id: "theme-ben10-omnitrix",
        label: "Switch to Ben 10 Omnitrix (3D Watch)",
        category: "Theme",
        keywords: "ben 10 omnitrix watch alien dial 3d",
        icon: Watch,
        action: () => {
          onSelectTheme("ben10")
          onClose()
        },
      },
      {
        id: "theme-infinity-gauntlet",
        label: "Switch to Infinity Gauntlet (3D Stones)",
        category: "Theme",
        keywords: "thanos infinity gauntlet snap stones 3d",
        icon: Gem,
        action: () => {
          onSelectTheme("gauntlet")
          onClose()
        },
      },
      {
        id: "theme-formflux",
        label: "Switch to FORM//FLUX (3D Code Sculptures)",
        category: "Theme",
        keywords: "formflux code ascii 3d sculptures rose butterfly watch cherry astronaut bouquet",
        icon: Code2,
        action: () => {
          onSelectTheme("formflux")
          onClose()
        },
      },
      {
        id: "theme-spotify",
        label: "Switch to Spotify Web Player",
        category: "Theme",
        keywords: "spotify music player playlist wrapped desktop mobile",
        icon: Music,
        action: () => {
          onSelectTheme("spotify")
          onClose()
        },
      },
      {
        id: "theme-selector",
        label: "Return to Version Selector",
        category: "Navigation",
        keywords: "home selector version switch",
        icon: Layers,
        action: () => {
          onSelectTheme(null)
          onClose()
        },
      },
      {
        id: "action-resume",
        label: "Open Quick Resume / Print PDF",
        category: "Action",
        keywords: "resume cv pdf print download",
        icon: FileText,
        action: () => {
          onClose()
          onOpenResume()
        },
      },
      {
        id: "action-email",
        label: `Copy Email (${profile.links.email})`,
        category: "Contact",
        keywords: "email contact mail copy",
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText(profile.links.email)
          setCopied(true)
          setTimeout(() => {
            setCopied(false)
            onClose()
          }, 600)
        },
      },
    ],
    [onClose, onOpenResume, onSelectTheme],
  )

  const filtered = commands.filter((c) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      c.label.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.keywords.includes(q)
    )
  })

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="ds-fade-group fixed inset-0 z-[60] flex items-start justify-center bg-ds-void/75 p-4 pt-[14svh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="ds-fade-group w-full max-w-lg overflow-hidden rounded-xl border border-ds-border bg-ds-surface shadow-[var(--ds-shadow-surface)]"
          >
            <div className="flex items-center gap-2.5 bg-ds-elevated/70 px-4 py-3">
              <Search size={16} className="shrink-0 text-cyan" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a theme, open Resume PDF, or copy email..."
                className="min-w-0 flex-1 rounded bg-transparent px-1.5 py-0.5 font-mono text-xs text-ds-text placeholder:text-ds-text-dim/70 sm:text-sm"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-8 w-8 items-center justify-center rounded-md text-ds-text-dim transition-colors duration-300 ease-bento hover:bg-ds-elevated hover:text-ds-text"
              >
                <X size={14} />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-ds-text-dim">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors duration-300 ease-bento hover:bg-ds-elevated"
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-ds-text">
                        <Icon size={15} className="shrink-0 text-cyan" />
                        <span className="truncate">
                          {item.id === "action-email" && copied
                            ? "Copied email to clipboard!"
                            : item.label}
                        </span>
                      </span>
                      <span className="shrink-0 rounded bg-ds-inset px-2 py-0.5 font-mono text-[11px] text-ds-text-dim">
                        {item.category}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
