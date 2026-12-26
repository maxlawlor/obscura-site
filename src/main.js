// Obscura — page behaviour. The page reads and links without any of this.

// --- Headline: scatter and re-cut --------------------------------------------
// The page itself starts the pile and the first cut (see index.html); this adds the button.
const cut = document.getElementById('cut')
const recut = document.querySelector('.recut')

if (cut && recut) {
  recut.hidden = false
  recut.addEventListener('click', () => {
    clearTimeout(window.obscuraCut)
    cut.classList.toggle('is-pile')
  })
}

// --- Work: show all spots ----------------------------------------------------
const spots = document.getElementById('spots')
const more = document.getElementById('more')

if (spots && more && spots.querySelector('.spot--extra')) {
  more.hidden = false
  more.addEventListener('click', () => {
    const open = spots.classList.toggle('is-open')
    more.setAttribute('aria-expanded', String(open))
    more.textContent = open ? 'Show fewer spots' : `Show all ${more.dataset.total} spots`
    if (!open) more.scrollIntoView({ block: 'center' })
  })
}

// A video without a large thumbnail gets YouTube's small 4:3 placeholder; use the small 16:9 one instead.
function fixThumbnail(img) {
  if (!img.naturalWidth || img.dataset.fallback) return
  if (img.naturalHeight / img.naturalWidth > 0.7) {
    img.dataset.fallback = 'true'
    img.removeAttribute('srcset')
    img.src = `https://i.ytimg.com/vi/${img.dataset.yt}/mqdefault.jpg`
  }
}

for (const img of document.querySelectorAll('img[data-yt]')) {
  if (img.complete) fixThumbnail(img)
  img.addEventListener('load', () => fixThumbnail(img))
}

// --- Video player ------------------------------------------------------------
const lightbox = document.getElementById('lightbox')
const frame = document.getElementById('lightbox-frame')

// Per-video start offsets (seconds) to skip slates/beeps
const VIDEO_START_OFFSETS = { rfxJ3c8gAgc: 2, '486eRp3JdjI': 2, SZOTSaofOG4: 2 }

let player = null
let apiReady = null

// YouTube IFrame API, loaded when the first spot is opened. Rejects if it is blocked or slow.
function loadYouTubeAPI() {
  if (apiReady) return apiReady
  apiReady = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) return resolve()
    const giveUp = setTimeout(() => reject(new Error('YouTube player timed out')), 5000)
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(giveUp)
      resolve()
    }
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    tag.onerror = () => {
      clearTimeout(giveUp)
      reject(new Error('YouTube player blocked'))
    }
    document.head.appendChild(tag)
  })
  apiReady.catch(() => {
    apiReady = null
  })
  return apiReady
}

function stopPlayer() {
  if (player) {
    try {
      player.destroy()
    } catch (error) {
      // already gone
    }
    player = null
  }
  frame.replaceChildren()
}

async function play(id, title) {
  const start = VIDEO_START_OFFSETS[id] || 0
  stopPlayer()
  lightbox.setAttribute('aria-label', title ? `Playing ${title}` : 'Video player')
  lightbox.showModal()

  try {
    await loadYouTubeAPI()
    if (!lightbox.open) return
    const target = document.createElement('div')
    frame.replaceChildren(target)
    player = new window.YT.Player(target, {
      videoId: id,
      host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, vq: 'hd1080', hd: 1, start },
      events: {
        onReady: (event) => {
          if (start) event.target.seekTo(start, true)
          event.target.playVideo()
        },
      },
    })
  } catch (error) {
    // The API did not load: fall back to a plain embedded player.
    if (!lightbox.open) return
    const embed = document.createElement('iframe')
    embed.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0&start=${start}`
    embed.title = title || 'Video'
    embed.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
    embed.allowFullscreen = true
    frame.replaceChildren(embed)
  }
}

if (lightbox && frame && typeof lightbox.showModal === 'function') {
  document.addEventListener('click', (event) => {
    const spot = event.target.closest('a[data-video]')
    // Leave new-tab and modified clicks to the browser: the link goes to YouTube.
    if (!spot || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    play(spot.dataset.video, spot.dataset.title)
  })

  lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close())
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close()
  })
  lightbox.addEventListener('close', stopPlayer)
}

// --- Footer ------------------------------------------------------------------
const egg = document.getElementById('egg')
const eggSays = document.getElementById('egg-says')

if (egg && eggSays) {
  egg.addEventListener('click', () => {
    eggSays.hidden = !eggSays.hidden
    egg.setAttribute('aria-expanded', String(!eggSays.hidden))
  })
}
