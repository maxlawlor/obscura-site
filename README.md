# obscura.life

The Obscura homepage: one page, built with [Vite](https://vite.dev).

## Run it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` writes the finished site to `dist/`. Vercel runs it on every push.

## Change the work

Spots live in `public/content/portfolio.json`. Each one needs a `Title` ("Client – Spot name"),
a `VideoID` (the YouTube id) and a `Rank` (1 is the lead spot). They are written into the page
when it is built, so they show up without JavaScript and in search results. Thumbnails come
straight from YouTube.

Two settings sit at the top of `vite.config.js`:

- `HERO_FRAMES`: the three spots whose frames appear inside the headline.
- `FIRST_TILES`: how many spots show under the lead before "Show all".

To start a video a few seconds in (to skip a slate), add its id to `VIDEO_START_OFFSETS`
in `src/main.js`.

## Where things are

- `index.html`: the page and all of its copy.
- `src/style.css`: the look. Colours and sizes are named at the top.
- `src/main.js`: the headline's scatter and re-cut button, "Show all", the video player
  and the footer's secret.
- `public/`: files served as they are (logo, icons, font, portfolio list, sitemap).

The font is Red Hat Display, served from `public/fonts/` under the SIL Open Font License
(`public/fonts/OFL.txt`).
