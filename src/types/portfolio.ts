export interface ProjectItem {
  name: string
  description: string
  tech: string[]
  link: string
  image: string
}

export interface ExperienceItem {
  company: string
  role: string
  period: string
  summary: string
}

export interface AchievementData {
  headline: string
  summary: string
  metrics: { label: string; value: string }[]
}

export interface EducationItem {
  institution: string
  degree: string
  period: string
  details: string
}

export interface CertificationItem {
  name: string
  issuer: string
  year: string
}

export interface TestimonialItem {
  quote: string
  author: string
  role: string
}

export interface PortfolioData {
  name: string
  title: string
  about: string
  skills: string[]
  projects: ProjectItem[]
  experience: ExperienceItem[]
  achievement: AchievementData
  sideProjects: ProjectItem[]
  workflow: string[]
  education: EducationItem[]
  funFacts: string[]
  certifications: CertificationItem[]
  testimonials: TestimonialItem[]
  contact: {
    email: string
    linkedin: string
    github: string
  }
}
