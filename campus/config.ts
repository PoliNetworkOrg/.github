import type { IconId } from "./src/icons.ts"

/**
 * What the campus knows about each repository. A new public repository does not need an entry: it shows up by itself
 * under "New on campus", with its GitHub description, until somebody gives it a room here.
 */
export const ORG = "PoliNetworkOrg"

export type AreaId = "study" | "community" | "web" | "infrastructure" | "design" | "docs"

export type Area = {
  /** The letter on its sign and on its rooms. */
  letter: string
  building: string
  name: string
  /** One sentence, for its sign. */
  summary: string
}

export const AREAS: Record<AreaId, Area> = {
  study: { letter: "A", building: "Study Hall", name: "Study tools", summary: "Find a free room, practise for the admission test, keep up with your courses." },
  community: { letter: "B", building: "The Commons", name: "Community", summary: "The bot that looks after our groups, and what we use when we meet." },
  web: { letter: "C", building: "Main Hall", name: "Web platforms", summary: "The website everyone sees, and the apps that keep the association running." },
  infrastructure: { letter: "D", building: "The Gasometer", name: "Infrastructure", summary: "Accounts, servers and deployments. The part you notice only when it stops." },
  design: { letter: "E", building: "The Workshop", name: "Design", summary: "Our logo, our graphics, and glass that bends light in a browser." },
  docs: { letter: "F", building: "The Library", name: "Documentation", summary: "How everything works, and how to survive your first year." },
}

export type Repo = {
  area: AreaId
  /** One sentence in English. */
  about: string
  /** Shown instead of the repository name. */
  title?: string
  /** Where people use it, when anyone can. */
  site?: string
  /** Nothing to install yet. A `prototype` topic on GitHub does the same. */
  prototype?: true
  /** Gives it a door plate in "Explore the campus". Keep `short` within two lines. */
  door?: { short: string; stack: string; icon: IconId }
}

