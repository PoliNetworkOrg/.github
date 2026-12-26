# How the campus is drawn

The pictures of [the profile](../profile/README.md) are SVG files drawn by a small TypeScript program without dependencies. Node 22.18 or later is enough.

```sh
node campus/main.ts              # what stands still: map, projects, underground, buttons
node campus/main.ts --live out   # the noticeboard and the screen, with today's data (needs `gh auth login` or GITHUB_TOKEN)
node --test campus/test/*.test.ts
```

## What changes by itself

The noticeboard has the open issues labelled `good first issue` or `help wanted` that nobody has taken: no assignee, and no open pull request. The screen has the last features and fixes that were merged. Security issues, chores and bots are left out.

Every hour, and at every change of this folder on `main`, [a workflow](../.github/workflows/campus.yml) asks GitHub again and publishes both on the [`live`](https://github.com/PoliNetworkOrg/.github/tree/live) branch, which the page reads. `main` is never touched, so there is nothing to approve and its rules stay as they are. If a run fails, the last pictures stay up. **Don't delete the `live` branch**: the page would lose both. Running the workflow by hand brings it back.

GitHub switches off scheduled workflows in a public repository after 60 days without activity. If the board ever looks stuck, `gh workflow enable campus.yml` and then `gh workflow run campus.yml` start it again.

A picture can only have one link, so the board opens the search it is drawn from. To put an issue on the board, give it one of the labels.

## What to edit

| To change | Edit |
| --- | --- |
| The text of the page | [`profile/README.md`](../profile/README.md) |
| What the board and the screen show | [`config.ts`](./config.ts) |
| The projects, and the two ways in | [`src/projects.ts`](./src/projects.ts), and their alternative text in the page |
| The infrastructure | [`src/underground.ts`](./src/underground.ts) |
| The map | [`src/hero.ts`](./src/hero.ts) and [`src/buildings.ts`](./src/buildings.ts) |
| The colours | [`src/svg.ts`](./src/svg.ts) |

Then run `node campus/main.ts` and commit the pictures too.

## Good to know

- Everything on the map is measured in metres and projected by [`src/iso.ts`](./src/iso.ts). The Trifoglio and the main building are in Leonardo, the gasometer and the sheds in Bovisa. The rest is ours.
- It is day on a light page and night on a dark one: same drawing, other palette. The cards and the buttons are one file each, which follows the theme by itself: GitHub rewrites the `<source>` of a dark theme and forgets its width.
- Text is drawn as shapes from [`fonts/glyphs.json`](./fonts/glyphs.json), so no picture carries a font. It is [DM Sans](https://github.com/googlefonts/dm-fonts), like our website, under the [Open Font License](./fonts/OFL.txt). [`fonts/bake.py`](./fonts/bake.py) makes that file again.
- Animations are CSS only, and stop for readers who ask for less motion.

The idea of a profile drawn by code comes from [Linea Corallo](https://github.com/lorenzocorallo/lorenzocorallo), [the lair](https://github.com/BIA3IA/BIA3IA) and [the homelab](https://github.com/viganogabriele/viganogabriele).
