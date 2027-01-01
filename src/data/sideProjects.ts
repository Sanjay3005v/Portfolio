export type SideProject = {
  name: string
  icon: "mindset" | "rag" | "bank" | "chat" | "gift" | "audio" | "map"
  description: string
  tech: string[]
  github: string
  live?: string
}

export const sideProjects: SideProject[] = [
  {
    name: "Maverick Mindset",
    icon: "mindset",
    description:
      "AI-powered onboarding platform for Hexaware Mavericks — personalized learning plans, interactive quizzes, and coding challenges with AI evaluation.",
    tech: ["Next.js", "TypeScript", "Firebase"],
    github: "https://github.com/Sanjay3005v/Project-Maverick",
    live: "https://maverick-mindset.vercel.app",
  },
  {
    name: "Enterprise RAG Knowledge Assistant",
    icon: "rag",
    description:
      "Full-stack RAG document Q&A platform with role-based access control, citation-grounded answers, and multi-LLM fallback reliability — deployed across Vercel, Render, and Neon.",
    tech: ["RAG", "RBAC", "Multi-LLM Fallback", "Postgres (Neon)"],
    github: "https://github.com/Sanjay3005v/enterprise-rag",
    live: "https://frontend-cyan-phi-20.vercel.app",
  },
  {
    name: "Maverick Bank",
    icon: "bank",
    description:
      "Full-stack banking application enabling financial services including transactions and loans, with role-based access — built for a 24-hour national-level codeathon.",
    tech: [".NET", "SQL Server", "React"],
    github: "https://github.com/Sanjay3005v/MaverickBank",
  },
  {
    name: "Real-time Chat",
    icon: "chat",
    description:
      "A real-time chat application with dynamic name/avatar selection, typing indicators, message replies, an emoji bar, and dark/light themes — instant delivery to every connected user.",
    tech: ["Node.js", "Express", "Socket.IO"],
    github: "https://github.com/Sanjay3005v/Real-time-chat",
    live: "https://realtimechatapp.up.railway.app",
  },
  {
    name: "WishPool",
    icon: "gift",
    description:
      "Group-fund birthday gifting via UPI — a zero-account, zero-gateway-fee web app where friends chip in directly via UPI deep-links and QR codes.",
    tech: ["Next.js", "UPI Deep Links"],
    github: "https://github.com/Sanjay3005v/wishpool",
    live: "https://wishpool-wheat.vercel.app",
  },
  {
    name: "SyncCast",
    icon: "audio",
    description:
      "Native Android app for ultra-low latency, multi-device synchronized audio playback over local Wi-Fi — one phone streams, multiple phones play back within a 5–10ms sync budget.",
    tech: ["Android", "Kotlin"],
    github: "https://github.com/Sanjay3005v/SyncCast",
  },
  {
    name: "Travel Timeline Tracker",
    icon: "map",
    description:
      "Privacy-first browser app that turns Google Timeline.json exports into an interactive HTML5 Canvas world & India map with animated montage playback, distance odometer, and travel stats.",
    tech: ["JavaScript", "HTML5 Canvas", "CSS"],
    github: "https://github.com/Sanjay3005v/Travel-Timeline-Tracker",
    live: "https://travel-timeline-tracker.vercel.app",
  },
]
