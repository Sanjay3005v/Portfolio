import type { Episode, EpisodeId } from "../engine/types"
import { createRoseEpisode } from "./rose"
import { createButterflyEpisode } from "./butterfly"
import { createWatchEpisode } from "./watch"
import { createCherryEpisode } from "./cherry"
import { createAstronautEpisode } from "./astronaut"
import { createBouquetEpisode } from "./bouquet"

export interface EpisodeMeta {
  id: EpisodeId
  code: string
  title: string
  subtitle: string
  accentHex: string
  chapterTitle: string
  chapterBadge: string
}

export const EPISODE_LIST: EpisodeMeta[] = [
  {
    id: "rose",
    code: "01",
    title: "The Rose",
    subtitle: "Petal by petal from source",
    accentHex: "#ff4d88",
    chapterTitle: "Profile & Ethos",
    chapterBadge: "OBJECT_01",
  },
  {
    id: "butterfly",
    code: "02",
    title: "Swallowtail",
    subtitle: "Wing kinematics & scales",
    accentHex: "#38bdf8",
    chapterTitle: "AI & RAG Systems",
    chapterBadge: "OBJECT_02",
  },
  {
    id: "watch",
    code: "03",
    title: "Chronometer",
    subtitle: "Meshed gears & escapement",
    accentHex: "#f59e0b",
    chapterTitle: ".NET 10 Flagship",
    chapterBadge: "OBJECT_03",
  },
  {
    id: "cherry",
    code: "04",
    title: "Cherry Tree",
    subtitle: "Wind springs & falling petals",
    accentHex: "#c4b5fd",
    chapterTitle: "Career & Education",
    chapterBadge: "OBJECT_04",
  },
  {
    id: "astronaut",
    code: "05",
    title: "Lost Astronaut",
    subtitle: "Zero-G & pixel-art cosmos",
    accentHex: "#a78bfa",
    chapterTitle: "Shipped Builds",
    chapterBadge: "OBJECT_05",
  },
  {
    id: "bouquet",
    code: "06",
    title: "Digital Bouquet",
    subtitle: "Light-ramp ASCII (. to @)",
    accentHex: "#fb7185",
    chapterTitle: "Stack & Signal",
    chapterBadge: "OBJECT_06",
  },
]

export function instantiateEpisode(id: EpisodeId): Episode {
  switch (id) {
    case "rose":
      return createRoseEpisode()
    case "butterfly":
      return createButterflyEpisode()
    case "watch":
      return createWatchEpisode()
    case "cherry":
      return createCherryEpisode()
    case "astronaut":
      return createAstronautEpisode()
    case "bouquet":
      return createBouquetEpisode()
  }
}
