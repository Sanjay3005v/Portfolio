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
  imageUrl: string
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
    imageUrl: "/images/talismans/rat.jpg",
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
    imageUrl: "/images/talismans/ox.jpg",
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
    imageUrl: "/images/talismans/tiger.jpg",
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
    accent: "#a855f7",
    imageUrl: "/images/talismans/rabbit.jpg",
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
    imageUrl: "/images/talismans/dragon.jpg",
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
    imageUrl: "/images/talismans/snake.jpg",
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
    imageUrl: "/images/talismans/horse.jpg",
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
    imageUrl: "/images/talismans/goat.jpg",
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
    imageUrl: "/images/talismans/monkey.jpg",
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
    imageUrl: "/images/talismans/rooster.jpg",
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
    imageUrl: "/images/talismans/dog.jpg",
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
    imageUrl: "/images/talismans/pig.jpg",
  },
]

export function getZodiac(id: ZodiacId): ZodiacSpec {
  return ZODIAC_SPECS.find((z) => z.id === id) ?? ZODIAC_SPECS[0]
}
