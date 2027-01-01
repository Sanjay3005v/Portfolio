export const project = {
  name: "Pet Insurance Quote Management System",
  tag: "POC",
  role: "Fullstack Developer",
  tech: [
    ".NET 10.0",
    "ASP.NET Core Web API",
    "Entity Framework Core",
    "SQLite",
    "JWT Bearer Auth",
    "BCrypt.Net-Next",
    "ClosedXML",
    "Scalar OpenAPI",
    "Angular 22",
    "TypeScript 6.0.2",
  ],
  tools: ["VS Code", "SQLite", "Angular CLI"],
  description:
    "An enterprise-grade, high-performance ASP.NET Core Web API microservice for managing pet insurance quotes, pet registrations, customer profiles, dynamic risk premium calculations, and Excel batch import/export workflows. Automated real-time premium pricing based on species, age, pre-existing health conditions, multi-pet ownership, and customizable coverages; full quote lifecycle state management (Active, Converted, Expired, Cancelled); intelligent deduplication to prevent duplicate active quotes for the same customer-pet-coverage combination; multi-worksheet .xlsx exports and header-mapped imports; and an interactive Scalar OpenAPI/Swagger UI.",
  diffs: [
    {
      label: "Architecture & System Design",
      detail:
        "Designed a layered architecture (API, business logic, data access) following Clean Architecture principles and the Repository Pattern, isolating domain entities from infrastructure, data access, and controllers.",
    },
    {
      label: "Backend Development",
      detail:
        "Built ASP.NET Core API controllers for Authentication, Quote Management, Import/Export, and Testing, integrated with interactive Scalar OpenAPI / Swagger docs.",
    },
    {
      label: "Core Business Logic & Services",
      detail:
        "Developed AuthService (BCrypt hashing, JWT generation), QuoteService (lifecycle orchestration), PremiumCalculatorService (dynamic risk pricing engine), and ExcelService (ClosedXML import/export).",
    },
    {
      label: "Data Access & Database Design",
      detail:
        "Implemented persistence via GenericRepository, EF Core AppDbContext with SQLite, seeding, and schema migration across 5 core entities (Customers, Pets, Quotes, Coverages) with unique constraints and indexing.",
    },
    {
      label: "Frontend Development",
      detail:
        "Built an Angular SPA with quote generation, live dashboard metrics, reactive form validation, dynamic premium recalculation, and Excel batch processing UI.",
    },
    {
      label: "Security & Compliance",
      detail:
        "Enforced JWT Bearer auth, BCrypt password hashing, route guards (AuthGuard, GuestGuard), HTTP Bearer interceptors, and RFC 7807 Problem Details error handling.",
    },
    {
      label: "Testing & Quality Assurance",
      detail:
        "Authored an automated NUnit + Moq suite (21 passing tests) covering auth, quote workflows, premium calculations, LINQ queries, controller actions, and Excel roundtrip integrity.",
    },
  ],
}
