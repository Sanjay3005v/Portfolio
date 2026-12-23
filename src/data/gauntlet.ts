export type StoneId = "mind" | "power" | "space" | "reality" | "time" | "soul"

export interface InfinityStoneSpec {
  id: StoneId
  order: number
  name: string
  subtitle: string
  chapterTitle: string
  chapterSummary: string
  socketLabel: string
  color: string
  glowColor: string
  pitchHz: number
  sections: [string, string]
}

export const INFINITY_STONES: InfinityStoneSpec[] = [
  {
    id: "mind",
    order: 1,
    name: "Mind Stone",
    subtitle: "Intellect & AI Systems",
    chapterTitle: "Profile & AI Intelligence",
    chapterSummary: "About Me · Frontend & AI · Maverick Mindset & Enterprise RAG",
    socketLabel: "Center Crest",
    color: "#facc15",
    glowColor: "#fde047",
    pitchHz: 587.33,
    sections: ["About Me", "Frontend & AI"],
  },
  {
    id: "power",
    order: 2,
    name: "Power Stone",
    subtitle: "Core Engineering",
    chapterTitle: "Backend, Cloud & Architecture",
    chapterSummary: "Languages, SQL/NoSQL, Cloud & Clean Architecture Layers",
    socketLabel: "Index Knuckle",
    color: "#a855f7",
    glowColor: "#c084fc",
    pitchHz: 329.63,
    sections: ["Backend & Cloud", "System Architecture"],
  },
  {
    id: "space",
    order: 3,
    name: "Space Stone",
    subtitle: "Cross-Platform Builds",
    chapterTitle: "Flagship & Fullstack Builds",
    chapterSummary: "Pet Insurance POC · Maverick Bank · Chat · WishPool · SyncCast",
    socketLabel: "Middle Knuckle",
    color: "#38bdf8",
    glowColor: "#7dd3fc",
    pitchHz: 392.0,
    sections: ["Flagship Project", "Fullstack Builds"],
  },
  {
    id: "reality",
    order: 4,
    name: "Reality Stone",
    subtitle: "Competitive Proof",
    chapterTitle: "Awards, DSA & Live Stats",
    chapterSummary: "2× Hackathon Gold · 200-Day LeetCode Streak · Live Profiles",
    socketLabel: "Ring Knuckle",
    color: "#ef4444",
    glowColor: "#f87171",
    pitchHz: 440.0,
    sections: ["Hackathons & Metrics", "Live Coding Profiles"],
  },
  {
    id: "time",
    order: 5,
    name: "Time Stone",
    subtitle: "Career Timeline",
    chapterTitle: "Experience & Education",
    chapterSummary: "Hexaware Technologies · Trainings · Anna University (8.6 CGPA)",
    socketLabel: "Thumb Socket",
    color: "#22c55e",
    glowColor: "#4ade80",
    pitchHz: 493.88,
    sections: ["Experience & Trainings", "Education & Events"],
  },
  {
    id: "soul",
    order: 6,
    name: "Soul Stone",
    subtitle: "Credentials & Signal",
    chapterTitle: "Certifications & Contact",
    chapterSummary: "Anthropic, Oracle & Azure Certs · Email, Socials & Direct Form",
    socketLabel: "Pinky Knuckle",
    color: "#fb923c",
    glowColor: "#fdba74",
    pitchHz: 523.25,
    sections: ["Certifications", "Contact & Links"],
  },
]

export function getStoneSpec(id: StoneId): InfinityStoneSpec {
  return INFINITY_STONES.find((s) => s.id === id) ?? INFINITY_STONES[0]
}
