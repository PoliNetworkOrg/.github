# How the campus is drawn

`main.ts` asks GitHub for our public repositories and open issues, draws the pictures into [`profile/campus`](../profile/campus) and fills the marked parts of [`profile/README.md`](../profile/README.md). It has no dependencies: Node 22.18 or later is enough.

```sh
node campus/main.ts             # ask GitHub and draw (needs `gh auth login` or GITHUB_TOKEN)
node campus/main.ts --offline   # draw from the last inventory, to work on the drawings
node --test campus/test/*.test.ts
node campus/links.ts            # open every link of the page
```

## What to edit

| To change | Edit |
| --- | --- |
| The text of the page | [`profile/README.md`](../profile/README.md), outside the `campus:` comments |
| The description, area or door of a repository | [`config.ts`](./config.ts) |
| Which issues are suggested | `ISSUES` in [`config.ts`](./config.ts) |
| A building | [`src/buildings.ts`](./src/buildings.ts) |
| Where buildings, trees and people stand | [`src/hero.ts`](./src/hero.ts) |
| The colours of day and night | [`src/svg.ts`](./src/svg.ts) |

After editing, run `node campus/main.ts --offline` and commit the result: a test compares it with the page.

## What changes by itself

[A workflow](../.github/workflows/campus.yml) runs once a day.

- **A new public repository** is listed under "New on campus" with its GitHub description. Give it an area and an English description in `config.ts` to move it to its place.
- **An archived one** moves to "Archived" and loses its door. One that is deleted or becomes private disappears.
- **A prototype** is marked in `config.ts`, or with a `prototype` topic on GitHub.
- **The suggested issues** are open, unassigned, labelled `good first issue` or `help wanted`, and have no open pull request. Security issues are left out, and no repository has more than two.

`main` only accepts reviewed pull requests, so the workflow keeps one open, `chore(profile): refresh the campus`, whenever something has changed. Nobody has to edit anything, but somebody has to approve it. To publish without approval, an admin can let GitHub Actions bypass the ruleset of `main` and then set the repository variable `CAMPUS_DIRECT_PUSH` to `true`.

Only public data is read and saved, in [`inventory.json`](./inventory.json). Private repositories are filtered out even when whoever runs the program can see them.

## The drawings

Everything is measured in metres and projected by [`src/iso.ts`](./src/iso.ts). The buildings are free portraits of places students know: the Trifoglio and the main building in Leonardo, the gasometer and the sheds in Bovisa. The canopy, the library made of books and the pencil are ours.

It is day on a light page and night on a dark one: the drawing is the same, only the palette changes.

- A picture in a README can only have one link, so every sign, door and button is a picture of its own.
- Each one has three versions: light, dark, and narrow. The narrow one follows the theme by itself.
- Text is drawn as shapes from [`fonts/glyphs.json`](./fonts/glyphs.json), so no picture carries a font. It comes from [DM Sans](https://github.com/googlefonts/dm-fonts), the typeface of our website, under the [Open Font License](./fonts/OFL.txt). [`fonts/bake.py`](./fonts/bake.py) makes that file again.
- Animations are CSS only, and stop for readers who ask for less motion.
- Everything a picture says is also in its alternative text.

The idea of a profile drawn by code comes from [Linea Corallo](https://github.com/lorenzocorallo/lorenzocorallo), [the lair](https://github.com/BIA3IA/BIA3IA) and [the homelab](https://github.com/viganogabriele/viganogabriele).
