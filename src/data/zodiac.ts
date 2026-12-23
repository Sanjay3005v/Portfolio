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

export type StoneShape = "octagonal" | "disc" | "hex"

export interface ZodiacSpec {
  id: ZodiacId
  order: number
  animal: string
  hanzi: string
  talismanName: string
  powerTitle: string
  whisper: string
  sectionTitle: string
  accent: string
  shape: StoneShape
  modelUrl: string
  svgUrl: string
}

export const ZODIAC_SPECS: ZodiacSpec[] = [
  {
    id: "rat",
    order: 1,
    animal: "Rat",
    hanzi: "鼠",
    talismanName: "Whisker Stone",
    powerTitle: "Swarm of Glowing Glyphs",
    whisper: "Quick glyphs scurry and stitch a story",
    sectionTitle: "About Me",
    accent: "#38bdf8",
    shape: "octagonal",
    modelUrl: "/models/zodiac/rat.glb",
    svgUrl: "/models/svg/rat.svg",
  },
  {
    id: "ox",
    order: 2,
    animal: "Ox",
    hanzi: "牛",
    talismanName: "Ironhorn Stone",
    powerTitle: "Seismic Ground-Pound",
    whisper: "An iron tremor shakes the bedrock",
    sectionTitle: "Core Skills",
    accent: "#d97706",
    shape: "hex",
    modelUrl: "/models/zodiac/ox.glb",
    svgUrl: "/models/svg/ox.svg",
  },
  {
    id: "tiger",
    order: 3,
    animal: "Tiger",
    hanzi: "虎",
    talismanName: "Striped Flame Stone",
    powerTitle: "Blazing Claw Slashes",
    whisper: "Ember arcs scorch the midnight air",
    sectionTitle: "Featured Projects",
    accent: "#f97316",
    shape: "octagonal",
    modelUrl: "/models/zodiac/tiger.glb",
    svgUrl: "/models/svg/tiger.svg",
  },
  {
    id: "rabbit",
    order: 4,
    animal: "Rabbit",
    hanzi: "兔",
    talismanName: "Moonstep Stone",
    powerTitle: "Phantom Blur Dash",
    whisper: "Afterimages shimmer between heartbeats",
    sectionTitle: "Experience Timeline",
    accent: "#6ee7b7",
    shape: "disc",
    modelUrl: "/models/zodiac/rabbit.glb",
    svgUrl: "/models/svg/rabbit.svg",
  },
  {
    id: "dragon",
    order: 5,
    animal: "Dragon",
    hanzi: "龍",
    talismanName: "Storm Pearl Stone",
    powerTitle: "Tempest Ribbon & Lightning",
    whisper: "Thunder coils inside the carved core",
    sectionTitle: "Biggest Achievement",
    accent: "#eab308",
    shape: "octagonal",
    modelUrl: "/models/zodiac/dragon.glb",
    svgUrl: "/models/svg/dragon.svg",
  },
  {
    id: "snake",
    order: 6,
    animal: "Snake",
    hanzi: "蛇",
    talismanName: "Veilscale Stone",
    powerTitle: "Heat-Haze Stealth Refraction",
    whisper: "Light bends around unseen scales",
    sectionTitle: "Hidden Talents / Side Projects",
    accent: "#2dd4bf",
    shape: "hex",
    modelUrl: "/models/zodiac/snake.glb",
    svgUrl: "/models/svg/snake.svg",
  },
  {
    id: "horse",
    order: 7,
    animal: "Horse",
    hanzi: "馬",
    talismanName: "Gale Mane Stone",
    powerTitle: "Comet Wind Loop",
    whisper: "Cyclone streaks gallop across the vault",
    sectionTitle: "Work Process / Workflow",
    accent: "#60a5fa",
    shape: "disc",
    modelUrl: "/models/zodiac/horse.glb",
    svgUrl: "/models/svg/horse.svg",
  },
  {
    id: "goat",
    order: 8,
    animal: "Goat",
    hanzi: "羊",
    talismanName: "Bloomhorn Stone",
    powerTitle: "Spiraling Blossom Tree",
    whisper: "Jade vines unfurl in spring petals",
    sectionTitle: "Education & Growth",
    accent: "#4ade80",
    shape: "octagonal",
    modelUrl: "/models/zodiac/goat.glb",
    svgUrl: "/models/svg/goat.svg",
  },
  {
    id: "monkey",
    order: 9,
    animal: "Monkey",
    hanzi: "猴",
    talismanName: "Trickster Stone",
    powerTitle: "Juggling Echo Clones",
    whisper: "Three spirits tumble and snap back",
    sectionTitle: "Fun Facts / Hobbies",
    accent: "#fbbf24",
    shape: "hex",
    modelUrl: "/models/zodiac/monkey.glb",
    svgUrl: "/models/svg/monkey.svg",
  },
  {
    id: "rooster",
    order: 10,
    animal: "Rooster",
    hanzi: "雞",
    talismanName: "Dawncrest Stone",
    powerTitle: "Sunrise & Golden Plumes",
    whisper: "First light rings out in golden feathers",
    sectionTitle: "Certifications & Awards",
    accent: "#fb7185",
    shape: "disc",
    modelUrl: "/models/zodiac/rooster.glb",
    svgUrl: "/models/svg/rooster.svg",
  },
  {
    id: "dog",
    order: 11,
    animal: "Dog",
    hanzi: "狗",
    talismanName: "Guardian Stone",
    powerTitle: "Hexagonal Ward Dome",
    whisper: "Emerald facets lock into a shield",
    sectionTitle: "Testimonials",
    accent: "#34d399",
    shape: "hex",
    modelUrl: "/models/zodiac/dog.glb",
    svgUrl: "/models/svg/dog.svg",
  },
  {
    id: "pig",
    order: 12,
    animal: "Pig",
    hanzi: "豬",
    talismanName: "Fortune Stone",
    powerTitle: "Gold Coins & Crimson Rain",
    whisper: "Prosperity showers down in crimson and gold",
    sectionTitle: "Contact Me",
    accent: "#f43f5e",
    shape: "disc",
    modelUrl: "/models/zodiac/pig.glb",
    svgUrl: "/models/svg/pig.svg",
  },
]

export function getZodiac(id: ZodiacId): ZodiacSpec {
  return ZODIAC_SPECS.find((z) => z.id === id) ?? ZODIAC_SPECS[0]
}
