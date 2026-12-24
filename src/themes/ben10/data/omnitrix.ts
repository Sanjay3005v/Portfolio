export type AlienId =
  | "grey-matter"
  | "upgrade"
  | "ghostfreak"
  | "heatblast"
  | "four-arms"
  | "diamondhead"
  | "xlr8"
  | "wildmutt"
  | "blitzwolfer"
  | "cannonbolt"
  | "stinkfly"
  | "way-big"

export interface AlienSpec {
  id: AlienId
  order: number
  code: string
  alienName: string
  species: string
  homeworld: string
  sectionTitle: string
  subtitle: string
  accent: string
  silhouetteUrl: string
}

export const OMNITRIX_ALIENS: AlienSpec[] = [
  {
    id: "grey-matter",
    order: 1,
    code: "01",
    alienName: "Grey Matter",
    species: "Galvan",
    homeworld: "Galvan Prime",
    sectionTitle: "About Me",
    subtitle: "Profile & Highlights",
    accent: "#7dd3fc",
    silhouetteUrl: "/images/aliens/grey-matter.png",
  },
  {
    id: "upgrade",
    order: 2,
    code: "02",
    alienName: "Upgrade",
    species: "Galvanic Mechamorph",
    homeworld: "Galvan B",
    sectionTitle: "Backend & Cloud",
    subtitle: "Languages, DB & APIs",
    accent: "#84cc16",
    silhouetteUrl: "/images/aliens/upgrade.png",
  },
  {
    id: "ghostfreak",
    order: 3,
    code: "03",
    alienName: "Ghostfreak",
    species: "Ectonurite",
    homeworld: "Anur Phaetos",
    sectionTitle: "Frontend & AI",
    subtitle: "React, Angular & LLMs",
    accent: "#c084fc",
    silhouetteUrl: "/images/aliens/ghostfreak.png",
  },
  {
    id: "heatblast",
    order: 4,
    code: "04",
    alienName: "Heatblast",
    species: "Pyronite",
    homeworld: "Pyros",
    sectionTitle: "Flagship Project",
    subtitle: "Pet Insurance System",
    accent: "#fb923c",
    silhouetteUrl: "/images/aliens/heatblast.png",
  },
  {
    id: "four-arms",
    order: 5,
    code: "05",
    alienName: "Four Arms",
    species: "Tetramand",
    homeworld: "Khoros",
    sectionTitle: "System Architecture",
    subtitle: "Clean Layers & Testing",
    accent: "#f87171",
    silhouetteUrl: "/images/aliens/four-arms.png",
  },
  {
    id: "diamondhead",
    order: 6,
    code: "06",
    alienName: "Diamondhead",
    species: "Petrosapien",
    homeworld: "Petropia",
    sectionTitle: "AI & Enterprise",
    subtitle: "Maverick Mindset & RAG",
    accent: "#2dd4bf",
    silhouetteUrl: "/images/aliens/diamondhead.png",
  },
  {
    id: "xlr8",
    order: 7,
    code: "07",
    alienName: "XLR8",
    species: "Kineceleran",
    homeworld: "Kinet",
    sectionTitle: "Fullstack Builds",
    subtitle: "Bank, Chat, WishPool, SyncCast",
    accent: "#38bdf8",
    silhouetteUrl: "/images/aliens/xlr8.png",
  },
  {
    id: "wildmutt",
    order: 8,
    code: "08",
    alienName: "Wildmutt",
    species: "Vulpimancer",
    homeworld: "Vulpin",
    sectionTitle: "Experience",
    subtitle: "Hexaware & Trainings",
    accent: "#fb923c",
    silhouetteUrl: "/images/aliens/wildmutt.png",
  },
  {
    id: "blitzwolfer",
    order: 9,
    code: "09",
    alienName: "Blitzwolfer",
    species: "Loboan",
    homeworld: "Luna Lobo",
    sectionTitle: "Education",
    subtitle: "Anna University · CGPA",
    accent: "#60a5fa",
    silhouetteUrl: "/images/aliens/blitzwolfer.png",
  },
  {
    id: "cannonbolt",
    order: 10,
    code: "10",
    alienName: "Cannonbolt",
    species: "Arburian Pelarota",
    homeworld: "Arburia",
    sectionTitle: "Awards & DSA",
    subtitle: "Hackathon Golds & Streak",
    accent: "#facc15",
    silhouetteUrl: "/images/aliens/cannonbolt.png",
  },
  {
    id: "stinkfly",
    order: 11,
    code: "11",
    alienName: "Stinkfly",
    species: "Lepidopterran",
    homeworld: "Lepidopterra",
    sectionTitle: "Certs & Stats",
    subtitle: "Certifications & GitHub",
    accent: "#a3e635",
    silhouetteUrl: "/images/aliens/stinkfly.png",
  },
  {
    id: "way-big",
    order: 12,
    code: "12",
    alienName: "Way Big",
    species: "To'kustar",
    homeworld: "Cosmic Storms",
    sectionTitle: "Contact",
    subtitle: "Email, Phone & Socials",
    accent: "#f43f5e",
    silhouetteUrl: "/images/aliens/way-big.png",
  },
]

export function getAlienSpec(id: AlienId): AlienSpec {
  return OMNITRIX_ALIENS.find((a) => a.id === id) ?? OMNITRIX_ALIENS[0]
}
