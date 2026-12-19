# Rosie’s Pizzeria: build brief

Paste this whole file into your build agent (Grok build, Cursor) with the repo open. It describes what exists, what to build next and the rules to keep.

## What this project is

A marketing site for Rosie’s, a neighborhood Italian-American pizzeria in Youngstown, Ohio. It is a portfolio piece, so it has to look premium. Prices, hours and sourcing copy are placeholders. The reservation form only saves a local plan.

The site has two halves:

1. **The walk.** A scroll-driven first-person film. The visitor scrolls from the sidewalk, through the doors, down the dining room and sits at a table where the menu is waiting. Scroll controls playback time. It must feel like the place without holding the visitor hostage: three stops, two legs, and a visible "Skip the walk".
2. **The site.** Normal scrolling sections after the walk: the kitchen (pizza being built), the oven, one section per dish, sourcing, hours and reserve.

## What is already built (branch `scroll-world`)

- `app.js`: source for the walk engine, menu, pizza builder steps and visit planner. `site/app.js` is the bundle; never edit it by hand.
- `model.js`: the Three.js draggable pizza.
- `site/index.html`, `site/style.css`: layout and styles.
- `npm test` runs `check.cjs` against a simulated document. `npm run build` bundles and regenerates the standalone `Rosies-Pizzeria-3D.html`. `npm start` serves `site/` on port 8080.

### How the walk engine works

At the top of the walk in `app.js`:

```js
const stops=[ {label, still, alt, small, head, type, dwell}, ... ]
const legs=[ {clip, from, to}, ... ]   // one leg between each pair of stops
```

- Each stop rests on a sharp still. `dwell` is how many screen-heights of scroll it holds.
- Each leg scrubs a clip. The clip must start on the previous stop’s still and end on the next stop’s still.
- `from`/`to` cut a leg out of a longer file. Omit them and the leg plays the whole clip.
- A leg set to `null` crossfades the two stills.
- `stillMobile` and `clipMobile` are optional 9:16 versions used on portrait screens.
- Clips are fetched as blobs so every frame is seekable. Near the end of a leg the clip fades to the next stop’s still, so the resting image is always the sharp one.
- Reduced-motion users get the stills only.

## Step 1: the new stills and clips (done)

The new art was generated in Higgsfield on 19 December 2026 and is wired in:

| File | What it is |
|---|---|
| `site/stop-outside.jpg` | Storefront at dusk: white brick end unit, black steel windows, red awning, lit "Rosie’s Pizzeria" sign, olive trees |
| `site/stop-dining.jpg` | Large dining room: white brick, red booths both sides, green tile band, marble bar, gallery wall, open kitchen and oven at the back |
| `site/stop-table.jpg` | Seated at a booth looking down at the cream Rosie’s menu on an oak table |
| `site/kitchen.jpg` | Two cooks at the marble pass, one stretching dough, brick oven behind. Not used on the page yet |
| `site/leg1.mp4`, `site/leg1-m.mp4` | Sidewalk, through the doors, into the dining room (10s). Desktop at 1888 wide, phone at 1280 wide |
| `site/leg2.mp4`, `site/leg2-m.mp4` | Down the dining room to the table and menu (10s) |

The clips are encoded for scrubbing with a short keyframe interval. If you re-encode or add a clip, keep that:

```bash
ffmpeg -i raw.mp4 -an -vf "unsharp=3:3:0.4" -c:v libx264 -preset medium -crf 24 \
  -pix_fmt yuv420p -g 10 -keyint_min 10 -sc_threshold 0 -movflags +faststart site/legN.mp4
```

The phone clips are lighter encodes of the same 16:9 footage, not true 9:16 renders. The standalone `Rosies-Pizzeria-3D.html` embeds the stills only, so it crossfades between stops instead of playing the film.

The new interior is bright and the headline type over the walk is cream. Check contrast at each stop; strengthen the dark scrim (`#lobby:after`) or switch a stop’s type to dark ink if it is weak.

## Step 2: restyle the rest of the site

### Art direction

- Bright, clean, slightly modern, still a family place. White brick, white tile, light oak, marble.
- Color comes from deep red (booths, awning), emerald green tile, brass, terracotta floor.
- Keep the existing palette variables in `style.css` (`--red`, `--ink`, `--paper`, `--gold`, `--green`) and the custom lettering images. Brand colors do not change.
- Nothing dark and moody. The old stills were; the new ones are not.

### Reference 1, for the kitchen and dish sections

https://motionsites.ai/design/croissant-story (the "Crumb" bakery template). Take the idea, not the assets:

- A light, plain studio backdrop.
- One ingredient or dish floating in the center, dropping or assembling as you scroll.
- A short bold headline beside it, a one-line subhead, a section number.
- One idea per screen.

Apply it to:

- **Kitchen.** Open with `site/kitchen.jpg` (or a short kitchen clip) so the visitor sees the cooks. Then the pizza builds on a light backdrop: dough, sauce, cheese, toppings. The existing 3D pizza builder already does this motion. Restyle it; do not replace it. Each step gets a bold line and a sourcing note.
- **Dishes.** One section per dish in the same style, each with a sourcing note. The site should have several of these.

### Reference 2, for shapes and typography

https://www.pizza-amici.nl/ (their layout and shapes, our colors). Open it and study it before styling. From the markup: custom-shaped cards, stacked display headlines split over several lines, big stat numerals with a short caption, rounded pill buttons, a four-step "how it works" row, split image-and-text blocks. Do not copy their images, copy or colors.

### Content rules

- **Sourcing copy is placeholder.** Mark every invented supplier or origin in the code with a `// PLACEHOLDER` comment. Nothing invented ships as fact.
- **No "imported East Coast water" claim.** Blind tests show water makes little to no difference to dough. Lead with what holds up: long fermentation ("dough rested 48 hours") and a named flour. If a water line is wanted, "filtered and mineral-balanced" is defensible.
- **Consider a Brier Hill pie on the menu.** It is Youngstown’s own style: red sauce, red and green peppers, Romano, no mozzarella. It makes the site local. Not added yet; confirm with Mateo first.
- Keep the dinner menu dialog, the reservation planner and the "no reservation was sent" wording.

## Rules to keep

- The walk stays at three stops unless Mateo says otherwise. "Skip the walk", the stop dots and the header Menu and Reserve buttons must always work.
- All text stays live HTML over the film. Never bake copy into video or images.
- Phones get their own 9:16 stills and clips (`stillMobile`, `clipMobile`). Do not crop the 16:9 ones. Until they exist, phones use the 16:9 set.
- Respect `prefers-reduced-motion`: stills only, no scrubbing.
- 1080p for scrubbed clips. 4K hurts seek performance and load time.
- Run `npm test` and `npm run build` before every commit. Check in a real browser at desktop and phone widths; the tests use a simulated document.

## Portfolio tile

This site will sit in a card on Mateo’s portfolio next to a sage-green card and a black-and-gold card. The Rosie’s card background should be a burnt terracotta, with the laptop mockup inside showing the bright dining room.
