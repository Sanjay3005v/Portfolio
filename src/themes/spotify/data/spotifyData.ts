import { profile, highlights, achievements, trainings, activities } from "../../../data/profile"
import { project } from "../../../data/project"
import { sideProjects } from "../../../data/sideProjects"
import { experience, certifications, hackathons, education } from "../../../data/experience"
import { skillGroups } from "../../../data/skills"

export type CoverVariant =
  | "liked"
  | "wrapped"
  | "pet"
  | "dotnet"
  | "angular"
  | "mindset"
  | "rag"
  | "bank"
  | "chat"
  | "gift"
  | "audio"
  | "map"
  | "hexaware"
  | "hackathon"
  | "anthropic"
  | "oracle"
  | "azure"
  | "cert"
  | "edu"
  | "train"
  | "skill"
  | "languages"
  | "database"
  | "cloud"
  | "api_tools"
  | "frontend"
  | "ai_skills"
  | "soft_skills"

export interface SpotifyTrack {
  id: string
  title: string
  artist: string
  album: string
  albumId: string
  duration: string
  durationSec: number
  plays: string
  accentColor: string
  coverVariant: CoverVariant
  coverLabel: string
  description: string
  tech: string[]
  github?: string
  live?: string
  categoryIds: string[]
}

export interface SpotifyCollection {
  id: string
  type: "Album" | "Playlist" | "Artist" | "Podcast"
  title: string
  subtitle: string
  description: string
  creator: string
  year: string
  accentColor: string
  coverVariant: CoverVariant
  coverLabel: string
  isArtistCircle?: boolean
  trackIds: string[]
  github?: string
  live?: string
}

export interface SpotifyCategory {
  id: string
  title: string
  color: string
  coverVariant: CoverVariant
  coverLabel: string
}

function buildFlagshipTracks(): SpotifyTrack[] {
  return project.diffs.map((diff, idx) => {
    const variants: CoverVariant[] = ["pet", "dotnet", "pet", "database", "angular", "dotnet", "pet"]
    const labels = ["ARCH", ".NET 10", "PRICING", "SQLITE", "ANGULAR", "JWT AUTH", "NUNIT 21"]
    return {
      id: `pet-${idx + 1}`,
      title: diff.label,
      artist: `${project.name} • ${project.role}`,
      album: project.name,
      albumId: "pet-insurance",
      duration: ["3:18", "3:45", "4:12", "3:30", "3:54", "3:22", "2:58"][idx] ?? "3:30",
      durationSec: [198, 225, 252, 210, 234, 202, 178][idx] ?? 210,
      plays: idx === 6 ? "Featured Module" : `Module 0${idx + 1}`,
      accentColor: "#1e3a5f",
      coverVariant: variants[idx] ?? "pet",
      coverLabel: labels[idx] ?? "BUILD",
      description: diff.detail,
      tech: project.tech.slice(0, 5),
      github: profile.links.github,
      categoryIds: ["dotnet", "frontend", "databases"],
    }
  })
}

function buildSideProjectTracks(): SpotifyTrack[] {
  return sideProjects.map((sp, idx) => {
    const colors = ["#6d28d9", "#0f766e", "#1d4ed8", "#be185d", "#b45309", "#15803d", "#0284c7"]
    const durations = [
      { str: "3:48", sec: 228 },
      { str: "4:15", sec: 255 },
      { str: "3:36", sec: 216 },
      { str: "3:12", sec: 192 },
      { str: "2:54", sec: 174 },
      { str: "3:41", sec: 221 },
      { str: "3:26", sec: 206 },
    ]
    const catMap: Record<string, string[]> = {
      mindset: ["frontend", "ai"],
      rag: ["ai", "databases"],
      bank: ["dotnet", "frontend", "databases"],
      chat: ["frontend", "realtime"],
      gift: ["frontend"],
      audio: ["realtime"],
      map: ["frontend"],
    }
    return {
      id: `sp-${sp.icon}`,
      title: sp.name,
      artist: sp.tech.join(" • "),
      album: "Shipped Side Projects",
      albumId: "side-projects",
      duration: durations[idx]?.str ?? "3:30",
      durationSec: durations[idx]?.sec ?? 210,
      plays: sp.live ? "Live App" : "GitHub Repo",
      accentColor: colors[idx % colors.length],
      coverVariant: sp.icon,
      coverLabel: sp.name.split(" ")[0]?.toUpperCase() || "PROJECT",
      description: sp.description,
      tech: sp.tech,
      github: sp.github,
      live: sp.live,
      categoryIds: catMap[sp.icon] ?? ["frontend"],
    }
  })
}

