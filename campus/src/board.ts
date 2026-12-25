import { TITLES } from "../config.ts"
import type { Issue, Merge } from "./github.ts"
import { circle, clip, measure, n, random, rect, stroke, text, v, writable, type Color, type Picture } from "./svg.ts"

const nameOf = (repository: string) => (Object.hasOwn(TITLES, repository) ? TITLES[repository] : writable(repository))
const PAPERS: Color[] = ["note", "notealt", "noteblue", "note", "noteblue", "notealt"]
const TILT = [-1.6, 1.1, -0.7, 1.5, -1.2, 0.8]

/** A note with its strips to tear off, like the ones for rooms and private lessons. Some are already gone. */
function note(issue: Issue, index: number, x: number, y: number, w: number, h: number, phone: boolean): string {
  const tabs = phone ? 5 : 8
  const strip = 42
  const tab = w / tabs
  const next = random(issue.number * 7 + index)
  const gone = Math.floor(next() * tabs)
  const paper = PAPERS[index % PAPERS.length]
  const size = phone ? 13 : 16
  let svg = rect(3, 5, w, h - strip, "wooddark", 1, `opacity=".28"`) + rect(0, 0, w, h - strip + 1, paper, 1)
  for (let at = 0; at < tabs; at++) {
    if (at === gone) {
      svg += `<path d="M${n(at * tab)} ${h - strip}h${n(tab)}v3l${n(-tab * 0.3)} 3 ${n(-tab * 0.35)} -3 ${n(-tab * 0.35)} 4z" fill="${v(paper)}"/>`
      continue
    }
    const middle = (at + 0.5) * tab
    svg += `<path d="M${n(at * tab + 0.6)} ${h - strip}h${n(tab - 1.2)}v${strip - (at % 3)}h${n(1.2 - tab)}z" fill="${v(paper)}"/>`
      + `<g transform="translate(${n(middle + 4)} ${h - 5}) rotate(-90)">${text(0, 0, `#${issue.number}`, { size: issue.number > 999 ? 9.5 : 11.5, bold: true, color: "noteink" })}</g>`
  }
  svg += stroke(`M0 ${h - strip}H${n(w)}`, "notemuted", 1, `stroke-dasharray="2 4" opacity=".6"`)
  const pad = phone ? 12 : 18
  const first = issue.label === "good first issue"
  const name = { size: phone ? 14.5 : 19, bold: true, color: "noteink" } as const
  svg += text(pad, phone ? 30 : 36, clip(nameOf(issue.repository), w - pad * 2, 1, name)[0], name)
  svg += text(pad, phone ? 46 : 55, first ? "Good first issue" : "Help wanted", { size: phone ? 11 : 12.5, bold: true, color: first ? "blueright" : "noteurgent" })
  clip(writable(issue.title), w - pad * 2, phone ? 5 : 4, { size }).forEach((line, row) => { svg += text(pad, (phone ? 68 : 82) + row * size * 1.28, line, { size, color: "noteink" }) })
  svg += circle(w / 2 + 1.5, 11, 6.5, "wooddark", `opacity=".35"`) + circle(w / 2, 8, 6.5, index % 2 ? "blueleft" : "pin") + circle(w / 2 - 2, 6, 2, "note", `opacity=".6"`)
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${TILT[index % TILT.length] * (phone ? 0.7 : 1)} ${n(w / 2)} 0)">${svg}</g>`
}

