import * as THREE from "three"
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

const emblemCache = new Map<string, Promise<THREE.BufferGeometry>>()

/**
 * Loads a Game-Icons SVG file from /models/svg/, filters out the square 512x512
 * background rect, and extrudes the animal silhouette via Three.js ExtrudeGeometry.
 */
export function loadExtrudedSvgEmblem(svgUrl: string): Promise<THREE.BufferGeometry> {
  const existing = emblemCache.get(svgUrl)
  if (existing) return existing

  const promise = new Promise<THREE.BufferGeometry>((resolve) => {
    const loader = new SVGLoader()
    loader.load(
      svgUrl,
      (data) => {
        const shapes: THREE.Shape[] = []
        data.paths.forEach((path, idx) => {
          // Game-Icons SVGs place a full 512x512 black rect as the first path (`#000`)
          const fill = (path.userData?.style?.fill as string | undefined) ?? ""
          if (idx === 0 && (fill === "#000" || fill === "#000000" || fill === "")) {
            const pts = path.subPaths.flatMap((sp) => sp.getPoints())
            if (pts.length <= 6) {
              const box = new THREE.Box2().setFromPoints(pts)
              const size = new THREE.Vector2()
              box.getSize(size)
              if (size.x > 490 && size.y > 490) return
            }
          }
          const created = SVGLoader.createShapes(path)
          for (const s of created) shapes.push(s)
        })

        if (shapes.length === 0) {
          resolve(new THREE.OctahedronGeometry(0.24, 0))
          return
        }

        const rawGeos = shapes.map(
          (shape) =>
            new THREE.ExtrudeGeometry(shape, {
              depth: 18,
              bevelEnabled: true,
              bevelThickness: 4,
              bevelSize: 3,
              bevelSegments: 2,
              curveSegments: 6,
            }),
        )

        const merged =
          rawGeos.length === 1 ? rawGeos[0] : (mergeGeometries(rawGeos, false) ?? rawGeos[0])
        if (rawGeos.length > 1) {
          for (const g of rawGeos) g.dispose()
        }

        merged.computeBoundingBox()
        const box = merged.boundingBox!
        const center = new THREE.Vector3()
        const size = new THREE.Vector3()
        box.getCenter(center)
        box.getSize(size)

        const maxSpan = Math.max(size.x, size.y, 1)
        const scale = 0.68 / maxSpan
        // Flip Y because SVG Y points downward
        merged.translate(-center.x, -center.y, -center.z)
        merged.scale(scale, -scale, scale * 0.45)
        merged.computeVertexNormals()

        resolve(merged)
      },
      undefined,
      () => {
        resolve(new THREE.OctahedronGeometry(0.24, 0))
      },
    )
  })

  emblemCache.set(svgUrl, promise)
  return promise
}

/**
 * Generates carved octagonal, hexagonal, or disc beveled stone slab geometry.
 */
export function createCarvedStoneGeometry(
  variant: "octagonal" | "disc" | "hex",
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  const sides = variant === "octagonal" ? 8 : variant === "hex" ? 6 : 28
  const rx = variant === "disc" ? 0.72 : 0.74
  const ry = variant === "hex" ? 0.84 : variant === "octagonal" ? 0.78 : 0.72

  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2 + (variant === "octagonal" ? Math.PI / 8 : variant === "hex" ? Math.PI / 6 : 0)
    const x = Math.cos(a) * rx
    const y = Math.sin(a) * ry
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  })
  geo.center()
  geo.computeVertexNormals()
  return geo
}
