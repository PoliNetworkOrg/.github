import { hero } from "./hero.ts"
import { PROJECTS, WAYS, button, card } from "./projects.ts"
import { document, type Picture } from "./svg.ts"
import { underground } from "./underground.ts"

/** Every picture that changes only when somebody changes this program. */
export function stills(): Map<string, string> {
  const files = new Map<string, string>()
  // GitHub rewrites every <source> that asks for a dark theme and drops its other conditions, such as the width.
  // So whatever changes size on a phone is one picture that follows the theme by itself.
  const both = (name: string, picture: Picture) => files.set(`${name}.svg`, document(picture, "auto"))
  for (const [name, draw] of Object.entries({ hero, underground })) {
    files.set(`${name}-light.svg`, document(draw(false), "light"))
    files.set(`${name}-dark.svg`, document(draw(false), "dark"))
    files.set(`${name}-phone.svg`, document(draw(true), "auto"))
  }
  for (const [id, project] of Object.entries(PROJECTS)) both(`project-${id}`, card(project))
  for (const [id, way] of Object.entries(WAYS)) both(`way-${id}`, card(way))
  both("button-start", button("Open your first PR", "pull", true))
  both("button-look", button("Look under the campus", "box", false))
  both("button-join", button("Join PoliNetwork", "door", false))
  return files
}
