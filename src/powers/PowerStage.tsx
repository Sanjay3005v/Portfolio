import { forwardRef, lazy, Suspense } from "react"
import type { ZodiacId } from "../data/zodiac"
import type { PowerHandle, PowerProps } from "./types"

const POWER_MAP: Record<
  ZodiacId,
  React.LazyExoticComponent<
    React.ForwardRefExoticComponent<PowerProps & React.RefAttributes<PowerHandle>>
  >
> = {
  rat: lazy(() => import("./RatPower")),
  ox: lazy(() => import("./OxPower")),
  tiger: lazy(() => import("./TigerPower")),
  rabbit: lazy(() => import("./RabbitPower")),
  dragon: lazy(() => import("./DragonPower")),
  snake: lazy(() => import("./SnakePower")),
  horse: lazy(() => import("./HorsePower")),
  goat: lazy(() => import("./GoatPower")),
  monkey: lazy(() => import("./MonkeyPower")),
  rooster: lazy(() => import("./RoosterPower")),
  dog: lazy(() => import("./DogPower")),
  pig: lazy(() => import("./PigPower")),
}

/**
 * Lazy-loads ONLY the requested zodiac power chunk inside Suspense when mounted.
 */
export const PowerStage = forwardRef<PowerHandle, PowerProps & { id: ZodiacId }>(
  function PowerStage({ id, accent, stoneGroupRef }, ref) {
    const Component = POWER_MAP[id]
    return (
      <Suspense fallback={null}>
        <Component ref={ref} accent={accent} stoneGroupRef={stoneGroupRef} />
      </Suspense>
    )
  },
)
