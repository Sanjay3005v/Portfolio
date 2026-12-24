import ThemeApp from "./themes/yggdrasil/App"
import { InkCanvasHost, InkThemeToggle } from "./ink/InkThemeToggle"

export default function App() {
  return (
    <div className="relative min-h-svh">
      <InkCanvasHost defaultTheme="dark" storageKey="sanjay-ink-yggdrasil" />
      <ThemeApp />
      <div className="fixed bottom-4 right-4 z-50">
        <InkThemeToggle className="h-9 w-9 rounded-full border border-ds-border bg-ds-surface/92 text-ds-text shadow-[var(--ds-shadow-surface)] backdrop-blur hover:border-cyan hover:text-cyan" />
      </div>
    </div>
  )
}