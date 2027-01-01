import { useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  Award,
  Briefcase,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Layers,
  Link2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wrench,
} from "lucide-react"
import type { ThemeId } from "./VersionSelector"
import {
  DEFAULT_PORTFOLIO_CONFIG,
  encodeRemixParam,
  resetPortfolioConfig,
  updatePortfolioConfig,
  usePortfolioConfig,
  type LandingThemeChoice,
  type PortfolioConfig,
} from "../data/portfolioStore"
import type { SideProject } from "../data/sideProjects"
import { buildPortfolioKitZip, generateExportFiles } from "../remix/codeGenerator"
import { copyTextSafe } from "../utils/clipboard"

export interface RemixWorldOption {
  id: ThemeId
  title: string
  subtitle: string
  tag: string
}

interface Props {
  onClose: () => void
  onLaunchTheme: (id: ThemeId) => void
  worlds: RemixWorldOption[]
}

type StudioTab =
  | "identity"
  | "highlights"
  | "skills"
  | "flagship"
  | "projects"
  | "career"
  | "export"

const TABS: Array<{ id: StudioTab; label: string; icon: typeof User }> = [
  { id: "identity", label: "Identity & Links", icon: User },
  { id: "highlights", label: "Highlights & Metrics", icon: Sparkles },
  { id: "skills", label: "Skills Matrix", icon: Wrench },
  { id: "flagship", label: "Flagship Project", icon: Layers },
  { id: "projects", label: "Side Projects", icon: FolderGit2 },
  { id: "career", label: "Career & Certs", icon: Briefcase },
  { id: "export", label: "Export & Code", icon: Code2 },
]

const ICON_OPTIONS: Array<{ value: SideProject["icon"]; label: string }> = [
  { value: "mindset", label: "AI / Mindset" },
  { value: "rag", label: "RAG / Docs" },
  { value: "bank", label: "Fintech / Bank" },
  { value: "chat", label: "Chat / Realtime" },
  { value: "gift", label: "Gifting / UPI" },
  { value: "audio", label: "Audio / Sync" },
  { value: "map", label: "Map / Timeline" },
]

const INPUT_CLASS =
  "w-full min-h-11 sm:min-h-0 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary dark:focus:border-dark-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary transition-colors"

const LABEL_CLASS =
  "block font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"

const CARD_CLASS =
  "rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"

function splitCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

