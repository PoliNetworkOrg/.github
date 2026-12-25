import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { BOARD, SCREEN } from "../config.ts"
import { board, screen } from "../src/board.ts"
import { BOARD_SEARCH, pickIssues, pickMerges } from "../src/github.ts"
import { stills } from "../src/stills.ts"
import { clip, document, measure, writable } from "../src/svg.ts"

const profile = join(import.meta.dirname, "..", "..", "profile")
const readme = readFileSync(join(profile, "README.md"), "utf8")
const issue = (repo: string, number: number, label = BOARD.labels[0], pulls = 0, title = "Title") =>
  ({ number, title, mergedAt: "", repository: { name: repo, isPrivate: false }, labels: { nodes: [{ name: label }] }, closedByPullRequestsReferences: { totalCount: pulls } })
const merge = (repo: string, title: string, mergedAt: string) => ({ ...issue(repo, 1), title, mergedAt })

test("the pictures are the ones the program draws", () => {
  const files = stills()
  assert.deepEqual(readdirSync(join(profile, "campus")).sort(), [...files.keys()].sort(), "run `node campus/main.ts`")
  for (const [name, svg] of files) assert.equal(readFileSync(join(profile, "campus", name), "utf8"), svg, `${name}: run \`node campus/main.ts\``)
})

test("the page has its pictures, its anchors and its alternative texts", () => {
  const anchors = new Set([...readme.matchAll(/^#+ (.+)$/gm)].map(([, heading]) => heading.toLowerCase().replace(/[^\w\- ]/g, "").replaceAll(" ", "-")))
  for (const [, anchor] of readme.matchAll(/href="#([\w-]+)/g)) assert.ok(anchors.has(anchor), `#${anchor}`)
  for (const [, path] of readme.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)) assert.ok(existsSync(join(profile, path)), path)
  for (const [image] of readme.matchAll(/<img [^>]*>/g)) assert.match(image, /alt="[^"]{10,}"/)
})

test("no source asks for a width and a theme together", () => {
  // Whoever picks a dark theme on GitHub would get the phone's size on a desktop.
  for (const [source] of readme.matchAll(/<source [^>]*>/g)) assert.ok(!(source.includes("prefers-color-scheme") && source.includes("width")), source)
})

test("the board opens the same search it is drawn from", () => {
  const [, query] = readme.match(/search\?type=issues&amp;q=([^"]+)"/)!
  assert.equal(decodeURIComponent(query.replaceAll("+", " ")), BOARD_SEARCH)
})

test("the board has one issue for each project first, and none that is taken", () => {
  const [repo, number] = BOARD.skip[0].split("#")
  const picked = pickIssues([issue("a", 1, BOARD.labels[1]), issue("a", 2), issue("a", 3), issue("b", 4, BOARD.labels[1]), issue("c", 5, BOARD.labels[0], 1), issue(repo, Number(number))])
  assert.deepEqual(picked.map(({ repository, number: id }) => `${repository}${id}`), ["a2", "b4", "a3"])
  assert.equal(pickIssues([issue("a", 1, BOARD.labels[0], 0, "[Azure] [UI] Fix [this]")])[0].title, "Fix [this]")
  assert.equal(pickIssues([issue("a", 1, "Help Wanted", 0, "[Bug]")])[0].label, "help wanted")
  assert.equal(pickIssues([issue("a", 1, "Help Wanted", 0, "[Bug]")])[0].title, "[Bug]")
})

test("the screen has the newest features and fixes only", () => {
  const picked = pickMerges([merge("a", "fix(x): older thing", "2026-01-01T00:00:00Z"), merge("a", "feat!: newer thing", "2026-02-01T00:00:00Z"), merge("b", "chore: nothing to see", "2026-03-01T00:00:00Z")])
  assert.deepEqual(picked.map(({ kind, title }) => `${kind} ${title}`), ["New Newer thing", "Fixed Older thing"])
  assert.ok(pickMerges(Array.from({ length: 20 }, (_, index) => merge(`r${index}`, "feat: x", "2026-01-01T00:00:00Z"))).length === SCREEN.rows)
})

test("titles written by others are only words, and stay inside their note", () => {
  const hostile = "<script>alert(1)</script> \"&' `x` → 🚀 " + "averyveryverylongword".repeat(20)
  const issues = [{ repository: "constructor", number: 1, title: hostile, label: BOARD.labels[0] }]
  for (const phone of [true, false]) {
    for (const picture of [board(issues, phone), board([], phone), screen([], phone), screen([{ repository: "x<y", title: hostile, kind: "New", date: "2026-01-01" }], phone)]) {
      assert.doesNotMatch(document(picture, "light"), /<script|NaN|undefined/)
    }
  }
  const style = { size: 16 }
  const lines = clip(writable(hostile), 200, 4, style)
  assert.ok(lines.length <= 4 && lines.every((line) => measure(line, style) <= 200), lines.join("|"))
  assert.ok(clip("Fix OAUTH_BACKEND_RESOURCE_URI parsing error", 124, 5, { size: 13 }).every((line) => measure(line, { size: 13 }) <= 124))
})
