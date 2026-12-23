import * as THREE from "three"

let cachedMedallionGeo: THREE.BufferGeometry | null = null

/**
 * Generates a thick, chunky chamfered 3D flat-top octagonal stone medallion
 * split into two material groups:
 *   - Group 0: Flat front & back faces with calibrated planar UVs matching the
 *              1024x1024 stone-carved talisman artwork (centered double-octagon frame).
 *   - Group 1: Angled 45-degree chiseled bevels & thick outer perimeter walls with
 *              seamless wrap-around UVs for rough stone grain.
 */
export function createOctagonMedallionGeometry(): THREE.BufferGeometry {
  if (cachedMedallionGeo) return cachedMedallionGeo

  const innerApothem = 0.7
  const circumRadius = innerApothem / Math.cos(Math.PI / 8)

  const shape = new THREE.Shape()
  for (let i = 0; i <= 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8
    const x = Math.cos(angle) * circumRadius
    const y = Math.sin(angle) * circumRadius
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }

  const extruded = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.068,
    bevelSize: 0.065,
    bevelSegments: 3,
    curveSegments: 1,
  })
  extruded.center()

  const nonIdx = extruded.index ? extruded.toNonIndexed() : extruded
  const posAttr = nonIdx.getAttribute("position") as THREE.BufferAttribute
  const normAttr = nonIdx.getAttribute("normal") as THREE.BufferAttribute

  const triCount = posAttr.count / 3
  const capPositions: number[] = []
  const capNormals: number[] = []
  const capUvs: number[] = []

  const sidePositions: number[] = []
  const sideNormals: number[] = []
  const sideUvs: number[] = []

  // Map flat cap apothem (0.70) to normalized ~0.91 half-span of the 1:1 plate so both
  // engraved concentric octagon borders sit flush on the stone face without edge clipping.
  const fullMapSpan = (innerApothem / 0.905) * 2

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const faceNorm = new THREE.Vector3()

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3
    const i1 = i0 + 1
    const i2 = i0 + 2

    a.fromBufferAttribute(posAttr, i0)
    b.fromBufferAttribute(posAttr, i1)
    c.fromBufferAttribute(posAttr, i2)

    e1.subVectors(b, a)
    e2.subVectors(c, a)
    faceNorm.crossVectors(e1, e2).normalize()

    const isFrontCap = faceNorm.z > 0.95
    const isBackCap = faceNorm.z < -0.95

    if (isFrontCap || isBackCap) {
      const verts = [a, b, c]
      for (let k = 0; k < 3; k++) {
        const v = verts[k]
        const idx = i0 + k
        capPositions.push(v.x, v.y, v.z)
        capNormals.push(
          normAttr ? normAttr.getX(idx) : 0,
          normAttr ? normAttr.getY(idx) : 0,
          normAttr ? normAttr.getZ(idx) : faceNorm.z,
        )
        const u = isFrontCap ? 0.5 + v.x / fullMapSpan : 0.5 - v.x / fullMapSpan
        const vCoord = 0.5 + v.y / fullMapSpan
        capUvs.push(u, vCoord)
      }
    } else {
      const verts = [a, b, c]
      for (let k = 0; k < 3; k++) {
        const v = verts[k]
        const idx = i0 + k
        sidePositions.push(v.x, v.y, v.z)
        sideNormals.push(
          normAttr ? normAttr.getX(idx) : faceNorm.x,
          normAttr ? normAttr.getY(idx) : faceNorm.y,
          normAttr ? normAttr.getZ(idx) : faceNorm.z,
        )
        const theta = Math.atan2(v.y, v.x)
        sideUvs.push((theta / (Math.PI * 2) + 0.5) * 4, v.z * 2.4 + 0.5)
      }
    }
  }

  const finalGeo = new THREE.BufferGeometry()
  finalGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([...capPositions, ...sidePositions], 3),
  )
  finalGeo.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute([...capNormals, ...sideNormals], 3),
  )
  finalGeo.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute([...capUvs, ...sideUvs], 2),
  )

  const capVertCount = capPositions.length / 3
  const sideVertCount = sidePositions.length / 3
  finalGeo.clearGroups()
  finalGeo.addGroup(0, capVertCount, 0)
  finalGeo.addGroup(capVertCount, sideVertCount, 1)

  if (nonIdx !== extruded) nonIdx.dispose()
  extruded.dispose()

  cachedMedallionGeo = finalGeo
  return finalGeo
}
