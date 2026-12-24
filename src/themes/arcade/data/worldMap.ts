export type LevelId =
  | "start"
  | "skilltree"
  | "boss"
  | "quests"
  | "guild"
  | "trophies"
  | "highscore"
  | "continue"

export type WorldLevel = {
  id: LevelId
  worldCode: string
  name: string
  subtitle: string
  x: number
  y: number
  color: string
  isBoss?: boolean
}

export const WORLD_LEVELS: WorldLevel[] = [
  {
    id: "start",
    worldCode: "1-1",
    name: "START",
    subtitle: "Character Select",
    x: 110,
    y: 440,
    color: "#4be36f",
  },
  {
    id: "skilltree",
    worldCode: "1-2",
    name: "SKILL TREE",
    subtitle: "Inventory & Gear",
    x: 230,
    y: 260,
    color: "#2ee6d6",
  },
  {
    id: "boss",
    worldCode: "2-BOSS",
    name: "PET INSURANCE",
    subtitle: "Flagship Boss",
    x: 380,
    y: 390,
    color: "#ff4757",
    isBoss: true,
  },
  {
    id: "quests",
    worldCode: "3-1",
    name: "SIDE QUESTS",
    subtitle: "6 Bonus Stages",
    x: 500,
    y: 195,
    color: "#ffd541",
  },
  {
    id: "guild",
    worldCode: "4-1",
    name: "HEXAWARE HQ",
    subtitle: "Guild & Academy",
    x: 635,
    y: 350,
    color: "#60a5fa",
  },
  {
    id: "trophies",
    worldCode: "5-1",
    name: "TROPHY ROOM",
    subtitle: "Badges & Wins",
    x: 745,
    y: 185,
    color: "#ff6ec7",
  },
  {
    id: "highscore",
    worldCode: "6-1",
    name: "HIGH SCORES",
    subtitle: "GitHub & LC",
    x: 865,
    y: 335,
    color: "#2ee6d6",
  },
  {
    id: "continue",
    worldCode: "7-END",
    name: "CONTINUE?",
    subtitle: "Insert Coin",
    x: 910,
    y: 485,
    color: "#ffd541",
  },
]

export function getLevel(id: LevelId): WorldLevel {
  return WORLD_LEVELS.find((l) => l.id === id) ?? WORLD_LEVELS[0]
}
