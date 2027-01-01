import { useSyncExternalStore } from "react"
import {
  achievements as liveAchievements,
  activities as liveActivities,
  highlights as liveHighlights,
  profile as liveProfile,
  softSkills as liveSoftSkills,
  trainings as liveTrainings,
} from "./profile"
import {
  certifications as liveCertifications,
  education as liveEducation,
  experience as liveExperience,
  hackathons as liveHackathons,
} from "./experience"
import { project as liveProject } from "./project"
import { sideProjects as liveSideProjects, type SideProject } from "./sideProjects"
import { skillGroups as liveSkillGroups, type SkillGroup } from "./skills"

export type LandingThemeChoice =
  | "hub"
  | "git"
  | "space"
  | "arcade"
  | "os"
  | "neural"
  | "metro"
  | "cyber"
  | "news"
  | "yggdrasil"
  | "blackhole"
  | "zodiac"
  | "ben10"
  | "gauntlet"
  | "formflux"
  | "spotify"

export interface EditableSkillGroup extends SkillGroup {
  title?: string
}

export interface EditableProject {
  name: string
  tag: string
  role: string
  tech: string[]
  tools: string[]
  github?: string
  description: string
  diffs: { label: string; detail: string }[]
}

export interface PortfolioConfig {
  profile: {
    name: string
    title: string
    tagline: string
    synopsis: string
    links: {
      linkedin: string
      github: string
      leetcode: string
      email: string
      phone: string
    }
    githubUsername: string
    leetcodeUsername: string
  }
  highlights: string[]
  achievements: { label: string; value: string }[]
  softSkills: string[]
  trainings: string[]
  activities: string[]
  skillGroups: EditableSkillGroup[]
  project: EditableProject
  sideProjects: SideProject[]
  experience: { company: string; role: string; period: string; summary: string }[]
  certifications: { name: string; year: string }[]
  hackathons: { name: string; result: string; year: string }[]
  education: {
    degree: string
    college: string
    university: string
    year: string
    cgpa: string
    grades: string
  }
}

export interface JsonPortfolioData {
  name: string
  title: string
  tagline: string
  synopsis: string
  githubUsername: string
  leetcodeUsername: string
  highlights: string[]
  achievements: { label: string; value: string }[]
  trainings: string[]
  activities: string[]
  skillGroups: { label: string; title: string; comment: string; items: string[] }[]
  project: {
    name: string
    tag: string
    role: string
    tech: string[]
    tools: string[]
    description: string
    github: string
    diffs: { label: string; detail: string }[]
  }
  sideProjects: SideProject[]
  experience: { company: string; role: string; period: string; summary: string }[]
  certifications: { name: string; year: string }[]
  hackathons: { name: string; result: string; year: string }[]
  education: {
    degree: string
    college: string
    university: string
    year: string
    cgpa: string
    grades: string
  }
  links: {
    linkedin: string
    github: string
    leetcode: string
    email: string
    phone: string
  }
}

const STORAGE_KEY = "sanjay-portfolio-remix-v1"
const SKILL_TITLES: Record<string, string> = {
  languages: "Languages",
  database: "Databases",
  cloud: "Cloud",
  api_tools: "APIs & Backend",
  frontend: "Frontend",
  ai_skills: "AI & LLM Systems",
  soft_skills: "Leadership",
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T
}

