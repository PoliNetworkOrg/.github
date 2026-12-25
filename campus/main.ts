import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { collect, type Inventory } from "./src/github.ts"
import { build, fill } from "./src/readme.ts"

const profile = join(import.meta.dirname, "..", "profile")
const out = join(profile, "campus")
const saved = join(import.meta.dirname, "inventory.json")

const offline = process.argv.includes("--offline")
const inventory: Inventory = offline ? JSON.parse(readFileSync(saved, "utf8")) : await collect()
const { blocks, files, warnings } = build(inventory)
const readme = join(profile, "README.md")
// Everything is ready before anything is written: if a step fails, the page stays as it was.
const page = fill(readFileSync(readme, "utf8"), blocks)

mkdirSync(out, { recursive: true })
for (const name of readdirSync(out)) if (name.endsWith(".svg") && !files.has(name)) rmSync(join(out, name))
for (const [name, svg] of files) writeFileSync(join(out, name), svg)
writeFileSync(readme, page)
if (!offline) writeFileSync(saved, `${JSON.stringify(inventory, null, 2)}\n`)

for (const warning of warnings) console.log(process.env.GITHUB_ACTIONS ? `::warning::${warning}` : `Note: ${warning}`)
console.log(`${inventory.repositories.length} repositories, ${inventory.issues.length} issues, ${files.size} pictures`)
