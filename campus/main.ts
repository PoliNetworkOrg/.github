import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { board, screen } from "./src/board.ts"
import { news } from "./src/github.ts"
import { stills } from "./src/stills.ts"
import { document, type Picture } from "./src/svg.ts"

/**
 * node campus/main.ts               draws what stands still, into profile/campus
 * node campus/main.ts --live <dir>  asks GitHub and draws the noticeboard and the screen, into <dir>
 */
const live = process.argv.indexOf("--live")
if (live < 0) {
  const out = join(import.meta.dirname, "..", "profile", "campus")
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  for (const [name, svg] of stills()) writeFileSync(join(out, name), svg)
} else {
  const out = process.argv[live + 1]
  if (!out) throw new Error("Say where: node campus/main.ts --live <dir>")
  const { issues, merges } = await news()
  mkdirSync(out, { recursive: true })
  // Neither has a night version: a corkboard and a screen look the same with the light off.
  const draw = (name: string, picture: (phone: boolean) => Picture) => {
    writeFileSync(join(out, `${name}.svg`), document(picture(false), "light"))
    writeFileSync(join(out, `${name}-phone.svg`), document(picture(true), "light"))
  }
  draw("board", (phone) => board(issues, phone))
  draw("screen", (phone) => screen(merges, phone))
  console.log(`${issues.length} notes, ${merges.length} rows`)
}
