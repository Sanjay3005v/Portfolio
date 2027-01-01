export type OsAppId =
  | "about"
  | "skills"
  | "flagship"
  | "projects"
  | "career"
  | "awards"
  | "monitor"
  | "contact"
  | "terminal"

export type OsAppMeta = {
  id: OsAppId
  title: string
  label: string
  accent: string
  defaultPos: { x: number; y: number }
  defaultSize: { w: number; h: number }
}

export const OS_APPS: OsAppMeta[] = [
  {
    id: "about",
    title: "About.md",
    label: "About",
    accent: "#38bdf8",
    defaultPos: { x: 230, y: 24 },
    defaultSize: { w: 500, h: 430 },
  },
  {
    id: "skills",
    title: "Skills.sys",
    label: "Skills",
    accent: "#a78bfa",
    defaultPos: { x: 265, y: 60 },
    defaultSize: { w: 520, h: 440 },
  },
  {
    id: "flagship",
    title: "PetInsure.app",
    label: "Flagship",
    accent: "#2dd4bf",
    defaultPos: { x: 460, y: 68 },
    defaultSize: { w: 540, h: 460 },
  },
  {
    id: "projects",
    title: "Projects/",
    label: "Projects",
    accent: "#fbbf24",
    defaultPos: { x: 220, y: 76 },
    defaultSize: { w: 560, h: 460 },
  },
  {
    id: "career",
    title: "Career.log",
    label: "Career",
    accent: "#60a5fa",
    defaultPos: { x: 280, y: 52 },
    defaultSize: { w: 520, h: 450 },
  },
  {
    id: "awards",
    title: "Awards.db",
    label: "Awards",
    accent: "#f472b6",
    defaultPos: { x: 340, y: 68 },
    defaultSize: { w: 500, h: 430 },
  },
  {
    id: "monitor",
    title: "Activity Monitor",
    label: "Monitor",
    accent: "#34d399",
    defaultPos: { x: 400, y: 44 },
    defaultSize: { w: 540, h: 460 },
  },
  {
    id: "contact",
    title: "Contact.sh",
    label: "Contact",
    accent: "#fb7185",
    defaultPos: { x: 460, y: 80 },
    defaultSize: { w: 460, h: 380 },
  },
  {
    id: "terminal",
    title: "Terminal.zsh",
    label: "Terminal",
    accent: "#4ade80",
    defaultPos: { x: 240, y: 120 },
    defaultSize: { w: 500, h: 340 },
  },
]

export function getAppMeta(id: OsAppId): OsAppMeta {
  return OS_APPS.find((a) => a.id === id) ?? OS_APPS[0]
}
