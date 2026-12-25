import { readFileSync } from "node:fs"
import { join } from "node:path"

/** Opens every link of the page, a few at a time. `node campus/links.ts` */
const page = readFileSync(join(import.meta.dirname, "..", "profile", "README.md"), "utf8")
const links = new Set([...page.matchAll(/(?:\]\(|href=")(https:[^)"\s]+)/g)].map(([, url]) => url.replaceAll("&amp;", "&"))
  // These two exist only for readers who are signed in.
  .filter((url) => !url.includes("assignee%3A%40me")))
const queue = [...links]
let broken = 0

async function open(url: string): Promise<string | undefined> {
  for (let attempt = 1; ; attempt++) {
    try {
      const { status } = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (link check)" }, signal: AbortSignal.timeout(15_000) })
      if (status < 400) return undefined
      if (attempt === 3 || (status !== 429 && status < 500)) return `answered ${status}`
    } catch (error) {
      if (attempt === 3) return String(error)
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 3000))
  }
}

await Promise.all(Array.from({ length: 6 }, async () => {
  for (let url = queue.shift(); url; url = queue.shift()) {
    const problem = await open(url)
    if (problem) {
      broken++
      console.log(`${url} ${problem}`)
    }
  }
}))
console.log(`${links.size - broken} of ${links.size} links work`)
process.exitCode = broken > 0 ? 1 : 0
