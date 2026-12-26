export const ORG = "PoliNetworkOrg"
export const TAGLINE = "Built by students. Built for students. Build with us."

export type BuildingId = "web" | "infrastructure" | "telegram" | "aule" | "admin" | "backend"

/** The names on the map. */
export const LABELS: Record<BuildingId, string> = {
  web: "Website", infrastructure: "Infrastructure", telegram: "Telegram bot", aule: "Rankings, TOL, Aule", admin: "Dashboard", backend: "Backend",
}

/** Names nicer than the repository's. Any other repository goes by its own. */
export const TITLES: Record<string, string> = {
  admin: "Dashboard", auth: "Auth", aule: "Aule", backend: "Backend", docs: "Docs", glass: "Glass", telegram: "Telegram bot", vault: "Vault",
  web: "Website", "live-audience": "Live", "polinetwork-cd": "Cluster", terraform: "Cloud", "webeep-sync": "WeBeep Sync", TheTOLProject: "TOL Project", "rankings-backend-go": "Rankings",
}

/** The noticeboard pins the issues that are open right now. */
export const BOARD = {
  labels: ["good first issue", "help wanted"],
  /** A vulnerability is not where to begin. */
  without: ["security"],
  /** `repository#number` of issues that make sense only to those who already know the project. */
  skip: ["telegram#138"],
  notes: 6,
  perRepository: 2,
}

/** The screen shows the last things that students shipped. */
export const SCREEN = { rows: 5, perRepository: 2 }
