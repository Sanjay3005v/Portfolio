export interface SkillGroup {
  label: string
  title: string
  comment: string
  items: string[]
}

export interface ProjectDiff {
  label: string
  detail: string
}

export interface FlagshipProject {
  name: string
  tag: string
  role: string
  tech: string[]
  tools: string[]
  description: string
  github: string
  diffs: ProjectDiff[]
}

export interface SideProjectItem {
  name: string
  icon: "mindset" | "rag" | "bank" | "chat" | "gift" | "audio" | "map"
  description: string
  tech: string[]
  github: string
  live?: string
}

export interface ExperienceItem {
  company: string
  role: string
  period: string
  summary: string
}

export interface HackathonItem {
  name: string
  result: string
  year: string
}

export interface CertificationItem {
  name: string
  year: string
}

export interface EducationData {
  degree: string
  college: string
  university: string
  year: string
  cgpa: string
  grades: string
}

export interface PortfolioData {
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
  skillGroups: SkillGroup[]
  project: FlagshipProject
  sideProjects: SideProjectItem[]
  experience: ExperienceItem[]
  certifications: CertificationItem[]
  hackathons: HackathonItem[]
  education: EducationData
  links: {
    linkedin: string
    github: string
    leetcode: string
    email: string
    phone: string
  }
}
