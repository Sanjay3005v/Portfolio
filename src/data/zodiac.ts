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
  powerName: string
  powerDesc: string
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
    powerName: "Animation",
    powerDesc: "Brings inanimate stone to life",
    sectionTitle: "About Me",
    subtitle: "Profile & Highlights",
    accent: "#94a3b8",
    imageUrl: "/images/talismans/rat.jpg",
  },
  {
    id: "ox",
    order: 2,
    animal: "Ox",
    powerName: "Super Strength",
    powerDesc: "Seismic impact & raw force",
    sectionTitle: "Backend & Cloud",
    subtitle: "Languages, DB & APIs",
    accent: "#3b82f6",
    imageUrl: "/images/talismans/ox.jpg",
  },
  {
    id: "tiger",
    order: 3,
    animal: "Tiger",
    powerName: "Balance",
    powerDesc: "Splits Yin & Yang halves",
    sectionTitle: "Frontend & AI",
    subtitle: "React, Angular & LLMs",
    accent: "#e2e8f0",
    imageUrl: "/images/talismans/tiger.jpg",
  },
  {
    id: "rabbit",
    order: 4,
    animal: "Rabbit",
    powerName: "Super Speed",
    powerDesc: "Hypersonic afterimage dash",
    sectionTitle: "Flagship Project",
    subtitle: "Pet Insurance System",
    accent: "#a855f7",
    imageUrl: "/images/talismans/rabbit.jpg",
  },
  {
    id: "dragon",
    order: 5,
    animal: "Dragon",
    powerName: "Combustion",
    powerDesc: "Thermal plasma & fire blast",
    sectionTitle: "System Architecture",
    subtitle: "Clean Layers & Testing",
    accent: "#ef4444",
    imageUrl: "/images/talismans/dragon.jpg",
  },
  {
    id: "snake",
    order: 6,
    animal: "Snake",
    powerName: "Invisibility",
    powerDesc: "Fades unseen into thin air",
    sectionTitle: "AI & Enterprise",
    subtitle: "Maverick Mindset & RAG",
    accent: "#22c55e",
    imageUrl: "/images/talismans/snake.jpg",
  },
  {
    id: "horse",
    order: 7,
    animal: "Horse",
    powerName: "Healing",
    powerDesc: "Restorative light purification",
    sectionTitle: "Fullstack Builds",
    subtitle: "Bank, Chat, WishPool, SyncCast",
    accent: "#818cf8",
    imageUrl: "/images/talismans/horse.jpg",
  },
  {
    id: "goat",
    order: 8,
    animal: "Goat",
    powerName: "Astral Projection",
    powerDesc: "Spirit separates from stone",
    sectionTitle: "Experience",
    subtitle: "Hexaware & Trainings",
    accent: "#4ade80",
    imageUrl: "/images/talismans/goat.jpg",
  },
  {
    id: "monkey",
    order: 9,
    animal: "Monkey",
    powerName: "Shapeshifting",
    powerDesc: "Mystic smoke & form shift",
    sectionTitle: "Education",
    subtitle: "Anna University · CGPA",
    accent: "#c08457",
    imageUrl: "/images/talismans/monkey.jpg",
  },
  {
    id: "rooster",
    order: 10,
    animal: "Rooster",
    powerName: "Levitation",
    powerDesc: "Zero-gravity telekinetic lift",
    sectionTitle: "Awards & DSA",
    subtitle: "Hackathon Golds & Streak",
    accent: "#dc2626",
    imageUrl: "/images/talismans/rooster.jpg",
  },
  {
    id: "dog",
    order: 11,
    animal: "Dog",
    powerName: "Immortality",
    powerDesc: "Unbreakable golden resilience",
    sectionTitle: "Certs & Stats",
    subtitle: "Certifications & GitHub",
    accent: "#eab308",
    imageUrl: "/images/talismans/dog.jpg",
  },
  {
    id: "pig",
    order: 12,
    animal: "Pig",
    powerName: "Heat Vision",
    powerDesc: "Focused crimson optical beam",
    sectionTitle: "Contact",
    subtitle: "Email, Phone & Socials",
    accent: "#fb7185",
    imageUrl: "/images/talismans/pig.jpg",
  },
]

export function getPortfolioNode(id: ZodiacId): PortfolioNodeSpec {
  return PORTFOLIO_NODES.find((z) => z.id === id) ?? PORTFOLIO_NODES[0]
}
