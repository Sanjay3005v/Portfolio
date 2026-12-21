export type NodeId =
  | "hero"
  | "skills"
  | "project"
  | "sideprojects"
  | "experience"
  | "certifications"
  | "livestats"
  | "contact"

export type GraphNode = {
  id: NodeId
  x: number
  y: number
  hash: string
  message: string
  branch: "main" | "feature"
  size: "sm" | "md" | "lg"
}

// viewBox: 0 0 300 1380 — main trunk at x=90, feature branch at x=210
export const graphNodes: GraphNode[] = [
  { id: "hero", x: 90, y: 60, hash: "a1b2c3d", message: "init: Sanjay V", branch: "main", size: "md" },
  { id: "skills", x: 210, y: 210, hash: "e4f5a6b", message: "feat: core-skills", branch: "feature", size: "md" },
  { id: "project", x: 210, y: 380, hash: "9c0d1e2", message: "feat: pet-insurance-poc", branch: "feature", size: "lg" },
  { id: "sideprojects", x: 210, y: 540, hash: "b6c7d8e", message: "feat: side-quests", branch: "feature", size: "md" },
  { id: "experience", x: 90, y: 700, hash: "f3a4b5c", message: "feat: hexaware-experience", branch: "main", size: "md" },
  { id: "certifications", x: 210, y: 860, hash: "7d8e9f0", message: "feat: certifications", branch: "feature", size: "md" },
  { id: "livestats", x: 210, y: 1020, hash: "1a2b3c4", message: "feat: live-stats", branch: "feature", size: "sm" },
  { id: "contact", x: 90, y: 1180, hash: "HEAD", message: "chore: say hi", branch: "main", size: "md" },
]

export const nodeIndex: Record<NodeId, number> = graphNodes.reduce(
  (acc, n, i) => ({ ...acc, [n.id]: i }),
  {} as Record<NodeId, number>,
)

export const graphHeight = 1260
export const graphWidth = 300
