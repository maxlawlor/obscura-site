import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// The spots come from public/content/portfolio.json, in Rank order.
// They are written into the page when it is built, so they are there without JavaScript.

// Frames shown inside the headline, by YouTube id. A missing id falls back to the next top-ranked spot.
const HERO_FRAMES = ['Xfr9SXqopos', 'DYv1lTRcBig', '0E8UHEjaqOw']
// Tiles shown under the lead spot before "Show all".
const FIRST_TILES = 9

const PORTFOLIO = fileURLToPath(new URL('./public/content/portfolio.json', import.meta.url))

const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function loadSpots() {
  return JSON.parse(readFileSync(PORTFOLIO, 'utf8'))
    .map((entry) => ({
      id: entry.VideoID || entry.id || entry.videoId,
      title: entry.Title || entry.title || '',
      rank: entry.Rank || 0,
    }))
    .filter((spot) => spot.id)
    .sort((a, b) => a.rank - b.rank)
    .map((spot) => {
      // "Client – Spot name" becomes two lines; a title without a dash stays on one.
      const [client, ...rest] = spot.title.split(/\s+[–—-]\s+/)
      return { ...spot, client: client || spot.title, name: rest.join(' – ') }
    })
}

// YouTube serves a 320px and a 1280px 16:9 thumbnail; the browser picks by the size given.
const image = (spot, sizes, attrs = '') =>
  `<img src="https://i.ytimg.com/vi/${esc(spot.id)}/maxresdefault.jpg" ` +
  `srcset="https://i.ytimg.com/vi/${esc(spot.id)}/mqdefault.jpg 320w, https://i.ytimg.com/vi/${esc(spot.id)}/maxresdefault.jpg 1280w" ` +
  `sizes="${sizes}" alt="" width="1280" height="720" data-yt="${esc(spot.id)}" decoding="async"${attrs}>`

const PLAY =
  '<svg class="spot__play" aria-hidden="true" width="52" height="52" viewBox="0 0 52 52">' +
  '<circle cx="26" cy="26" r="26" fill="currentColor"/><path d="M21 16.5 37 26 21 35.5Z" fill="#071B3F"/></svg>'

function spotLink(spot, { lead = false, extra = false } = {}) {
  const sizes = lead ? '(min-width: 900px) 66vw, 92vw' : '(min-width: 1130px) 30vw, (min-width: 740px) 46vw, 92vw'
  const classes = ['spot', lead && 'spot--lead', extra && 'spot--extra'].filter(Boolean).join(' ')
  return (
    `<a class="${classes}" href="https://youtu.be/${esc(spot.id)}" data-video="${esc(spot.id)}" data-title="${esc(spot.title)}">` +
    image(spot, sizes, ' loading="lazy"') +
    `<span class="spot__text">${lead ? PLAY : ''}<span class="spot__client">${esc(spot.client)}</span>` +
    (spot.name ? `<span class="spot__name">${esc(spot.name)}</span>` : '') +
    '</span></a>'
  )
}

function portfolio() {
  return {
    name: 'obscura-portfolio',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const spots = loadSpots()
        const [lead, ...rest] = spots
        const picked = HERO_FRAMES.map((id) => spots.find((spot) => spot.id === id)).filter(Boolean)
        const frames = [...picked, ...spots.filter((spot) => !picked.includes(spot))].slice(0, 3)
        const tiles = rest.map((spot, i) => spotLink(spot, { extra: i >= FIRST_TILES })).join('\n')

        return html
          .replace(/<!-- frame:(\d) (.*?) -->/g, (_, n, style) =>
            frames[n] ? image(frames[n], '(min-width: 1450px) 207px, 14.3vw', ` class="clip clip--frame" style="${style}"`) : '')
          .replace('<!-- spots:lead -->', lead ? spotLink(lead, { lead: true }) : '')
          .replace('<!-- spots:tiles -->', tiles)
          .replaceAll('<!-- spots:count -->', String(spots.length))
      },
    },
    handleHotUpdate({ file, server }) {
      if (file === PORTFOLIO) server.ws.send({ type: 'full-reload' })
    },
  }
}

export default defineConfig({
  plugins: [portfolio()],
})
