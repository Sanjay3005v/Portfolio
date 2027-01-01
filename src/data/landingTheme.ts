import type { ThemeId } from "../components/VersionSelector"

// Set this to any ThemeId (e.g. "git", "space", "spotify") to boot directly
// into that world instead of the 15-world Hub when no ?theme= query param is present.
export const DEFAULT_LANDING_THEME: ThemeId | null = null