function buildSkillTracks(): SpotifyTrack[] {
  return skillGroups.map((sg, idx) => {
    const colors = ["#0e7490", "#047857", "#1d4ed8", "#7e22ce", "#be123c", "#4338ca", "#b45309"]
    const catMap: Record<string, string[]> = {
      languages: ["dotnet"],
      database: ["databases"],
      cloud: ["cloud"],
      api_tools: ["dotnet"],
      frontend: ["frontend"],
      ai_skills: ["ai"],
      soft_skills: ["hackathons"],
    }
    const skillVariantMap: Record<string, CoverVariant> = {
      languages: "languages",
      database: "database",
      cloud: "cloud",
      api_tools: "api_tools",
      frontend: "frontend",
      ai_skills: "ai_skills",
      soft_skills: "soft_skills",
    }
    return {
      id: `skill-${sg.label}`,
      title: sg.items.join(" · "),
      artist: `${sg.label.replace("_", " ").toUpperCase()} ${sg.comment}`,
      album: "Core Tech Stack",
      albumId: "tech-stack",
      duration: `0${sg.items.length}:00`,
      durationSec: 180 + idx * 15,
      plays: `${sg.items.length} skills`,
      accentColor: colors[idx % colors.length],
      coverVariant: skillVariantMap[sg.label] ?? "skill",
      coverLabel: sg.label.slice(0, 4).toUpperCase(),
      description: `${sg.comment} — Core proficiency in ${sg.items.join(", ")}.`,
      tech: sg.items,
      categoryIds: catMap[sg.label] ?? ["dotnet"],
    }
  })
}

function buildCareerTracks(): SpotifyTrack[] {
  const firstOrg = experience[0]?.company ?? "Experience"
  return [
    ...experience.map((exp, idx) => ({
      id: `exp-${idx}`,
      title: `${exp.role} @ ${exp.company}`,
      artist: exp.period,
      album: `${firstOrg} Experience`,
      albumId: "hexaware-career",
      duration: "4:00",
      durationSec: 240,
      plays: "Role",
      accentColor: "#0f766e",
      coverVariant: "hexaware" as CoverVariant,
      coverLabel: exp.company.split(" ")[0]?.slice(0, 8).toUpperCase() || "CAREER",
      description: exp.summary,
      tech: skillGroups.slice(0, 4).flatMap((g) => g.items.slice(0, 2)),
      categoryIds: ["dotnet", "ai", "frontend"],
    })),
    ...hackathons.map((h, idx) => ({
      id: `hack-${idx}`,
      title: `${h.name} (${h.year})`,
      artist: `${profile.name} • ${h.result}`,
      album: `${firstOrg} Experience`,
      albumId: "hexaware-career",
      duration: "2:45",
      durationSec: 165,
      plays: h.result,
      accentColor: "#b45309",
      coverVariant: "hackathon" as CoverVariant,
      coverLabel: "WINNER",
      description: `Achieved ${h.result} in ${h.name} (${h.year}), shipping full-stack & AI solutions under competition pressure.`,
      tech: ["Hackathon", h.year, h.result],
      categoryIds: ["hackathons", "ai"],
    })),
  ]
}