export function RemixStudio({ onClose, onLaunchTheme, worlds }: Props) {
  const { config, customized } = usePortfolioConfig()
  const [activeTab, setActiveTab] = useState<StudioTab>("identity")
  const [previewWorld, setPreviewWorld] = useState<ThemeId>(worlds[0]?.id ?? "spotify")
  const [defaultLanding, setDefaultLanding] = useState<LandingThemeChoice>("hub")
  const [selectedFileIndex, setSelectedFileIndex] = useState(0)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const exportFiles = useMemo(
    () => generateExportFiles(config, defaultLanding),
    [config, defaultLanding],
  )
  const activeFile = exportFiles[selectedFileIndex] ?? exportFiles[0]

  function patch(updater: (prev: PortfolioConfig) => PortfolioConfig) {
    updatePortfolioConfig(updater(config))
  }

  function markCopied(id: string) {
    setCopiedId(id)
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr))
    }, 2000)
  }

  async function copyText(id: string, text: string) {
    const ok = await copyTextSafe(text)
    if (ok) {
      markCopied(id)
    } else {
      setCopiedId(`err:${id}`)
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === `err:${id}` ? null : curr))
      }, 2500)
    }
  }

  function handleDownloadZip() {
    const { blob, filename } = buildPortfolioKitZip(config, defaultLanding)
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function handleDownloadJsonPreset() {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "portfolio-remix-config.json"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function handleCopyShareUrl() {
    const encoded = encodeRemixParam(config)
    const url = new URL(window.location.href)
    url.searchParams.delete("theme")
    url.searchParams.set("remix", encoded)
    copyText("share-url", url.toString())
  }

  function handleImportJson(file: File | undefined) {
    if (!file) return
    setImportError(null)
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioConfig
        if (!parsed || typeof parsed !== "object" || !parsed.profile) {
          throw new Error("Missing profile section in JSON file.")
        }
        updatePortfolioConfig({
          ...DEFAULT_PORTFOLIO_CONFIG,
          ...parsed,
          profile: {
            ...DEFAULT_PORTFOLIO_CONFIG.profile,
            ...parsed.profile,
            links: {
              ...DEFAULT_PORTFOLIO_CONFIG.profile.links,
              ...(parsed.profile.links ?? {}),
            },
          },
        })
      } catch (err) {
        setImportError(err instanceof Error ? err.message : "Invalid JSON preset file")
      }
    }
    reader.readAsText(file)
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true)
      window.setTimeout(() => setConfirmReset(false), 3500)
      return
    }
    resetPortfolioConfig()
    setConfirmReset(false)
  }

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background font-body antialiased">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin py-gutter-sm sm:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs text-light-on-surface transition-colors hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container sm:min-h-0"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span className="font-label text-label-sm sm:text-label-md">Back to Hub</span>
            </button>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Remix Studio
                </h1>
                <span
                  className={
                    customized
                      ? "px-2 py-0.5 rounded-sm font-bento-mono text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                      : "px-2 py-0.5 rounded-sm font-bento-mono text-[11px] bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant"
                  }
                >
                  {customized ? "LIVE REMIX ACTIVE" : "TEMPLATE MODE"}
                </span>
              </div>
              <span className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:inline">
                Edit once · Preview live across all 15 worlds · Download code ZIP
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm">
            {/* Quick World Preview */}
            <div className="flex items-center rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <select
                aria-label="Choose world to preview"
                value={previewWorld}
                onChange={(e) => setPreviewWorld(e.target.value as ThemeId)}
                className="min-h-11 bg-transparent px-2.5 py-1.5 font-bento-mono text-mono-sm text-light-on-surface focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface dark:focus-visible:outline-dark-primary sm:min-h-0"
              >
                {worlds.map((w) => (
                  <option key={w.id} value={w.id} className="bg-light-surface dark:bg-dark-surface">
                    {w.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onLaunchTheme(previewWorld)}
                className="inline-flex min-h-11 items-center gap-1 border-l border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm text-light-primary transition-colors hover:bg-light-surface-container dark:border-dark-outline-variant dark:text-dark-primary dark:hover:bg-dark-surface-container sm:min-h-0"
              >
                <span>Preview</span>
                <ExternalLink size={13} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex min-h-11 items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1.5 font-label text-label-sm text-light-on-surface transition-colors hover:bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:bg-dark-surface-container sm:min-h-0"
            >
              {copiedId === "share-url" ? <Check size={14} /> : <Link2 size={14} />}
              <span>
                {copiedId === "share-url"
                  ? "Link Copied"
                  : copiedId === "err:share-url"
                    ? "Copy Blocked"
                    : "Share Remix Link"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={!customized}
              className="inline-flex min-h-11 items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1.5 font-label text-label-sm text-light-on-surface transition-colors hover:border-red-500/50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface sm:min-h-0"
            >
              <RotateCcw size={14} />
              <span>{confirmReset ? "Click Again to Reset" : "Reset"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex min-h-11 items-center gap-1.5 rounded bg-light-primary px-gutter-md py-1.5 font-label text-label-sm text-light-on-primary transition-opacity hover:opacity-90 dark:bg-dark-primary-container dark:text-dark-on-primary-container sm:min-h-0"
            >
              <Download size={14} />
              <span>Download Kit (.ZIP)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-gutter-md sm:px-page-margin py-gutter-lg pb-24 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-3 flex flex-col gap-gutter-sm">
          <nav
            aria-label="Remix sections"
            className="flex flex-nowrap gap-1 overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-low p-2 sm:flex-wrap sm:overflow-visible lg:flex-col dark:border-dark-outline-variant dark:bg-dark-surface-container-low"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={
                    active
                      ? "flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded bg-light-primary px-3 py-2 text-left font-label text-label-md text-light-on-primary transition-colors dark:bg-dark-primary-container dark:text-dark-on-primary-container sm:min-h-0 sm:py-2.5"
                      : "flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded px-3 py-2 text-left font-label text-label-md text-light-on-surface-variant transition-colors hover:bg-light-surface-container hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container dark:hover:text-dark-on-surface sm:min-h-0 sm:py-2.5"
                  }
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Live Summary Box */}
          <div className={CARD_CLASS}>
            <div className="font-bento-mono text-mono-sm text-light-primary dark:text-dark-primary">
              LIVE PREVIEW STATUS
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Changes save automatically to your browser and update all{" "}
              <strong className="text-light-on-surface dark:text-dark-on-surface">15 themes</strong>{" "}
              (including 3D HUD themes like Omnitrix, Zodiac Vault, Infinity Gauntlet, and Spotify).
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("export")}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-light-primary/40 dark:border-dark-primary/40 text-light-primary dark:text-dark-primary font-label text-label-sm hover:bg-light-primary/5 transition-colors"
            >
              <Code2 size={15} />
              <span>Go to Export &amp; Code</span>
            </button>
          </div>
        </aside>

        {/* Right Editor Pane */}
        <section className="lg:col-span-9 flex flex-col gap-gutter-md">
          {activeTab === "identity" && (
            <div className={CARD_CLASS}>
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Identity &amp; Social Links
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Replace the hero headline, bio synopsis, and contact URLs across every theme.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label htmlFor="remix-full-name" className={LABEL_CLASS}>FULL NAME</label>
                  <input
                    id="remix-full-name"
                    className={INPUT_CLASS}
                    value={config.profile.name}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-role" className={LABEL_CLASS}>ROLE / HEADLINE</label>
                  <input
                    id="remix-role"
                    className={INPUT_CLASS}
                    value={config.profile.title}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, title: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label htmlFor="remix-tagline" className={LABEL_CLASS}>ONE-LINE TAGLINE</label>
                <input
                  id="remix-tagline"
                  className={INPUT_CLASS}
                  value={config.profile.tagline}
                  onChange={(e) =>
                    patch((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, tagline: e.target.value },
                    }))
                  }
                />
              </div>

              <div>
                <label htmlFor="remix-synopsis" className={LABEL_CLASS}>BIO / SYNOPSIS</label>
                <textarea
                  id="remix-synopsis"
                  rows={4}
                  className={INPUT_CLASS}
                  value={config.profile.synopsis}
                  onChange={(e) =>
                    patch((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, synopsis: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <label htmlFor="remix-email" className={LABEL_CLASS}>EMAIL</label>
                  <input
                    id="remix-email"
                    className={INPUT_CLASS}
                    value={config.profile.links.email}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          links: { ...prev.profile.links, email: e.target.value },
                        },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-phone" className={LABEL_CLASS}>PHONE</label>
                  <input
                    id="remix-phone"
                    className={INPUT_CLASS}
                    value={config.profile.links.phone}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          links: { ...prev.profile.links, phone: e.target.value },
                        },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-github-url" className={LABEL_CLASS}>GITHUB URL</label>
                  <input
                    id="remix-github-url"
                    className={INPUT_CLASS}
                    value={config.profile.links.github}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          links: { ...prev.profile.links, github: e.target.value },
                        },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-linkedin-url" className={LABEL_CLASS}>LINKEDIN URL</label>
                  <input
                    id="remix-linkedin-url"
                    className={INPUT_CLASS}
                    value={config.profile.links.linkedin}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          links: { ...prev.profile.links, linkedin: e.target.value },
                        },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-leetcode-url" className={LABEL_CLASS}>LEETCODE URL</label>
                  <input
                    id="remix-leetcode-url"
                    className={INPUT_CLASS}
                    value={config.profile.links.leetcode}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          links: { ...prev.profile.links, leetcode: e.target.value },
                        },
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <div>
                    <label htmlFor="remix-gh-handle" className={LABEL_CLASS}>GITHUB HANDLE</label>
                    <input
                      id="remix-gh-handle"
                      className={INPUT_CLASS}
                      value={config.profile.githubUsername}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, githubUsername: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="remix-lc-handle" className={LABEL_CLASS}>LEETCODE HANDLE</label>
                    <input
                      id="remix-lc-handle"
                      className={INPUT_CLASS}
                      value={config.profile.leetcodeUsername}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          profile: { ...prev.profile, leetcodeUsername: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "highlights" && (
            <div className="flex flex-col gap-gutter-md">
              <div className={CARD_CLASS}>
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Key Metrics (Achievements)
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      patch((prev) => ({
                        ...prev,
                        achievements: [
                          ...prev.achievements,
                          { label: "New metric", value: "100%" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    <Plus size={14} /> Add Metric
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                  {config.achievements.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bento-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          METRIC #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            patch((prev) => ({
                              ...prev,
                              achievements: prev.achievements.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove metric"
                          className="text-light-on-surface-variant hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <input
                        aria-label={`Metric ${idx + 1} value`}
                        className={INPUT_CLASS}
                        placeholder="Value (e.g. 200 days)"
                        value={item.value}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            achievements: prev.achievements.map((a, i) =>
                              i === idx ? { ...a, value: e.target.value } : a,
                            ),
                          }))
                        }
                      />
                      <input
                        aria-label={`Metric ${idx + 1} label`}
                        className={INPUT_CLASS}
                        placeholder="Label (e.g. LeetCode streak)"
                        value={item.label}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            achievements: prev.achievements.map((a, i) =>
                              i === idx ? { ...a, label: e.target.value } : a,
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Profile Highlights
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      patch((prev) => ({
                        ...prev,
                        highlights: [...prev.highlights, "New portfolio highlight"],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    <Plus size={14} /> Add Bullet
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {config.highlights.map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        aria-label={`Profile highlight ${idx + 1}`}
                        className={INPUT_CLASS}
                        value={hl}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            highlights: prev.highlights.map((h, i) =>
                              i === idx ? e.target.value : h,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            highlights: prev.highlights.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Delete highlight"
                        className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className={CARD_CLASS}>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Soft Skills, Trainings &amp; Activities
                </h2>
                <div>
                  <label htmlFor="remix-soft-skills" className={LABEL_CLASS}>SOFT SKILLS (COMMA SEPARATED)</label>
                  <input
                    id="remix-soft-skills"
                    className={INPUT_CLASS}
                    value={config.softSkills.join(", ")}
                    onChange={(e) =>
                      patch((prev) => ({ ...prev, softSkills: splitCsv(e.target.value) }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-trainings" className={LABEL_CLASS}>TRAININGS (ONE PER LINE)</label>
                  <textarea
                    id="remix-trainings"
                    rows={3}
                    className={INPUT_CLASS}
                    value={config.trainings.join("\n")}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        trainings: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-activities" className={LABEL_CLASS}>ACTIVITIES (ONE PER LINE)</label>
                  <textarea
                    id="remix-activities"
                    rows={3}
                    className={INPUT_CLASS}
                    value={config.activities.join("\n")}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        activities: e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className={CARD_CLASS}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Skills Matrix
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Group your stack by domain; items accept comma-separated values.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patch((prev) => ({
                      ...prev,
                      skillGroups: [
                        ...prev.skillGroups,
                        { label: "custom_stack", comment: "// extra tools", items: ["Docker"] },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                >
                  <Plus size={14} /> Add Group
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {config.skillGroups.map((group, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        aria-label={`Skill group ${idx + 1} key`}
                        className={INPUT_CLASS}
                        placeholder="Group key (e.g. languages)"
                        value={group.label}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            skillGroups: prev.skillGroups.map((g, i) =>
                              i === idx ? { ...g, label: e.target.value } : g,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            skillGroups: prev.skillGroups.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Delete skill group"
                        className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <input
                      aria-label={`Skill group ${idx + 1} comment`}
                      className={INPUT_CLASS}
                      placeholder="Comment (e.g. // things I think in)"
                      value={group.comment}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          skillGroups: prev.skillGroups.map((g, i) =>
                            i === idx ? { ...g, comment: e.target.value } : g,
                          ),
                        }))
                      }
                    />
                    <div>
                      <label htmlFor={`remix-skill-items-${idx}`} className={LABEL_CLASS}>SKILLS (COMMA SEPARATED)</label>
                      <input
                        id={`remix-skill-items-${idx}`}
                        className={INPUT_CLASS}
                        value={group.items.join(", ")}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            skillGroups: prev.skillGroups.map((g, i) =>
                              i === idx ? { ...g, items: splitCsv(e.target.value) } : g,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "flagship" && (
            <div className={CARD_CLASS}>
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Flagship Project
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Featured prominently in architecture views, 3D showcases, and case-study modals.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <div className="sm:col-span-2">
                  <label htmlFor="remix-proj-name" className={LABEL_CLASS}>PROJECT NAME</label>
                  <input
                    id="remix-proj-name"
                    className={INPUT_CLASS}
                    value={config.project.name}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        project: { ...prev.project, name: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-proj-tag" className={LABEL_CLASS}>BADGE TAG</label>
                  <input
                    id="remix-proj-tag"
                    className={INPUT_CLASS}
                    value={config.project.tag}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        project: { ...prev.project, tag: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label htmlFor="remix-proj-role" className={LABEL_CLASS}>YOUR ROLE</label>
                  <input
                    id="remix-proj-role"
                    className={INPUT_CLASS}
                    value={config.project.role}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        project: { ...prev.project, role: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="remix-proj-tools" className={LABEL_CLASS}>TOOLS (COMMA SEPARATED)</label>
                  <input
                    id="remix-proj-tools"
                    className={INPUT_CLASS}
                    value={config.project.tools.join(", ")}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        project: { ...prev.project, tools: splitCsv(e.target.value) },
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label htmlFor="remix-proj-tech" className={LABEL_CLASS}>TECH STACK (COMMA SEPARATED)</label>
                <input
                  id="remix-proj-tech"
                  className={INPUT_CLASS}
                  value={config.project.tech.join(", ")}
                  onChange={(e) =>
                    patch((prev) => ({
                      ...prev,
                      project: { ...prev.project, tech: splitCsv(e.target.value) },
                    }))
                  }
                />
              </div>

              <div>
                <label htmlFor="remix-proj-desc" className={LABEL_CLASS}>PROJECT DESCRIPTION</label>
                <textarea
                  id="remix-proj-desc"
                  rows={4}
                  className={INPUT_CLASS}
                  value={config.project.description}
                  onChange={(e) =>
                    patch((prev) => ({
                      ...prev,
                      project: { ...prev.project, description: e.target.value },
                    }))
                  }
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                    Engineering Modules / Breakdown ({config.project.diffs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      patch((prev) => ({
                        ...prev,
                        project: {
                          ...prev.project,
                          diffs: [
                            ...prev.project.diffs,
                            { label: "New Module", detail: "Describe what this layer handles." },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    <Plus size={14} /> Add Module
                  </button>
                </div>

                {config.project.diffs.map((diff, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        aria-label={`Module ${idx + 1} label`}
                        className={INPUT_CLASS}
                        value={diff.label}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            project: {
                              ...prev.project,
                              diffs: prev.project.diffs.map((d, i) =>
                                i === idx ? { ...d, label: e.target.value } : d,
                              ),
                            },
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            project: {
                              ...prev.project,
                              diffs: prev.project.diffs.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        aria-label="Delete module"
                        className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      aria-label={`Module ${idx + 1} detail`}
                      rows={2}
                      className={INPUT_CLASS}
                      value={diff.detail}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          project: {
                            ...prev.project,
                            diffs: prev.project.diffs.map((d, i) =>
                              i === idx ? { ...d, detail: e.target.value } : d,
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "projects" && (
            <div className={CARD_CLASS}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Side Projects ({config.sideProjects.length})
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Add, reorder, or customize your shipped applications and repositories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patch((prev) => ({
                      ...prev,
                      sideProjects: [
                        ...prev.sideProjects,
                        {
                          name: "New Project",
                          icon: "mindset",
                          description: "Brief summary of what you built and why it matters.",
                          tech: ["React", "TypeScript"],
                          github: prev.profile.links.github || "https://github.com/username/repo",
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                >
                  <Plus size={14} /> Add Project
                </button>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {config.sideProjects.map((sp, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-4 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bento-mono text-mono-sm text-light-primary dark:text-dark-primary">
                        PROJECT #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            sideProjects: prev.sideProjects.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove project"
                        className="inline-flex items-center gap-1 text-light-on-surface-variant hover:text-red-500 font-label text-label-sm"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                      <div className="sm:col-span-2">
                        <label htmlFor={`remix-sp-name-${idx}`} className={LABEL_CLASS}>NAME</label>
                        <input
                          id={`remix-sp-name-${idx}`}
                          className={INPUT_CLASS}
                          value={sp.name}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              sideProjects: prev.sideProjects.map((p, i) =>
                                i === idx ? { ...p, name: e.target.value } : p,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label htmlFor={`remix-sp-icon-${idx}`} className={LABEL_CLASS}>ICON STYLE</label>
                        <select
                          id={`remix-sp-icon-${idx}`}
                          className={INPUT_CLASS}
                          value={sp.icon}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              sideProjects: prev.sideProjects.map((p, i) =>
                                i === idx
                                  ? { ...p, icon: e.target.value as SideProject["icon"] }
                                  : p,
                              ),
                            }))
                          }
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor={`remix-sp-desc-${idx}`} className={LABEL_CLASS}>DESCRIPTION</label>
                      <textarea
                        id={`remix-sp-desc-${idx}`}
                        rows={2}
                        className={INPUT_CLASS}
                        value={sp.description}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            sideProjects: prev.sideProjects.map((p, i) =>
                              i === idx ? { ...p, description: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                      <div>
                        <label htmlFor={`remix-sp-tech-${idx}`} className={LABEL_CLASS}>TECH (COMMA SEPARATED)</label>
                        <input
                          id={`remix-sp-tech-${idx}`}
                          className={INPUT_CLASS}
                          value={sp.tech.join(", ")}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              sideProjects: prev.sideProjects.map((p, i) =>
                                i === idx ? { ...p, tech: splitCsv(e.target.value) } : p,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label htmlFor={`remix-sp-gh-${idx}`} className={LABEL_CLASS}>GITHUB REPO URL</label>
                        <input
                          id={`remix-sp-gh-${idx}`}
                          className={INPUT_CLASS}
                          value={sp.github}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              sideProjects: prev.sideProjects.map((p, i) =>
                                i === idx ? { ...p, github: e.target.value } : p,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label htmlFor={`remix-sp-live-${idx}`} className={LABEL_CLASS}>LIVE URL (OPTIONAL)</label>
                        <input
                          id={`remix-sp-live-${idx}`}
                          className={INPUT_CLASS}
                          placeholder="https://..."
                          value={sp.live ?? ""}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              sideProjects: prev.sideProjects.map((p, i) =>
                                i === idx
                                  ? { ...p, live: e.target.value.trim() || undefined }
                                  : p,
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "career" && (
            <div className="flex flex-col gap-gutter-md">
              {/* Experience */}
              <div className={CARD_CLASS}>
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Work Experience
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      patch((prev) => ({
                        ...prev,
                        experience: [
                          ...prev.experience,
                          {
                            company: "Company Name",
                            role: "Software Engineer",
                            period: "2025 — Present",
                            summary: "Built scalable services and user-facing features.",
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    <Plus size={14} /> Add Role
                  </button>
                </div>

                {config.experience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        aria-label={`Experience ${idx + 1} company`}
                        className={INPUT_CLASS}
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, company: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        aria-label={`Experience ${idx + 1} role`}
                        className={INPUT_CLASS}
                        placeholder="Role"
                        value={exp.role}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, role: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <div className="flex items-center gap-2">
                        <input
                          aria-label={`Experience ${idx + 1} period`}
                          className={INPUT_CLASS}
                          placeholder="Period"
                          value={exp.period}
                          onChange={(e) =>
                            patch((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, period: e.target.value } : item,
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patch((prev) => ({
                              ...prev,
                              experience: prev.experience.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove experience"
                          className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <textarea
                      aria-label={`Experience ${idx + 1} summary`}
                      rows={2}
                      className={INPUT_CLASS}
                      value={exp.summary}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item, i) =>
                            i === idx ? { ...item, summary: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Certifications & Hackathons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className={CARD_CLASS}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award size={18} className="text-light-primary dark:text-dark-primary" />
                      <h3 className="font-title text-title-md">Certifications</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        patch((prev) => ({
                          ...prev,
                          certifications: [
                            ...prev.certifications,
                            { name: "New Certification", year: "2026" },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                    >
                      <Plus size={13} /> Add
                    </button>
                  </div>
                  {config.certifications.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        aria-label={`Certification ${idx + 1} name`}
                        className={INPUT_CLASS}
                        value={c.name}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        aria-label={`Certification ${idx + 1} year`}
                        className="w-20 min-h-11 sm:min-h-0 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 font-bento-mono text-mono-sm focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
                        value={c.year}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item, i) =>
                              i === idx ? { ...item, year: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            certifications: prev.certifications.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove certification"
                        className="p-2 text-light-on-surface-variant hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className={CARD_CLASS}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-title-md">Hackathons</h3>
                    <button
                      type="button"
                      onClick={() =>
                        patch((prev) => ({
                          ...prev,
                          hackathons: [
                            ...prev.hackathons,
                            { name: "Hackathon Name", result: "1st Place", year: "2026" },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                    >
                      <Plus size={13} /> Add
                    </button>
                  </div>
                  {config.hackathons.map((h, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        aria-label={`Hackathon ${idx + 1} name`}
                        className={`col-span-6 ${INPUT_CLASS}`}
                        value={h.name}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            hackathons: prev.hackathons.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        aria-label={`Hackathon ${idx + 1} result`}
                        className={`col-span-3 ${INPUT_CLASS}`}
                        value={h.result}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            hackathons: prev.hackathons.map((item, i) =>
                              i === idx ? { ...item, result: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        aria-label={`Hackathon ${idx + 1} year`}
                        className={`col-span-2 ${INPUT_CLASS}`}
                        value={h.year}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            hackathons: prev.hackathons.map((item, i) =>
                              i === idx ? { ...item, year: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patch((prev) => ({
                            ...prev,
                            hackathons: prev.hackathons.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="Remove hackathon"
                        className="col-span-1 flex justify-center text-light-on-surface-variant hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div className={CARD_CLASS}>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Education
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <div className="sm:col-span-2">
                    <label htmlFor="remix-edu-degree" className={LABEL_CLASS}>DEGREE</label>
                    <input
                      id="remix-edu-degree"
                      className={INPUT_CLASS}
                      value={config.education.degree}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          education: { ...prev.education, degree: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="remix-edu-college" className={LABEL_CLASS}>COLLEGE / SCHOOL</label>
                    <input
                      id="remix-edu-college"
                      className={INPUT_CLASS}
                      value={config.education.college}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          education: { ...prev.education, college: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="remix-edu-university" className={LABEL_CLASS}>UNIVERSITY / LOCATION</label>
                    <input
                      id="remix-edu-university"
                      className={INPUT_CLASS}
                      value={config.education.university}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          education: { ...prev.education, university: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="remix-edu-years" className={LABEL_CLASS}>YEARS</label>
                    <input
                      id="remix-edu-years"
                      className={INPUT_CLASS}
                      value={config.education.year}
                      onChange={(e) =>
                        patch((prev) => ({
                          ...prev,
                          education: { ...prev.education, year: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="remix-edu-cgpa" className={LABEL_CLASS}>CGPA / GPA</label>
                      <input
                        id="remix-edu-cgpa"
                        className={INPUT_CLASS}
                        value={config.education.cgpa}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            education: { ...prev.education, cgpa: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor="remix-edu-grades" className={LABEL_CLASS}>SCHOOLING / NOTES</label>
                      <input
                        id="remix-edu-grades"
                        className={INPUT_CLASS}
                        value={config.education.grades}
                        onChange={(e) =>
                          patch((prev) => ({
                            ...prev,
                            education: { ...prev.education, grades: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "export" && (
            <div className="flex flex-col gap-gutter-md">
              {/* Export Controls Card */}
              <div className={CARD_CLASS}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div>
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      Build &amp; Export Your Own Portfolio
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Download a drop-in ZIP containing all TypeScript data files, 3D JSON payloads,
                      your default landing world, and setup instructions.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 shrink-0"
                  >
                    <Download size={16} />
                    <span>Download Drop-In ZIP</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <label htmlFor="remix-default-landing" className={LABEL_CLASS}>DEFAULT LANDING WORLD ON DEPLOY</label>
                    <select
                      id="remix-default-landing"
                      className={INPUT_CLASS}
                      value={defaultLanding}
                      onChange={(e) => setDefaultLanding(e.target.value as LandingThemeChoice)}
                    >
                      <option value="hub">All-15 Worlds Hub Selector (Default)</option>
                      {worlds.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.title} ({w.tag}) — ?theme={w.id}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadJsonPreset}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface font-label text-label-sm hover:border-light-primary"
                      >
                        <Download size={14} /> Export JSON Preset
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface font-label text-label-sm hover:border-light-primary"
                      >
                        <Upload size={14} /> Import JSON Preset
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        aria-label="Import JSON preset file"
                        className="hidden"
                        onChange={(e) => {
                          handleImportJson(e.target.files?.[0])
                          e.target.value = ""
                        }}
                      />
                    </div>
                    {importError && (
                      <span className="mt-1 font-bento-mono text-mono-sm text-red-500">
                        {importError}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Code Inspector */}
              <div className={CARD_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Generated Files ({exportFiles.length})
                    </h3>
                    <p className="font-bento-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeFile.path} — {activeFile.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText(activeFile.path, activeFile.content)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-light-primary"
                  >
                    {copiedId === activeFile.path ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedId === activeFile.path ? "Copied" : "Copy File"}</span>
                  </button>
                </div>

                {/* File Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {exportFiles.map((file, idx) => (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedFileIndex(idx)}
                      className={
                        selectedFileIndex === idx
                          ? "px-2.5 py-1 rounded bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-bento-mono text-[12px]"
                          : "px-2.5 py-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-bento-mono text-[12px] hover:border-light-primary"
                      }
                    >
                      {file.path.replace(/^src\//, "")}
                    </button>
                  ))}
                </div>

                <pre className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-4 overflow-x-auto max-h-[460px] font-bento-mono text-[12px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  <code>{activeFile.content}</code>
                </pre>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