/** In the order in which they appear. */
export const REPOS: Record<string, Repo> = {
  aule: {
    area: "study", title: "Aule", site: "https://aule.polinetwork.org", about: "Finds a free classroom by building, day and time.",
    door: { short: "Find a free classroom to study in.", stack: "React", icon: "door" },
  },
  TheTOLProject: {
    area: "study", title: "The TOL Project", site: "https://tol.polinetwork.org", about: "A free simulator of the TOL, the engineering admission test.",
    door: { short: "Practise for the TOL admission test.", stack: "React", icon: "test" },
  },
  Rankings: {
    area: "study", site: "https://rankings.polinetwork.org", about: "Browses the admission rankings by school, year and phase.",
    door: { short: "Look up the admission rankings.", stack: "React", icon: "podium" },
  },
  "webeep-sync": {
    area: "study", title: "WeBeep Sync", about: "Desktop and mobile apps that will keep WeBeep course files in sync.", prototype: true,
    door: { short: "Your WeBeep course files, in sync.", stack: "Rust + TypeScript", icon: "sync" },
  },
  PoliOS: {
    area: "study", about: "A Linux distribution, based on Linux Mint, ready for Politecnico courses.",
    door: { short: "A Linux system ready for your courses.", stack: "Linux Mint", icon: "laptop" },
  },
  "materials-sync": {
    area: "study", title: "Materials Sync", about: "A container that keeps a local copy of the study materials repositories.",
    door: { short: "Keeps a copy of our study materials.", stack: "Docker + TypeScript", icon: "stack" },
  },
  PoliFemo: { area: "study", about: "The PoliFemo mobile app for campus life. Its documentation is now in the archive." },
  TheTOLProjectData: { area: "study", about: "The questions behind The TOL Project, compiled into JSON." },
  "rankings-backend-go": { area: "study", about: "Collects and parses the rankings that Rankings shows." },
  "rankings-data": { area: "study", about: "The collected rankings, as data." },
  PoliFemoBackend: { area: "study", about: "The API of the PoliFemo app, in C#." },

  telegram: {
    area: "community", title: "Telegram bot", about: "The bot that moderates and organises our Telegram groups.",
    door: { short: "Moderates and organises our groups.", stack: "TypeScript + grammY", icon: "plane" },
  },
  "live-audience": {
    area: "community", title: "Live", about: "Live polls, word clouds and quizzes for our presentations.",
    door: { short: "Live polls and quizzes for our talks.", stack: "React + Hono", icon: "poll" },
  },
  Store: {
    area: "community", site: "https://store.polinetwork.org", about: "The website of the PoliNetwork store.",
    door: { short: "The PoliNetwork store website.", stack: "Astro", icon: "bag" },
  },
  "bot-maintenance": { area: "community", about: "A tiny bot that answers when the real one is under maintenance." },

  web: {
    area: "web", title: "Website", site: "https://polinetwork.org/en", about: "The public website, polinetwork.org, in Italian and English.",
    door: { short: "polinetwork.org, in two languages.", stack: "TanStack Start", icon: "browser" },
  },
  admin: {
    area: "web", title: "Admin", about: "The dashboard where volunteers manage groups, content and people.",
    door: { short: "The dashboard our volunteers use.", stack: "TanStack Start", icon: "sliders" },
  },
  backend: {
    area: "web", title: "Backend", about: "The shared API and database behind the website, the dashboard and the bot.",
    door: { short: "One API for site, bot and dashboard.", stack: "tRPC + PostgreSQL", icon: "database" },
  },
  "polinet.cc": {
    area: "web", about: "Our URL shortener, with a dashboard, statistics and a REST API.",
    door: { short: "Short links, with their own API.", stack: "Next.js", icon: "link" },
  },
  vault: {
    area: "web", title: "Vault", about: "A web client for Vaultwarden, the password manager.",
    door: { short: "A friendlier password vault.", stack: "React", icon: "lock" },
  },
  esign: {
    area: "web", title: "eSign", about: "A desktop app to sign PDFs with the Italian electronic identity card.",
    door: { short: "Sign PDFs with your Italian ID card.", stack: "Go", icon: "pen" },
  },
  cobalt: { area: "web", about: "A mobile app at its very first steps, built with Expo.", prototype: true },
  "polinetwork.github.io": { area: "web", about: "The earlier version of our website, built with Jekyll." },
  polinetworkWebsiteData: { area: "web", about: "The groups, rules and guides that the earlier website reads." },
  "PoliNetworkOrg.github.io": { area: "web", about: "The GitHub Pages site of this organization." },
  PoliFemoDashboard: { area: "web", about: "The dashboard of the PoliFemo app." },

  auth: {
    area: "infrastructure", title: "Auth", about: "The identity provider: one account for every PoliNetwork service.",
    door: { short: "One account for every service.", stack: "Better Auth", icon: "key" },
  },
  "polinetwork-cd": {
    area: "infrastructure", title: "Deployments", about: "Everything that runs on our Kubernetes cluster, deployed from Git with Flux.",
    door: { short: "What runs on our cluster, in Git.", stack: "K3s + Flux", icon: "rocket" },
  },
  terraform: {
    area: "infrastructure", title: "Terraform", about: "Our Azure infrastructure, as code.",
    door: { short: "Our cloud, written as code.", stack: "Terraform + Azure", icon: "cloud" },
  },
  "auth-kit": { area: "infrastructure", about: "The SDK that connects a new project to PoliNetwork Auth." },
  preview: { area: "infrastructure", about: "Hosts previews of pull requests and branches for our other projects." },

  design: {
    area: "design", title: "School of Design", site: "https://design.polinetwork.org", about: "The website of the PoliNetwork School of Design.",
    door: { short: "Our School of Design website.", stack: "Astro + SCSS", icon: "palette" },
  },
  glass: {
    area: "design", title: "Glass", about: "Liquid glass for the web, as a React library.",
    door: { short: "Liquid glass for React, on npm.", stack: "WebGL2 + React", icon: "drop" },
  },
  Logo: {
    area: "design", title: "Logo", about: "The logo, banners and graphics of PoliNetwork.",
    door: { short: "Logo, banners and graphics.", stack: "SVG", icon: "shapes" },
  },
  "3d": { area: "design", about: "Our models for 3D printing. For now, one ban hammer." },

  docs: {
    area: "docs", title: "Docs", site: "https://docs.polinetwork.org", about: "Technical documentation: architecture, setup and infrastructure.",
    door: { short: "How our projects work, and fit together.", stack: "MDX + Fumadocs", icon: "book" },
  },
  guides: {
    area: "docs", title: "Guides", about: "The source of our guides, starting with the one for new students.",
    door: { short: "The guide for new students.", stack: "Markdown", icon: "compass" },
  },
  skills: {
    area: "docs", title: "Skills", about: "Instructions that teach AI agents to prepare our presentations.",
    door: { short: "Teaches AI agents to make our slides.", stack: "Markdown + HTML", icon: "spark" },
  },
  Statuto: { area: "docs", about: "The statute of the association, in LaTeX." },
  PrivacyPolicies: { area: "docs", about: "Our privacy policies, in LaTeX." },
  ".github": { area: "docs", about: "This page, and the program that draws the campus." },
  "old-documents": { area: "docs", about: "LaTeX templates for our earlier official documents." },
}

/** "Find something to work on" is written from the issues that are open right now. */
export const ISSUES = {
  labels: ["good first issue", "help wanted"],
  /** A vulnerability is not where to begin. */
  without: ["security"],
  /** `repository#number` of issues that make sense only to those who already know the project. */
  skip: ["telegram#138"],
  perRepository: 2,
  total: 8,
}