function buildCredentialTracks(): SpotifyTrack[] {
  return [
    ...certifications.map((c, idx) => {
      const lower = c.name.toLowerCase()
      const variant: CoverVariant = lower.includes("anthropic")
        ? "anthropic"
        : lower.includes("oracle")
          ? "oracle"
          : lower.includes("azure")
            ? "azure"
            : "cert"
      const accent =
        variant === "anthropic"
          ? "#d97757"
          : variant === "oracle"
            ? "#c74634"
            : variant === "azure"
              ? "#0078d4"
              : "#477d95"
      const label =
        variant === "anthropic"
          ? "ANTHROPIC"
          : variant === "oracle"
            ? "ORACLE AI"
            : variant === "azure"
              ? "AZURE 900"
              : "CERTIFIED"
      return {
        id: `cert-${idx}`,
        title: c.name,
        artist: `Verified Certification • ${c.year}`,
        album: "Credentials & Education",
        albumId: "certs-edu",
        duration: "2:30",
        durationSec: 150,
        plays: c.year,
        accentColor: accent,
        coverVariant: variant,
        coverLabel: label,
        description: `${c.name} — earned in ${c.year}.`,
        tech: ["Certification", c.year],
        categoryIds: ["certs", "ai", "cloud"],
      }
    }),
    {
      id: "edu-be",
      title: education.degree,
      artist: `${education.college} • ${education.university}`,
      album: "Credentials & Education",
      albumId: "certs-edu",
      duration: "4:00",
      durationSec: 240,
      plays: education.cgpa,
      accentColor: "#1e3264",
      coverVariant: "edu",
      coverLabel: education.cgpa.slice(0, 8).toUpperCase(),
      description: `${education.degree} (${education.year}) — ${education.cgpa}. Schooling: ${education.grades}.`,
      tech: [education.cgpa, education.year, education.university],
      categoryIds: ["certs"],
    },
    ...trainings.map((t, idx) => ({
      id: `train-${idx}`,
      title: t,
      artist: "Technical Training & Bootcamp",
      album: "Credentials & Education",
      albumId: "certs-edu",
      duration: "2:15",
      durationSec: 135,
      plays: "Completed",
      accentColor: "#334155",
      coverVariant: "train" as CoverVariant,
      coverLabel: "TRAINING",
      description: t,
      tech: ["Training"],
      categoryIds: ["certs", "dotnet"],
    })),
  ]
}

function buildHighlightTracks(): SpotifyTrack[] {
  return highlights.map((h, idx) => ({
    id: `hl-${idx}`,
    title: h,
    artist: `${profile.name} • ${profile.title}`,
    album: "Liked Highlights",
    albumId: "liked-highlights",
    duration: "2:20",
    durationSec: 140,
    plays: idx < 3 ? achievements[idx]?.value ?? "Verified" : "Highlight",
    accentColor: "#5038a0",
    coverVariant: "liked",
    coverLabel: "LIKED",
    description: h,
    tech: ["Portfolio Highlight"],
    categoryIds: ["dotnet", "ai"],
  }))
}

export const ALL_TRACKS: SpotifyTrack[] = []
export const SPOTIFY_COLLECTIONS: SpotifyCollection[] = []

