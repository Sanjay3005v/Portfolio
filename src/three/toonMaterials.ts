import * as THREE from "three"

let cachedToonMap: THREE.DataTexture | null = null
let cachedDiffuse: THREE.Texture | null = null
let cachedRough: THREE.Texture | null = null

/**
 * Creates a crisp 4-band nearest-filtered gradient texture for cel/toon shading.
 */
export function getInkToonGradient(): THREE.DataTexture {
  if (cachedToonMap) return cachedToonMap
  const colors = new Uint8Array([
    68, 76, 108, 255,
    126, 138, 178, 255,
    205, 214, 232, 255,
    255, 252, 245, 255,
  ])
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  cachedToonMap = tex
  return tex
}

/**
 * Loads shared CC0 Poly Haven slate textures once across all 12 talisman tablets.
 */
export function getCarvedStoneTextures(): {
  map: THREE.Texture
  bumpMap: THREE.Texture
} {
  if (!cachedDiffuse) {
    const loader = new THREE.TextureLoader()
    cachedDiffuse = loader.load("/textures/stone-diffuse.jpg")
    cachedDiffuse.wrapS = THREE.RepeatWrapping
    cachedDiffuse.wrapT = THREE.RepeatWrapping
    cachedDiffuse.repeat.set(1.4, 1.4)
    cachedDiffuse.colorSpace = THREE.SRGBColorSpace
  }
  if (!cachedRough) {
    const loader = new THREE.TextureLoader()
    cachedRough = loader.load("/textures/stone-rough.jpg")
    cachedRough.wrapS = THREE.RepeatWrapping
    cachedRough.wrapT = THREE.RepeatWrapping
    cachedRough.repeat.set(1.4, 1.4)
  }
  return { map: cachedDiffuse, bumpMap: cachedRough }
}

let cachedBackdropTex: THREE.Texture | null = null

export function getVaultBackdropTexture(): THREE.Texture {
  if (!cachedBackdropTex) {
    const loader = new THREE.TextureLoader()
    cachedBackdropTex = loader.load("/textures/vault-bg.jpg")
    cachedBackdropTex.colorSpace = THREE.SRGBColorSpace
  }
  return cachedBackdropTex
}
