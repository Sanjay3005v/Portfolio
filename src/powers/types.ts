import type * as THREE from "three"

export interface PowerHandle {
  play: () => Promise<void>
}

export interface PowerProps {
  accent: string
  stoneGroupRef?: React.RefObject<THREE.Group | null>
}
