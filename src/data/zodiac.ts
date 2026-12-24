export type ZodiacId =
  | "rat"
  | "ox"
  | "tiger"
  | "rabbit"
  | "dragon"
  | "snake"
  | "horse"
  | "goat"
  | "monkey"
  | "rooster"
  | "dog"
  | "pig"

export interface PortfolioNodeSpec {
  id: ZodiacId
  order: number
  animal: string
  sectionTitle: string
  subtitle: string
  accent: string
  imageUrl: string
}

export const PORTFOLIO_NODES: PortfolioNodeSpec[] = [
  {
    id: "rat",
    order: 1,
    animal: "Rat",
    sectionTitle: "About Me",
    subtitle: "Profile & Highlights",
    accent: "#64748b",
    imageUrl: "/images/talismans/rat.png",
  },
  {
    id: "ox",
    order: 2,
    animal: "Ox",
    sectionTitle: "Backend & Cloud",
    subtitle: "Languages, DB & APIs",
    accent: "#3b82f6",
    imageUrl: "/images/talismans/ox.png",
  },
  {
    id: "tiger",
    order: 3,
    animal: "Tiger",
    sectionTitle: "Frontend & AI",
    subtitle: "React, Angular & LLMs",
    accent: "#e2e8f0",
    imageUrl: "/images/talismans/tiger.png",
  },
  {
    id: "rabbit",
    order: 4,
    animal: "Rabbit",
    sectionTitle: "Flagship Project",
    subtitle: "Pet Insurance System",
    accent: "#a855f7",
    imageUrl: "/images/talismans/rabbit.png",
  },
  {
    id: "dragon",
    order: 5,
    animal: "Dragon",
    sectionTitle: "System Architecture",
    subtitle: "Clean Layers & Testing",
    accent: "#ef4444",
    imageUrl: "/images/talismans/dragon.png",
  },
  {
    id: "snake",
    order: 6,
    animal: "Snake",
    sectionTitle: "AI & Enterprise",
    subtitle: "Maverick Mindset & RAG",
    accent: "#22c55e",
    imageUrl: "/images/talismans/snake.png",
  },
  {
    id: "horse",
    order: 7,
    animal: "Horse",
    sectionTitle: "Fullstack Builds",
    subtitle: "Bank, Chat, WishPool, SyncCast",
    accent: "#818cf8",
    imageUrl: "/images/talismans/horse.png",
  },
  {
    id: "goat",
    order: 8,
    animal: "Goat",
    sectionTitle: "Experience",
    subtitle: "Hexaware & Trainings",
    accent: "#4ade80",
    imageUrl: "/images/talismans/goat.png",
  },
  {
    id: "monkey",
    order: 9,
    animal: "Monkey",
    sectionTitle: "Education",
    subtitle: "Anna University · CGPA",
    accent: "#a16207",
    imageUrl: "/images/talismans/monkey.png",
  },
  {
    id: "rooster",
    order: 10,
    animal: "Rooster",
    sectionTitle: "Awards & DSA",
    subtitle: "Hackathon Golds & Streak",
    accent: "#dc2626",
    imageUrl: "/images/talismans/rooster.png",
  },
  {
    id: "dog",
    order: 11,
    animal: "Dog",
    sectionTitle: "Certs & Stats",
    subtitle: "Certifications & GitHub",
    accent: "#eab308",
    imageUrl: "/images/talismans/dog.png",
  },
  {
    id: "pig",
    order: 12,
    animal: "Pig",
    sectionTitle: "Contact",
    subtitle: "Email, Phone & Socials",
    accent: "#fb7185",
    imageUrl: "/images/talismans/pig.png",
  },
]

export function getPortfolioNode(id: ZodiacId): PortfolioNodeSpec {
  return PORTFOLIO_NODES.find((z) => z.id === id) ?? PORTFOLIO_NODES[0]
}
