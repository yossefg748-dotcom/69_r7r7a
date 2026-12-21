# 69 R7R7A — the gallery site

The site for **69 رحرحة**, the upcycling studio in Cairo: a corridor of one-of-one
pieces you can walk through, a shop floor, a house page, and birds that fly the
corridor. This is the full source, not the built output.

Live version: https://files.instinct.com/36yrmme7dwa2-69-r7r7a-the-gallery-shop

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

To make a static build:

```bash
npm run build      # writes dist/
npm run preview    # serves dist/ at http://localhost:4173
```

You need Node 18 or newer.

## What is where

```
index.html            the page shell
vite.config.ts        Vite + React, and one alias (see below)
src/main.tsx          mounts the app
src/App.tsx           the site: hero, gallery corridor, shop, house, about, editor
src/Look.tsx          the look settings (type, colours, layout) and the panel that edits them
src/Birds.tsx         the flock: hand-built WebGL sparrows, flight, tap to flush and catch
src/style.css         all of the site's styling
src/trap.ts           small guards for touch and drag
src/sparrowSound.ts   the sparrow audio, as data
src/heelSteps.ts      footsteps, as data
src/doorCreak.ts      the door creak, as data
src/fonts/            the Arabic and Latin faces the site uses
src/photos/           every photo and video on the site
```

## One thing to know about the code

The site was written to run inside Instinct's file runtime, so it imports a few
small helpers from `@instinct/files` (`FileRouter`, `Paragraph`, `Caption`,
`Facts`, `TextLink`, `Closing`, `FileCard`, and the `useLocalState`,
`useFileContext`, `useWakeAgent` hooks). That package is not public, so
`src/instinct-files.tsx` reimplements those pieces with plain React and the
`vite.config.ts` alias points `@instinct/files` at it.

Everything works with the stand-in except one button in the look settings that
sends a look back to the owner through Instinct; locally it says so instead of
sending. Settings you change are saved in your browser's local storage.

## The flock

`src/Birds.tsx` and `src/sparrowSound.ts` are the flock of sparrows that used to fly
the corridor, with the tap-to-flush and tap-to-catch game and the chirp ambience.
They are no longer imported by the site: the corridor is quiet now. The files are
kept so the flock can be brought back by importing `<Flock />` again where the
corridor renders.

## The site's own behaviour

- `?settings=1` on the URL shows the settings gear (type, colours, layout).
- The corridor: drag to walk, tap a piece to step closer, tap a bird to flush it,
  tap its body to catch it.
- Nothing the settings change reaches visitors until it is published.

Photos and the artwork belong to 69 رحرحة.

## Measurements on a new piece

A new piece can carry its measurements, in cm, and the piece page shows them under the description.
In `src/App.tsx`, in the piece's entry in `PIECES`, add a `size` with whatever is known:

    size: { length: 72, width: 58, sleeve: 60, note: 'Fits M to L.', noteAr: 'بيلبس M لـ L.' },

Fields: `length`, `width`, `depth`, `sleeve`, `waist` (numbers, cm), `note` and `noteAr` (text).
A piece with no `size` shows nothing extra.

## Delivery and shipping text

Delivery prices by governorate are in `DELIVERY` in `src/App.tsx`. The delivery time and the
outside-Egypt line on the About page are in `site.config.json` under `order.shipping`.
`order.usdRate` (EGP per dollar) drives the approximate dollar price; 0 hides it.
