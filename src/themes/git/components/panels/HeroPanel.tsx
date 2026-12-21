import { Rocket } from "lucide-react"
import { Panel, Comment, TypedComment } from "../Panel"
import { profile, highlights } from "../../../../data/profile"
import { useTypewriter } from "../../hooks/useTypewriter"

export function HeroPanel() {
  const { output } = useTypewriter(profile.tagline, 14, 200)

  return (
    <Panel filename="hero.ts" icon={<Rocket size={14} />} accent="var(--color-accent-blue)" nodeKey="hero">
      <TypedComment text="// init: Sanjay V" />
      <h1 className="mt-2 text-2xl font-bold text-accent-yellow sm:text-3xl">{profile.name}</h1>
      <p className="mt-1 text-accent-teal">{profile.title}</p>

      <p className="mt-4 min-h-[3lh] text-sm text-text sm:text-base">
        {output}
        <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-accent-blue align-middle" />
      </p>

      <Comment>
        <span className="mt-6 block">// highlights()</span>
      </Comment>
      <ul className="mt-2 space-y-1.5 text-sm">
        {highlights.map((h) => (
          <li key={h} className="flex gap-2">
            <span className="text-accent-green">+</span>
            <span>{h}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
