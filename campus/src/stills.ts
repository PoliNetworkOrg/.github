import { hero } from "./hero.ts"
import { PROJECTS, button, project } from "./projects.ts"
import { document, type Picture } from "./svg.ts"
import { underground } from "./underground.ts"

/** Every picture that changes only when somebody changes this program. */
export function stills(): Map<string, string> {
  const files = new Map<string, string>()
  const themes = (name: string, picture: Picture) => {
    files.set(`${name}-light.svg`, document(picture, "light"))
    files.set(`${name}-dark.svg`, document(picture, "dark"))
  }
  for (const [name, draw] of Object.entries({ hero, underground })) {
    themes(name, draw(false))
    files.set(`${name}-phone.svg`, document(draw(true), "auto"))
  }
  for (const id of Object.keys(PROJECTS)) themes(`project-${id}`, project(id))
  themes("button-start", button("Open your first PR", "pull", true))
  themes("button-look", button("Look under the campus", "box", false))
  themes("button-join", button("Join PoliNetwork", "door", false))
  return files
}
