# เมืองสวนผัก: source of index.html

`index.html` in the folder above is built from here. Do not edit it by hand.

- Build: `python build.py ../index.html` joins the files in `parts/` in the order listed in `build.py`
- Check: `node syntax.js ../index.html` also finds names that are used twice

All parts end up in one script block, so they share their top-level names.

| Part | What is in it |
| --- | --- |
| `page.html`, `tail.html` | markup, styles and the help text |
| `data.js`, `types.js` | crops, goods, buildings, levels, kinds of island |
| `growth.js` | forms, lines, stars, and homes that merge |
| `world.js`, `sim.js`, `act.js` | saving, the clock and the numbers, what a tap does |
| `market.js`, `village.js` | stalls, customers and boats; cooks and the headman |
| `kit.js`, `flora.js`, `town.js`, `grown.js`, `bazaar.js` | drawings |
| `scene.js`, `reach.js` | the picture as a whole, working ranges |
| `panels.js`, `views.js`, `show.js`, `office.js`, `forms.js` | windows and buttons |
| `sound.js`, `input.js`, `cloud.js`, `start.js` | sound, touch and mouse, the account copy, start |

## Tests

All run in Node, no browser needed. `par.js` runs several cases of one file at once:
`node par.js t9.js ../index.html blocks away`

| File | Checks |
| --- | --- |
| `t1.js` | start and island shapes |
| `t2.js` | towns saved by the very first version (`base.html` is that version) |
| `t3.js` | prices and data |
| `t4.js FILE 9 busy` or `8 lazy` | a bot plays up to that level; `LOG=1` prints more |
| `t5.js` | the same town on two devices |
| `t6.js` | islands, recipes, 500 levels, workers |
| `t7.js` | stalls, day prices, traders, boats |
| `t8.js` | cooks and the headman |
| `t9.js` | forms, lines, stars, merged homes, random play (`SEED=n`) |
| `upgrade.js FILE SAVE.json` | a town saved by an older build opens whole |

`demo.js` writes a town full of buildings to look at, and `look.py` makes a copy of the page
with the drawing functions within reach (`window.peek`).
