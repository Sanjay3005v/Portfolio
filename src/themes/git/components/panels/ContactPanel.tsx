import { Send, Mail, Code2, Phone } from "lucide-react"
import { Panel, TypedComment } from "../Panel"
import { GitHubIcon, LinkedInIcon } from "../icons"
import { profile } from "../../../../data/profile"

const LINKS = [
  { label: "Email", value: profile.links.email, href: `mailto:${profile.links.email}`, Icon: Mail },
  { label: "Phone", value: profile.links.phone, href: `tel:${profile.links.phone.replace(/\s/g, "")}`, Icon: Phone },
  { label: "GitHub", value: "github.com/sanjay3005v", href: profile.links.github, Icon: GitHubIcon },
  { label: "LinkedIn", value: "linkedin.com/in/sanjay-v30052005", href: profile.links.linkedin, Icon: LinkedInIcon },
  { label: "LeetCode", value: "leetcode.com/u/Sanjay-V", href: profile.links.leetcode, Icon: Code2 },
]

export function ContactPanel() {
  return (
    <Panel filename="contact.sh" icon={<Send size={14} />} accent="var(--color-accent-yellow)" nodeKey="contact">
      <TypedComment text="// HEAD -> contact" />
      <p className="mt-3 text-sm text-text">
        <span className="text-accent-teal">$</span> echo "thanks for exploring the graph — let's build something."
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {LINKS.map(({ label, value, href, Icon }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("mailto") || href.startsWith("tel") ? undefined : "_blank"}
            rel="noreferrer"
            className="group flex items-center gap-3 rounded border border-border bg-bg-inset px-4 py-3 transition-[transform,border-color,box-shadow] duration-300 ease-bento hover:-translate-y-0.5 hover:border-accent-yellow hover:shadow-[0_0_14px_var(--color-accent-yellow)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-bg-elevated text-accent-yellow">
              <Icon size={16} />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-text-dim">{label}</span>
              <span className="block truncate text-sm text-text group-hover:text-accent-yellow">{value}</span>
            </span>
          </a>
        ))}
      </div>

      <p className="mt-6 text-xs text-text-dim">// psst — there's a terminal in the corner. try typing `help`.</p>
    </Panel>
  )
}
