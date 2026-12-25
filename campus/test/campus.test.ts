import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { AREAS, ISSUES, REPOS } from "../config.ts"
import { pick, type Inventory, type Issue } from "../src/github.ts"
import { build, fill, plain } from "../src/readme.ts"
import { canWrite, measure } from "../src/svg.ts"

const root = join(import.meta.dirname, "..")
const profile = join(root, "..", "profile")
const inventory: Inventory = JSON.parse(readFileSync(join(root, "inventory.json"), "utf8"))
const readme = readFileSync(join(profile, "README.md"), "utf8")
const repository = (name: string, more = {}) => ({ name, description: "", archived: false, topics: [], ...more })

test("the page and its pictures are the ones the program draws", () => {
  const { blocks, files } = build(inventory)
  assert.equal(fill(readme, blocks), readme, "run `node campus/main.ts --offline`")
  assert.deepEqual(readdirSync(join(profile, "campus")).sort(), [...files.keys()].sort())
  for (const [name, svg] of files) assert.equal(readFileSync(join(profile, "campus", name), "utf8"), svg, name)
})

test("every public repository is listed once, archived ones apart", () => {
  const { repositories } = build(inventory).blocks
  const [active, archived] = repositories.split("### Archived")
  for (const { name, archived: closed } of inventory.repositories) {
    const entry = `- [**${name}**](https://github.com/PoliNetworkOrg/${name}):`
    assert.equal(repositories.split(entry).length - 1, 1, name)
    assert.ok((closed ? archived : active).includes(entry), name)
  }
})

test("a new repository is listed by itself, and a missing or archived one loses its door", () => {
  const { blocks, warnings, files } = build({ issues: [], repositories: [repository("brand-new", { description: "Hello <b>there</b> @someone", topics: ["prototype"] }), repository("aule", { archived: true }), repository("constructor")] })
  assert.match(blocks.repositories, /### New on campus\n\n- \[\*\*brand-new\*\*\].*Hello &#60;b&#62;there.*\*\*Prototype\.\*\*/)
  assert.match(blocks.repositories, /\[\*\*constructor\*\*\].*: No description yet\./)
  assert.ok(warnings.some((warning) => warning.startsWith("brand-new has no room")))
  assert.ok(!files.has("door-aule-light.svg"))
  assert.match(blocks.issues, /Nothing carries those labels/)
})

test("words written by others stay words", () => {
  const hostile = "![x](javascript:alert(1)) <img src=x> `code` @everyone #1 https://evil.example www.evil.example\n# title"
  assert.doesNotMatch(plain(hostile).replaceAll("<!-- -->", "").replace(/&#\d+;/g, ""), /[<>`[\]()#:]|\n|www\./)
  assert.doesNotMatch(plain(hostile), /@everyone/)
})

test("issues are few for each repository, easy ones first, without the skipped ones", () => {
  const issue = (repo: string, number: number, label = ISSUES.labels[0]): Issue => ({ repository: repo, number, title: "t", label })
  const [skipped, number] = ISSUES.skip[0].split("#")
  const picked = pick([issue("a", 1, ISSUES.labels[1]), issue("a", 2), issue("a", 3), issue("b", 4), issue(skipped, Number(number))])
  assert.deepEqual(picked.map(({ repository: repo, number: id }) => `${repo}${id}`), ["a2", "a3", "b4"])
})

test("text fits where it is drawn", () => {
  for (const [name, { door, title, about }] of Object.entries(REPOS)) {
    assert.ok(canWrite(`${title ?? name}${door?.short ?? ""}${door?.stack ?? ""}`), name)
    assert.match(about, /\.$/, name)
    if (door) assert.ok(measure(door.short, { size: 14 }) < 262, `${name}: "${door.short}" is too long`)
  }
  for (const area of Object.values(AREAS)) assert.ok(canWrite(area.building + area.name + area.summary))
})

test("links inside the page lead somewhere", () => {
  const headings = new Set([...readme.matchAll(/^#+ (.+)$/gm)].map(([, heading]) => heading.toLowerCase().replace(/[^\w\- ]/g, "").replaceAll(" ", "-")))
  for (const [, , anchor] of readme.matchAll(/(\(|href=")#([\w-]+)/g)) assert.ok(headings.has(anchor), `#${anchor}`)
  for (const [, path] of readme.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)) assert.ok(existsSync(join(profile, path)), path)
  for (const [image] of readme.matchAll(/<img [^>]*>/g)) assert.match(image, /alt="[^"]{10,}"/)
})
