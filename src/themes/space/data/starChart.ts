import { sideProjects } from "../../../data/sideProjects"

export type SectorId =
  | "home"
  | "skills"
  | "mission"
  | "outposts"
  | "station"
  | "trophies"
  | "comms"
  | "beacon"

export type StarNode = {
  id: SectorId
  name: string
  designation: string
  sector: string
  coords: string
  x: number
  y: number
  radius: number
  color: string
  glow: string
  kind: "planet" | "nebula" | "station" | "belt" | "beacon"
  hasRing?: boolean
  subtitle: string
}

export type StarRoute = {
  from: SectorId
  to: SectorId
  cx: number
  cy: number
}

export const STAR_NODES: StarNode[] = [
  {
    id: "home",
    name: "Home Base",
    designation: "SOL-PRIME",
    sector: "SECTOR 01",
    coords: "RA 00h 00m · +00°",
    x: 155,
    y: 300,
    radius: 26,
    color: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.55)",
    kind: "planet",
    hasRing: true,
    subtitle: "Command & Bio",
  },
  {
    id: "skills",
    name: "Skills Nebula",
    designation: "NEBULA-7",
    sector: "SECTOR 02",
    coords: "RA 02h 14m · +28°",
    x: 315,
    y: 145,
    radius: 24,
    color: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.55)",
    kind: "nebula",
    subtitle: "Orbiting Tech Stack",
  },
  {
    id: "mission",
    name: "Mission Log",
    designation: "PET-INSURE-X",
    sector: "SECTOR 03",
    coords: "RA 05h 40m · +08°",
    x: 500,
    y: 285,
    radius: 36,
    color: "#2dd4bf",
    glow: "rgba(45, 212, 191, 0.6)",
    kind: "planet",
    hasRing: true,
    subtitle: "Flagship .NET + Angular",
  },
  {
    id: "outposts",
    name: "Outposts",
    designation: "FRINGE-6",
    sector: "SECTOR 04",
    coords: "RA 04h 12m · -22°",
    x: 345,
    y: 460,
    radius: 20,
    color: "#fbbf24",
    glow: "rgba(251, 191, 36, 0.5)",
    kind: "station",
    subtitle: `${sideProjects.length} GitHub Builds`,
  },
  {
    id: "station",
    name: "Station Hexaware",
    designation: "ORBITAL-HQ",
    sector: "SECTOR 05",
    coords: "RA 08h 05m · +32°",
    x: 650,
    y: 135,
    radius: 24,
    color: "#60a5fa",
    glow: "rgba(96, 165, 250, 0.55)",
    kind: "station",
    subtitle: "Experience & Education",
  },
  {
    id: "trophies",
    name: "Trophy Belt",
    designation: "ASTRA-BELT",
    sector: "SECTOR 06",
    coords: "RA 09h 30m · -18°",
    x: 675,
    y: 445,
    radius: 22,
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.55)",
    kind: "belt",
    hasRing: true,
    subtitle: "Certs & Hackathons",
  },
  {
    id: "comms",
    name: "Comms Array",
    designation: "TELEMETRY-9",
    sector: "SECTOR 07",
    coords: "RA 11h 18m · +14°",
    x: 845,
    y: 230,
    radius: 20,
    color: "#34d399",
    glow: "rgba(52, 211, 153, 0.55)",
    kind: "station",
    subtitle: "GitHub & LeetCode",
  },
  {
    id: "beacon",
    name: "Signal Beacon",
    designation: "PING-TX",
    sector: "SECTOR 08",
    coords: "RA 12h 55m · -08°",
    x: 855,
    y: 390,
    radius: 21,
    color: "#fb7185",
    glow: "rgba(251, 113, 133, 0.55)",
    kind: "beacon",
    subtitle: "Direct Transmission",
  },
]

export const STAR_ROUTES: StarRoute[] = [
  { from: "home", to: "skills", cx: 205, cy: 185 },
  { from: "home", to: "outposts", cx: 215, cy: 425 },
  { from: "home", to: "mission", cx: 330, cy: 255 },
  { from: "skills", to: "mission", cx: 430, cy: 185 },
  { from: "skills", to: "station", cx: 485, cy: 95 },
  { from: "outposts", to: "mission", cx: 440, cy: 405 },
  { from: "outposts", to: "trophies", cx: 515, cy: 495 },
  { from: "mission", to: "station", cx: 590, cy: 190 },
  { from: "mission", to: "trophies", cx: 585, cy: 385 },
  { from: "station", to: "comms", cx: 775, cy: 155 },
  { from: "trophies", to: "beacon", cx: 790, cy: 445 },
  { from: "comms", to: "beacon", cx: 880, cy: 310 },
]

export function getNode(id: SectorId): StarNode {
  return STAR_NODES.find((n) => n.id === id) ?? STAR_NODES[0]
}

export function findRoutePath(fromId: SectorId, toId: SectorId): {
  cx: number
  cy: number
  from: StarNode
  to: StarNode
} {
  const from = getNode(fromId)
  const to = getNode(toId)
  const direct = STAR_ROUTES.find(
    (r) => (r.from === fromId && r.to === toId) || (r.from === toId && r.to === fromId),
  )
  if (direct) {
    return { cx: direct.cx, cy: direct.cy, from, to }
  }
  const mx = (from.x + to.x) / 2
  const my = (from.y + to.y) / 2
  const dx = to.x - from.x
  const dy = to.y - from.y
  return {
    cx: mx - dy * 0.18,
    cy: my + dx * 0.18,
    from,
    to,
  }
}
