import { useEffect, useMemo, useRef, useState } from "react"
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
import { usePortfolioConfig } from "../data/portfolioStore"
import { copyTextSafe } from "../utils/clipboard"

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
  const { config } = usePortfolioConfig()
  const email = config.profile.links.email
  const [query, setQuery] = useState("")
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle")
  const [activeIndex, setActiveIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  function handleClose() {
    setQuery("")
    setActiveIndex(0)
    setCopyState("idle")
    onClose()
  }

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: "theme-spotify",
        label: "Switch to Spotify Web Player",
        category: "Theme",
        keywords: "spotify music player playlist desktop mobile",
        icon: Music,
        action: () => {
          onSelectTheme("spotify")
          onClose()
        },
      },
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
        label: `Copy Email (${email})`,
        category: "Contact",
        keywords: "email contact mail copy",
        icon: Copy,
        action: async () => {
          const ok = await copyTextSafe(email)
          setCopyState(ok ? "copied" : "error")
          if (ok) {
            setTimeout(() => {
              setCopyState("idle")
              onClose()
            }, 600)
          }
        },
      },
    ],
    [email, onClose, onOpenResume, onSelectTheme],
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

  const safeActiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1)

  useEffect(() => {
    if (safeActiveIndex < 0) return
    const item = filtered[safeActiveIndex]
    if (!item) return
    const el = listRef.current?.querySelector(`[data-cmd-id="${item.id}"]`)
    el?.scrollIntoView({ block: "nearest" })
  }, [safeActiveIndex, filtered])

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (filtered.length === 0) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filtered.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
    } else if (e.key === "Home") {
      e.preventDefault()
      setActiveIndex(0)
    } else if (e.key === "End") {
      e.preventDefault()
      setActiveIndex(filtered.length - 1)
    } else if (e.key === "Enter" && safeActiveIndex >= 0) {
      e.preventDefault()
      filtered[safeActiveIndex]?.action()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="ds-fade-group fixed inset-0 z-[60] flex items-start justify-center bg-ds-void/75 p-4 pt-[12svh] backdrop-blur-sm"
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
              <Search size={16} className="shrink-0 text-cyan" aria-hidden="true" />
              <input
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-list"
                aria-activedescendant={
                  safeActiveIndex >= 0 ? `cmd-opt-${filtered[safeActiveIndex].id}` : undefined
                }
                aria-label="Search themes, resume, or portfolio actions"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to a theme, open Resume PDF, or copy email..."
                className="min-w-0 flex-1 rounded bg-transparent px-1.5 py-0.5 font-mono text-xs text-ds-text placeholder:text-ds-text-dim/70 focus-visible:outline-2 focus-visible:outline-[var(--ds-focus-ring)] sm:text-sm"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close command palette"
                className="flex h-11 w-11 items-center justify-center rounded-md text-ds-text-dim transition-colors duration-300 ease-bento hover:bg-ds-elevated hover:text-ds-text focus-visible:outline-2 focus-visible:outline-[var(--ds-focus-ring)] sm:h-8 sm:w-8"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <div
              id="command-palette-list"
              ref={listRef}
              role="listbox"
              aria-label="Commands"
              className="max-h-72 overflow-y-auto p-2"
            >
              {filtered.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-ds-text-dim">
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon
                  const isActive = idx === safeActiveIndex
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      data-cmd-id={item.id}
                      role="option"
                      aria-selected={isActive}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.action}
                      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-200 ease-bento focus-visible:outline-2 focus-visible:outline-[var(--ds-focus-ring)] sm:min-h-0 sm:py-2.5 ${
                        isActive ? "bg-ds-elevated text-ds-text" : "hover:bg-ds-elevated/70"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-ds-text">
                        <Icon size={15} className="shrink-0 text-cyan" aria-hidden="true" />
                        <span className="truncate">
                          {item.id === "action-email" && copyState === "copied"
                            ? "Copied email to clipboard!"
                            : item.id === "action-email" && copyState === "error"
                              ? `Copy blocked — email: ${email}`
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

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ds-border/70 bg-ds-inset/70 px-4 py-2 font-mono text-[10px] text-ds-text-dim">
              <span>↑↓ Navigate · ↵ Run · Esc Close</span>
              <span>Shortcuts: T Ink Mode · A/D or S in Worlds</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
