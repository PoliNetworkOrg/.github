import { AREAS, ORG, REPOS, type AreaId, type Repo } from "../config.ts"
import { button, plate, sign } from "./cards.ts"
import { pick, type Inventory, type Repository } from "./github.ts"
import { hero } from "./hero.ts"
import { steps } from "./steps.ts"
import { document, escape, type Picture } from "./svg.ts"

export type Page = { blocks: Record<string, string>; files: Map<string, string>; warnings: string[] }
const github = (path: string) => `https://github.com/${ORG}/${path}`
const areas = Object.entries(AREAS) as [AreaId, (typeof AREAS)[AreaId]][]
const anchor = (heading: string) => `#${heading.toLowerCase().replaceAll(" ", "-")}`

/** Titles and descriptions are written by anybody: here they can only be words. */
export const plain = (words: string) =>
  words.replace(/\s+/g, " ").replace(/[\\`*_{}[\]<>()#+!|~$:]/g, (char) => `&#${char.charCodeAt(0)};`)
    // No mentions, and no links that GitHub makes by itself.
    .replace(/@/g, "@<!-- -->").replace(/www\./gi, (www) => `${www.slice(0, 3)}&#46;`)

export function build(inventory: Inventory): Page {
  const files = new Map<string, string>()
  const warnings: string[] = []

  /**
   * One picture, drawn for a page that is light, dark or narrow. The narrow one follows the theme by itself and comes
   * first: GitHub rewrites the sources that name a theme, and would lose their width.
   */
  const picture = (name: string, draw: (phone: boolean) => Picture, width: "100%" | "32.8%" = "100%") => {
    const wide = draw(false)
    files.set(`${name}-phone.svg`, document(draw(true), "auto"))
    files.set(`${name}-light.svg`, document(wide, "light"))
    files.set(`${name}-dark.svg`, document(wide, "dark"))
    const narrow = width === "100%"
      ? `<source media="(max-width: 640px)" srcset="./campus/${name}-phone.svg">`
      : `<source media="(max-width: 640px)" srcset="./campus/${name}-phone.svg" width="100%"><source media="(max-width: 1279px)" srcset="./campus/${name}-phone.svg" width="49%">`
    return `<picture>${narrow}<source media="(prefers-color-scheme: dark)" srcset="./campus/${name}-dark.svg">`
      + `<img src="./campus/${name}-light.svg" width="${width}" align="top" alt="${escape(wide.title)}"></picture>`
  }
  const link = (href: string, content: string) => `<a href="${escape(href)}">${content}</a>`
  const block = (lines: string[]) => `<p>\n${lines.join("\n")}\n</p>`

  const known = (repository: Repository): Repo | undefined => (Object.hasOwn(REPOS, repository.name) ? REPOS[repository.name] : undefined)
  const listed = new Map(inventory.repositories.map((repository) => [repository.name, repository]))
  const active = inventory.repositories.filter(({ archived }) => !archived)
  const isPrototype = (repository: Repository) => Boolean(known(repository)?.prototype) || repository.topics.includes("prototype")
  const titleOf = (name: string) => (Object.hasOwn(REPOS, name) && REPOS[name].title) || name
  for (const name of Object.keys(REPOS)) if (!listed.has(name)) warnings.push(`${name} is in config.ts but is not a public repository any more`)

  const campus = block([
    link("#explore-the-campus", picture("hero", hero)),
    link("#your-first-pull-request", picture("button-pull-request", (phone) => button("Open your first PR", "Six steps, one small change", "pull", true, phone), "32.8%")),
    link("#find-something-to-work-on", picture("button-issues", (phone) => button("Find an issue", "Open now, and nobody on it", "search", false, phone), "32.8%")),
    link("https://polinetwork.org/en/unisciti", picture("button-join", (phone) => button("Join PoliNetwork", "Not only for developers", "door", false, phone), "32.8%")),
  ])

  const explore = areas.map(([id, area]) => {
    const doors = Object.entries(REPOS).filter(([name, repo]) => repo.area === id && repo.door && listed.get(name)?.archived === false)
    return block([
      link(anchor(area.name), picture(`sign-${id}`, (phone) => sign(id, phone))),
      ...doors.map(([name, repo], index) => {
        const prototype = isPrototype(listed.get(name)!) || undefined
        return link(github(name), picture(`door-${name}`, (phone) => plate(`${area.letter}.${index + 1}`, repo.title ?? name, { ...repo, prototype }, phone), "32.8%"))
      }),
    ])
  }).join("\n\n")

  const row = (repository: Repository) => {
    const repo = known(repository)
    const about = repo?.about ?? (plain(repository.description) || "No description yet.")
    return `- [**${repository.name}**](${github(repository.name)}): ${about}${isPrototype(repository) && !repository.archived ? " **Prototype.**" : ""}`
      + (repo?.site && !repository.archived ? ` [Open it](${repo.site}).` : "")
  }
  const order = Object.keys(REPOS)
  const sorted = (list: Repository[]) => [...list].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name))
  const newcomers = active.filter((repository) => !known(repository))
  for (const { name } of newcomers) warnings.push(`${name} has no room yet: add it to config.ts`)
  const section = (heading: string, list: Repository[]) => (list.length > 0 ? [`### ${heading}\n\n${sorted(list).map(row).join("\n")}`] : [])
  const repositories = [
    ...areas.flatMap(([id, { name }]) => section(name, active.filter((repository) => known(repository)?.area === id))),
    ...section("New on campus", newcomers),
    ...section("Archived", inventory.repositories.filter(({ archived }) => archived)),
  ].join("\n\n")

  const picked = pick(inventory.issues)
  const issues = picked.length > 0
    ? picked.map(({ repository, number, title, label }) =>
      `- **${titleOf(repository)}**: [${plain(title)}](${github(`${repository}/issues/${number}`)}) (${label})`).join("\n")
    : "Nothing carries those labels right now. The searches below are always up to date."

  return { blocks: { campus, explore, steps: block([picture("steps", steps)]), issues, repositories }, files, warnings }
}

/** Replaces what is between `<!-- campus:name -->` and `<!-- /campus:name -->`. The rest of the page is written by hand. */
export function fill(readme: string, blocks: Record<string, string>): string {
  return Object.entries(blocks).reduce((page, [name, content]) => {
    const [open, close] = [`<!-- campus:${name} -->`, `<!-- /campus:${name} -->`]
    const [start, end] = [page.indexOf(open), page.indexOf(close)]
    if (start < 0 || end < start) throw new Error(`profile/README.md has lost its "${name}" block`)
    return `${page.slice(0, start + open.length)}\n${content}\n${page.slice(end)}`
  }, readme)
}
