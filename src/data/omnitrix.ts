export type OmnitrixVersion = "classic" | "af" | "ultimatrix"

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
  afName: string
  afSpecies: string
  afHomeworld: string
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
    afName: "Brainstorm",
    afSpecies: "Cerebrocrustacean",
    afHomeworld: "Encephalonus IV",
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
    afName: "Goop",
    afSpecies: "Polymorph",
    afHomeworld: "Viscosia",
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
    afName: "Big Chill",
    afSpecies: "Necrofriggian",
    afHomeworld: "Kylmyys",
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
    afName: "Swampfire",
    afSpecies: "Methanosian",
    afHomeworld: "Methanos",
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
    afName: "Humungousaur",
    afSpecies: "Vaxasaurian",
    afHomeworld: "Terradino",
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
    afName: "Chromastone",
    afSpecies: "Crystalsapien",
    afHomeworld: "Petropia",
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
    afName: "Jetray",
    afSpecies: "Aerophibian",
    afHomeworld: "Aeropela",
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
    afName: "Spidermonkey",
    afSpecies: "Arachnichimp",
    afHomeworld: "Aranhaschimmia",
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
    afName: "Echo Echo",
    afSpecies: "Sonorosian",
    afHomeworld: "Sonorosia",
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
    afName: "Rath",
    afSpecies: "Appoplexian",
    afHomeworld: "Appoplexia",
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
    afName: "Way Big",
    afSpecies: "To'kustar",
    afHomeworld: "Cosmic Storms",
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
    afName: "Alien X",
    afSpecies: "Celestialsapien",
    afHomeworld: "Forge of Creation",
    sectionTitle: "Contact",
    subtitle: "Email, Phone & Socials",
    accent: "#f43f5e",
    silhouetteUrl: "/images/aliens/way-big.png",
  },
]

const AF_HOLOGRAM_ASSETS: Record<
  AlienId,
  {
    holoUrl: string
    ultName?: string
    ultSpecies?: string
    ultHoloUrl?: string
  }
> = {
  "grey-matter": { holoUrl: "/images/holograms/brainstorm.png" },
  upgrade: { holoUrl: "/images/holograms/goop.png" },
  ghostfreak: { holoUrl: "/images/holograms/big-chill.png" },
  heatblast: {
    holoUrl: "/images/holograms/swampfire.png",
    ultName: "Ultimate Swampfire",
    ultSpecies: "Evolved Methanosian",
    ultHoloUrl: "/images/holograms/ult-swampfire.png",
  },
  "four-arms": {
    holoUrl: "/images/holograms/humungousaur.png",
    ultName: "Ultimate Humungousaur",
    ultSpecies: "Evolved Vaxasaurian",
    ultHoloUrl: "/images/holograms/ult-humungousaur.png",
  },
  diamondhead: { holoUrl: "/images/holograms/chromastone.png" },
  xlr8: { holoUrl: "/images/holograms/jetray.png" },
  wildmutt: {
    holoUrl: "/images/holograms/spidermonkey.png",
    ultName: "Ultimate Spidermonkey",
    ultSpecies: "Evolved Arachnichimp",
    ultHoloUrl: "/images/holograms/ult-spidermonkey.png",
  },
  blitzwolfer: {
    holoUrl: "/images/holograms/echo-echo.png",
    ultName: "Ultimate Echo Echo",
    ultSpecies: "Evolved Sonorosian",
    ultHoloUrl: "/images/holograms/ult-echo-echo.png",
  },
  cannonbolt: {
    holoUrl: "/images/holograms/rath.png",
    ultName: "Ultimate Cannonbolt",
    ultSpecies: "Evolved Arburian Pelarota",
    ultHoloUrl: "/images/holograms/ult-cannonbolt.png",
  },
  stinkfly: { holoUrl: "/images/holograms/way-big-af.png" },
  "way-big": { holoUrl: "/images/holograms/alien-x.png" },
}

export function getAlienSpec(id: AlienId): AlienSpec {
  return OMNITRIX_ALIENS.find((a) => a.id === id) ?? OMNITRIX_ALIENS[0]
}

export function getAlienDisplayMeta(alien: AlienSpec, version: OmnitrixVersion) {
  if (version === "classic") {
    return {
      name: alien.alienName,
      species: alien.species,
      homeworld: alien.homeworld,
      holoUrl: alien.silhouetteUrl,
      isUltimate: false,
    }
  }
  const assets = AF_HOLOGRAM_ASSETS[alien.id]
  if (version === "ultimatrix" && assets.ultName && assets.ultHoloUrl) {
    return {
      name: assets.ultName,
      species: assets.ultSpecies ?? alien.afSpecies,
      homeworld: alien.afHomeworld,
      holoUrl: assets.ultHoloUrl,
      isUltimate: true,
    }
  }
  return {
    name: alien.afName,
    species: alien.afSpecies,
    homeworld: alien.afHomeworld,
    holoUrl: assets.holoUrl,
    isUltimate: false,
  }
}