export function refreshSpotifyData() {
  const flagshipTracks = buildFlagshipTracks()
  const sideProjectTracks = buildSideProjectTracks()
  const skillTracks = buildSkillTracks()
  const careerTracks = buildCareerTracks()
  const credentialTracks = buildCredentialTracks()
  const highlightTracks = buildHighlightTracks()

  const firstName = profile.name.split(" ")[0] || profile.name
  const primaryExp = experience[0]

  ALL_TRACKS.splice(
    0,
    ALL_TRACKS.length,
    ...sideProjectTracks,
    ...flagshipTracks,
    ...careerTracks,
    ...skillTracks,
    ...credentialTracks,
    ...highlightTracks,
  )

  SPOTIFY_COLLECTIONS.splice(
    0,
    SPOTIFY_COLLECTIONS.length,
    {
      id: "liked-highlights",
      type: "Playlist",
      title: "Liked Highlights",
      subtitle: `Playlist • ${highlights.length} highlights`,
      description: profile.synopsis,
      creator: profile.name,
      year: "2026",
      accentColor: "#5038a0",
      coverVariant: "liked",
      coverLabel: "LIKED",
      trackIds: highlightTracks.map((t) => t.id),
    },
    {
      id: "wrapped-2026",
      type: "Playlist",
      title: "Your Top Builds 2026",
      subtitle: `Playlist • Made for ${firstName}`,
      description: `2026 Wrapped — Top full-stack builds, ${hackathons.length}× Hackathon highlights, and ${project.name}.`,
      creator: "Spotify Wrapped",
      year: "2026",
      accentColor: "#6d28d9",
      coverVariant: "wrapped",
      coverLabel: "2026 WRAPPED",
      trackIds: [
        flagshipTracks[0]?.id,
        sideProjectTracks[1]?.id,
        sideProjectTracks[0]?.id,
        careerTracks.find((t) => t.id.startsWith("hack-"))?.id,
        credentialTracks[0]?.id,
        sideProjectTracks[2]?.id,
        sideProjectTracks[3]?.id,
      ].filter((id): id is string => Boolean(id)),
      github: profile.links.github,
    },
    {
      id: "pet-insurance",
      type: "Album",
      title: project.name,
      subtitle: `Album • ${project.tech.slice(0, 2).join(" & ") || project.role}`,
      description: project.description,
      creator: profile.name,
      year: "2026",
      accentColor: "#1e3a5f",
      coverVariant: "pet",
      coverLabel: project.name.split(" ")[0]?.toUpperCase() || "FLAGSHIP",
      trackIds: flagshipTracks.map((t) => t.id),
      github: profile.links.github,
    },
    {
      id: "side-projects",
      type: "Playlist",
      title: "Shipped Side Projects",
      subtitle: `Playlist • ${sideProjects.length} builds`,
      description: "Production web apps, AI systems, full-stack builds, and shipped experiments.",
      creator: profile.name,
      year: "2025–2026",
      accentColor: "#0f766e",
      coverVariant: "rag",
      coverLabel: "BUILDS",
      trackIds: sideProjectTracks.map((t) => t.id),
      github: profile.links.github,
    },
    {
      id: "tech-stack",
      type: "Artist",
      title: "Core Tech Stack",
      subtitle: `Artist • ${skillGroups.length} domains`,
      description: profile.tagline,
      creator: profile.name,
      year: "2026",
      accentColor: "#0e7490",
      coverVariant: "skill",
      coverLabel: "STACK",
      isArtistCircle: true,
      trackIds: skillTracks.map((t) => t.id),
    },
    {
      id: "hexaware-career",
      type: "Artist",
      title: primaryExp ? `${primaryExp.company} & Hackathons` : "Career & Hackathons",
      subtitle: `Artist • ${primaryExp?.role ?? profile.title}`,
      description: primaryExp?.summary ?? profile.tagline,
      creator: primaryExp?.company ?? profile.name,
      year: primaryExp?.period ?? "2025–2026",
      accentColor: "#148a08",
      coverVariant: "hexaware",
      coverLabel: primaryExp?.company.split(" ")[0]?.slice(0, 8).toUpperCase() || "CAREER",
      isArtistCircle: true,
      trackIds: careerTracks.map((t) => t.id),
    },
    {
      id: "certs-edu",
      type: "Podcast",
      title: "Credentials & Education",
      subtitle: "Album • Certs, Degree & Trainings",
      description: `${certifications.length} certifications, ${education.degree} (${education.cgpa}), and technical trainings.`,
      creator: profile.name,
      year: education.year,
      accentColor: "#477d95",
      coverVariant: "cert",
      coverLabel: "CERTS",
      trackIds: credentialTracks.map((t) => t.id),
    },
  )
}

refreshSpotifyData()

export const SPOTIFY_CATEGORIES: SpotifyCategory[] = [
  { id: "dotnet", title: ".NET & Backend", color: "#dc148c", coverVariant: "dotnet", coverLabel: ".NET 10" },
  { id: "ai", title: "AI & RAG Systems", color: "#1e3264", coverVariant: "anthropic", coverLabel: "AI / RAG" },
  { id: "frontend", title: "React & Angular", color: "#8d67ab", coverVariant: "frontend", coverLabel: "SPA" },
  { id: "databases", title: "Databases & SQL", color: "#148a08", coverVariant: "database", coverLabel: "SQL" },
  { id: "cloud", title: "Cloud & Azure", color: "#bc5900", coverVariant: "azure", coverLabel: "AZURE" },
  { id: "hackathons", title: "Hackathons", color: "#e13300", coverVariant: "hackathon", coverLabel: "1ST" },
  { id: "certs", title: "Certifications", color: "#477d95", coverVariant: "oracle", coverLabel: "CERT" },
  { id: "realtime", title: "Realtime & Android", color: "#0d73ec", coverVariant: "audio", coverLabel: "SYNC" },
]

export const SPOTIFY_STATS = {
  profile,
  achievements,
  activities,
  education,
  certifications,
  hackathons,
  sideProjects,
  skillGroups,
  flagship: project,
}