function formatSkillTitle(label: string): string {
  if (SKILL_TITLES[label]) return SKILL_TITLES[label]
  return label
    .split(/[_-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

export const DEFAULT_PORTFOLIO_CONFIG: PortfolioConfig = deepClone({
  profile: liveProfile,
  highlights: liveHighlights,
  achievements: liveAchievements,
  softSkills: liveSoftSkills,
  trainings: liveTrainings,
  activities: liveActivities,
  skillGroups: liveSkillGroups.map((g) => ({
    ...g,
    title: formatSkillTitle(g.label),
  })),
  project: {
    ...liveProject,
    github: liveProfile.links.github,
  },
  sideProjects: liveSideProjects,
  experience: liveExperience,
  certifications: liveCertifications,
  hackathons: liveHackathons,
  education: liveEducation,
})

function configToJsonPortfolio(cfg: PortfolioConfig): JsonPortfolioData {
  return {
    name: cfg.profile.name,
    title: cfg.profile.title,
    tagline: cfg.profile.tagline,
    synopsis: cfg.profile.synopsis,
    githubUsername: cfg.profile.githubUsername,
    leetcodeUsername: cfg.profile.leetcodeUsername,
    highlights: deepClone(cfg.highlights),
    achievements: deepClone(cfg.achievements),
    trainings: deepClone(cfg.trainings),
    activities: deepClone(cfg.activities),
    skillGroups: cfg.skillGroups.map((g) => ({
      label: g.label,
      title: g.title || formatSkillTitle(g.label),
      comment: g.comment,
      items: [...g.items],
    })),
    project: {
      name: cfg.project.name,
      tag: cfg.project.tag,
      role: cfg.project.role,
      tech: [...cfg.project.tech],
      tools: [...cfg.project.tools],
      description: cfg.project.description,
      github: cfg.project.github || cfg.profile.links.github,
      diffs: deepClone(cfg.project.diffs),
    },
    sideProjects: deepClone(cfg.sideProjects),
    experience: deepClone(cfg.experience),
    certifications: deepClone(cfg.certifications),
    hackathons: deepClone(cfg.hackathons),
    education: deepClone(cfg.education),
    links: deepClone(cfg.profile.links),
  }
}

export const liveJsonPortfolioData: JsonPortfolioData = configToJsonPortfolio(
  DEFAULT_PORTFOLIO_CONFIG,
)

function replaceArray<T>(target: T[], next: T[]) {
  target.splice(0, target.length, ...deepClone(next))
}

function applyToLiveModules(cfg: PortfolioConfig) {
  Object.assign(liveProfile, {
    name: cfg.profile.name,
    title: cfg.profile.title,
    tagline: cfg.profile.tagline,
    synopsis: cfg.profile.synopsis,
    githubUsername: cfg.profile.githubUsername,
    leetcodeUsername: cfg.profile.leetcodeUsername,
    links: { ...cfg.profile.links },
  })
  replaceArray(liveHighlights, cfg.highlights)
  replaceArray(liveAchievements, cfg.achievements)
  replaceArray(liveSoftSkills, cfg.softSkills)
  replaceArray(liveTrainings, cfg.trainings)
  replaceArray(liveActivities, cfg.activities)

  replaceArray(
    liveSkillGroups,
    cfg.skillGroups.map((g) => ({
      label: g.label,
      comment: g.comment,
      items: [...g.items],
    })),
  )

  Object.assign(liveProject, {
    name: cfg.project.name,
    tag: cfg.project.tag,
    role: cfg.project.role,
    tech: [...cfg.project.tech],
    tools: [...cfg.project.tools],
    description: cfg.project.description,
    diffs: deepClone(cfg.project.diffs),
  })

  replaceArray(liveSideProjects, cfg.sideProjects)
  replaceArray(liveExperience, cfg.experience)
  replaceArray(liveCertifications, cfg.certifications)
  replaceArray(liveHackathons, cfg.hackathons)
  Object.assign(liveEducation, cfg.education)

  const jsonNext = configToJsonPortfolio(cfg)
  Object.assign(liveJsonPortfolioData, jsonNext)
}

export function encodeRemixParam(cfg: PortfolioConfig): string {
  const json = JSON.stringify(cfg)
  const bytes = new TextEncoder().encode(json)
  let bin = ""
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i])
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function decodeRemixParam(encoded: string): Partial<PortfolioConfig> | null {
  try {
    let b64 = encoded.replace(/-/g, "+").replace(/_/g, "/")
    while (b64.length % 4) b64 += "="
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const json = new TextDecoder().decode(bytes)
    return JSON.parse(json) as Partial<PortfolioConfig>
  } catch {
    return null
  }
}

function mergeWithDefaults(partial: Partial<PortfolioConfig> | null): PortfolioConfig {
  const base = deepClone(DEFAULT_PORTFOLIO_CONFIG)
  if (!partial || typeof partial !== "object") return base
  return {
    profile: {
      ...base.profile,
      ...(partial.profile ?? {}),
      links: {
        ...base.profile.links,
        ...(partial.profile?.links ?? {}),
      },
    },
    highlights: Array.isArray(partial.highlights) ? partial.highlights : base.highlights,
    achievements: Array.isArray(partial.achievements) ? partial.achievements : base.achievements,
    softSkills: Array.isArray(partial.softSkills) ? partial.softSkills : base.softSkills,
    trainings: Array.isArray(partial.trainings) ? partial.trainings : base.trainings,
    activities: Array.isArray(partial.activities) ? partial.activities : base.activities,
    skillGroups: Array.isArray(partial.skillGroups) ? partial.skillGroups : base.skillGroups,
    project: partial.project ? { ...base.project, ...partial.project } : base.project,
    sideProjects: Array.isArray(partial.sideProjects) ? partial.sideProjects : base.sideProjects,
    experience: Array.isArray(partial.experience) ? partial.experience : base.experience,
    certifications: Array.isArray(partial.certifications)
      ? partial.certifications
      : base.certifications,
    hackathons: Array.isArray(partial.hackathons) ? partial.hackathons : base.hackathons,
    education: partial.education ? { ...base.education, ...partial.education } : base.education,
  }
}

function loadInitialConfig(): { config: PortfolioConfig; customized: boolean } {
  if (typeof window === "undefined") {
    return { config: deepClone(DEFAULT_PORTFOLIO_CONFIG), customized: false }
  }
  try {
    const urlRemix = new URLSearchParams(window.location.search).get("remix")
    if (urlRemix) {
      const parsed = decodeRemixParam(urlRemix)
      if (parsed) {
        const merged = mergeWithDefaults(parsed)
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
        return { config: merged, customized: true }
      }
    }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PortfolioConfig>
      return { config: mergeWithDefaults(parsed), customized: true }
    }
  } catch {
    // Ignore storage/URL parsing errors
  }
  return { config: deepClone(DEFAULT_PORTFOLIO_CONFIG), customized: false }
}

const initial = loadInitialConfig()
let currentConfig: PortfolioConfig = initial.config
let customizedFlag: boolean = initial.customized
let revision = 0
const listeners = new Set<() => void>()

if (customizedFlag) {
  applyToLiveModules(currentConfig)
}

function notify() {
  revision += 1
  for (const fn of listeners) fn()
}

export function getPortfolioConfig(): PortfolioConfig {
  return currentConfig
}

export function getPortfolioRevision(): number {
  return revision
}

export function isPortfolioCustomized(): boolean {
  return customizedFlag
}

export function updatePortfolioConfig(next: PortfolioConfig): void {
  currentConfig = mergeWithDefaults(next)
  customizedFlag =
    JSON.stringify(currentConfig) !== JSON.stringify(DEFAULT_PORTFOLIO_CONFIG)
  applyToLiveModules(currentConfig)
  if (typeof window !== "undefined") {
    try {
      if (customizedFlag) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentConfig))
      } else {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota errors
    }
  }
  notify()
}

export function resetPortfolioConfig(): void {
  currentConfig = deepClone(DEFAULT_PORTFOLIO_CONFIG)
  customizedFlag = false
  applyToLiveModules(currentConfig)
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
      const url = new URL(window.location.href)
      if (url.searchParams.has("remix")) {
        url.searchParams.delete("remix")
        window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`)
      }
    } catch {
      // Ignore
    }
  }
  notify()
}

export function getJsonPortfolioSnapshot(cfg?: PortfolioConfig): JsonPortfolioData {
  return configToJsonPortfolio(cfg ?? currentConfig)
}

export function usePortfolioConfig(): {
  config: PortfolioConfig
  customized: boolean
  revision: number
} {
  const rev = useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => revision,
    () => 0,
  )
  return {
    config: currentConfig,
    customized: customizedFlag,
    revision: rev,
  }
}
