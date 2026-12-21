export type SkillGroup = {
  label: string
  comment: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    label: "languages",
    comment: "// things I think in",
    items: ["C#", "Python", "Java"],
  },
  {
    label: "database",
    comment: "// where the state lives",
    items: ["SQL Server 2022", "MySQL", "MongoDB"],
  },
  {
    label: "cloud",
    comment: "// where it ships",
    items: ["Azure", "Google Cloud"],
  },
  {
    label: "api_tools",
    comment: "// how systems talk",
    items: [".NET Core 10", "REST API", "Postman", "Swagger"],
  },
  {
    label: "frontend",
    comment: "// what people click on",
    items: ["Angular 22", "React 19", "TypeScript 6.0", "ES6+"],
  },
  {
    label: "ai_skills",
    comment: "// the fun part",
    items: ["Agentic AI", "OpenAI LLM", "Claude Code", "RAG", "LangChain"],
  },
  {
    label: "soft_skills",
    comment: "// the human part",
    items: ["Leadership", "Communication", "Mentoring"],
  },
]