export function board(issues: Issue[], phone: boolean): Picture {
  const width = phone ? 350 : 846
  const columns = phone ? 2 : 3
  const shown = phone ? issues.slice(0, 4) : issues
  const rows = Math.max(1, Math.ceil(shown.length / columns))
  const [w, h] = phone ? [148, 196] : [240, 206]
  const top = phone ? 92 : 96
  const height = top + rows * (h + 20) + 18
  const next = random(3)
  let body = rect(0, 0, width, height, "wooddark", phone ? 14 : 18) + rect(2, 2, width - 4, height - 5, "wood", phone ? 13 : 17) + rect(12, 12, width - 24, height - 25, "wooddark", 6) + rect(13, 15, width - 26, height - 28, "cork", 6)
  for (let speck = 0; speck < (phone ? 90 : 260); speck++) body += circle(20 + next() * (width - 40), 22 + next() * (height - 44), 0.6 + next() * 1.5, "corkdark", `opacity=".6"`)
  const title = "Wanted: your first pull request"
  const heading = { size: phone ? 17 : 25, bold: true }
  const strip = measure(title, heading) + (phone ? 44 : 48)
  body += `<g transform="rotate(-.6 ${width / 2} 50)">${rect((width - strip) / 2 + 2, 33, strip, phone ? 38 : 46, "wooddark", 2, `opacity=".28"`)}${rect((width - strip) / 2, 29, strip, phone ? 38 : 46, "note", 2)}`
    + `${text(width / 2, phone ? 54 : 61, title, { ...heading, color: "noteink", anchor: "middle" })}${circle((width - strip) / 2 + 10, 38, 4, "pin")}${circle((width + strip) / 2 - 10, 38, 4, "pin")}</g>`
  const gap = (width - 40 - columns * w) / (columns + 1)
  shown.forEach((issue, index) => {
    body += note(issue, index, 20 + gap + (index % columns) * (w + gap), top + Math.floor(index / columns) * (h + 20) + (index % 2) * 5, w, h, phone)
  })
  if (shown.length === 0) body += text(width / 2, top + h / 2, "All taken! New notes appear here automatically.", { size: phone ? 13 : 18, bold: true, color: "noteink", anchor: "middle" })
  return { width, height, body, title: `Noticeboard. ${shown.map(({ repository, number, title: words }) => `${nameOf(repository)} #${number}: ${writable(words)}`).join(". ") || "No issues today"}.` }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** The screen in the entrance hall, with the last things that went live instead of the lessons. */
export function screen(merges: Merge[], phone: boolean): Picture {
  const width = phone ? 350 : 846
  const step = phone ? 56 : 41
  const top = phone ? 64 : 74
  const height = top + Math.max(1, merges.length) * step + 16
  const pad = phone ? 18 : 28
  let body = rect(0, 0, width, height, "deeper", phone ? 14 : 18, `stroke="var(--vein)"`) + rect(5, 5, width - 10, height - 10, "deep", phone ? 10 : 14)
  body += text(pad, phone ? 37 : 44, "Just merged", { size: phone ? 19 : 23, bold: true, color: "deepink" })
  body += `${circle(width - pad - 5, phone ? 31 : 36, 5, "glow", `class="on"`)}`
  merges.forEach(({ repository, date, kind, title }, index) => {
    const y = top + index * step
    const [, month, day] = date.split("-").map(Number)
    const when = `${day} ${MONTHS[month - 1]}`
    if (index % 2 === 0) body += rect(12, y - 5, width - 24, step - 1, "rock", 8, `opacity=".6"`)
    const name = { size: phone ? 13 : 15, bold: true, color: "packet" } as const
    const project = clip(nameOf(repository), phone ? width - pad * 2 - 56 : 128, 1, name)[0]
    if (phone) {
      body += text(pad, y + 14, project, name) + text(width - pad, y + 14, when, { size: 12, color: "deepmuted", anchor: "end" })
      body += text(pad, y + 34, clip(writable(title), width - pad * 2, 1, { size: 13 })[0], { size: 13, color: "deepink" })
    } else {
      body += text(pad, y + 20, when, { size: 14, color: "deepmuted" }) + text(98, y + 20, project, name)
      body += text(236, y + 20, kind, { size: 14, bold: true, color: kind === "New" ? "glow" : "deepmuted" }) + text(296, y + 20, clip(writable(title), width - pad - 296, 1, { size: 15 })[0], { size: 15, color: "deepink" })
    }
  })
  if (merges.length === 0) body += text(pad, top + 20, "Nothing new yet. The next one could be yours.", { size: phone ? 13 : 15, color: "deepink" })
  return { width, height, body, title: `Just merged. ${merges.map(({ repository, title }) => `${nameOf(repository)}: ${writable(title)}`).join(". ") || "Nothing new yet"}.`, css: ".on{animation:on 2s ease-in-out infinite}@keyframes on{50%{opacity:.25}}" }
}
