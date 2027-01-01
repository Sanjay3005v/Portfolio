import { sideProjects } from "../../../data/sideProjects"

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
    x: 165,
    y: 440,
    color: "#4be36f",
  },
  {
    id: "skilltree",
    worldCode: "1-2",
    name: "SKILL TREE",
    subtitle: "Inventory & Gear",
    x: 265,
    y: 255,
    color: "#2ee6d6",
  },
  {
    id: "boss",
    worldCode: "2-BOSS",
    name: "PET INSURANCE",
    subtitle: "Flagship Boss",
    x: 395,
    y: 395,
    color: "#ff4757",
    isBoss: true,
  },
  {
    id: "quests",
    worldCode: "3-1",
    name: "SIDE QUESTS",
    subtitle: `${sideProjects.length} Bonus Stages`,
    x: 510,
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
    x: 735,
    y: 185,
    color: "#ff6ec7",
  },
  {
    id: "highscore",
    worldCode: "6-1",
    name: "HIGH SCORES",
    subtitle: "GitHub & LC",
    x: 825,
    y: 335,
    color: "#2ee6d6",
  },
  {
    id: "continue",
    worldCode: "7-END",
    name: "CONTINUE?",
    subtitle: "Insert Coin",
    x: 925,
    y: 445,
    color: "#ffd541",
  },
]

export function getLevel(id: LevelId): WorldLevel {
  return WORLD_LEVELS.find((l) => l.id === id) ?? WORLD_LEVELS[0]
}
