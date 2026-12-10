const { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, createContext, useContext } = React

const uid = () => Math.random().toString(36).slice(2, 10)
const cx = (...a) => a.filter(Boolean).join(' ')
const clone = (o) => JSON.parse(JSON.stringify(o))
const link = (label, href) => ({ label, href })

/* ── Sample imagery ─────────────────────────────────────────────
   Painted on a canvas at load so the prototype needs no network.
   In Phase 2 these are uploads in Firebase Storage. */
function rng(seed) {
  let s = seed >>> 0
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}
function paint(w, h, seed, fn) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h, rng(seed))
  return c.toDataURL('image/jpeg', 0.84)
}
function vgrad(g, h, stops) {
  const gr = g.createLinearGradient(0, 0, 0, h)
  stops.forEach(([o, col]) => gr.addColorStop(o, col))
  return gr
}
function glow(g, x, y, rad, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad)
  gr.addColorStop(0, col.replace('A', a))
  gr.addColorStop(0.55, col.replace('A', a * 0.45))
  gr.addColorStop(1, col.replace('A', 0))
  g.fillStyle = gr
  g.beginPath()
  g.arc(x, y, rad, 0, Math.PI * 2)
  g.fill()
}
function bokeh(g, r, n, x0, y0, w, h, cols, rmin, rmax, a) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < n; i++) {
    glow(g, x0 + r() * w, y0 + r() * h, rmin + r() * (rmax - rmin), cols[Math.floor(r() * cols.length)], a * (0.4 + r() * 0.6))
  }
  g.restore()
}
function beam(g, x, y, ang, spread, len, col, a) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  const x1 = x + Math.sin(ang - spread) * len, y1 = y + Math.cos(ang - spread) * len
  const x2 = x + Math.sin(ang + spread) * len, y2 = y + Math.cos(ang + spread) * len
  const gr = g.createLinearGradient(x, y, (x1 + x2) / 2, (y1 + y2) / 2)
  gr.addColorStop(0, col.replace('A', a))
  gr.addColorStop(1, col.replace('A', 0))
  g.fillStyle = gr
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x1, y1)
  g.lineTo(x2, y2)
  g.closePath()
  g.fill()
  g.restore()
}
function crowd(g, w, h, r, y, col, s) {
  g.fillStyle = col
  for (let x = -20; x < w + 40; x += (30 + r() * 26) * s) {
    const hy = y + r() * 16 * s, hr = (12 + r() * 5) * s
    g.beginPath()
    g.arc(x, hy, hr, 0, Math.PI * 2)
    g.fill()
    g.beginPath()
    g.ellipse(x, hy + hr * 2.7, hr * 2.2, hr * 1.9, 0, Math.PI, 0)
    g.fill()
    g.fillRect(x - hr * 2.2, hy + hr * 2.7, hr * 4.4, h)
  }
}
function figure(g, x, y, s, col) {
  g.fillStyle = col
  g.strokeStyle = col
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath()
  g.arc(x, y, 19 * s, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.moveTo(x - 44 * s, y + 260 * s)
  g.quadraticCurveTo(x - 50 * s, y + 46 * s, x, y + 32 * s)
  g.quadraticCurveTo(x + 50 * s, y + 46 * s, x + 44 * s, y + 260 * s)
  g.closePath()
  g.fill()
  g.lineWidth = 15 * s
  g.beginPath()
  g.moveTo(x + 30 * s, y + 56 * s)
  g.lineTo(x + 78 * s, y + 4 * s)
  g.lineTo(x + 104 * s, y - 58 * s)
  g.stroke()
  g.beginPath()
  g.moveTo(x - 30 * s, y + 56 * s)
  g.lineTo(x - 82 * s, y + 30 * s)
  g.lineTo(x - 112 * s, y - 6 * s)
  g.stroke()
  g.lineWidth = 3 * s
  g.beginPath()
  g.moveTo(x + 104 * s, y - 58 * s)
  g.lineTo(x + 150 * s, y - 118 * s)
  g.stroke()
}
function bust(g, x, y, s, col) {
  g.fillStyle = col
  g.beginPath()
  g.ellipse(x, y, 92 * s, 118 * s, 0, 0, Math.PI * 2)
  g.fill()
  g.fillRect(x - 40 * s, y + 80 * s, 80 * s, 90 * s)
  g.beginPath()
  g.moveTo(x - 300 * s, y + 520 * s)
  g.quadraticCurveTo(x - 290 * s, y + 190 * s, x, y + 160 * s)
  g.quadraticCurveTo(x + 290 * s, y + 190 * s, x + 300 * s, y + 520 * s)
  g.closePath()
  g.fill()
}

function makeImages() {
  const L = [1600, 1040]
  return {
    stage: paint(...L, 3, (g, w, h, r) => {
      g.fillStyle = vgrad(g, h, [[0, '#07040a'], [0.55, '#1c0b18'], [1, '#2b0d18']])
      g.fillRect(0, 0, w, h)
      bokeh(g, r, 36, 0, 0, w, h * 0.7, ['rgba(130,40,130,A)', 'rgba(210,50,90,A)'], 80, 260, 0.12)
      for (let i = 0; i < 8; i++) beam(g, w * (0.06 + i * 0.125), -20, (r() - 0.5) * 0.9, 0.08, h * 1.15, i % 2 ? 'rgba(255,60,110,A)' : 'rgba(255,190,120,A)', 0.32)
      g.save(); g.globalCompositeOperation = 'lighter'
      glow(g, w * 0.5, h * 0.74, w * 0.5, 'rgba(255,110,90,A)', 0.4)
      for (let i = 0; i < 14; i++) glow(g, w * (0.04 + i * 0.07), 34, 26, 'rgba(255,230,200,A)', 0.9)
      g.restore()
      g.fillStyle = vgrad(g, h, [[0.74, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']])
      g.fillRect(0, 0, w, h)
      crowd(g, w, h, r, h * 0.8, '#040204', 2.3)
    }),
    park: paint(...L, 11, (g, w, h, r) => {
      g.fillStyle = vgrad(g, h, [[0, '#18214d'], [0.42, '#563c70'], [0.72, '#df7f68'], [1, '#f3b47c']])
      g.fillRect(0, 0, w, h)
      g.save(); g.globalCompositeOperation = 'lighter'
      glow(g, w * 0.5, h * 0.78, w * 0.32, 'rgba(255,220,170,A)', 0.6)
      g.restore()
      g.fillStyle = '#f7e4c8'
      g.beginPath(); g.ellipse(w * 0.5, h * 0.8, w * 0.19, h * 0.28, 0, Math.PI, 0); g.fill()
      g.strokeStyle = 'rgba(160,110,80,0.5)'; g.lineWidth = 6
      for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(w * 0.5, h * 0.8, w * 0.19 * (1 - k * 0.16), h * 0.28 * (1 - k * 0.16), 0, Math.PI, 0); g.stroke() }
      g.fillStyle = '#100c1a'
      g.fillRect(0, h * 0.8, w, h)
      for (let i = 0; i < 70; i++) {
        const left = i % 2 === 0
        const x = left ? r() * w * 0.24 : w - r() * w * 0.24
        g.beginPath(); g.arc(x, h * (0.28 + r() * 0.55), 40 + r() * 70, 0, Math.PI * 2); g.fill()
      }
      for (let k = 0; k < 3; k++) {
        const y0 = h * (0.1 + k * 0.07), sag = 90 + k * 30
        for (let t = 0; t <= 1.0001; t += 0.025) {
          const x = t * w, y = y0 + Math.sin(t * Math.PI) * sag
          g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 18, 'rgba(255,214,140,A)', 0.95); g.restore()
        }
      }
      crowd(g, w, h, r, h * 0.9, '#07050c', 1.1)
    }),
    orchestra: paint(...L, 7, (g, w, h, r) => {
      g.fillStyle = vgrad(g, h, [[0, '#1a0c05'], [0.55, '#4d2610'], [1, '#140904']])
      g.fillRect(0, 0, w, h)
      bokeh(g, r, 60, 0, 0, w, h * 0.6, ['rgba(255,170,80,A)', 'rgba(255,210,140,A)', 'rgba(200,90,40,A)'], 20, 120, 0.35)
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, w * 0.55, h * 0.2, w * 0.45, 'rgba(255,180,90,A)', 0.3); g.restore()
      const rows = [[h * 0.56, 0.75], [h * 0.72, 1.05]]
      rows.forEach(([y, s]) => {
        g.fillStyle = '#0b0503'; g.strokeStyle = '#0b0503'; g.lineCap = 'round'
        for (let x = 40 + r() * 60; x < w; x += 150 * s + r() * 40) {
          g.beginPath(); g.arc(x, y, 18 * s, 0, Math.PI * 2); g.fill()
          g.beginPath(); g.ellipse(x, y + 70 * s, 46 * s, 50 * s, 0, Math.PI, 0); g.fill()
          g.fillRect(x - 46 * s, y + 70 * s, 92 * s, h)
          g.lineWidth = 3 * s
          g.beginPath(); g.moveTo(x - 70 * s, y + 20 * s); g.lineTo(x + 60 * s, y + 70 * s); g.stroke()
          g.lineWidth = 4 * s
          g.beginPath(); g.moveTo(x + 70 * s, y + 40 * s); g.lineTo(x + 70 * s, y + 160 * s); g.stroke()
          g.save(); g.translate(x + 70 * s, y + 34 * s); g.rotate(-0.25); g.fillRect(-26 * s, -18 * s, 52 * s, 32 * s); g.restore()
        }
      })
    }),
    brass: paint(...L, 19, (g, w, h, r) => {
      g.fillStyle = '#0c0905'
      g.fillRect(0, 0, w, h)
      bokeh(g, r, 50, 0, 0, w, h, ['rgba(255,190,90,A)', 'rgba(255,150,60,A)'], 10, 70, 0.4)
      const cx0 = w * 0.62, cy0 = h * 0.52
      for (let k = 14; k > 0; k--) {
        const rad = h * 0.04 * k
        const gr = g.createRadialGradient(cx0 - rad * 0.3, cy0 - rad * 0.3, rad * 0.1, cx0, cy0, rad)
        gr.addColorStop(0, k % 2 ? '#f6d27a' : '#b8862e')
        gr.addColorStop(0.7, k % 2 ? '#a06a1c' : '#6e4510')
        gr.addColorStop(1, '#2a1806')
        g.fillStyle = gr
        g.beginPath(); g.arc(cx0, cy0, rad, 0, Math.PI * 2); g.fill()
      }
      g.fillStyle = '#0c0905'; g.beginPath(); g.arc(cx0, cy0, h * 0.06, 0, Math.PI * 2); g.fill()
      g.save(); g.globalCompositeOperation = 'lighter'
      g.strokeStyle = 'rgba(255,240,200,0.55)'; g.lineWidth = 10
      g.beginPath(); g.arc(cx0, cy0, h * 0.5, Math.PI * 1.1, Math.PI * 1.45); g.stroke()
      glow(g, cx0 - h * 0.28, cy0 - h * 0.3, 90, 'rgba(255,245,220,A)', 0.8)
      g.restore()
    }),
    hall: paint(...L, 23, (g, w, h, r) => {
      g.fillStyle = vgrad(g, h, [[0, '#1d0a0c'], [0.3, '#3a0f15'], [1, '#12050a']])
      g.fillRect(0, 0, w, h)
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, w * 0.5, h * 0.06, w * 0.55, 'rgba(255,200,150,A)', 0.45); g.restore()
      g.fillStyle = '#e9d6b8'; g.fillRect(w * 0.22, h * 0.1, w * 0.56, h * 0.12)
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(w * 0.22, h * 0.19, w * 0.56, h * 0.03)
      for (let k = 0; k < 11; k++) {
        const t = k / 10, y = h * (0.3 + Math.pow(t, 1.35) * 0.72), sh = 22 + t * 70, sw = 34 + t * 92
        for (let x = -sw; x < w + sw; x += sw * 1.08) {
          const yy = y + Math.pow((x - w / 2) / w, 2) * 140
          g.fillStyle = k % 2 ? '#7d1622' : '#8f1c29'
          g.beginPath(); g.roundRect(x, yy, sw, sh, sw * 0.22); g.fill()
          g.fillStyle = 'rgba(255,190,170,0.18)'; g.fillRect(x + sw * 0.1, yy + 3, sw * 0.8, 3 + t * 4)
        }
      }
    }),
    conductor: paint(...L, 29, (g, w, h, r) => {
      g.fillStyle = vgrad(g, h, [[0, '#06070b'], [1, '#12131c']])
      g.fillRect(0, 0, w, h)
      bokeh(g, r, 40, 0, h * 0.15, w, h * 0.5, ['rgba(120,150,255,A)', 'rgba(255,200,140,A)'], 14, 60, 0.35)
      beam(g, w * 0.5, -40, 0, 0.2, h * 1.2, 'rgba(255,245,225,A)', 0.42)
      g.save(); g.globalCompositeOperation = 'lighter'
      g.fillStyle = 'rgba(255,240,220,0.22)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.9, w * 0.2, h * 0.06, 0, 0, Math.PI * 2); g.fill()
      g.restore()
      figure(g, w * 0.5, h * 0.42, 1.4, '#020203')
    }),
    portrait: paint(900, 1125, 31, (g, w, h) => {
      const gr = g.createRadialGradient(w * 0.35, h * 0.3, 40, w * 0.5, h * 0.5, w)
      gr.addColorStop(0, '#3b6c72'); gr.addColorStop(1, '#0c1d22')
      g.fillStyle = gr; g.fillRect(0, 0, w, h)
      bust(g, w * 0.52, h * 0.42, 1.25, '#17110f')
      g.save(); g.globalCompositeOperation = 'lighter'
      g.beginPath(); g.rect(w * 0.55, 0, w, h); g.clip()
      g.strokeStyle = 'rgba(255,196,140,0.55)'; g.lineWidth = 10
      g.beginPath(); g.ellipse(w * 0.52 - 4, h * 0.42, 92 * 1.25, 118 * 1.25, 0, -Math.PI / 2, Math.PI / 2); g.stroke()
      g.restore()
    }),
    portrait2: portrait(37, '#b8763c', '#2a1509', '#140d09', 'rgba(150,200,255,0.5)', 0.46, -1),
    portrait3: portrait(41, '#6b5a8e', '#17122a', '#120e18', 'rgba(255,200,160,0.5)', 0.5, 1),
    portrait4: portrait(43, '#8a9a6a', '#1a2012', '#11140c', 'rgba(255,230,180,0.45)', 0.54, -1)
  }
}
function portrait(seed, c0, c1, body, rim, x, side) {
  return paint(900, 1125, seed, (g, w, h) => {
    const gr = g.createRadialGradient(w * 0.6, h * 0.25, 40, w * 0.5, h * 0.5, w)
    gr.addColorStop(0, c0); gr.addColorStop(1, c1)
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
    bust(g, w * x, h * 0.44, 1.2, body)
    g.save(); g.globalCompositeOperation = 'lighter'
    g.beginPath(); side < 0 ? g.rect(0, 0, w * (x - 0.02), h) : g.rect(w * (x + 0.02), 0, w, h); g.clip()
    g.strokeStyle = rim; g.lineWidth = 9
    g.beginPath(); g.ellipse(w * x - side * 4, h * 0.44, 92 * 1.2, 118 * 1.2, 0, -Math.PI / 2, Math.PI * 1.5); g.stroke()
    g.restore()
  })
}

function svgData(s) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)
}
function logoSvg(mark, text, font, size, weight, sub, spacing) {
  const ty = sub ? 44 : 50
  return svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><g fill="#1b1b1b" stroke="none">${mark}` +
      `<text x="76" y="${ty}" font-family="${font}" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing || 0}">${text}</text>` +
      (sub ? `<text x="77" y="63" font-family="Helvetica, Arial, sans-serif" font-size="10.5" font-weight="600" letter-spacing="3.2">${sub}</text>` : '') +
      `</g></svg>`
  )
}
const LOGOS = [
  { name: 'Northshore Bank', src: logoSvg('<circle cx="38" cy="40" r="24" fill="none" stroke="#1b1b1b" stroke-width="4"/><path d="M20 44c6-6 12-6 18 0s12 6 18 0" fill="none" stroke="#1b1b1b" stroke-width="4"/>', 'NORTHSHORE', 'Georgia, serif', 23, 400, 'BANK &amp; TRUST', 1.5) },
  { name: 'Calder & Finch', src: logoSvg('<rect x="18" y="20" width="26" height="26" transform="rotate(45 31 33)"/><rect x="32" y="30" width="26" height="26" fill="none" stroke="#1b1b1b" stroke-width="3.5" transform="rotate(45 45 43)"/>', 'Calder &amp; Finch', 'Georgia, serif', 27, 400, '', 0) },
  { name: 'Pelican Air', src: logoSvg('<path d="M14 54 L38 18 L62 54 L50 54 L38 36 L26 54 Z"/>', 'PELICAN AIR', 'Helvetica, Arial, sans-serif', 24, 800, '', 1) },
  { name: 'Marlow Health', src: logoSvg('<circle cx="38" cy="40" r="24"/><path d="M38 28v24M26 40h24" stroke="#fff" stroke-width="7"/>', 'Marlow', 'Helvetica, Arial, sans-serif', 29, 700, 'HEALTH', 0) },
  { name: 'Tidewater Press', src: logoSvg('<path d="M14 30c8-7 16-7 24 0s16 7 24 0M14 42c8-7 16-7 24 0s16 7 24 0M14 54c8-7 16-7 24 0s16 7 24 0" fill="none" stroke="#1b1b1b" stroke-width="4.5"/>', 'Tidewater', 'Georgia, serif', 29, 700, 'PRESS', 0) },
  { name: 'Oakline Realty', src: logoSvg('<path d="M38 14c16 10 20 30 0 52c-20-22-16-42 0-52z"/><path d="M38 24v40" stroke="#fff" stroke-width="3"/>', 'OAKLINE', 'Arial Black, Helvetica, sans-serif', 25, 900, 'REALTY GROUP', 2) }
]

const IMG = makeImages()
const PHOTO_LIBRARY = [
  { src: IMG.stage, alt: 'Stage lights over a packed concert crowd' },
  { src: IMG.park, alt: 'The bandshell glowing at dusk under strings of lights' },
  { src: IMG.orchestra, alt: 'Violinists in warm stage light' },
  { src: IMG.brass, alt: 'Close-up of a polished French horn bell' },
  { src: IMG.hall, alt: 'Rows of red seats in the concert hall' },
  { src: IMG.conductor, alt: 'The conductor in a single spotlight' },
  { src: IMG.portrait, alt: 'Portrait of Margaret Ellison' },
  { src: IMG.portrait2, alt: 'Portrait of Marcus Lee' },
  { src: IMG.portrait3, alt: 'Portrait of Priya Raman' },
  { src: IMG.portrait4, alt: 'Portrait of Tom Alvarez' }
]
const LOGO_LIBRARY = LOGOS.map((l) => ({ src: l.src, alt: l.name }))
// The Bubbles Bash background video ships next to the page; its poster is inlined at build time.
const BUBBLES_POSTER = '__BUBBLES_POSTER__'
const VIDEO_LIBRARY = [{ src: 'media/bubbles.mp4', poster: BUBBLES_POSTER, alt: 'Floating bubbles' }]
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches

/* First frame of an uploaded video, used as its poster while it loads. */
function posterFrom(url) {
  return new Promise((done) => {
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.src = url
    v.addEventListener('loadeddata', () => (v.currentTime = Math.min(1, (v.duration || 2) / 2)), { once: true })
    v.addEventListener('seeked', () => {
      try {
        const c = document.createElement('canvas')
        const s = Math.min(1, 960 / v.videoWidth)
        c.width = v.videoWidth * s
        c.height = v.videoHeight * s
        c.getContext('2d').drawImage(v, 0, 0, c.width, c.height)
        done(c.toDataURL('image/jpeg', 0.8))
      } catch {
        done('')
      }
    }, { once: true })
    v.addEventListener('error', () => done(''), { once: true })
  })
}

/* ── Rich text: the only formatting allowed is structure, never style ── */
const RICH_TAGS = { P: 'p', DIV: 'p', H1: 'h3', H2: 'h3', H3: 'h3', H4: 'h3', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', A: 'a', UL: 'ul', OL: 'ol', LI: 'li', BR: 'br' }
const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'IMG', 'VIDEO', 'AUDIO', 'META', 'LINK'])
const INLINE = new Set(['strong', 'em', 'a', 'br'])
const safeHref = (h) => /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s()-]+|\/[^\s]*|#[\w-]+)$/i.test((h || '').trim())
const escapeText = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (s) => escapeText(s).replace(/"/g, '&quot;')

function sanitizeHTML(html) {
  const doc = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html')
  const out = document.createElement('div')
  const walk = (src, dst) => {
    for (const n of Array.from(src.childNodes)) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); continue }
      if (n.nodeType !== 1 || DROP_TAGS.has(n.tagName)) continue
      const tag = RICH_TAGS[n.tagName]
      if (!tag) { walk(n, dst); continue }
      if (tag === 'a') {
        const href = (n.getAttribute('href') || '').trim()
        if (!safeHref(href)) { walk(n, dst); continue }
        const a = document.createElement('a')
        a.setAttribute('href', href)
        walk(n, a)
        dst.appendChild(a)
        continue
      }
      const el = document.createElement(tag)
      walk(n, el)
      dst.appendChild(el)
    }
  }
  walk(doc.body, out)
  // Loose text and inline tags at the top level get wrapped in paragraphs.
  const fixed = document.createElement('div')
  let para = null
  for (const n of Array.from(out.childNodes)) {
    const inline = n.nodeType === 3 || INLINE.has(n.nodeName.toLowerCase())
    if (inline) {
      if (n.nodeType === 3 && !n.nodeValue.trim() && !para) continue
      if (!para) { para = document.createElement('p'); fixed.appendChild(para) }
      para.appendChild(n)
    } else {
      para = null
      fixed.appendChild(n)
    }
  }
  for (const el of Array.from(fixed.querySelectorAll('p, h3, li'))) {
    if (!el.textContent.trim()) el.remove()
  }
  return fixed.innerHTML
}
const isEmptyHTML = (html) => !(html || '').replace(/<br\s*\/?>/gi, '').replace(/<[^>]+>/g, '').trim()

/* ── Icons (Lucide shapes) ──────────────────────────── */
const ICONS = {
  grip: [{ c: [9, 5, 1] }, { c: [9, 12, 1] }, { c: [9, 19, 1] }, { c: [15, 5, 1] }, { c: [15, 12, 1] }, { c: [15, 19, 1] }],
  plus: ['M5 12h14', 'M12 5v14'],
  copy: [{ r: [8, 8, 14, 14, 2] }, 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'],
  eye: ['M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0', { c: [12, 12, 3] }],
  eyeOff: ['M10.73 5.08a10.74 10.74 0 0 1 11.2 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49', 'M14.08 14.16a3 3 0 0 1-4.24-4.24', 'M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14', 'm2 2 20 20'],
  trash: ['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'],
  up: ['m5 12 7-7 7 7', 'M12 19V5'],
  down: ['M12 5v14', 'm19 12-7 7-7-7'],
  undo: ['M9 14 4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  redo: ['m15 14 5-5-5-5', 'M20 9H9.5a5.5 5.5 0 0 0 0 11H13'],
  monitor: [{ r: [2, 3, 20, 14, 2] }, 'M8 21h8', 'M12 17v4'],
  tablet: [{ r: [4, 2, 16, 20, 2] }, 'M12 18h.01'],
  phone: [{ r: [6, 2, 12, 20, 2] }, 'M12 18h.01'],
  image: [{ r: [3, 3, 18, 18, 2] }, { c: [9, 9, 2] }, 'm21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21'],
  upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm17 8-5-5-5 5', 'M12 3v12'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  link: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  unlink: ['m18.84 12.25 1.72-1.71a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'm5.17 11.75-1.71 1.71a5 5 0 0 0 7.07 7.07l1.71-1.71', 'M8 2v3', 'M2 8h3', 'M16 22v-3', 'M22 16h-3'],
  bold: ['M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8'],
  italic: ['M19 4h-9', 'M14 20H5', 'M15 4 9 20'],
  heading: ['M6 12h12', 'M6 20V4', 'M18 20V4'],
  list: ['M3 12h.01', 'M3 18h.01', 'M3 6h.01', 'M8 12h13', 'M8 18h13', 'M8 6h13'],
  braces: ['M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1', 'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1'],
  check: ['M20 6 9 17l-5-5'],
  lock: [{ r: [3, 11, 18, 11, 2] }, 'M7 11V7a5 5 0 0 1 10 0v4'],
  layers: ['M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z', 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65', 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65'],
  sliders: ['M20 7h-9', 'M14 17H5', { c: [17, 17, 3] }, { c: [7, 7, 3] }],
  pencil: ['M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z'],
  chev: ['m6 9 6 6 6-6'],
  palette: [{ c: [13.5, 6.5, 0.5] }, { c: [17.5, 10.5, 0.5] }, { c: [8.5, 7.5, 0.5] }, { c: [6.5, 12.5, 0.5] }, 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z'],
  dash: ['M5 12h14'],
  play: ['M6 3l14 9-14 9V3z'],
  pause: [{ r: [6, 4, 4, 16, 1] }, { r: [14, 4, 4, 16, 1] }],
  video: ['m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5', { r: [2, 6, 14, 12, 2] }],
  pin: ['M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0', { c: [12, 10, 3] }],
  calendar: [{ r: [3, 4, 18, 18, 2] }, 'M16 2v4', 'M8 2v4', 'M3 10h18'],
  music: ['M9 18V5l12-2v13', { c: [6, 18, 3] }, { c: [18, 16, 3] }],
  ticket: ['M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z', 'M13 5v2', 'M13 17v2', 'M13 11v2'],
  heart: ['M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', { c: [9, 7, 4] }, 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  megaphone: ['m3 11 18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'],
  award: [{ c: [12, 8, 6] }, 'M15.48 12.89 17 22l-5-3-5 3 1.52-9.11'],
  gift: [{ r: [3, 8, 18, 4, 1] }, 'M12 8v13', 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7', 'M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5'],
  star: ['M11.53 2.3a.53.53 0 0 1 .94 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.12 2.12 0 0 0 1.6-1.16z'],
  mic: [{ r: [9, 2, 6, 13, 3] }, 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 19v3'],
  graduation: ['M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z', 'M22 10v6', 'M6 12.5V16a6 3 0 0 0 12 0v-3.5'],
  book: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'],
  globe: [{ c: [12, 12, 10] }, 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  facebook: ['M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z'],
  instagram: [{ r: [2, 2, 20, 20, 5] }, 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z', 'M17.5 6.5h.01'],
  youtube: ['M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17', 'm10 15 5-3-5-3z']
}
function Icon({ name, size = 16, className }) {
  return (
    <svg className={cx('ic', className)} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(ICONS[name] || []).map((p, i) =>
        typeof p === 'string' ? <path key={i} d={p} /> : p.c ? <circle key={i} cx={p.c[0]} cy={p.c[1]} r={p.c[2]} /> : <rect key={i} x={p.r[0]} y={p.r[1]} width={p.r[2]} height={p.r[3]} rx={p.r[4]} />
      )}
    </svg>
  )
}

/* ── Schematic thumbnails for blocks and variants ───── */
const ART = {
  'hero.layout.bleed': [[0, 0, 60, 40, 'i'], [5, 19, 30, 4.5, 'w'], [5, 26, 20, 2, 'w'], [5, 31, 11, 4, 'a']],
  'hero.layout.split': [[4, 11, 24, 4.5, 'h'], [4, 18, 20, 2, 't'], [4, 22, 16, 2, 't'], [4, 28, 11, 4, 'a'], [33, 4, 23, 32, 'i']],
  'hero.layout.type': [[4, 7, 48, 6, 'h'], [4, 15, 36, 6, 'h'], [4, 25, 26, 2, 't'], [4, 31, 11, 4, 'a']],
  'richText.columns.one': [[4, 6, 18, 4, 'h'], [26, 6, 30, 2, 't'], [26, 11, 30, 2, 't'], [26, 16, 26, 2, 't'], [26, 21, 30, 2, 't'], [26, 26, 22, 2, 't'], [26, 31, 28, 2, 't']],
  'richText.columns.two': [[4, 5, 24, 4, 'h'], [4, 14, 24, 2, 't'], [4, 19, 24, 2, 't'], [4, 24, 20, 2, 't'], [4, 29, 24, 2, 't'], [32, 14, 24, 2, 't'], [32, 19, 24, 2, 't'], [32, 24, 18, 2, 't'], [32, 29, 24, 2, 't']],
  'richText.style.standard': [[4, 6, 18, 4, 'h'], [26, 6, 30, 2, 't'], [26, 11, 30, 2, 't'], [26, 16, 26, 2, 't'], [26, 21, 30, 2, 't'], [26, 26, 22, 2, 't']],
  'richText.style.lead': [[4, 6, 18, 4, 'h'], [26, 6, 30, 3.6, 'h'], [26, 12, 24, 3.6, 'h'], [26, 20, 30, 2, 't'], [26, 25, 26, 2, 't'], [26, 30, 22, 2, 't']],
  'textImage.side.left': [[4, 5, 24, 30, 'i'], [33, 12, 20, 3.5, 'h'], [33, 18, 22, 2, 't'], [33, 22, 18, 2, 't'], [33, 28, 10, 2, 'a']],
  'textImage.side.right': [[32, 5, 24, 30, 'i'], [4, 12, 20, 3.5, 'h'], [4, 18, 22, 2, 't'], [4, 22, 18, 2, 't'], [4, 28, 10, 2, 'a']],
  'textImage.frame.framed': [[5, 7, 22, 26, 'i'], [33, 14, 20, 3.5, 'h'], [33, 20, 18, 2, 't'], [33, 24, 14, 2, 't']],
  'textImage.frame.bleed': [[0, 0, 28, 40, 'i'], [33, 14, 20, 3.5, 'h'], [33, 20, 18, 2, 't'], [33, 24, 14, 2, 't']],
  'photoGrid.layout.mosaic': [[4, 4, 20, 3, 'h'], [4, 11, 25, 25, 'i'], [31, 11, 12, 11.5, 'i'], [44.5, 11, 11.5, 11.5, 'i'], [31, 24.5, 12, 11.5, 'i'], [44.5, 24.5, 11.5, 11.5, 'i']],
  'photoGrid.layout.three': [[4, 4, 20, 3, 'h'], [4, 11, 16, 11, 'i'], [22, 11, 16, 11, 'i'], [40, 11, 16, 11, 'i'], [4, 24, 16, 11, 'i'], [22, 24, 16, 11, 'i'], [40, 24, 16, 11, 'i']],
  'photoGrid.layout.two': [[4, 4, 20, 3, 'h'], [4, 11, 25, 12, 'i'], [31, 11, 25, 12, 'i'], [4, 25, 25, 11, 'i'], [31, 25, 25, 11, 'i']],
  'events.layout.list': [[4, 4, 22, 3.5, 'h'], [4, 12, 5, 6, 'a'], [13, 12.5, 24, 2.5, 'h'], [13, 16.5, 14, 1.6, 't'], [46, 13, 10, 4, 'c'], [4, 21.5, 5, 6, 'a'], [13, 22, 26, 2.5, 'h'], [13, 26, 16, 1.6, 't'], [46, 22.5, 10, 4, 'c'], [4, 31, 5, 6, 'a'], [13, 31.5, 22, 2.5, 'h'], [13, 35.5, 12, 1.6, 't'], [46, 32, 10, 4, 'c']],
  'events.layout.cards': [[4, 4, 22, 3.5, 'h'], [4, 12, 16, 24, 'c'], [6.5, 15, 7, 4, 'a'], [6.5, 22, 11, 2, 'h'], [6.5, 26, 8, 1.6, 't'], [22, 12, 16, 24, 'c'], [24.5, 15, 7, 4, 'a'], [24.5, 22, 11, 2, 'h'], [24.5, 26, 8, 1.6, 't'], [40, 12, 16, 24, 'c'], [42.5, 15, 7, 4, 'a'], [42.5, 22, 11, 2, 'h'], [42.5, 26, 8, 1.6, 't']],
  'quote.layout.statement': [[4, 5, 7, 7, 'a'], [4, 16, 50, 3.6, 'h'], [4, 22, 44, 3.6, 'h'], [4, 32, 6, 1, 'a'], [12, 31, 14, 2.4, 't']],
  'quote.layout.portrait': [[4, 5, 18, 30, 'i'], [27, 8, 6, 5, 'a'], [27, 16, 28, 3, 'h'], [27, 21, 24, 3, 'h'], [27, 29, 12, 2, 't']],
  'cta.style.band': [[0, 6, 60, 28, 'f'], [5, 13, 26, 4.5, 'w'], [5, 21, 20, 2, 'w'], [42, 18, 13, 5, 'w']],
  'cta.style.card': [[4, 6, 52, 28, 'c'], [9, 12, 24, 4.5, 'h'], [9, 20, 20, 2, 't'], [40, 18, 12, 5, 'a']],
  'pageHeader.background.photo': [[0, 0, 60, 40, 'i'], [5, 11, 18, 1.4, 'w'], [5, 15.5, 8, 1.4, 'a'], [5, 19.5, 32, 5, 'w'], [5, 27.5, 24, 1.6, 'w']],
  'pageHeader.background.plain': [[5, 11, 18, 1.4, 't'], [5, 15.5, 8, 1.4, 'a'], [5, 19.5, 32, 5, 'h'], [5, 27.5, 24, 1.6, 't'], [0, 37, 60, 0.6, 't']],
  'pageHeader.align.left': [[0, 0, 60, 40, 'i'], [5, 11, 18, 1.4, 'w'], [5, 15.5, 8, 1.4, 'a'], [5, 19.5, 32, 5, 'w'], [5, 27.5, 24, 1.6, 'w']],
  'pageHeader.align.center': [[0, 0, 60, 40, 'i'], [21, 11, 18, 1.4, 'w'], [26, 15.5, 8, 1.4, 'a'], [14, 19.5, 32, 5, 'w'], [18, 27.5, 24, 1.6, 'w']],
  'concerts.layout.cards': [[4, 4, 20, 3.5, 'h'], [4, 11, 52, 12, 'c'], [4, 11, 11, 12, 'i'], [18, 13, 22, 2.5, 'h'], [18, 17.5, 14, 1.4, 't'], [46, 17, 8, 3.5, 'a'], [4, 26, 52, 12, 'c'], [4, 26, 11, 12, 'i'], [18, 28, 20, 2.5, 'h'], [18, 32.5, 14, 1.4, 't'], [46, 32, 8, 3.5, 'a']],
  'concerts.layout.lineup': [[4, 4, 20, 3.5, 'h'], [4, 11, 11.5, 15, 'i'], [4, 28, 9, 2, 'h'], [4, 32, 6, 1.6, 'a'], [17.5, 11, 11.5, 15, 'i'], [17.5, 28, 9, 2, 'h'], [17.5, 32, 6, 1.6, 'a'], [31, 11, 11.5, 15, 'i'], [31, 28, 9, 2, 'h'], [31, 32, 6, 1.6, 'a'], [44.5, 11, 11.5, 15, 'i'], [44.5, 28, 9, 2, 'h'], [44.5, 32, 6, 1.6, 'a']],
  'features.layout.cards': [[4, 4, 22, 3.5, 'h'], [4, 12, 16, 23, 'c'], [6, 15, 4, 4, 'a'], [6, 22, 11, 2, 'h'], [6, 26, 12, 1.2, 't'], [6, 29, 10, 1.2, 't'], [22, 12, 16, 23, 'c'], [24, 15, 4, 4, 'a'], [24, 22, 11, 2, 'h'], [24, 26, 12, 1.2, 't'], [24, 29, 10, 1.2, 't'], [40, 12, 16, 23, 'c'], [42, 15, 4, 4, 'a'], [42, 22, 11, 2, 'h'], [42, 26, 12, 1.2, 't'], [42, 29, 10, 1.2, 't']],
  'features.layout.simple': [[4, 4, 22, 3.5, 'h'], [4, 13, 4, 4, 'a'], [10, 13, 16, 2, 'h'], [10, 17, 18, 1.2, 't'], [32, 13, 4, 4, 'a'], [38, 13, 16, 2, 'h'], [38, 17, 18, 1.2, 't'], [4, 25, 4, 4, 'a'], [10, 25, 16, 2, 'h'], [10, 29, 18, 1.2, 't'], [32, 25, 4, 4, 'a'], [38, 25, 16, 2, 'h'], [38, 29, 18, 1.2, 't']],
  'features.columns.three': [[4, 4, 22, 3.5, 'h'], [4, 12, 16, 23, 'c'], [6, 15, 4, 4, 'a'], [6, 22, 11, 2, 'h'], [22, 12, 16, 23, 'c'], [24, 15, 4, 4, 'a'], [24, 22, 11, 2, 'h'], [40, 12, 16, 23, 'c'], [42, 15, 4, 4, 'a'], [42, 22, 11, 2, 'h']],
  'features.columns.two': [[4, 4, 22, 3.5, 'h'], [4, 12, 25, 23, 'c'], [6, 15, 4, 4, 'a'], [6, 22, 15, 2, 'h'], [31, 12, 25, 23, 'c'], [33, 15, 4, 4, 'a'], [33, 22, 15, 2, 'h']],
  'funds.layout.grid': [[4, 4, 22, 3.5, 'h'], [4, 11, 25, 26, 'c'], [4, 11, 25, 10, 'i'], [6, 23, 8, 1.4, 'a'], [6, 26, 16, 2.5, 'h'], [6, 31, 9, 2.5, 'a'], [31, 11, 25, 26, 'c'], [31, 11, 25, 10, 'i'], [33, 23, 8, 1.4, 'a'], [33, 26, 16, 2.5, 'h'], [33, 31, 9, 2.5, 'a']],
  'funds.layout.rows': [[4, 4, 22, 3.5, 'h'], [4, 11, 18, 12, 'i'], [26, 12, 8, 1.4, 'a'], [26, 15, 20, 2.5, 'h'], [26, 19.5, 9, 2.4, 'a'], [38, 26, 18, 12, 'i'], [4, 27, 8, 1.4, 'a'], [4, 30, 20, 2.5, 'h'], [4, 34.5, 9, 2.4, 'a']],
  'video.layout.gallery': [[4, 4, 22, 3.5, 'h'], [4, 10, 36, 21, 'i'], [19, 17, 6, 6, 'w'], [42, 10, 14, 6, 'i'], [42, 17.5, 14, 6, 'i'], [42, 25, 14, 6, 'i'], [4, 33.5, 24, 1.8, 'h']],
  'video.layout.single': [[4, 4, 22, 3.5, 'h'], [4, 10, 52, 24, 'i'], [27, 19, 6, 6, 'w'], [4, 36, 24, 1.8, 'h']],
  'video.layout.grid': [[4, 4, 22, 3.5, 'h'], [4, 11, 16, 10, 'i'], [10, 14, 4, 4, 'w'], [22, 11, 16, 10, 'i'], [28, 14, 4, 4, 'w'], [40, 11, 16, 10, 'i'], [46, 14, 4, 4, 'w'], [4, 25, 16, 10, 'i'], [10, 28, 4, 4, 'w'], [22, 25, 16, 10, 'i'], [28, 28, 4, 4, 'w'], [40, 25, 16, 10, 'i'], [46, 28, 4, 4, 'w']],
  'news.layout.featured': [[4, 4, 20, 3.5, 'h'], [4, 11, 30, 16, 'i'], [4, 29, 26, 2.4, 'h'], [4, 33, 20, 1.4, 't'], [38, 11, 7, 7, 'i'], [47, 12, 9, 1.8, 'h'], [38, 20, 7, 7, 'i'], [47, 21, 9, 1.8, 'h'], [38, 29, 7, 7, 'i'], [47, 30, 9, 1.8, 'h']],
  'news.layout.grid': [[4, 4, 20, 3.5, 'h'], [4, 11, 16, 11, 'i'], [4, 24, 14, 2, 'h'], [4, 28, 12, 1.3, 't'], [22, 11, 16, 11, 'i'], [22, 24, 14, 2, 'h'], [22, 28, 12, 1.3, 't'], [40, 11, 16, 11, 'i'], [40, 24, 14, 2, 'h'], [40, 28, 12, 1.3, 't']],
  'news.layout.list': [[4, 4, 20, 3.5, 'h'], [4, 11, 10, 7, 'i'], [17, 12, 30, 2.2, 'h'], [17, 15.5, 22, 1.3, 't'], [4, 21, 10, 7, 'i'], [17, 22, 26, 2.2, 'h'], [17, 25.5, 22, 1.3, 't'], [4, 31, 10, 7, 'i'], [17, 32, 28, 2.2, 'h'], [17, 35.5, 22, 1.3, 't']],
  'testimonials.layout.carousel': [[0, 0, 60, 40, 'c'], [6, 7, 6, 6, 'a'], [6, 16, 46, 3.2, 'h'], [6, 21.5, 38, 3.2, 'h'], [6, 29, 14, 1.8, 't'], [44, 33, 2, 2, 'a'], [48, 33, 2, 2, 't'], [52, 33, 2, 2, 't']],
  'testimonials.layout.wall': [[4, 4, 20, 3.5, 'h'], [4, 11, 16, 24, 'c'], [6, 14, 12, 1.4, 'h'], [6, 17, 12, 1.4, 'h'], [6, 28, 8, 1.4, 'a'], [22, 11, 16, 24, 'c'], [24, 14, 12, 1.4, 'h'], [24, 17, 12, 1.4, 'h'], [24, 28, 8, 1.4, 'a'], [40, 11, 16, 24, 'c'], [42, 14, 12, 1.4, 'h'], [42, 17, 12, 1.4, 'h'], [42, 28, 8, 1.4, 'a']],
  'venues.layout.cards': [[4, 4, 20, 3.5, 'h'], [4, 11, 16, 26, 'c'], [4, 11, 16, 10, 'i'], [6, 23, 11, 2, 'h'], [6, 27, 12, 1.2, 't'], [6, 30, 10, 1.2, 't'], [22, 11, 16, 26, 'c'], [22, 11, 16, 10, 'i'], [24, 23, 11, 2, 'h'], [24, 27, 12, 1.2, 't'], [24, 30, 10, 1.2, 't'], [40, 11, 16, 26, 'c'], [40, 11, 16, 10, 'i'], [42, 23, 11, 2, 'h'], [42, 27, 12, 1.2, 't'], [42, 30, 10, 1.2, 't']],
  'venues.layout.rows': [[4, 4, 20, 3.5, 'h'], [4, 11, 18, 11, 'i'], [25, 12, 18, 2.4, 'h'], [25, 16, 28, 1.2, 't'], [25, 19, 24, 1.2, 't'], [4, 25, 18, 11, 'i'], [25, 26, 16, 2.4, 'h'], [25, 30, 28, 1.2, 't'], [25, 33, 24, 1.2, 't']],
  'packages.layout.cards': [[4, 4, 22, 3.5, 'h'], [4, 11, 16, 26, 'c'], [6, 14, 10, 2.4, 'h'], [6, 19, 12, 1.2, 't'], [6, 24, 12, 3, 'h'], [6, 31, 10, 3.5, 'a'], [22, 11, 16, 26, 'c'], [24, 14, 10, 2.4, 'h'], [24, 19, 12, 1.2, 't'], [24, 24, 12, 3, 'h'], [24, 31, 10, 3.5, 'a'], [40, 11, 16, 26, 'c'], [42, 14, 10, 2.4, 'h'], [42, 19, 12, 1.2, 't'], [42, 24, 12, 3, 'h']],
  'packages.layout.rows': [[4, 4, 22, 3.5, 'h'], [4, 11, 52, 11, 'c'], [7, 14, 16, 2.4, 'h'], [7, 18, 20, 1.2, 't'], [34, 15, 8, 3, 'h'], [45, 15, 9, 3.5, 'a'], [4, 25, 52, 11, 'c'], [7, 28, 16, 2.4, 'h'], [7, 32, 20, 1.2, 't'], [34, 29, 8, 3, 'h'], [45, 29, 9, 3.5, 'a']],
  'schedule.layout.days': [[4, 4, 20, 3.5, 'h'], [4, 11, 14, 2.6, 'a'], [4, 16, 8, 2, 'h'], [16, 16, 26, 2, 't'], [4, 20, 8, 2, 'h'], [16, 20, 22, 2, 't'], [4, 26, 14, 2.6, 'a'], [4, 31, 8, 2, 'h'], [16, 31, 24, 2, 't'], [4, 35, 8, 2, 'h'], [16, 35, 20, 2, 't']],
  'logos.layout.scroll': [[4, 6, 18, 2.5, 't'], [0, 15, 8, 6, 'l'], [11, 15, 8, 6, 'l'], [22, 15, 8, 6, 'l'], [33, 15, 8, 6, 'l'], [44, 15, 8, 6, 'l'], [55, 15, 8, 6, 'l'], [5, 26, 8, 6, 'l'], [16, 26, 8, 6, 'l'], [27, 26, 8, 6, 'l'], [38, 26, 8, 6, 'l'], [49, 26, 8, 6, 'l']],
  'cta.style.photo': [[4, 6, 52, 28, 'c'], [4, 6, 22, 28, 'i'], [30, 11, 8, 1.6, 'a'], [30, 15, 20, 4, 'h'], [30, 22, 18, 2, 't'], [30, 27, 10, 4, 'a']],
  'eventHero.background.video': [[0, 0, 60, 40, 'i'], [15, 11, 30, 5.5, 'w'], [20, 19.5, 20, 2, 'w'], [17, 26, 12, 4, 'a'], [31, 26, 12, 4, 'w'], [52, 33, 4, 4, 'a']],
  'eventHero.background.photo': [[0, 0, 60, 40, 'i'], [15, 11, 30, 5.5, 'w'], [20, 19.5, 20, 2, 'w'], [17, 26, 12, 4, 'a'], [31, 26, 12, 4, 'w']],
  'eventHero.align.center': [[0, 0, 60, 40, 'i'], [15, 11, 30, 5.5, 'w'], [20, 19.5, 20, 2, 'w'], [17, 26, 12, 4, 'a'], [31, 26, 12, 4, 'w']],
  'eventHero.align.left': [[0, 0, 60, 40, 'i'], [5, 11, 30, 5.5, 'w'], [5, 19.5, 20, 2, 'w'], [5, 26, 12, 4, 'a'], [19, 26, 12, 4, 'w']],
  'eventDetails.layout.invitation': [[22, 5, 16, 0.8, 'a'], [28.5, 7.5, 3, 3, 'a'], [14, 13, 32, 4, 'h'], [10, 20, 40, 1.5, 't'], [12, 23.5, 36, 1.5, 't'], [19, 29, 22, 3, 'h'], [23, 34, 14, 1.5, 'a']],
  'eventDetails.layout.split': [[4, 6, 22, 4, 'h'], [4, 14, 26, 1.5, 't'], [4, 18, 24, 1.5, 't'], [4, 22, 26, 1.5, 't'], [34, 6, 22, 28, 'c'], [37, 10, 10, 1.4, 't'], [37, 13.5, 15, 2.5, 'h'], [37, 20, 10, 1.4, 't'], [37, 23.5, 13, 2.5, 'h']],
  'schedule.layout.timeline': [[4, 4, 20, 3.5, 'h'], [4, 12, 8, 2.5, 'a'], [16, 11, 0.6, 26, 't'], [15.1, 12, 2.4, 2.4, 'a'], [21, 12, 22, 2.5, 'h'], [21, 15.5, 16, 1.4, 't'], [4, 21, 8, 2.5, 'a'], [15.1, 21, 2.4, 2.4, 'a'], [21, 21, 18, 2.5, 'h'], [21, 24.5, 20, 1.4, 't'], [4, 30, 8, 2.5, 'a'], [15.1, 30, 2.4, 2.4, 'a'], [21, 30, 24, 2.5, 'h'], [21, 33.5, 14, 1.4, 't']],
  'schedule.layout.compact': [[4, 4, 20, 3.5, 'h'], [4, 12, 10, 2.5, 'a'], [18, 12, 26, 2.5, 'h'], [4, 17, 52, 0.5, 't'], [4, 20, 10, 2.5, 'a'], [18, 20, 22, 2.5, 'h'], [4, 25, 52, 0.5, 't'], [4, 28, 10, 2.5, 'a'], [18, 28, 28, 2.5, 'h'], [4, 33, 52, 0.5, 't']],
  'tickets.layout.cards': [[4, 4, 18, 3.5, 'h'], [4, 11, 24, 17, 'c'], [7, 14, 10, 1.8, 't'], [7, 18.5, 14, 5, 'h'], [32, 11, 24, 17, 'c'], [35, 14, 10, 1.8, 't'], [35, 18.5, 14, 5, 'h'], [4, 33, 18, 2, 'a'], [44, 32, 12, 4, 'a']],
  'tickets.layout.list': [[4, 4, 18, 3.5, 'h'], [4, 12, 22, 3, 'h'], [44, 11.5, 12, 4, 'h'], [4, 17.5, 52, 0.5, 't'], [4, 21, 24, 3, 'h'], [44, 20.5, 12, 4, 'h'], [4, 26.5, 52, 0.5, 't'], [4, 31, 18, 2, 'a'], [44, 30, 12, 4, 'a']],
  'tiers.style.detailed': [[4, 4, 24, 3.5, 'h'], [4, 11, 16, 26, 'c'], [6, 14, 10, 2.5, 'h'], [6, 18, 8, 3, 'a'], [6, 24, 11, 1.2, 't'], [6, 27, 11, 1.2, 't'], [6, 30, 9, 1.2, 't'], [22, 11, 16, 26, 'c'], [24, 14, 10, 2.5, 'h'], [24, 18, 8, 3, 'a'], [24, 24, 11, 1.2, 't'], [24, 27, 11, 1.2, 't'], [24, 30, 9, 1.2, 't'], [40, 11, 16, 26, 'c'], [42, 14, 10, 2.5, 'h'], [42, 18, 8, 3, 'a'], [42, 24, 11, 1.2, 't'], [42, 27, 11, 1.2, 't'], [42, 30, 9, 1.2, 't']],
  'tiers.style.compact': [[4, 4, 24, 3.5, 'h'], [4, 11, 11.5, 18, 'c'], [5.5, 14, 8, 2, 'h'], [5.5, 18, 6, 3, 'a'], [5.5, 23, 8, 1.2, 't'], [17.5, 11, 11.5, 18, 'c'], [19, 14, 8, 2, 'h'], [19, 18, 6, 3, 'a'], [19, 23, 8, 1.2, 't'], [31, 11, 11.5, 18, 'c'], [32.5, 14, 8, 2, 'h'], [32.5, 18, 6, 3, 'a'], [32.5, 23, 8, 1.2, 't'], [44.5, 11, 11.5, 18, 'c'], [46, 14, 8, 2, 'h'], [46, 18, 6, 3, 'a'], [46, 23, 8, 1.2, 't']],
  'stats.style.row': [[4, 5, 22, 3, 'h'], [4, 14, 11, 0.8, 'a'], [4, 18, 9, 6, 'h'], [4, 27, 11, 1.6, 't'], [17.5, 14, 11, 0.8, 'a'], [17.5, 18, 9, 6, 'h'], [17.5, 27, 11, 1.6, 't'], [31, 14, 11, 0.8, 'a'], [31, 18, 9, 6, 'h'], [31, 27, 11, 1.6, 't'], [44.5, 14, 11, 0.8, 'a'], [44.5, 18, 9, 6, 'h'], [44.5, 27, 11, 1.6, 't']],
  'stats.style.photo': [[0, 0, 60, 40, 'i'], [4, 5, 22, 3, 'w'], [4, 14, 11, 0.8, 'a'], [4, 18, 9, 6, 'w'], [4, 27, 11, 1.6, 'w'], [17.5, 14, 11, 0.8, 'a'], [17.5, 18, 9, 6, 'w'], [17.5, 27, 11, 1.6, 'w'], [31, 14, 11, 0.8, 'a'], [31, 18, 9, 6, 'w'], [31, 27, 11, 1.6, 'w'], [44.5, 14, 11, 0.8, 'a'], [44.5, 18, 9, 6, 'w'], [44.5, 27, 11, 1.6, 'w']],
  'faq.layout.accordion': [[4, 6, 16, 4, 'h'], [26, 6, 24, 2.4, 'h'], [53, 6, 3, 2.4, 'a'], [26, 11, 30, 0.5, 't'], [26, 14, 20, 2.4, 'h'], [53, 14, 3, 2.4, 'a'], [26, 19, 30, 0.5, 't'], [26, 22, 26, 2.4, 'h'], [53, 22, 3, 2.4, 'a'], [26, 27, 30, 0.5, 't'], [26, 30, 22, 2.4, 'h'], [53, 30, 3, 2.4, 'a']],
  'faq.layout.columns': [[4, 4, 22, 3.5, 'h'], [4, 12, 24, 2.4, 'h'], [4, 16, 24, 1.4, 't'], [4, 19, 20, 1.4, 't'], [32, 12, 24, 2.4, 'h'], [32, 16, 24, 1.4, 't'], [32, 19, 18, 1.4, 't'], [4, 26, 22, 2.4, 'h'], [4, 30, 24, 1.4, 't'], [32, 26, 20, 2.4, 'h'], [32, 30, 24, 1.4, 't']],
  'people.layout.grid': [[4, 4, 20, 3.5, 'h'], [4, 11, 11.5, 15, 'i'], [4, 28, 9, 2, 'h'], [4, 32, 7, 1.4, 't'], [17.5, 11, 11.5, 15, 'i'], [17.5, 28, 9, 2, 'h'], [17.5, 32, 7, 1.4, 't'], [31, 11, 11.5, 15, 'i'], [31, 28, 9, 2, 'h'], [31, 32, 7, 1.4, 't'], [44.5, 11, 11.5, 15, 'i'], [44.5, 28, 9, 2, 'h'], [44.5, 32, 7, 1.4, 't']],
  'people.layout.list': [[4, 4, 20, 3.5, 'h'], [4, 11, 7, 7, 'i'], [14, 12, 16, 2.2, 'h'], [14, 15.5, 38, 1.3, 't'], [4, 20.5, 7, 7, 'i'], [14, 21.5, 14, 2.2, 'h'], [14, 25, 34, 1.3, 't'], [4, 30, 7, 7, 'i'], [14, 31, 18, 2.2, 'h'], [14, 34.5, 36, 1.3, 't']],
  'contact.layout.strip': [[14, 10, 32, 4, 'h'], [8, 20, 12, 2.4, 'a'], [24, 20, 12, 2.4, 'a'], [40, 20, 12, 2.4, 'a'], [21.5, 19.5, 0.5, 3.4, 't'], [37.5, 19.5, 0.5, 3.4, 't'], [20, 27, 20, 1.6, 't']],
  'contact.layout.columns': [[4, 6, 28, 4, 'h'], [4, 17, 8, 1.4, 't'], [4, 21, 11, 2.4, 'a'], [17.5, 17, 8, 1.4, 't'], [17.5, 21, 11, 2.4, 'a'], [31, 17, 8, 1.4, 't'], [31, 21, 11, 2.4, 'a'], [44.5, 17, 8, 1.4, 't'], [44.5, 21, 11, 2.4, 'a']],
  'logos.layout.strip': [[4, 8, 18, 2.5, 't'], [24, 9, 32, 0.6, 't'], [4, 19, 8, 6, 'l'], [15, 19, 8, 6, 'l'], [26, 19, 8, 6, 'l'], [37, 19, 8, 6, 'l'], [48, 19, 8, 6, 'l']],
  'logos.layout.grid': [[4, 4, 18, 2.5, 't'], [4, 10, 17, 12, 'c'], [21.5, 10, 17, 12, 'c'], [39, 10, 17, 12, 'c'], [4, 22.5, 17, 12, 'c'], [21.5, 22.5, 17, 12, 'c'], [39, 22.5, 17, 12, 'c'], [8.5, 14.5, 8, 3, 'l'], [26, 14.5, 8, 3, 'l'], [43.5, 14.5, 8, 3, 'l'], [8.5, 27, 8, 3, 'l'], [26, 27, 8, 3, 'l'], [43.5, 27, 8, 3, 'l']]
}
function Art({ spec, className }) {
  return (
    <svg className={cx('art', className)} viewBox="0 0 60 40" aria-hidden="true">
      <rect className="art-bg" x="0.3" y="0.3" width="59.4" height="39.4" rx="3" />
      {(spec || []).map(([x, y, w, h, k], i) => (
        <rect key={i} className={'art-' + k} x={x} y={y} width={w} height={h} rx={'icf'.includes(k) ? 1.5 : 0.8} />
      ))}
    </svg>
  )
}
const defaultArt = (type) => {
  const g = BLOCKS[type].variants[0]
  return ART[`${type}.${g.key}.${g.options[0].value}`]
}
const blockArt = (b) => {
  const g = BLOCKS[b.type].variants[0]
  return ART[`${b.type}.${g.key}.${b.variant[g.key]}`]
}

/* ── Dates ───────────────────────────────────────────── */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null
}
function fmtTime(t, meridiem = true) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '')
  if (!m) return ''
  const h = +m[1]
  return `${h % 12 || 12}:${m[2]}${meridiem ? (h >= 12 ? ' PM' : ' AM') : ''}`
}
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const longDate = (d) => `${LONG_DAYS[d.getDay()]}, ${LONG_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
/* "5:00 – 8:00 PM", or "11:30 AM – 1:00 PM" when the range crosses noon. */
function timeParts(start, end) {
  const pm = (t) => +(t || '0').split(':')[0] >= 12
  const same = start && end && pm(start) === pm(end)
  return { start: fmtTime(start, !same), end: fmtTime(end) }
}
const mapsHref = (q) => 'https://maps.google.com/?q=' + encodeURIComponent(q)

/* ── Editor context ─────────────────────────────────── */
const Ctx = createContext(null)

const PLAINTEXT_OK = (() => {
  try {
    const d = document.createElement('div')
    d.contentEditable = 'plaintext-only'
    return d.contentEditable === 'plaintext-only'
  } catch {
    return false
  }
})()

/* Inline plain-text editing. Pasted content is always reduced to plain text. */
function T({ value, onChange, edit, as: Tag = 'span', className, placeholder, max, multiline, onEnter, onBackspaceEmpty, lineAttr }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (el && document.activeElement !== el && el.innerText.replace(/\n$/, '') !== (value || '')) el.textContent = value || ''
  }, [value, edit])
  useEffect(() => {
    const el = ref.current
    if (!el || !max) return
    const guard = (e) => {
      if (!e.inputType || !e.inputType.startsWith('insert')) return
      const add = e.data != null ? e.data.length : 1
      const selLen = (window.getSelection()?.toString() || '').length
      if (el.innerText.replace(/\n$/, '').length - selLen + add > max) e.preventDefault()
    }
    el.addEventListener('beforeinput', guard)
    return () => el.removeEventListener('beforeinput', guard)
  }, [max, edit])
  if (!edit) return value ? <Tag className={cx(className, multiline && 'pre-line')}>{value}</Tag> : null
  return (
    <Tag
      ref={ref}
      className={cx(className, 'ed-t', multiline && 'ml')}
      contentEditable={PLAINTEXT_OK ? 'plaintext-only' : true}
      suppressContentEditableWarning
      spellCheck
      role="textbox"
      aria-label={placeholder}
      aria-multiline={multiline ? 'true' : undefined}
      data-placeholder={placeholder}
      data-line={lineAttr ? '' : undefined}
      onInput={(e) => {
        const el = e.currentTarget
        let t = el.innerText.replace(/\n$/, '')
        if (!multiline) t = t.replace(/\n/g, ' ')
        if (!t.trim() && el.innerHTML) el.innerHTML = ''
        onChange(t.trim() ? t : '')
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault()
          if (onEnter) onEnter()
          else e.currentTarget.blur()
        } else if (e.key === 'Backspace' && onBackspaceEmpty && !e.currentTarget.innerText.replace(/\n$/, '')) {
          e.preventDefault()
          onBackspaceEmpty()
        }
      }}
      onPaste={(e) => {
        e.preventDefault()
        let t = e.clipboardData.getData('text/plain')
        if (!multiline) t = t.replace(/\s+/g, ' ')
        if (max) {
          const room = max - e.currentTarget.innerText.replace(/\n$/, '').length + (window.getSelection()?.toString() || '').length
          t = t.slice(0, Math.max(0, room))
        }
        document.execCommand('insertText', false, t)
      }}
      onDrop={(e) => e.preventDefault()}
    />
  )
}

/* Rich text: paragraphs, subheadings, bold, italic, lists and links. Nothing else survives. */
function Rich({ value, onChange, edit, placeholder, className }) {
  const ref = useRef(null)
  const wrap = useRef(null)
  const [focus, setFocus] = useState(false)
  const [st, setSt] = useState({})
  const [linking, setLinking] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (el && document.activeElement !== el) {
      const html = sanitizeHTML(value)
      if (el.innerHTML !== html) el.innerHTML = html
    }
  }, [value, edit])

  const anchorAtCaret = () => {
    const n = window.getSelection()?.anchorNode
    const el = n && (n.nodeType === 1 ? n : n.parentElement)
    return el && ref.current && ref.current.contains(el) ? el.closest('a') : null
  }

  useEffect(() => {
    if (!focus) return
    const read = () =>
      setSt({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        list: document.queryCommandState('insertUnorderedList'),
        heading: /h3/i.test(document.queryCommandValue('formatBlock') || ''),
        link: !!anchorAtCaret()
      })
    document.addEventListener('selectionchange', read)
    read()
    return () => document.removeEventListener('selectionchange', read)
  }, [focus])

  if (!edit) return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeHTML(value) }} />

  const emit = () => {
    const html = ref.current.innerHTML
    onChange(isEmptyHTML(html) ? '' : html)
  }
  const run = (cmd, arg) => {
    ref.current.focus()
    document.execCommand(cmd, false, arg)
    emit()
  }
  const startLink = () => {
    const sel = window.getSelection()
    if (!sel || !sel.rangeCount) return
    const a = anchorAtCaret()
    setLinking({ range: sel.getRangeAt(0).cloneRange(), url: a ? a.getAttribute('href') : '', bad: false })
  }
  const applyLink = () => {
    const url = linking.url.trim()
    if (url && !safeHref(url)) return setLinking({ ...linking, bad: true })
    ref.current.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(linking.range)
    if (!url) document.execCommand('unlink')
    else if (linking.range.collapsed) document.execCommand('insertHTML', false, `<a href="${escAttr(url)}">${escapeText(url)}</a>`)
    else document.execCommand('createLink', false, url)
    setLinking(null)
    emit()
  }

  return (
    <div
      className="rich-wrap"
      ref={wrap}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (wrap.current.contains(e.relatedTarget)) return
        setFocus(false)
        setLinking(null)
        const clean = sanitizeHTML(ref.current.innerHTML)
        ref.current.innerHTML = clean
        onChange(isEmptyHTML(clean) ? '' : clean)
      }}
    >
      {focus && (
        <div className="rich-bar" onMouseDown={(e) => e.target.tagName !== 'INPUT' && e.preventDefault()}>
          {linking ? (
            <>
              <input
                className="inp"
                id="rich-link-url"
                autoFocus
                placeholder="/concerts or https://…"
                value={linking.url}
                aria-label="Link address"
                onChange={(e) => setLinking({ ...linking, url: e.target.value, bad: false })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); applyLink() }
                  if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); setLinking(null); ref.current.focus() }
                }}
              />
              <button type="button" className="icon-btn" aria-label="Save link" onClick={applyLink}><Icon name="check" /></button>
              <button type="button" className="icon-btn" aria-label="Cancel" onClick={() => { setLinking(null); ref.current.focus() }}><Icon name="x" /></button>
              {linking.bad && <span className="err">Use /page or https://</span>}
            </>
          ) : (
            <>
              <button type="button" className="icon-btn" aria-pressed={!!st.heading} aria-label="Subheading" title="Subheading" onClick={() => run('formatBlock', st.heading ? 'p' : 'h3')}><Icon name="heading" /></button>
              <span className="sep" />
              <button type="button" className="icon-btn" aria-pressed={!!st.bold} aria-label="Bold" title="Bold (⌘B)" onClick={() => run('bold')}><Icon name="bold" /></button>
              <button type="button" className="icon-btn" aria-pressed={!!st.italic} aria-label="Italic" title="Italic (⌘I)" onClick={() => run('italic')}><Icon name="italic" /></button>
              <button type="button" className="icon-btn" aria-pressed={!!st.list} aria-label="Bulleted list" title="Bulleted list" onClick={() => run('insertUnorderedList')}><Icon name="list" /></button>
              <span className="sep" />
              <button type="button" className="icon-btn" aria-pressed={!!st.link} aria-label="Link" title="Link (⌘K)" onClick={startLink}><Icon name="link" /></button>
              {st.link && <button type="button" className="icon-btn" aria-label="Remove link" title="Remove link" onClick={() => run('unlink')}><Icon name="unlink" /></button>}
            </>
          )}
        </div>
      )}
      <div
        ref={ref}
        className={cx(className, 'ed-t')}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-placeholder={placeholder}
        onFocus={() => {
          document.execCommand('styleWithCSS', false, false)
          document.execCommand('defaultParagraphSeparator', false, 'p')
        }}
        onInput={(e) => {
          if (isEmptyHTML(e.currentTarget.innerHTML) && !e.currentTarget.querySelector('li')) e.currentTarget.innerHTML = ''
          emit()
        }}
        onPaste={(e) => {
          e.preventDefault()
          const html = e.clipboardData.getData('text/html')
          const text = e.clipboardData.getData('text/plain')
          const clean = html
            ? sanitizeHTML(html)
            : escapeText(text).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')
          document.execCommand('insertHTML', false, clean)
          emit()
        }}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); startLink() }
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'u') e.preventDefault()
        }}
        onDrop={(e) => e.preventDefault()}
      />
    </div>
  )
}

/* A bulleted list edited in place: Enter starts a new line, Backspace on an empty line removes it. */
function Lines({ value, onChange, edit, className, placeholder, max = 8, itemMax = 90 }) {
  const ref = useRef(null)
  const [focusAt, setFocusAt] = useState(null)
  const lines = value && value.length ? value : ['']
  useEffect(() => {
    if (focusAt == null || !ref.current) return
    const el = ref.current.querySelectorAll('[data-line]')[focusAt]
    if (el) {
      el.focus()
      const r = document.createRange()
      r.selectNodeContents(el)
      r.collapse(false)
      const s = window.getSelection()
      s.removeAllRanges()
      s.addRange(r)
    }
    setFocusAt(null)
  }, [focusAt, value])
  if (!edit) {
    const shown = (value || []).filter((l) => l.trim())
    const head = (l) => l.trim().endsWith(':')
    return shown.length ? <ul className={className}>{shown.map((l, i) => <li key={i} className={head(l) ? 'is-head' : undefined}>{head(l) ? l.trim().slice(0, -1) : l}</li>)}</ul> : null
  }
  return (
    <ul className={className} ref={ref}>
      {lines.map((l, i) => (
        <li key={i} className={l.trim().endsWith(':') ? 'is-head' : undefined}>
          <T
            value={l}
            edit
            lineAttr
            max={itemMax}
            placeholder={placeholder}
            onChange={(v) => onChange(lines.map((x, j) => (j === i ? v : x)))}
            onEnter={() => {
              if (lines.length >= max) return
              onChange([...lines.slice(0, i + 1), '', ...lines.slice(i + 1)])
              setFocusAt(i + 1)
            }}
            onBackspaceEmpty={
              i > 0
                ? () => {
                    ref.current.querySelectorAll('[data-line]')[i - 1].focus()
                    onChange(lines.filter((_, j) => j !== i))
                    setFocusAt(i - 1)
                  }
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  )
}

/* A date or time shown as formatted text; in the editor, clicking it opens a picker. */
function Pick({ kind, value, onChange, edit, className, children }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  if (!edit) return <span className={className}>{children}</span>
  return (
    <span ref={wrap} className={cx(className, 'ed-pick')} onBlur={(e) => !wrap.current.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="ed-pick-btn" aria-expanded={open} title={kind === 'date' ? 'Change the date' : 'Change the time'} onClick={() => setOpen((o) => !o)}>
        {children}
      </button>
      {open && (
        <span className="pick-pop" role="dialog" aria-label={kind === 'date' ? 'Date' : 'Time'}>
          <input
            type={kind}
            className="inp"
            autoFocus
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                e.preventDefault()
                setOpen(false)
              }
            }}
          />
          <button type="button" className="ed-btn sm primary" onClick={() => setOpen(false)}>Done</button>
        </span>
      )}
    </span>
  )
}

const MEDIA_WORDS = { photos: 'photo', logos: 'logo', video: 'video' }
function ImgBtn({ value, onChange, library = 'photos', compact, className }) {
  const { openImage } = useContext(Ctx)
  const empty = !(value && value.src)
  const label = `${empty ? 'Add' : 'Replace'} ${MEDIA_WORDS[library]}`
  return (
    <button
      type="button"
      className={cx('img-btn', compact && 'compact', className)}
      aria-label={label}
      title={label}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => openImage(value, onChange, library)}
    >
      <Icon name={library === 'video' ? 'video' : 'image'} size={14} />
      {!compact && <span>{label}</span>}
    </button>
  )
}
function Img({ value, onChange, edit, className, library, compact, noButton }) {
  const v = value || {}
  if (!edit) return v.src ? <div className={cx('s-img', className)}><img src={v.src} alt={v.alt || ''} /></div> : null
  return (
    <div className={cx('s-img', className, !v.src && 'is-empty')}>
      {v.src && <img src={v.src} alt={v.alt || ''} draggable="false" />}
      {!noButton && <ImgBtn value={v} onChange={onChange} library={library} compact={compact} />}
    </div>
  )
}

function Btn({ value, onChange, edit, kind = 'pri', placeholder }) {
  const v = value || { label: '', href: '' }
  if (!edit) return v.label ? <a className={cx('s-btn', kind)} href={v.href || '#'}>{v.label}</a> : null
  return (
    <span className={cx('s-btn', kind, !v.label && 'is-empty')} title={v.href ? `Goes to ${v.href}` : 'Set where this goes in Block settings'}>
      <T value={v.label} edit onChange={(label) => onChange({ ...v, label })} max={28} placeholder={placeholder || 'Button text'} />
    </span>
  )
}

function ItemX({ onClick, label, disabled }) {
  if (disabled) return null
  return (
    <button type="button" className="item-x" aria-label={label} title={label} onMouseDown={(e) => e.stopPropagation()} onClick={onClick}>
      <Icon name="x" size={14} />
    </button>
  )
}
function AddTile({ label, onClick }) {
  return (
    <button type="button" className="add-tile" onClick={onClick}>
      <Icon name="plus" size={18} />
      <span>{label}</span>
    </button>
  )
}

/* ── Blocks ─────────────────────────────────────────── */
function HeroBlock({ v, f, edit }) {
  const copy = (
    <div className="hero-copy">
      <T {...f('eyebrow')} as="p" className="s-eyebrow" />
      <T {...f('heading')} as="h1" className="s-d s-h1" />
      <T {...f('subheading')} as="p" className="s-lead" />
      <div className="s-btns">
        <Btn {...f('primary')} kind="pri" />
        <Btn {...f('secondary')} kind="sec" placeholder="Second button (optional)" />
      </div>
    </div>
  )
  if (v.layout === 'bleed')
    return (
      <section className="b hero-bleed">
        <Img {...f('image')} className="hero-media" noButton />
        <div className="hero-scrim" />
        {edit && <ImgBtn {...f('image')} className="hero-img-btn" />}
        <div className="b-in">{copy}</div>
      </section>
    )
  if (v.layout === 'split')
    return (
      <section className="b hero-split">
        <div className="b-in hs-grid">
          {copy}
          <Img {...f('image')} className="hs-media" />
        </div>
      </section>
    )
  return (
    <section className="b hero-type">
      <div className="b-in">{copy}</div>
    </section>
  )
}

function RichTextBlock({ v, f }) {
  return (
    <section className={cx('b', v.columns === 'two' && 'rt-two', v.style === 'lead' && 'rt-lead')}>
      <div className="b-in rt-grid">
        <T {...f('heading')} as="h2" className="s-d s-h2" />
        <Rich {...f('body')} className="prose" />
      </div>
    </section>
  )
}

function TextImageBlock({ c, v, f, edit, api }) {
  const facts = c.facts || []
  const badges = c.badges || []
  const copy = (
    <div className="ti-copy">
      <T {...f('eyebrow')} as="p" className="s-eyebrow" />
      <T {...f('heading')} as="h2" className="s-d s-h2" />
      <Rich {...f('body')} className="prose" />
      {(facts.length > 0 || edit) && (
        <dl className="ti-facts">
          {facts.map((x, i) => (
            <div key={x.id} className={cx('ti-fact', edit && 'ed-item')}>
              <T {...f.item('facts', i, 'label')} as="dt" />
              <T {...f.item('facts', i, 'value')} as="dd" />
              {edit && <ItemX label="Remove fact" onClick={() => api.removeItem('facts', i)} />}
            </div>
          ))}
          {edit && facts.length < 6 && <button type="button" className="ti-add" onClick={() => api.addItem('facts')}><Icon name="plus" size={13} /> Add a fact</button>}
        </dl>
      )}
      <Btn {...f('link')} kind="link" placeholder="Text link (optional)" />
    </div>
  )
  const media = (
    <div className="ti-media-wrap">
      <Img {...f('image')} className="ti-media" />
      {(badges.length > 0 || edit) && (
        <ul className="ti-badges">
          {badges.map((b, i) => (
            <li key={b.id} className={cx(edit && 'ed-item')}>
              <T {...f.item('badges', i, 'value')} className="ti-bval s-d" />
              <T {...f.item('badges', i, 'label')} className="ti-blabel" />
              {edit && <ItemX label="Remove badge" onClick={() => api.removeItem('badges', i)} />}
            </li>
          ))}
          {edit && badges.length < 2 && <li><button type="button" className="ti-add on-img" onClick={() => api.addItem('badges')}><Icon name="plus" size={13} /> Add a badge</button></li>}
        </ul>
      )}
    </div>
  )
  if (v.frame === 'bleed')
    return (
      <section className={cx('ti-bleed', v.side === 'right' && 'ti-right')}>
        <div className="ti-grid">
          {media}
          <div className="ti-pad">{copy}</div>
        </div>
      </section>
    )
  return (
    <section className={cx('b', v.side === 'right' && 'ti-right')}>
      <div className="b-in ti-grid">
        {media}
        {copy}
      </div>
    </section>
  )
}

function Lightbox({ items, at, onClose }) {
  const [i, setI] = useState(at)
  const n = items.length
  const go = (d) => setI((x) => (x + d + n) % n)
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [n])
  const it = items[i]
  return ReactDOM.createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" className="lb-btn lb-close" aria-label="Close" autoFocus onClick={onClose}><Icon name="x" size={20} /></button>
      <span className="lb-count">{i + 1} / {n}</span>
      {n > 1 && <button type="button" className="lb-btn lb-prev" aria-label="Previous photo" onClick={() => go(-1)}><Icon name="up" size={20} /></button>}
      <figure className="lb-fig">
        <img src={it.image.src} alt={it.image.alt || ''} />
        {it.caption && <figcaption>{it.caption}</figcaption>}
      </figure>
      {n > 1 && <button type="button" className="lb-btn lb-next" aria-label="Next photo" onClick={() => go(1)}><Icon name="up" size={20} /></button>}
    </div>,
    document.body
  )
}
function PhotoGridBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'photos')
  const [zoom, setZoom] = useState(null)
  const live = v.source === 'live'
  const rows = live ? DB.gallery : c.photos
  const fi = itemProps(live, rows, f, 'photos')
  const ed = edit && !live
  return (
    <section className="b">
      <div className="b-in">
        {edit && live && <LiveChip from={LIVE_FROM.gallery} n={rows.length} noun="photo" />}
        <div className="sec-head">
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <div className={cx('pg', 'pg-' + v.layout)}>
          {rows.map((p, i) => (
            <figure key={p.id} className={cx('pg-item', ed && 'ed-item')}>
              {edit ? (
                <Img {...fi(i, 'image')} className="pg-img" compact />
              ) : (
                <button type="button" className="pg-zoom" aria-label={`Enlarge: ${p.image.alt || 'photo'}`} onClick={() => setZoom(i)}>
                  <Img {...fi(i, 'image')} className="pg-img" />
                </button>
              )}
              <T {...fi(i, 'caption')} as="figcaption" className="pg-cap" />
              {ed && <ItemX label="Remove photo" disabled={c.photos.length <= list.min} onClick={() => api.removeItem('photos', i)} />}
            </figure>
          ))}
          {ed && c.photos.length < list.max && <AddTile label="Add photo" onClick={() => api.addItem('photos')} />}
        </div>
      </div>
      {zoom != null && <Lightbox items={rows.filter((r) => r.image.src)} at={zoom} onClose={() => setZoom(null)} />}
    </section>
  )
}

function EventsBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'items')
  const live = v.source === 'live'
  const src = live ? DB.events : c.items
  const fi = itemProps(live, src, f, 'items')
  const ed = edit && !live
  const rows = src.map((it, i) => ({ it, i })).sort((a, b) => (a.it.date || '9').localeCompare(b.it.date || '9'))
  const dateParts = (it) => {
    const d = parseDate(it.date)
    return d ? { mon: MONTHS[d.getMonth()], day: d.getDate(), wd: DAYS[d.getDay()] } : { mon: 'TBA', day: '–', wd: '' }
  }
  return (
    <section className="b">
      <div className="b-in">
        {edit && live && <LiveChip from={LIVE_FROM.events} n={rows.length} noun="event" />}
        <div className="sec-head split">
          <div className="sec-head" style={{ margin: 0 }}>
            <T {...f('heading')} as="h2" className="s-d s-h2" />
            <T {...f('intro')} as="p" className="s-lead" />
          </div>
          <Btn {...f('all')} kind="link" placeholder="Link to all events (optional)" />
        </div>
        {v.layout === 'list' ? (
          <ol className="ev-list">
            {rows.map(({ it, i }) => {
              const d = dateParts(it)
              return (
                <li key={it.id} className={cx('ev-row', ed && 'ed-item')}>
                  <Pick kind="date" {...fi(i, 'date')}>
                    <span className="ev-date">
                      <span className="ev-mon">{d.mon}</span>
                      <span className="ev-day s-d">{d.day}</span>
                      <span className="ev-wd">{d.wd}</span>
                    </span>
                  </Pick>
                  <div className="ev-main">
                    <T {...fi(i, 'title')} as="h3" className="s-d s-h3" />
                    <p className="ev-meta">
                      {(it.time || ed) && <Pick kind="time" {...fi(i, 'time')}>{fmtTime(it.time) || 'Add time'}</Pick>}
                      {(it.time || ed) && (it.venue || ed) && <span className="dot">·</span>}
                      <T {...fi(i, 'venue')} />
                    </p>
                  </div>
                  <Btn {...fi(i, 'ticket')} kind="sec" placeholder="Button (optional)" />
                  {ed && <ItemX label="Remove event" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
                </li>
              )
            })}
            {ed && c.items.length < list.max && (
              <li className="ev-add"><AddTile label="Add event" onClick={() => api.addItem('items')} /></li>
            )}
          </ol>
        ) : (
          <div className="ev-cards">
            {rows.map(({ it, i }) => {
              const d = dateParts(it)
              return (
                <article key={it.id} className={cx('ev-card', ed && 'ed-item')}>
                  <div className="ev-badge">
                    <Pick kind="date" {...fi(i, 'date')}><span className="ev-day s-d">{d.day}</span></Pick>
                    <span className="ev-when">
                      <span className="ev-mon">{d.mon}</span>
                      <span className="ev-wd">
                        {d.wd}
                        {(it.time || ed) && ' · '}
                        {(it.time || ed) && <Pick kind="time" {...fi(i, 'time')}>{fmtTime(it.time) || 'Add time'}</Pick>}
                      </span>
                    </span>
                  </div>
                  <T {...fi(i, 'title')} as="h3" className="s-d s-h3" />
                  <p className="ev-meta"><T {...fi(i, 'venue')} /></p>
                  <Btn {...fi(i, 'ticket')} kind="sec" placeholder="Button (optional)" />
                  {ed && <ItemX label="Remove event" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
                </article>
              )
            })}
            {ed && c.items.length < list.max && <AddTile label="Add event" onClick={() => api.addItem('items')} />}
          </div>
        )}
      </div>
    </section>
  )
}

function QuoteBlock({ v, f }) {
  return (
    <section className={cx('b q-b', 'q-' + v.layout)}>
      <div className="b-in q-grid">
        {v.layout === 'portrait' && <Img {...f('photo')} className="q-photo" />}
        <figure className="q-fig">
          <span className="q-mark s-d" aria-hidden="true">“</span>
          <blockquote>
            <T {...f('quote')} as="p" className="q-text" />
          </blockquote>
          <figcaption className="q-cap">
            <span className="q-who">
              <T {...f('name')} className="q-name" />
              <T {...f('role')} className="q-role" />
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function CtaBlock({ v, f }) {
  const copy = (
    <div className="cta-copy">
      <T {...f('eyebrow')} as="p" className="s-eyebrow" />
      <T {...f('heading')} as="h2" className="s-d s-h2" />
      <T {...f('body')} as="p" className="s-lead" />
    </div>
  )
  const buttons = (
    <div className="s-btns">
      <Btn {...f('primary')} kind="pri" />
      <Btn {...f('secondary')} kind="sec" placeholder="Second button (optional)" />
    </div>
  )
  return (
    <section className={cx('b', 'cta-' + v.style)}>
      <div className="b-in">
        {v.style === 'photo' ? (
          <div className="cta-box">
            <Img {...f('image')} className="cta-media" />
            <div className="cta-inner">{copy}{buttons}</div>
          </div>
        ) : (
          <div className="cta-box">{copy}{buttons}</div>
        )}
      </div>
    </section>
  )
}

/* ── Event and fundraising blocks ───────────────────── */
function EventHeroBlock({ c, v, f, edit }) {
  const vid = useRef(null)
  const { paused, toggle } = useContext(MotionCtx)
  const video = v.background === 'video'
  const src = c.video && c.video.src
  useEffect(() => {
    const el = vid.current
    if (!el) return
    if (paused) el.pause()
    else el.play()?.catch(() => {})
  }, [paused, src, video])
  const d = parseDate(c.date)
  return (
    <section className={cx('evh', v.align === 'left' && 'evh-left')}>
      <div className="evh-media">
        {video
          ? src
            ? <video ref={vid} src={src} poster={c.video.poster || undefined} muted loop playsInline autoPlay={!REDUCED_MOTION} aria-hidden="true" />
            : c.video && c.video.poster && <img src={c.video.poster} alt="" />
          : c.image && c.image.src && <img src={c.image.src} alt={c.image.alt || ''} />}
      </div>
      <div className="evh-scrim" />
      {edit && (video ? <ImgBtn {...f('video')} library="video" className="hero-img-btn" /> : <ImgBtn {...f('image')} className="hero-img-btn" />)}
      <div className="evh-copy">
        <T {...f('eyebrow')} as="p" className="s-eyebrow" />
        <T {...f('title')} as="h1" className="s-d evh-title" />
        {(d || edit) && <p className="evh-date"><Pick kind="date" {...f('date')}>{d ? longDate(d) : 'Pick the date'}</Pick></p>}
        <T {...f('subline')} as="p" className="evh-sub" />
        <div className="s-btns">
          <Btn {...f('primary')} kind="pri" />
          <Btn {...f('secondary')} kind="sec" placeholder="Second button (optional)" />
        </div>
      </div>
      {video && src && (
        <button type="button" className="vid-toggle" aria-label={paused ? 'Play background video' : 'Pause background video'} title={paused ? 'Play video' : 'Pause video'} onMouseDown={(e) => e.stopPropagation()} onClick={toggle}>
          <Icon name={paused ? 'play' : 'pause'} size={14} />
        </button>
      )}
    </section>
  )
}

function EventDetailsBlock({ c, v, f, edit }) {
  const d = parseDate(c.date)
  const t = timeParts(c.start, c.end)
  const place = [c.venue, c.address].filter(Boolean).join(', ')
  const date = <Pick kind="date" {...f('date')} className="evd-date s-d">{d ? longDate(d) : 'Pick the date'}</Pick>
  const time = (c.start || edit) && (
    <span className="evd-time">
      <Pick kind="time" {...f('start')}>{t.start || 'Start'}</Pick>
      {(c.end || edit) && ' – '}
      {(c.end || edit) && <Pick kind="time" {...f('end')}>{t.end || 'End (optional)'}</Pick>}
    </span>
  )
  const address = edit ? <T {...f('address')} className="evd-addr" /> : c.address && <a className="evd-addr" href={mapsHref(place)}>{c.address}</a>
  const actions = (d || c.address) && (
    <div className="evd-links" title={edit ? 'Made automatically from the date and address' : undefined}>
      {d && <a className="s-btn link" href="#add-to-calendar">Add to calendar</a>}
      {c.address && <a className="s-btn link" href={mapsHref(place)}>Get directions</a>}
    </div>
  )
  if (v.layout === 'split')
    return (
      <section className="b evd-split">
        <div className="b-in">
          <div className="evd-copy">
            <T {...f('eyebrow')} as="p" className="s-eyebrow" />
            <T {...f('heading')} as="h2" className="s-d s-h2" />
            <Rich {...f('body')} className="prose" />
          </div>
          <dl className="evd-card">
            <div className="evd-row"><dt>When</dt><dd>{date}{time}</dd></div>
            <div className="evd-row"><dt>Where</dt><dd><T {...f('venue')} className="evd-venue" />{address}</dd></div>
            {(c.note || edit) && <div className="evd-row"><dt>Good to know</dt><dd><T {...f('note')} /></dd></div>}
            {actions}
          </dl>
        </div>
      </section>
    )
  return (
    <section className="b evd-inv">
      <div className="b-in">
        <T {...f('eyebrow')} as="p" className="s-eyebrow" />
        <T {...f('heading')} as="h2" className="s-d s-h2" />
        <Rich {...f('body')} className="prose" />
        <address className="evd-facts">
          {date}
          {time}
          <T {...f('venue')} className="evd-venue" />
          {address}
          <T {...f('note')} className="evd-note" />
        </address>
        {actions}
      </div>
    </section>
  )
}

function ScheduleBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'items')
  const byDay = v.layout === 'days'
  const sorted = c.items.map((it, i) => ({ it, i })).sort((a, b) => (a.it.time || '99').localeCompare(b.it.time || '99'))
  // By day: days keep the order they were first typed; times are sorted within each day.
  const days = byDay ? [...new Set(c.items.map((it) => (it.day || '').trim()))] : ['']
  const groups = days.map((d) => ({ day: d, rows: sorted.filter((r) => !byDay || (r.it.day || '').trim() === d) }))
  return (
    <section className={cx('b', 'sc-' + (byDay ? 'timeline sc-days' : v.layout))}>
      <div className="b-in">
        <div className="sec-head">
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        {groups.map((g) => (
        <div key={g.day || 'all'} className="sc-group">
        {byDay && <h3 className="sc-day s-d">{g.day || 'Day to be named'}</h3>}
        <ol className="sc-list">
          {g.rows.map(({ it, i }) => (
            <li key={it.id} className={cx('sc-item', edit && 'ed-item')}>
              <Pick kind="time" {...f.item('items', i, 'time')} className="sc-time s-d">{fmtTime(it.time) || 'Time'}</Pick>
              <div className="sc-body">
                <T {...f.item('items', i, 'title')} as="h3" className="sc-title" />
                <T {...f.item('items', i, 'description')} as="p" className="sc-desc" />
              </div>
              {edit && <ItemX label="Remove" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
            </li>
          ))}
        </ol>
        </div>
        ))}
        {edit && c.items.length < list.max && <div className="sc-add"><AddTile label="Add to the schedule" onClick={() => api.addItem('items')} /></div>}
      </div>
    </section>
  )
}

const STATUS = { available: 'On sale', few: 'Few left', soldout: 'Sold out' }
function StatusChip({ value, onChange, edit }) {
  const s = value || 'available'
  if (!edit) return s === 'available' ? null : <span className={cx('tk-badge', s)}>{STATUS[s]}</span>
  const next = { available: 'few', few: 'soldout', soldout: 'available' }[s]
  return (
    <button type="button" className={cx('tk-badge ed', s)} title={`Click to mark as “${STATUS[next]}”`} onMouseDown={(e) => e.stopPropagation()} onClick={() => onChange(next)}>
      {STATUS[s]}
    </button>
  )
}

function TicketsBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'tiers')
  const cards = v.layout === 'cards'
  return (
    <section className="b tk-b">
      <div className="b-in">
        <div className="sec-head">
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cards ? 'tk-cards' : 'tk-list'}>
          {c.tiers.map((t, i) => (
            <li key={t.id} className={cx(cards ? 'tk-card' : 'tk-row', t.status === 'soldout' && 'is-soldout', edit && 'ed-item')}>
              <div className="tk-label">
                <T {...f.item('tiers', i, 'name')} className="tk-name" />
                <StatusChip {...f.item('tiers', i, 'status')} />
              </div>
              <T {...f.item('tiers', i, 'price')} className="tk-price s-d" />
              <T {...f.item('tiers', i, 'note')} as="p" className="tk-note" />
              {edit && <ItemX label="Remove ticket type" disabled={c.tiers.length <= list.min} onClick={() => api.removeItem('tiers', i)} />}
            </li>
          ))}
          {edit && c.tiers.length < list.max && <li className="tk-add"><AddTile label="Add ticket type" onClick={() => api.addItem('tiers')} /></li>}
        </ul>
        <div className="tk-foot">
          <Btn {...f('button')} kind="pri" />
          <T {...f('fine')} as="p" className="tk-fine" />
        </div>
      </div>
    </section>
  )
}

function TiersBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'levels')
  const detailed = v.style === 'detailed'
  const linked = safeHref(c.href)
  return (
    <section className="b">
      <div className="b-in">
        <div className="sec-head tiers-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('tiers', detailed ? 'tiers-detailed' : 'tiers-compact')}>
          {c.levels.map((l, i) => {
            const taken = !!(l.credit || '').trim()
            const open = !taken && (linked || edit)
            return (
              <li key={l.id} className={cx('tier', taken && 'is-taken', !edit && linked && !taken && 'is-link', edit && 'ed-item')}>
                {taken && <span className="tier-tag">Sponsored</span>}
                {!edit && linked && !taken
                  ? <h3 className="tier-name s-d"><a className="tier-a" href={c.href}>{l.name}</a></h3>
                  : <T {...f.item('levels', i, 'name')} as="h3" className="tier-name s-d" />}
                <T {...f.item('levels', i, 'price')} as="p" className="tier-price" />
                <T {...f.item('levels', i, 'availability')} as="p" className="tier-avail" />
                {(taken || edit) && (
                  <p className={cx('tier-credit', !taken && 'is-open')} title={edit && !taken ? 'Add the sponsor’s name once this is taken' : undefined}>
                    <span>{c.creditPrefix}</span> <T {...f.item('levels', i, 'credit')} />
                  </p>
                )}
                <T {...f.item('levels', i, 'description')} as="p" className="tier-desc" />
                {detailed && <Lines {...f.item('levels', i, 'benefits')} className="tier-benefits" />}
                {open && <T {...f('cardButton')} className="tier-cta" />}
                {edit && <ItemX label="Remove" disabled={c.levels.length <= list.min} onClick={() => api.removeItem('levels', i)} />}
              </li>
            )
          })}
          {edit && c.levels.length < list.max && <li className="tier-add"><AddTile label="Add opportunity" onClick={() => api.addItem('levels')} /></li>}
        </ul>
      </div>
    </section>
  )
}

function StatsBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'items')
  const photo = v.style === 'photo'
  return (
    <section className={cx('b st-b', photo && 'st-photo')}>
      {photo && (
        <>
          <Img {...f('image')} className="st-media" noButton />
          <div className="st-scrim" />
          {edit && <ImgBtn {...f('image')} className="hero-img-btn" />}
        </>
      )}
      <div className="b-in">
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
        </div>
        <ul className="st-grid">
          {c.items.map((s, i) => (
            <li key={s.id} className={cx('st', edit && 'ed-item')}>
              <T {...f.item('items', i, 'value')} className="st-val s-d" />
              <T {...f.item('items', i, 'label')} className="st-label" />
              <T {...f.item('items', i, 'note')} className="st-note" />
              {edit && <ItemX label="Remove number" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
            </li>
          ))}
          {edit && c.items.length < list.max && <li><AddTile label="Add a number" onClick={() => api.addItem('items')} /></li>}
        </ul>
      </div>
    </section>
  )
}

function FaqBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'items')
  const accordion = v.layout === 'accordion'
  const items = c.items.map((q, i) => {
    if (accordion && !edit)
      return (
        <details key={q.id} className="fq-item">
          <summary className="fq-q"><span>{q.question}</span><span className="fq-sign" aria-hidden="true" /></summary>
          <p className="fq-a pre-line">{q.answer}</p>
        </details>
      )
    return (
      <div key={q.id} className={cx('fq-item', edit && 'ed-item')}>
        <div className="fq-q"><T {...f.item('items', i, 'question')} as="h3" />{accordion && <span className="fq-sign" aria-hidden="true" />}</div>
        <T {...f.item('items', i, 'answer')} as="p" className="fq-a" />
        {edit && <ItemX label="Remove question" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
      </div>
    )
  })
  return (
    <section className={cx('b', accordion ? 'fq-accordion' : 'fq-columns')}>
      <div className={cx('b-in', accordion && 'rt-grid')}>
        <div className="sec-head">
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <div className="fq-list">
          {items}
          {edit && c.items.length < list.max && <div className="fq-add"><AddTile label="Add a question" onClick={() => api.addItem('items')} /></div>}
        </div>
      </div>
    </section>
  )
}

function PeopleBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'people')
  const asRows = v.layout === 'list'
  const live = v.source === 'live'
  const rows = live ? DB.team.filter((m) => m.group === c.group) : c.people
  const fi = itemProps(live, rows, f, 'people')
  const ed = edit && !live
  return (
    <section className="b">
      <div className="b-in">
        {edit && live && <LiveChip from={LIVE_FROM.team} n={rows.length} noun="person" />}
        <div className="sec-head">
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('pp-grid', asRows && 'pp-rows')}>
          {rows.map((p, i) => (
            <li key={p.id} className={cx('pp', ed && 'ed-item')}>
              <Img {...fi(i, 'image')} className="pp-photo" compact />
              <T {...fi(i, 'name')} className="pp-name" />
              <T {...fi(i, 'role')} className="pp-role" />
              {asRows && <T {...fi(i, 'bio')} as="p" className="pp-bio" />}
              {ed && <ItemX label="Remove person" disabled={c.people.length <= list.min} onClick={() => api.removeItem('people', i)} />}
            </li>
          ))}
          {ed && c.people.length < list.max && <li className="pp-add"><AddTile label="Add a person" onClick={() => api.addItem('people')} /></li>}
        </ul>
      </div>
    </section>
  )
}

/* Contact details turn into working links on their own, and only when they're usable. */
function contactLinks(c) {
  const digits = (c.phone || '').replace(/\D/g, '')
  const site = (c.website || '').replace(/^https?:\/\//i, '')
  return {
    website: c.website && { label: 'Online', text: c.website, href: 'https://' + site, ok: /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(site) },
    phone: c.phone && { label: 'Call', text: c.phone, href: 'tel:+1' + digits.slice(-10), ok: digits.length >= 10 },
    email: c.email && { label: 'Email', text: c.email, href: 'mailto:' + c.email, ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) },
    address: c.address && { label: 'Visit', text: c.address, href: mapsHref(c.address), ok: true }
  }
}
const SOCIAL = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube']]
function ContactBlock({ c, v, f, edit }) {
  const links = contactLinks(c)
  const keys = v.layout === 'strip' ? ['website', 'phone', 'email'] : ['phone', 'email', 'website', 'address']
  const show = (k) => (edit ? <T {...f(k)} /> : links[k].ok ? <a href={links[k].href}>{links[k].text}</a> : <span>{links[k].text}</span>)
  const socials = SOCIAL.filter(([k]) => safeHref(c[k]))
  const social = socials.length > 0 && (
    <ul className="ct-social">
      {socials.map(([k, label]) => <li key={k}><a href={c[k]} aria-label={label} title={label}><Icon name={k} size={18} /></a></li>)}
    </ul>
  )
  const hours = (c.hours || []).some((h) => h.trim()) || edit ? <Lines {...f('hours')} className="ct-hours" /> : null
  if (v.layout === 'strip')
    return (
      <section className="b ct-strip">
        <div className="b-in">
          <T {...f('closing')} as="p" className="s-d ct-closing" />
          <p className="ct-items">{keys.filter((k) => edit || links[k]).map((k) => <span key={k}>{show(k)}</span>)}</p>
          {(c.address || edit) && <p className="ct-addr">{show('address')}</p>}
          {social}
        </div>
      </section>
    )
  return (
    <section className="b ct-cols">
      <div className="b-in">
        <T {...f('closing')} as="h2" className="s-d s-h2" />
        <dl className="ct-grid">
          {keys.filter((k) => edit || links[k]).map((k) => (
            <div key={k} className="ct-col">
              <dt>{{ phone: 'Call', email: 'Email', website: 'Online', address: 'Visit' }[k]}</dt>
              <dd>{show(k)}</dd>
            </div>
          ))}
          {hours && <div className="ct-col"><dt>Hours</dt><dd>{hours}</dd></div>}
          {social && <div className="ct-col"><dt>Follow</dt><dd>{social}</dd></div>}
        </dl>
      </div>
    </section>
  )
}

function LogosBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'logos')
  const live = v.source === 'live'
  const rows = live ? DB.sponsors : c.logos
  const fi = itemProps(live, rows, f, 'logos')
  const ed = edit && !live
  const item = (l, i, copy) => (
    <li key={l.id + (copy ? '-' + copy : '')} className={cx('lg-item', ed && !copy && 'ed-item')} aria-hidden={copy ? 'true' : undefined}>
      <Img {...fi(i, 'image')} className="lg-img" library="logos" compact />
      {ed && !copy && <ItemX label="Remove logo" disabled={c.logos.length <= list.min} onClick={() => api.removeItem('logos', i)} />}
    </li>
  )
  const add = ed && c.logos.length < list.max && <li className="lg-item"><AddTile label="Add logo" onClick={() => api.addItem('logos')} /></li>
  return (
    <section className={cx('b lg-b', 'lg-' + v.layout)}>
      <div className="b-in">
        {edit && live && <LiveChip from={LIVE_FROM.sponsors} n={rows.length} noun="sponsor" />}
        <div className="lg-head">
          <T {...f('heading')} as="h2" className="lg-title" />
        </div>
        {v.layout === 'scroll' ? (
          // Two lanes moving in opposite directions; each lane repeats its logos so the loop never shows a gap.
          <div className={cx('lg-ticker', edit && 'is-edit')}>
            {[0, 1].map((lane) => {
              const mine = rows.map((l, i) => [l, i]).filter(([, i]) => i % 2 === lane || rows.length < 4)
              return (
                <ul key={lane} className={cx('lg-lane', lane && 'rev')}>
                  {mine.map(([l, i]) => item(l, i))}
                  {lane === 1 && add}
                  {!edit && [1, 2, 3].flatMap((k) => mine.map(([l, i]) => item(l, i, k)))}
                </ul>
              )
            })}
          </div>
        ) : (
          <ul className="lg-list">
            {rows.map((l, i) => item(l, i))}
            {add}
          </ul>
        )}
      </div>
    </section>
  )
}

/* ── Live content ───────────────────────────────────────
   Sample rows standing in for the tables admin already manages. Blocks that read
   them show the rows read-only; the editing happens in the existing admin screens. */
const DB = {
  news: [
    { id: 'n1', title: 'Priya Raman joins as education manager', excerpt: 'Priya will run Side-by-Side and our summer camp starting in January.', image: IMG.orchestra, date: '2026-12-02' },
    { id: 'n2', title: 'Free park concerts return this spring', excerpt: 'Sundays at the Bandshell is back with six afternoon shows.', image: IMG.park, date: '2026-11-18' },
    { id: 'n3', title: 'Holiday Pops sells out both nights', excerpt: 'Thank you for filling the Saenger two nights running.', image: IMG.stage, date: '2026-11-04' },
    { id: 'n4', title: 'Meet our new principal horn', excerpt: 'A conversation with the newest leader of the brass section.', image: IMG.brass, date: '2026-10-21' },
    { id: 'n5', title: 'A new home for rehearsals', excerpt: 'The orchestra moves its Tuesday rehearsals to the Bayside PAC.', image: IMG.hall, date: '2026-10-02' },
    { id: 'n6', title: 'Season tickets are on sale', excerpt: 'Subscribers save 20% and keep the same seats all year.', image: IMG.conductor, date: '2026-09-15' }
  ],
  testimonials: [
    { id: 't1', quote: 'I brought my granddaughter to the holiday concert and she hasn’t stopped humming the Nutcracker since. We already have our tickets for spring.', author: 'Margaret Ellison', title: 'Subscriber since 2009' },
    { id: 't2', quote: 'Side-by-Side was the first time I played with a real orchestra. I want to do it every year until I graduate.', author: 'Jordan P.', title: 'Side-by-Side student' },
    { id: 't3', quote: 'We plan our Sundays around the bandshell concerts. Free, outdoors and genuinely great music.', author: 'The Okafor family', title: 'Park concert regulars' },
    { id: 't4', quote: 'Professional sound with a hometown heart. Every concert feels like a celebration.', author: 'Daniel Reyes', title: 'Bayside Gazette' }
  ],
  team: [
    { id: 'm1', group: 'staff', image: { src: IMG.portrait, alt: 'Dana Whitfield' }, name: 'Dana Whitfield', role: 'Executive Director', bio: 'Dana has led Bayside Pops since 2016 and doubled the number of free park concerts.' },
    { id: 'm2', group: 'staff', image: { src: IMG.portrait2, alt: 'Marcus Lee' }, name: 'Marcus Lee', role: 'Music Director and Conductor', bio: 'Marcus programs every season and conducts the full orchestra.' },
    { id: 'm3', group: 'staff', image: { src: IMG.portrait3, alt: 'Priya Raman' }, name: 'Priya Raman', role: 'Education Manager', bio: 'Priya runs Side-by-Side and our summer music camp.' },
    { id: 'm4', group: 'staff', image: { src: IMG.portrait4, alt: 'Tom Alvarez' }, name: 'Tom Alvarez', role: 'Box Office and Patron Services', bio: 'Tom is who you talk to when you call about tickets.' },
    { id: 'm5', group: 'board', image: { src: IMG.portrait2, alt: 'Helen Hartley' }, name: 'Helen Hartley', role: 'Board Chair', bio: '' },
    { id: 'm6', group: 'board', image: { src: IMG.portrait4, alt: 'Samuel Ortiz' }, name: 'Samuel Ortiz', role: 'Treasurer', bio: '' },
    { id: 'm7', group: 'board', image: { src: IMG.portrait3, alt: 'Grace Kim' }, name: 'Grace Kim', role: 'Secretary', bio: '' },
    { id: 'm8', group: 'musicians', image: { src: IMG.portrait, alt: 'Elena Duarte' }, name: 'Elena Duarte', role: 'Concertmaster', bio: '' },
    { id: 'm9', group: 'musicians', image: { src: IMG.portrait4, alt: 'James Whitaker' }, name: 'James Whitaker', role: 'Principal Horn', bio: '' },
    { id: 'm10', group: 'musicians', image: { src: IMG.portrait3, alt: 'Mina Cho' }, name: 'Mina Cho', role: 'Principal Cello', bio: '' }
  ],
  sponsors: LOGOS.map((l, i) => ({ id: 's' + i, image: { src: l.src, alt: l.name }, level: i === 0 ? 'Season sponsor' : i < 3 ? 'Concert sponsor' : 'Partner' })),
  events: [
    { id: 'e1', title: 'Instrument petting zoo', date: '2027-01-09', time: '10:00', venue: 'Bayside Public Library', ticket: link('Free · RSVP', '/rsvp') },
    { id: 'e2', title: 'Pre-concert talk: the music of John Williams', date: '2027-01-16', time: '18:30', venue: 'Saenger Theatre lobby', ticket: link('', '') },
    { id: 'e3', title: 'Open rehearsal', date: '2027-02-09', time: '19:00', venue: 'Bayside Performing Arts Center', ticket: link('Free · RSVP', '/rsvp') }
  ],
  gallery: [IMG.stage, IMG.park, IMG.orchestra, IMG.brass, IMG.hall, IMG.conductor].map((src, i) => ({ id: 'g' + i, image: { src, alt: PHOTO_LIBRARY[i].alt }, caption: '' })),
  venues: [
    { id: 'v1', name: 'Saenger Theatre', address: '118 Palafox Place, Bayside', capacity: '1,600 seats', parking: 'Garage across the street, $5 on concert nights', accessibility: 'Elevator to every level. Wheelchair seating in rows A and M.', room: 'A restored 1925 hall with a painted ceiling.', image: IMG.hall },
    { id: 'v2', name: 'Bayside Performing Arts Center', address: '5840 26th Street West, Bayside', capacity: '850 seats', parking: 'Free lot beside the building', accessibility: 'Step-free from the lot to every seat. Hearing loops in the hall.', room: 'Modern acoustics, close enough to see the bows move.', image: IMG.conductor },
    { id: 'v3', name: 'Seaside Park Bandshell', address: '1 Bayfront Drive, Bayside', capacity: 'Lawn seating for 3,000', parking: 'Street parking and the Bayfront garage', accessibility: 'Paved paths to a reserved accessible area near the stage.', room: 'Outdoors under the lights. Bring a blanket.', image: IMG.park }
  ],
  packages: [
    { id: 'pk1', name: 'Full season', tagline: 'All six concerts, the same seats all year', description: 'Hollywood Nights, Valentine Pops, Broadway Spectacular and three more.', status: 'ON_SALE', tiers: [{ label: 'Premium seats', price: '$390' }, { label: 'General seats', price: '$270' }] },
    { id: 'pk2', name: 'Pick four', tagline: 'Choose any four concerts', description: 'Mix and match from the season and save 15%.', status: 'ON_SALE', tiers: [{ label: 'Premium seats', price: '$280' }, { label: 'General seats', price: '$195' }] },
    { id: 'pk3', name: 'Sundays pass', tagline: 'Reserved lawn space for every park concert', description: 'A guaranteed spot near the stage for all six Sundays.', status: 'NOT_ON_SALE', tiers: [{ label: 'Family of four', price: '$120' }] }
  ]
}
const LIVE_FROM = { news: 'News', testimonials: 'Testimonials', team: 'Team members', sponsors: 'Sponsors', events: 'Events', gallery: 'Media gallery', venues: 'Venues', packages: 'Subscriptions' }
function LiveChip({ from, n, noun }) {
  return <p className="live-chip"><i /> Live from {from} · {n} {noun}{n === 1 ? '' : 's'}</p>
}
/* Props for one item field, read-only when the list comes from admin. */
const itemProps = (live, rows, f, key) => (i, k) => (live ? { value: rows[i][k], edit: false, onChange: () => {} } : f.item(key, i, k))
const sourceGroup = (from) => ({
  key: 'source',
  label: 'Where the content comes from',
  options: [{ value: 'typed', label: 'Typed here' }, { value: 'live', label: from }],
  preview: (v) => <span className="src-tile"><Icon name={v === 'live' ? 'link' : 'pencil'} size={16} /></span>
})
const liveNote = (where) => ({ key: 'liveNote', kind: 'note', text: `This list comes from ${where} in admin. Add, edit or reorder there and it updates here on its own.`, when: (v) => v.source === 'live' })
const typedOnly = (v) => v.source !== 'live'

/* ── Artistic touches ───────────────────────────────────
   Optional decorations a client can switch on per block. All are drawn in the page
   color, sit behind clicks, pause with the site's motion switch and hold still for
   anyone who has reduced motion turned on. One moving background per block at most. */
const MotionCtx = createContext({ paused: false, toggle: () => {} })
const AMBIENT = [
  { value: null, label: 'None' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'notes', label: 'Notes' },
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'particles', label: 'Particles' }
]
const HEROES = ['hero', 'eventHero']
const TOUCHES = [
  { key: 'glow', label: 'Spotlight glow', blurb: 'A soft pool of the page color behind the content.' },
  { key: 'backdrop', label: 'Photo backdrop', blurb: 'A photo behind the section that drifts slowly as visitors scroll.', skip: [...HEROES, 'pageHeader', 'cta', 'stats', 'divider'], on: { src: IMG.hall, alt: '' } },
  { key: 'corners', label: 'Corner accents', blurb: 'Thin art-deco corners that frame the section.' },
  { key: 'flourish', label: 'Flourish', blurb: 'A small ornament between thin rules, above or below the section.', skip: HEROES, on: { kind: 'diamond', place: 'top' } },
  { key: 'scrollCue', label: 'Scroll-down cue', blurb: 'An animated prompt at the bottom that invites visitors to keep scrolling.', only: HEROES, on: { label: 'Scroll down' } }
]
/* Small ornaments, drawn in the page color. Used by Flourish and the Divider block. */
const ORN_STYLES = [
  { value: 'diamond', label: 'Diamond' },
  { value: 'star', label: 'Star' },
  { value: 'sparkle', label: 'Sparkle' },
  { value: 'note', label: 'Note' },
  { value: 'dots', label: 'Dots' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'wave', label: 'Wave' },
  { value: 'swash', label: 'Swash' },
  { value: 'double', label: 'Double rule' }
]
const ORN_GLYPHS = {
  diamond: [24, <rect x="7.5" y="7.5" width="9" height="9" transform="rotate(45 12 12)" />],
  star: [24, <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />],
  sparkle: [24, <path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z" />],
  note: [24, <><ellipse cx="7.2" cy="18" rx="4.2" ry="3.1" transform="rotate(-22 7.2 18)" /><rect x="9.8" y="3" width="1.7" height="15.3" /><path d="M11.5 3c2.6 2.6 7.2 3.6 7.2 8.8-1.5-2.1-4.2-3.1-7.2-3.4z" /></>],
  dots: [32, <><rect x="4" y="9.5" width="5" height="5" transform="rotate(45 6.5 12)" /><rect x="13.5" y="9.5" width="5" height="5" transform="rotate(45 16 12)" /><rect x="23" y="9.5" width="5" height="5" transform="rotate(45 25.5 12)" /></>],
  bubbles: [32, <g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="15" r="3" /><circle cx="16" cy="10" r="5.2" /><circle cx="25.5" cy="15.5" r="2.4" /></g>],
  wave: [48, <path d="M2 12c4-7 7-7 11 0s7 7 11 0 7-7 11 0 7 7 11 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />],
  swash: [80, <><g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M40 12C34 3 22 3 18 9.5 15 14 9 14.5 3 9" /><path d="M40 12C46 3 58 3 62 9.5 65 14 71 14.5 77 9" /><path d="M40 12c-3 4-9 6-14 4M40 12c3 4 9 6 14 4" /></g><circle cx="40" cy="12" r="2.2" /></>],
  double: [24, <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.5" />]
}
function Ornament({ kind = 'diamond', large }) {
  const [w, glyph] = ORN_GLYPHS[kind] || ORN_GLYPHS.diamond
  return (
    <span className={cx('orn', 'orn-' + kind, large && 'orn-lg')} aria-hidden="true">
      <svg viewBox={`0 0 ${w} 24`} fill="currentColor">{glyph}</svg>
    </span>
  )
}
const DIVIDER_ART = [[4, 19.6, 20, 0.8, 'a'], [28, 18, 4, 4, 'a'], [36, 19.6, 20, 0.8, 'a']]
ORN_STYLES.forEach((o) => (ART['divider.style.' + o.value] = DIVIDER_ART))
ART['divider.space.small'] = [...DIVIDER_ART, [4, 13, 52, 0.5, 't'], [4, 26.5, 52, 0.5, 't']]
ART['divider.space.large'] = [...DIVIDER_ART, [4, 5, 52, 0.5, 't'], [4, 34.5, 52, 0.5, 't']]
const flourishOf = (d) => d.flourish && (d.flourish === true ? { kind: 'diamond', place: 'top' } : d.flourish)

const hashId = (id) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
const hasMotion = (b) => !!(b.decor && (b.decor.ambient || b.decor.scrollCue)) || (b.type === 'eventHero' && b.variant.background === 'video') || (b.type === 'logos' && b.variant.layout === 'scroll')

function Backdrop({ src }) {
  const img = useRef(null)
  const { paused } = useContext(MotionCtx)
  useEffect(() => {
    if (REDUCED_MOTION || paused) return
    let raf = 0
    const move = () => {
      raf = 0
      const el = img.current
      if (!el) return
      const r = el.parentElement.getBoundingClientRect()
      el.style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1)}px)`
    }
    const onScroll = () => raf || (raf = requestAnimationFrame(move))
    document.addEventListener('scroll', onScroll, true)
    move()
    return () => { document.removeEventListener('scroll', onScroll, true); cancelAnimationFrame(raf) }
  }, [paused])
  return <div className="dc-backdrop" aria-hidden="true"><img ref={img} src={src} alt="" /><span /></div>
}

function Decor({ decor, id, edit, onCueLabel }) {
  const d = decor || {}
  const fl = flourishOf(d)
  // Positions come from the block id, so they stay put while the client types.
  const pts = useMemo(() => {
    const r = rng(hashId(id))
    return Array.from({ length: 16 }, () => ({ x: r(), y: r(), s: r(), t: r(), k: r() }))
  }, [id])
  const lane = (p, size) => ({ '--x': `${p.x * 94}%`, '--sz': `${size}px`, '--dur': `${16 + p.t * 16}s`, '--delay': `${-p.k * 32}s`, '--y0': `${p.y * 90}%`, '--sway': `${(p.k - 0.5) * 48}px` })
  return (
    <>
      {d.backdrop && d.backdrop.src && <Backdrop src={d.backdrop.src} />}
      {(d.ambient || d.glow) && (
        <div className="dc-layer" aria-hidden="true">
          {d.glow && <div className="dc-glow" />}
          {d.ambient === 'bubbles' && pts.slice(0, 14).map((p, i) => <span key={i} className="dc-lane" style={lane(p, 10 + p.s * 48)}><i className="dc-bubble" /></span>)}
          {d.ambient === 'notes' && pts.slice(0, 10).map((p, i) => <span key={i} className="dc-lane" style={lane(p, 18 + p.s * 26)}><i className="dc-note">{'♪♫♩♬'[i % 4]}</i></span>)}
          {d.ambient === 'particles' && pts.map((p, i) => <span key={i} className="dc-lane" style={{ ...lane(p, 2 + p.s * 4), '--dur': `${9 + p.t * 10}s`, '--delay': `${-p.k * 19}s` }}><i className="dc-dot" /></span>)}
          {d.ambient === 'sparkles' &&
            pts.map((p, i) => <i key={i} className="dc-spark" style={{ left: `${3 + p.x * 94}%`, top: `${4 + p.y * 90}%`, '--sz': `${7 + p.s * 13}px`, '--dur': `${2.6 + p.t * 2.8}s`, '--delay': `${-p.k * 5}s` }} />)}
        </div>
      )}
      {d.corners && <div className="dc-corners" aria-hidden="true"><i /><i /><i /><i /></div>}
      {fl && fl.place !== 'bottom' && <div className="dc-flourish top"><Ornament kind={fl.kind} /></div>}
      {fl && fl.place !== 'top' && <div className="dc-flourish bottom"><Ornament kind={fl.kind} /></div>}
      {d.scrollCue &&
        (edit ? (
          <div className="dc-cue">
            <T value={d.scrollCue.label} edit onChange={(label) => onCueLabel(label)} max={24} placeholder="Label (optional)" />
            <span className="evh-mouse" aria-hidden="true"><i /></span>
          </div>
        ) : (
          <button type="button" className="dc-cue" aria-label="Scroll to the next section" onClick={(e) => e.currentTarget.closest('.blk-body')?.nextElementSibling?.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' })}>
            {d.scrollCue.label && <span>{d.scrollCue.label}</span>}
            <span className="evh-mouse" aria-hidden="true"><i /></span>
          </button>
        ))}
    </>
  )
}

function Switch({ id, checked, onChange, label }) {
  return <button type="button" id={id} role="switch" aria-checked={checked} aria-label={label} className="tg-sw" onClick={() => onChange(!checked)} />
}
function DecorPanel({ block, onChange }) {
  const { openImage } = useContext(Ctx)
  const d = block.decor || {}
  const touches = TOUCHES.filter((t) => (!t.only || t.only.includes(block.type)) && (!t.skip || !t.skip.includes(block.type)))
  return (
    <section className="insp-sec">
      <h3>Artistic touches</h3>
      <p className="hint">Optional extras, drawn in the page color. Visitors can pause anything that moves.</p>
      <span className="fl-label" id={`amb-${block.id}`}>Moving background</span>
      <div className="variant-grid amb-grid" role="radiogroup" aria-labelledby={`amb-${block.id}`}>
        {AMBIENT.map((a) => (
          <button type="button" key={a.label} role="radio" aria-checked={(d.ambient || null) === a.value} className="variant" onClick={() => onChange({ ambient: a.value })}>
            <span className="dc-mini">{a.value && <Decor decor={{ ambient: a.value }} id={'mini-' + a.value} />}</span>
            <span>{a.label}</span>
          </button>
        ))}
      </div>
      {touches.map((t) => (
        <div className="tg" key={t.key}>
          <label htmlFor={`tg-${block.id}-${t.key}`}>
            <span className="fl-label">{t.label}</span>
            <span className="hint">{t.blurb}</span>
          </label>
          <Switch id={`tg-${block.id}-${t.key}`} checked={!!d[t.key]} onChange={(on) => onChange({ [t.key]: on ? t.on || true : null })} />
          {t.key === 'flourish' && d.flourish && (
            <div className="tg-extra fl-opts">
              <div className="variant-grid orn-grid" role="radiogroup" aria-label="Ornament">
                {ORN_STYLES.map((o) => (
                  <button type="button" key={o.value} role="radio" aria-checked={flourishOf(d).kind === o.value} className="variant" title={o.label} onClick={() => onChange({ flourish: { ...flourishOf(d), kind: o.value } })}>
                    <span className="orn-tile"><Ornament kind={o.value} /></span>
                    <span>{o.label}</span>
                  </button>
                ))}
              </div>
              <div className="seg" role="group" aria-label="Where it goes">
                {[['top', 'Top'], ['bottom', 'Bottom'], ['both', 'Both']].map(([v, l]) => (
                  <button type="button" key={v} aria-pressed={flourishOf(d).place === v} onClick={() => onChange({ flourish: { ...flourishOf(d), place: v } })}>{l}</button>
                ))}
              </div>
            </div>
          )}
          {t.key === 'backdrop' && d.backdrop && (
            <div className="tg-extra bd-opts">
              <button type="button" className="imgf-thumb" aria-label="Replace photo" onClick={() => openImage(d.backdrop, (img) => onChange({ backdrop: img }))}>{d.backdrop.src ? <img src={d.backdrop.src} alt="" /> : <Icon name="image" size={20} />}</button>
              <button type="button" className="ed-btn sm" onClick={() => openImage(d.backdrop, (img) => onChange({ backdrop: img }))}>Replace photo</button>
            </div>
          )}
          {t.key === 'scrollCue' && d.scrollCue && (
            <input className="inp tg-extra" aria-label="Scroll cue label" value={d.scrollCue.label} maxLength={24} placeholder="Label (optional)" onChange={(e) => onChange({ scrollCue: { label: e.target.value } })} />
          )}
        </div>
      ))}
    </section>
  )
}

/* ── Page header ── */
function PageHeaderBlock({ c, v, f, edit }) {
  const photo = v.background === 'photo'
  return (
    <section className={cx('ph', photo && 'ph-photo', v.align === 'center' && 'ph-center')}>
      {photo && (
        <>
          <Img {...f('image')} className="ph-media" noButton />
          <div className="ph-scrim" />
          {edit && <ImgBtn {...f('image')} className="hero-img-btn" />}
        </>
      )}
      <div className="b-in ph-in">
        <nav className="ph-crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="/">Home</a></li>
            {(c.parent || edit) && <li><T {...f('parent')} /></li>}
            <li aria-current="page"><T {...f('crumb')} /></li>
          </ol>
        </nav>
        {(c.eyebrow || edit) && <p className="ph-eyebrow"><T {...f('eyebrow')} /></p>}
        <T {...f('heading')} as="h1" className="s-d ph-title" />
        <T {...f('description')} as="p" className="s-lead" />
      </div>
    </section>
  )
}

/* ── Concerts (read from CueBox) ──
   Sample CueBox data. On the live site this comes from the same feed /concerts uses. */
const CUEBOX = [
  { id: 'c1', series: 'season', name: 'Hollywood Nights: John Williams and More', image: IMG.stage, description: 'Star Wars, E.T., Jurassic Park and Superman, played by the full orchestra with the film clips on the big screen.', instances: [{ at: '2027-01-16T19:30', venue: 'Saenger Theatre', status: 'SOLD_OUT' }, { at: '2027-01-17T14:00', venue: 'Saenger Theatre', status: 'ON_SALE' }] },
  { id: 'c2', series: 'season', name: 'Valentine Pops: Songs of Love', image: IMG.orchestra, description: 'Love songs from Gershwin to Adele, with guest vocalists from the Bayside Opera Studio.', instances: [{ at: '2027-02-13T19:30', venue: 'Bayside Performing Arts Center', status: 'PRESALE' }] },
  { id: 'c3', series: 'sundays', name: 'Sundays at the Bandshell: Spring Serenade', image: IMG.park, description: 'A free afternoon concert in the park. Bring a blanket and a picnic.', instances: [{ at: '2027-03-21T16:00', venue: 'Seaside Park Bandshell', status: 'ON_SALE' }] },
  { id: 'c4', series: 'season', name: 'Broadway Spectacular', image: IMG.hall, description: 'Showstoppers from Les Misérables, Wicked and Hamilton.', instances: [{ at: '2027-04-24T19:30', venue: 'Saenger Theatre', status: 'NOT_ON_SALE' }, { at: '2027-04-25T14:00', venue: 'Bayside Performing Arts Center', status: 'NOT_ON_SALE' }] },
  { id: 'c5', series: 'sundays', name: 'Sundays at the Bandshell: Big Band Brunch', image: IMG.brass, description: 'Swing standards from the Pops big band.', instances: [{ at: '2027-05-02T11:00', venue: 'Seaside Park Bandshell', status: 'ON_SALE' }] },
  { id: 'c6', series: 'season', name: 'Season Finale: The Pops Go to the Movies', image: IMG.conductor, description: 'Our season closes with the scores everyone hums on the way out.', instances: [{ at: '2027-05-22T19:30', venue: 'Saenger Theatre', status: 'CANCELED' }] }
]
const CX_STATUS = { ON_SALE: 'On sale', PRESALE: 'Presale', NOT_ON_SALE: 'Coming soon', SOLD_OUT: 'Sold out', CANCELED: 'Canceled' }
const SERIES = { season: '2026–27 season', sundays: 'Sundays at the Bandshell' }
// Same rule as ConcertCard: the card shows the best status of the showtimes patrons can see.
function concertStatus(ev) {
  const all = ev.instances.map((i) => i.status)
  if (all.includes('ON_SALE')) return 'ON_SALE'
  if (all.includes('PRESALE')) return 'PRESALE'
  if (all.every((x) => x === 'CANCELED')) return 'CANCELED'
  if (all.every((x) => x === 'SOLD_OUT' || x === 'CANCELED')) return 'SOLD_OUT'
  return 'NOT_ON_SALE'
}
const showTime = (at) => {
  const [d, t] = at.split('T')
  const day = parseDate(d)
  return { day, date: `${DAYS[day.getDay()]}, ${MONTHS[day.getMonth()]} ${day.getDate()}`, time: fmtTime(t) }
}
const StatusTag = ({ s }) => <span className={cx('cx-status', 'cx-' + s.toLowerCase())}>{CX_STATUS[s]}</span>
function ConcertsBlock({ c, v, f, edit }) {
  let list = CUEBOX.filter((e) => c.source === 'all' || e.series === c.source).sort((a, b) => a.instances[0].at.localeCompare(b.instances[0].at))
  if (c.limit !== 'all') list = list.slice(0, +c.limit)
  const buy = <T {...f('buttonLabel')} />
  return (
    <section className="b">
      <div className="b-in">
        <div className="sec-head split">
          <div className="sec-head" style={{ margin: 0 }}>
            <T {...f('eyebrow')} as="p" className="s-eyebrow" />
            <T {...f('heading')} as="h2" className="s-d s-h2" />
            <T {...f('intro')} as="p" className="s-lead" />
          </div>
          <Btn {...f('all')} kind="link" placeholder="Link to all concerts (optional)" />
        </div>
        {edit && <p className="live-chip"><i /> Live from CueBox · {list.length} concert{list.length === 1 ? '' : 's'}</p>}
        {!list.length && <p className="s-lead">No concerts to show yet.</p>}
        {v.layout === 'lineup' ? (
          <ul className="cx-lineup">
            {list.map((ev) => {
              const first = showTime(ev.instances[0].at)
              return (
                <li key={ev.id} className="cx-poster">
                  <div className="s-img cx-pimg">
                    <img src={ev.image} alt="" />
                    <span className="cx-pdate"><b className="s-d">{first.day.getDate()}</b>{MONTHS[first.day.getMonth()]}</span>
                  </div>
                  <h3 className="cx-pname">{ev.name}</h3>
                  <StatusTag s={concertStatus(ev)} />
                </li>
              )
            })}
          </ul>
        ) : (
          <ul className="cx-cards">
            {list.map((ev) => {
              const venues = [...new Set(ev.instances.map((i) => i.venue))]
              return (
                <li key={ev.id} className="cx-card">
                  <div className="s-img cx-img"><img src={ev.image} alt="" /></div>
                  <div className="cx-body">
                    <p className="cx-series">{SERIES[ev.series]}</p>
                    <div className="cx-top">
                      <h3 className="s-d s-h3">{ev.name}</h3>
                      <StatusTag s={concertStatus(ev)} />
                    </div>
                    {venues.length === 1 && <p className="cx-venue"><Icon name="pin" size={14} /> {venues[0]}</p>}
                    <p className="cx-desc">{ev.description}</p>
                    <ul className="cx-perfs">
                      {ev.instances.map((inst) => {
                        const st = showTime(inst.at)
                        const open = inst.status === 'ON_SALE' || inst.status === 'PRESALE'
                        return (
                          <li key={inst.at}>
                            <span className="cx-when"><b>{st.date}</b> · {st.time}{venues.length > 1 && <span className="cx-at"> · {inst.venue}</span>}</span>
                            {open ? (edit ? <span className="s-btn sec cx-buy">{buy}</span> : <a className="s-btn sec cx-buy" href="#tickets">{c.buttonLabel}</a>) : <StatusTag s={inst.status} />}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

/* ── Feature cards ── */
const FEATURE_ICONS = ['music', 'ticket', 'heart', 'users', 'megaphone', 'award', 'gift', 'star', 'mic', 'graduation', 'calendar', 'pin', 'eye', 'book', 'globe']
function IconPick({ value, onChange, edit }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const shown = value ? <span className="ft-icon"><Icon name={value} size={22} /></span> : null
  if (!edit) return <span className="ft-iconwrap">{shown}</span>
  return (
    <span ref={wrap} className="ft-iconwrap ed-pick" onBlur={(e) => !wrap.current.contains(e.relatedTarget) && setOpen(false)}>
      <button type="button" className="ed-pick-btn" aria-expanded={open} title="Change the icon" onClick={() => setOpen((o) => !o)}>
        {shown || <span className="ft-icon is-empty"><Icon name="plus" size={18} /></span>}
      </button>
      {open && (
        <span className="pick-pop icon-pop" role="dialog" aria-label="Icon">
          <button type="button" className={cx('icon-btn', !value && 'on')} aria-label="No icon" title="No icon" onClick={() => { onChange(''); setOpen(false) }}><Icon name="x" /></button>
          {FEATURE_ICONS.map((n) => (
            <button type="button" key={n} className={cx('icon-btn', value === n && 'on')} aria-label={n} title={n} onClick={() => { onChange(n); setOpen(false) }}><Icon name={n} /></button>
          ))}
        </span>
      )}
    </span>
  )
}
function FeaturesBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'items')
  return (
    <section className="b">
      <div className="b-in">
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('ft', 'ft-' + v.layout, 'ft-' + v.columns)}>
          {c.items.map((it, i) => (
            <li key={it.id} className={cx('ft-item', edit && 'ed-item')}>
              <IconPick {...f.item('items', i, 'icon')} />
              <T {...f.item('items', i, 'title')} as="h3" className="ft-title" />
              <T {...f.item('items', i, 'text')} as="p" className="ft-text" />
              {edit && <ItemX label="Remove card" disabled={c.items.length <= list.min} onClick={() => api.removeItem('items', i)} />}
            </li>
          ))}
          {edit && c.items.length < list.max && <li className="ft-add"><AddTile label="Add a card" onClick={() => api.addItem('items')} /></li>}
        </ul>
      </div>
    </section>
  )
}

/* ── Ways to give ── */
function FundsBlock({ c, v, f, edit, api, def }) {
  const list = def.fields.find((x) => x.key === 'cards')
  return (
    <section className="b">
      <div className="b-in">
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('fd', 'fd-' + v.layout)}>
          {c.cards.map((cd, i) => (
            <li key={cd.id} className={cx('fd-card', edit && 'ed-item')}>
              <Img {...f.item('cards', i, 'image')} className="fd-img" />
              <div className="fd-body">
                <T {...f.item('cards', i, 'label')} as="p" className="s-eyebrow" />
                <T {...f.item('cards', i, 'title')} as="h3" className="s-d s-h3" />
                <T {...f.item('cards', i, 'description')} as="p" className="fd-desc" />
                <Lines {...f.item('cards', i, 'options')} className="tier-benefits fd-opts" />
                <T {...f.item('cards', i, 'note')} as="p" className="fd-note" />
                <Btn {...f.item('cards', i, 'button')} kind="pri" />
              </div>
              {edit && <ItemX label="Remove card" disabled={c.cards.length <= list.min} onClick={() => api.removeItem('cards', i)} />}
            </li>
          ))}
          {edit && c.cards.length < list.max && <li className="fd-add"><AddTile label="Add a way to give" onClick={() => api.addItem('cards')} /></li>}
        </ul>
      </div>
    </section>
  )
}

/* ── Video ──
   The live site shows YouTube's own thumbnail and plays the video in place.
   The prototype can't reach YouTube, so it shows a stand-in frame. */
const ytId = (url) => {
  const m = /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/.exec(url || '')
  return m ? m[1] : null
}
function VideoFrame({ vid, big, onPlay }) {
  return (
    <button type="button" className={cx('vd-frame', big && 'big')} onClick={onPlay} aria-label={`Play ${vid.title || 'video'}`}>
      {vid.thumb ? <img src={vid.thumb} alt="" /> : <span className="vd-blank">{ytId(vid.url) ? 'YouTube video' : 'Paste a YouTube link in Block settings'}</span>}
      <span className="vd-play"><Icon name="play" size={big ? 22 : 15} /></span>
    </button>
  )
}
function VideoBlock({ c, v, f, edit, api, def }) {
  const { toast } = useContext(Ctx)
  const [cur, setCur] = useState(0)
  const list = def.fields.find((x) => x.key === 'videos')
  const vids = c.videos
  const at = Math.min(cur, vids.length - 1)
  const play = (vid) => !edit && toast(`On the live site, “${vid.title || 'this video'}” plays right here.`)
  const title = (i, cls) => <T {...f.item('videos', i, 'title')} as="h3" className={cls} />
  return (
    <section className="b">
      <div className="b-in">
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        {v.layout === 'grid' ? (
          <ul className="vd-grid">
            {vids.map((vid, i) => (
              <li key={vid.id} className={cx('vd-item', edit && 'ed-item')}>
                <VideoFrame vid={vid} onPlay={() => play(vid)} />
                {title(i, 'vd-title')}
                {edit && <ItemX label="Remove video" disabled={vids.length <= list.min} onClick={() => api.removeItem('videos', i)} />}
              </li>
            ))}
            {edit && vids.length < list.max && <li><AddTile label="Add a video" onClick={() => api.addItem('videos')} /></li>}
          </ul>
        ) : (
          <div className={cx('vd-main', v.layout === 'gallery' && vids.length > 1 && 'with-list')}>
            <div className="vd-stage">
              <VideoFrame vid={vids[at]} big onPlay={() => play(vids[at])} />
              {title(at, 'vd-title big')}
            </div>
            {v.layout === 'gallery' && vids.length > 1 && (
              <ol className="vd-list">
                {vids.map((vid, i) => (
                  <li key={vid.id} className={cx(edit && 'ed-item')}>
                    <button type="button" className={cx('vd-pick', i === at && 'on')} aria-current={i === at ? 'true' : undefined} onClick={() => setCur(i)}>
                      <span className="vd-thumb">{vid.thumb ? <img src={vid.thumb} alt="" /> : <span className="vd-blank" />}<span className="vd-play"><Icon name="play" size={11} /></span></span>
                      <span className="vd-ptitle">{vid.title || 'Untitled video'}</span>
                    </button>
                    {edit && <ItemX label="Remove video" disabled={vids.length <= list.min} onClick={() => api.removeItem('videos', i)} />}
                  </li>
                ))}
                {edit && vids.length < list.max && <li><AddTile label="Add a video" onClick={() => api.addItem('videos')} /></li>}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ── Latest news (from News) ── */
const newsDate = (iso) => { const d = parseDate(iso); return `${LONG_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` }
function NewsBlock({ c, v, f, edit }) {
  const rows = DB.news.slice(0, +c.count)
  const card = (n, size) => (
    <article key={n.id} className={cx('nw', 'nw-' + size)}>
      <div className="s-img nw-img"><img src={n.image} alt="" /></div>
      <div className="nw-text">
        <time className="nw-date" dateTime={n.date}>{newsDate(n.date)}</time>
        <h3 className="nw-title"><a href={'/news/' + n.id}>{n.title}</a></h3>
        {size !== 'small' && <p className="nw-excerpt">{n.excerpt}</p>}
      </div>
    </article>
  )
  return (
    <section className="b">
      <div className="b-in">
        {edit && <LiveChip from={LIVE_FROM.news} n={rows.length} noun="article" />}
        <div className="sec-head split">
          <div className="sec-head" style={{ margin: 0 }}>
            <T {...f('eyebrow')} as="p" className="s-eyebrow" />
            <T {...f('heading')} as="h2" className="s-d s-h2" />
          </div>
          <Btn {...f('all')} kind="link" placeholder="Link to all news (optional)" />
        </div>
        {v.layout === 'featured' ? (
          <div className="nw-feat">
            {rows[0] && card(rows[0], 'big')}
            <div className="nw-side">{rows.slice(1).map((n) => card(n, 'small'))}</div>
          </div>
        ) : v.layout === 'grid' ? (
          <div className="nw-grid">{rows.map((n) => card(n, 'card'))}</div>
        ) : (
          <div className="nw-list">{rows.map((n) => card(n, 'row'))}</div>
        )}
      </div>
    </section>
  )
}

/* ── Testimonials (from Testimonials) ── */
function TestimonialsBlock({ c, v, f, edit }) {
  const rows = c.count === 'all' ? DB.testimonials : DB.testimonials.slice(0, +c.count)
  const [at, setAt] = useState(0)
  const i = Math.min(at, rows.length - 1)
  const cite = (t) => (
    <figcaption className="q-cap">
      <span className="q-who"><span className="q-name">{t.author}</span>{t.title && <span className="q-role">{t.title}</span>}</span>
    </figcaption>
  )
  return (
    <section className="b q-b">
      <div className="b-in">
        {edit && <LiveChip from={LIVE_FROM.testimonials} n={rows.length} noun="testimonial" />}
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
        </div>
        {v.layout === 'carousel' ? (
          <div className="tm-car" role="group" aria-roledescription="carousel" aria-label="Testimonials">
            <figure className="q-fig" key={rows[i].id} aria-live="polite">
              <span className="q-mark s-d" aria-hidden="true">“</span>
              <blockquote><p className="q-text">{rows[i].quote}</p></blockquote>
              {cite(rows[i])}
            </figure>
            {rows.length > 1 && (
              <div className="tm-ctrl">
                <button type="button" className="tm-btn" aria-label="Previous testimonial" onClick={() => setAt((i - 1 + rows.length) % rows.length)}><Icon name="up" size={16} /></button>
                <span className="tm-dots">{rows.map((t, k) => <button type="button" key={t.id} className={cx('tm-dot', k === i && 'on')} aria-label={`Testimonial ${k + 1}`} aria-current={k === i ? 'true' : undefined} onClick={() => setAt(k)} />)}</span>
                <button type="button" className="tm-btn next" aria-label="Next testimonial" onClick={() => setAt((i + 1) % rows.length)}><Icon name="up" size={16} /></button>
                <span className="tm-count">{i + 1} / {rows.length}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="tm-wall">
            {rows.map((t) => (
              <figure key={t.id} className="tm-card">
                <blockquote><p>{t.quote}</p></blockquote>
                {cite(t)}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

/* ── Venues (from Venues) ── */
function VenuesBlock({ c, v, f, edit }) {
  const rows = DB.venues
  return (
    <section className="b">
      <div className="b-in">
        {edit && <LiveChip from={LIVE_FROM.venues} n={rows.length} noun="venue" />}
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('vn', 'vn-' + v.layout)}>
          {rows.map((x) => (
            <li key={x.id} className="vn-card">
              <div className="s-img vn-img"><img src={x.image} alt="" /></div>
              <div className="vn-body">
                <h3 className="s-d s-h3">{x.name}</h3>
                <a className="vn-addr" href={mapsHref(x.address)}><Icon name="pin" size={14} /> {x.address}</a>
                <dl className="vn-facts">
                  {[['Capacity', x.capacity], ['Parking', x.parking], ['Access', x.accessibility], ['The room', x.room]].filter(([, val]) => val).map(([k, val]) => (
                    <div key={k}><dt>{k}</dt><dd>{val}</dd></div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ── Ticket packages (from Subscriptions) ── */
function PackagesBlock({ c, v, f, edit }) {
  const rows = DB.packages
  const buy = <T {...f('buttonLabel')} />
  return (
    <section className="b">
      <div className="b-in">
        {edit && <LiveChip from={LIVE_FROM.packages} n={rows.length} noun="package" />}
        <div className="sec-head">
          <T {...f('eyebrow')} as="p" className="s-eyebrow" />
          <T {...f('heading')} as="h2" className="s-d s-h2" />
          <T {...f('intro')} as="p" className="s-lead" />
        </div>
        <ul className={cx('pk', 'pk-' + v.layout)}>
          {rows.map((x) => (
            <li key={x.id} className="pk-card">
              <div className="pk-top">
                <h3 className="s-d s-h3">{x.name}</h3>
                <StatusTag s={x.status} />
              </div>
              {x.tagline && <p className="pk-tag">{x.tagline}</p>}
              {x.description && <p className="pk-desc">{x.description}</p>}
              <dl className="pk-prices">
                {x.tiers.map((t) => <div key={t.label}><dt>{t.label}</dt><dd className="s-d">{t.price}</dd></div>)}
              </dl>
              {x.status === 'ON_SALE' && (edit ? <span className="s-btn pri">{buy}</span> : <a className="s-btn pri" href="#buy">{c.buttonLabel}</a>)}
            </li>
          ))}
        </ul>
        <T {...f('help')} as="p" className="pk-help" />
      </div>
    </section>
  )
}

function DividerBlock({ v }) {
  return (
    <section className={cx('dv', 'dv-' + v.space)}>
      <Ornament kind={v.style} large />
    </section>
  )
}

/* ── Block registry ─────────────────────────────────────
   One entry per block type: its variants (the only layout choices a client gets),
   its content fields with limits, sample content, and the renderer. */
const BLOCKS = {
  hero: {
    name: 'Hero',
    blurb: 'A big opening statement with a photo and buttons.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'bleed', label: 'Full photo' }, { value: 'split', label: 'Split' }, { value: 'type', label: 'Text only' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 64 },
      { key: 'subheading', kind: 'textarea', label: 'Intro', max: 200, optional: true, placeholder: 'A sentence or two of intro (optional)' },
      { key: 'primary', kind: 'link', label: 'Main button', optional: true },
      { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
      { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.layout !== 'type' }
    ],
    sample: () => ({
      eyebrow: '2026–27 Season',
      heading: 'Big music under open skies',
      subheading: 'Broadway, film scores and the great American songbook, played live by a 70-piece orchestra on the Gulf Coast.',
      primary: link('Get tickets', '/tickets'),
      secondary: link('See the season', '/concerts'),
      image: { src: IMG.stage, alt: 'Stage lights over a packed concert crowd' }
    }),
    Render: HeroBlock
  },
  events: {
    name: 'Events',
    blurb: 'Upcoming concerts with dates, venues and ticket links.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'list', label: 'List' }, { value: 'cards', label: 'Cards' }] }, sourceGroup('Events in admin')],
    fields: [
      liveNote('Events'),
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      { key: 'all', kind: 'link', label: 'Link to all events', optional: true },
      {
        key: 'items', kind: 'list', label: 'Events', itemLabel: 'Event', min: 1, max: 8, sorted: true, when: typedOnly,
        note: 'Events are listed by date automatically.',
        itemFields: [
          { key: 'title', kind: 'text', label: 'Name', max: 70, placeholder: 'Event name' },
          { key: 'date', kind: 'date', label: 'Date' },
          { key: 'time', kind: 'time', label: 'Start time' },
          { key: 'venue', kind: 'text', label: 'Venue', max: 60, placeholder: 'Venue' },
          { key: 'ticket', kind: 'link', label: 'Button', optional: true }
        ],
        blank: () => ({ title: 'New concert', date: '2027-05-15', time: '19:30', venue: 'Saenger Theatre', ticket: link('Tickets', '/tickets') })
      }
    ],
    sample: () => ({
      heading: 'Upcoming concerts',
      intro: 'Four more nights this season. Subscribers save 20% and keep the same seats all year.',
      all: link('See the full season', '/concerts'),
      items: [
        { id: uid(), title: 'Hollywood Nights: John Williams and More', date: '2027-01-16', time: '19:30', venue: 'Saenger Theatre', ticket: link('Tickets', '/tickets') },
        { id: uid(), title: 'Valentine Pops: Songs of Love', date: '2027-02-13', time: '19:30', venue: 'Bayside Performing Arts Center', ticket: link('Tickets', '/tickets') },
        { id: uid(), title: 'Sundays at the Bandshell', date: '2027-03-21', time: '16:00', venue: 'Seaside Park Bandshell', ticket: link('Free · RSVP', '/rsvp') },
        { id: uid(), title: 'Broadway Spectacular', date: '2027-04-24', time: '19:30', venue: 'Saenger Theatre', ticket: link('Tickets', '/tickets') }
      ]
    }),
    Render: EventsBlock
  },
  textImage: {
    name: 'Text and photo',
    blurb: 'A short story beside a photo. Put the photo on either side.',
    variants: [
      { key: 'side', label: 'Photo position', options: [{ value: 'left', label: 'Photo left' }, { value: 'right', label: 'Photo right' }] },
      { key: 'frame', label: 'Photo style', options: [{ value: 'framed', label: 'Framed' }, { value: 'bleed', label: 'Edge to edge' }] }
    ],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 70 },
      { key: 'body', kind: 'rich', label: 'Text', placeholder: 'Tell the story…' },
      { key: 'link', kind: 'link', label: 'Text link', optional: true },
      { key: 'facts', kind: 'list', label: 'Key facts', itemLabel: 'Fact', min: 0, max: 6, note: 'Short label and value rows, like “Ages · 14 to 18”.', itemFields: [{ key: 'label', kind: 'text', label: 'Label', max: 20, placeholder: 'Label' }, { key: 'value', kind: 'text', label: 'Value', max: 80, placeholder: 'Value' }], blank: () => ({ label: 'Label', value: '' }) },
      { key: 'badges', kind: 'list', label: 'Badges on the photo', itemLabel: 'Badge', min: 0, max: 2, itemFields: [{ key: 'value', kind: 'text', label: 'Number', max: 8, placeholder: '40' }, { key: 'label', kind: 'text', label: 'Label', max: 30, placeholder: 'Students' }], blank: () => ({ value: '10', label: 'Label' }) },
      { key: 'image', kind: 'image', label: 'Photo' }
    ],
    sample: () => ({
      eyebrow: 'Education',
      heading: 'Side by side with the next generation',
      body: '<p>Every spring, forty high school musicians join the orchestra on stage for our <strong>Side-by-Side</strong> concert.</p><p>They rehearse with our section leaders for six weeks, then play the full program with us in front of a sold-out house.</p>',
      link: link('Apply for Side-by-Side', '/education'),
      facts: [],
      badges: [],
      image: { src: IMG.orchestra, alt: 'Violinists in warm stage light' }
    }),
    Render: TextImageBlock
  },
  quote: {
    name: 'Quote',
    blurb: 'A testimonial from an audience member, musician or partner.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'statement', label: 'Statement' }, { value: 'portrait', label: 'With portrait' }] }],
    fields: [
      { key: 'quote', kind: 'textarea', label: 'Quote', max: 260 },
      { key: 'name', kind: 'text', label: 'Name', max: 50 },
      { key: 'role', kind: 'text', label: 'Who they are', max: 60, optional: true, placeholder: 'Who they are (optional)' },
      { key: 'photo', kind: 'image', label: 'Portrait', when: (v) => v.layout === 'portrait' }
    ],
    sample: () => ({
      quote: 'I brought my granddaughter to the holiday concert and she hasn’t stopped humming the Nutcracker since. We already have our tickets for spring.',
      name: 'Margaret Ellison',
      role: 'Subscriber since 2009',
      photo: { src: IMG.portrait, alt: 'Portrait of Margaret Ellison' }
    }),
    Render: QuoteBlock
  },
  photoGrid: {
    name: 'Photo grid',
    blurb: 'A gallery of photos with optional captions.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'mosaic', label: 'Mosaic' }, { value: 'three', label: '3 across' }, { value: 'two', label: '2 across' }] }, sourceGroup('Media gallery')],
    fields: [
      liveNote('Media gallery'),
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'photos', kind: 'list', label: 'Photos', itemLabel: 'Photo', min: 2, max: 12, library: 'photos', when: typedOnly,
        itemFields: [
          { key: 'image', kind: 'image', label: 'Photo' },
          { key: 'caption', kind: 'text', label: 'Caption', max: 90, optional: true, placeholder: 'Caption (optional)' }
        ],
        blank: () => ({ image: { src: '', alt: '' }, caption: '' })
      }
    ],
    sample: () => ({
      heading: 'Last season in pictures',
      intro: 'From opening night at the Saenger to our free Sunday concerts in the park.',
      photos: [
        { id: uid(), image: { src: IMG.park, alt: 'The bandshell glowing at dusk under strings of lights' }, caption: 'Sundays at the Bandshell, June' },
        { id: uid(), image: { src: IMG.brass, alt: 'Close-up of a polished French horn bell' }, caption: '' },
        { id: uid(), image: { src: IMG.conductor, alt: 'The conductor in a single spotlight' }, caption: 'Opening night' },
        { id: uid(), image: { src: IMG.hall, alt: 'Rows of red seats in the concert hall' }, caption: '' },
        { id: uid(), image: { src: IMG.stage, alt: 'Stage lights over a packed concert crowd' }, caption: 'Holiday Pops' }
      ]
    }),
    Render: PhotoGridBlock
  },
  richText: {
    name: 'Text',
    blurb: 'Paragraphs with subheadings, lists and links.',
    variants: [
      { key: 'columns', label: 'Columns', options: [{ value: 'one', label: 'One column' }, { value: 'two', label: 'Two columns' }] },
      { key: 'style', label: 'First paragraph', options: [{ value: 'standard', label: 'Standard' }, { value: 'lead', label: 'Larger' }] }
    ],
    fields: [
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' },
      { key: 'body', kind: 'rich', label: 'Text', placeholder: 'Start writing…' }
    ],
    sample: () => ({
      heading: 'About the orchestra',
      body: '<p>Bayside Pops started in 1987 when a group of band teachers wanted somewhere to play over the summer. Today we are 70 musicians playing to more than 20,000 people a year.</p><p>Our players are teachers, nurses, engineers and students. We rehearse every Tuesday night and perform eight concerts a season across three venues.</p><h3>What we believe</h3><ul><li>Live orchestral music should be for everyone.</li><li>Every season includes free concerts in the park.</li><li>Young musicians deserve a seat on a real stage.</li></ul>'
    }),
    Render: RichTextBlock
  },
  cta: {
    name: 'Call to action',
    blurb: 'One clear ask, like donating or buying tickets.',
    variants: [{ key: 'style', label: 'Style', options: [{ value: 'band', label: 'Color band' }, { value: 'card', label: 'Card' }, { value: 'photo', label: 'With photo' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'body', kind: 'textarea', label: 'Text', max: 220, optional: true, placeholder: 'A sentence about why it matters (optional)' },
      { key: 'primary', kind: 'link', label: 'Main button' },
      { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
      { key: 'image', kind: 'image', label: 'Photo', when: (v) => v.style === 'photo' }
    ],
    sample: () => ({
      eyebrow: '',
      image: { src: IMG.park, alt: 'The bandshell glowing at dusk under strings of lights' },
      heading: 'Keep the music playing',
      body: 'Ticket sales cover less than half of what it costs to put the orchestra on stage. Your gift pays musicians, buys music and keeps the park concerts free.',
      primary: link('Donate', '/donate'),
      secondary: link('Become a sponsor', '/sponsorship')
    }),
    Render: CtaBlock
  },
  logos: {
    name: 'Sponsor logos',
    blurb: 'A row of sponsor or partner logos, shown in one color.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'strip', label: 'Row' }, { value: 'grid', label: 'Grid' }, { value: 'scroll', label: 'Scrolling' }] }, sourceGroup('Sponsors in admin')],
    fields: [
      liveNote('Sponsors'),
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' },
      {
        key: 'logos', kind: 'list', label: 'Logos', itemLabel: 'Logo', min: 1, max: 16, library: 'logos', when: typedOnly,
        note: 'Logos are shown in one color to match the site. Transparent PNG or SVG files look best.',
        itemFields: [{ key: 'image', kind: 'image', label: 'Logo', library: 'logos', altLabel: 'Sponsor name' }],
        blank: () => ({ image: { src: '', alt: '' } })
      }
    ],
    sample: () => ({
      heading: 'Our 2026–27 season sponsors',
      logos: LOGOS.map((l) => ({ id: uid(), image: { src: l.src, alt: l.name } }))
    }),
    Render: LogosBlock
  },
  eventHero: {
    name: 'Event hero',
    blurb: 'Full-screen opener for an event, with a looping video or photo behind it.',
    variants: [
      { key: 'background', label: 'Background', options: [{ value: 'video', label: 'Video' }, { value: 'photo', label: 'Photo' }] },
      { key: 'align', label: 'Text position', options: [{ value: 'center', label: 'Centered' }, { value: 'left', label: 'Left' }] }
    ],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'title', kind: 'text', label: 'Event name', max: 40 },
      { key: 'date', kind: 'date', label: 'Date', hint: 'Shown as “Saturday, January 30, 2027”.' },
      { key: 'subline', kind: 'text', label: 'Line under the date', max: 60, optional: true, placeholder: 'Venue or time (optional)' },
      { key: 'primary', kind: 'link', label: 'Main button', optional: true },
      { key: 'secondary', kind: 'link', label: 'Second button', optional: true },
      { key: 'video', kind: 'video', label: 'Background video', library: 'video', when: (v) => v.background === 'video', hint: 'Plays silently on a loop. Visitors can pause it, and it stays still for anyone who has turned off motion on their device.' },
      { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.background === 'photo' }
    ],
    sample: () => ({
      eyebrow: 'Annual fundraising dinner',
      title: 'Bubbles Bash 2027',
      date: '2027-01-30',
      subline: 'The Harbor Room · 5:00 – 8:00 PM',
      primary: link('Get tickets', 'https://tickets.baysidepops.org/bubbles-bash'),
      secondary: link('Become a sponsor', '#sponsor'),
      video: { ...VIDEO_LIBRARY[0] },
      image: { src: IMG.park, alt: 'The bandshell glowing at dusk under strings of lights' }
    }),
    Render: EventHeroBlock
  },
  eventDetails: {
    name: 'Event details',
    blurb: 'Date, time and venue with a map link and add-to-calendar, made from what you type.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'invitation', label: 'Invitation' }, { value: 'split', label: 'Text and card' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 70 },
      { key: 'body', kind: 'rich', label: 'Description', placeholder: 'Describe the evening…' },
      { key: 'date', kind: 'date', label: 'Date' },
      { key: 'start', kind: 'time', label: 'Starts' },
      { key: 'end', kind: 'time', label: 'Ends', optional: true },
      { key: 'venue', kind: 'text', label: 'Venue', max: 60, placeholder: 'Venue name' },
      { key: 'address', kind: 'text', label: 'Address', max: 100, placeholder: 'Street address', hint: 'Becomes a map link and a “Get directions” button.' },
      { key: 'note', kind: 'text', label: 'Good to know', max: 60, optional: true, placeholder: 'Dress code or other note (optional)' }
    ],
    sample: () => ({
      eyebrow: '',
      heading: 'An evening in the Pops living room',
      body: '<p>Join Bayside Pops for an unforgettable evening of celebration, music and entertainment. This sit-down fundraising dinner brings our patrons, donors and friends together for wonderful company, a few surprises and the music that connects us all.</p><p>Every seat helps the orchestra keep bringing live music and music education to our community.</p>',
      date: '2027-01-30',
      start: '17:00',
      end: '20:00',
      venue: 'The Harbor Room',
      address: '410 Bayfront Drive, Bayside, FL 34236',
      note: 'Cocktail attire'
    }),
    Render: EventDetailsBlock
  },
  schedule: {
    name: 'Schedule',
    blurb: 'The run of the evening or the day, in time order.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'timeline', label: 'Timeline' }, { value: 'compact', label: 'Compact' }, { value: 'days', label: 'By day' }] }],
    fields: [
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'items', kind: 'list', label: 'Schedule', itemLabel: 'Item', min: 1, max: 12, sorted: true,
        note: 'Items are put in time order automatically.',
        itemFields: [
          { key: 'day', kind: 'text', label: 'Day', max: 30, placeholder: 'Monday', when: (v) => v.layout === 'days' },
          { key: 'time', kind: 'time', label: 'Time' },
          { key: 'title', kind: 'text', label: 'What happens', max: 60, placeholder: 'What happens' },
          { key: 'description', kind: 'text', label: 'Details', max: 120, optional: true, placeholder: 'Details (optional)' }
        ],
        blank: () => ({ time: '20:00', title: 'New item', description: '' })
      }
    ],
    sample: () => ({
      heading: 'The evening',
      intro: '',
      items: [
        { id: uid(), time: '17:00', title: 'Bubbles and hors d’oeuvres', description: 'Sparkling wine and passed bites in the lobby.' },
        { id: uid(), time: '18:00', title: 'Dinner is served', description: 'Three courses in the Harbor Room.' },
        { id: uid(), time: '19:00', title: 'The Pops perform', description: 'A short set from the string quartet and our soloists.' },
        { id: uid(), time: '19:40', title: 'Paddle raise and dessert', description: 'Raise a paddle for music education, then stay for dessert.' }
      ]
    }),
    Render: ScheduleBlock
  },
  tickets: {
    name: 'Ticket prices',
    blurb: 'Ticket types and prices, with sold-out labels and a buy button.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'cards', label: 'Cards' }, { value: 'list', label: 'Price list' }] }],
    fields: [
      { key: 'heading', kind: 'text', label: 'Heading', max: 50 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'tiers', kind: 'list', label: 'Ticket types', itemLabel: 'Ticket type', min: 1, max: 6,
        itemFields: [
          { key: 'name', kind: 'text', label: 'Name', max: 40, placeholder: 'Ticket name' },
          { key: 'price', kind: 'text', label: 'Price', max: 16, placeholder: '$0' },
          { key: 'note', kind: 'text', label: 'Note', max: 90, optional: true, placeholder: 'Note (optional)' },
          { key: 'status', kind: 'select', label: 'Status', options: [['available', 'On sale'], ['few', 'Few left'], ['soldout', 'Sold out']] }
        ],
        blank: () => ({ name: 'New ticket', price: '$50', note: '', status: 'available' })
      },
      { key: 'button', kind: 'link', label: 'Buy button', optional: true },
      { key: 'fine', kind: 'text', label: 'Small print', max: 90, optional: true, placeholder: 'Parking, deadlines and so on (optional)' }
    ],
    sample: () => ({
      heading: 'Tickets',
      intro: '',
      tiers: [
        { id: uid(), name: 'Single ticket', price: '$125', note: '', status: 'available' },
        { id: uid(), name: 'Table for 8', price: '$1,200', note: 'Reserved seating near the stage', status: 'few' }
      ],
      button: link('Get tickets', 'https://tickets.baysidepops.org/bubbles-bash'),
      fine: 'Valet parking available for $10'
    }),
    Render: TicketsBlock
  },
  tiers: {
    name: 'Sponsorships',
    blurb: 'Sponsor or underwriting levels. Add a sponsor’s name and the box shows it as taken.',
    variants: [{ key: 'style', label: 'Style', options: [{ value: 'detailed', label: 'With benefits' }, { value: 'compact', label: 'Compact' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 320, optional: true, placeholder: 'Why sponsor? (optional)' },
      { key: 'href', kind: 'url', label: 'Where the boxes link to', hint: 'Every open box links here. Taken boxes don’t link anywhere.' },
      { key: 'cardButton', kind: 'text', label: 'Text at the bottom of open boxes', max: 30, placeholder: 'Become a sponsor' },
      { key: 'creditPrefix', kind: 'text', label: 'Credit wording', max: 30, placeholder: 'Generously sponsored by' },
      {
        key: 'levels', kind: 'list', label: 'Levels', itemLabel: 'Level', min: 1, max: 8,
        itemFields: [
          { key: 'name', kind: 'text', label: 'Name', max: 40, placeholder: 'Level name' },
          { key: 'price', kind: 'text', label: 'Price', max: 16, placeholder: '$0' },
          { key: 'availability', kind: 'text', label: 'How many are available', max: 50, optional: true, placeholder: 'How many are available (optional)' },
          { key: 'credit', kind: 'text', label: 'Sponsored by', max: 60, optional: true, placeholder: 'Sponsor’s name, once taken', hint: 'Fill this in when someone takes it. The box then shows the credit and stops asking for sponsors.' },
          { key: 'description', kind: 'textarea', label: 'Description', max: 200, optional: true, placeholder: 'Description (optional)' },
          { key: 'benefits', kind: 'lines', label: 'Benefits', max: 12, placeholder: 'Add a benefit', hint: 'End a line with a colon to make it a small heading, like “Print:”.', when: (v) => v.style === 'detailed' }
        ],
        blank: () => ({ name: 'New level', price: '$1,000', availability: '', credit: '', description: '', benefits: [] })
      }
    ],
    sample: () => ({
      eyebrow: 'Make a splash',
      heading: 'Sponsorship opportunities',
      intro: 'Whether you’re an individual, a business or a community partner, your sponsorship keeps live music and music education going strong in our community.',
      href: 'https://tickets.baysidepops.org/bubbles-bash/sponsor',
      cardButton: 'Become a sponsor',
      creditPrefix: 'Generously sponsored by',
      levels: [
        { id: uid(), name: 'Presenting sponsor', price: '$10,000', availability: 'Exclusive · one available', credit: 'the Hartley Family', description: 'The premier supporter of the evening, with our highest level of recognition and hospitality.', benefits: ['At the event:', 'Two reserved tables for 8', 'Recognition from the stage', 'In print:', 'Logo on all event signage', 'Full-page ad in the program book'] },
        { id: uid(), name: 'Bubbles sponsor', price: '$5,000', availability: 'Two available', credit: '', description: '', benefits: ['Six event tickets', 'Complimentary valet parking', 'Recognition in event marketing'] },
        { id: uid(), name: 'Bash sponsor', price: '$2,500', availability: 'Four available', credit: '', description: '', benefits: ['Four event tickets', 'Complimentary valet parking', 'Recognition in event marketing'] }
      ]
    }),
    Render: TiersBlock
  },
  stats: {
    name: 'By the numbers',
    blurb: 'Big figures that show impact, like musicians, audiences or scholarships.',
    variants: [{ key: 'style', label: 'Style', options: [{ value: 'row', label: 'Plain' }, { value: 'photo', label: 'Over a photo' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' },
      {
        key: 'items', kind: 'list', label: 'Numbers', itemLabel: 'Number', min: 2, max: 6,
        itemFields: [
          { key: 'value', kind: 'text', label: 'Number', max: 10, placeholder: '100' },
          { key: 'label', kind: 'text', label: 'What it counts', max: 40, placeholder: 'What it counts' },
          { key: 'note', kind: 'text', label: 'Note', max: 60, optional: true, placeholder: 'Note (optional)' }
        ],
        blank: () => ({ value: '100', label: 'Something worth counting', note: '' })
      },
      { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.style === 'photo' }
    ],
    sample: () => ({
      eyebrow: 'By the numbers',
      heading: 'A season of music for everyone',
      items: [
        { id: uid(), value: '70', label: 'Musicians on stage', note: 'Teachers, nurses, engineers and students' },
        { id: uid(), value: '20,000+', label: 'People in our audiences', note: 'Every season' },
        { id: uid(), value: '12', label: 'Free concerts in the park', note: '' },
        { id: uid(), value: '$48K', label: 'In student scholarships', note: 'Awarded since 2019' }
      ],
      image: { src: IMG.hall, alt: 'Rows of red seats in the concert hall' }
    }),
    Render: StatsBlock
  },
  faq: {
    name: 'Questions',
    blurb: 'Common questions and answers, like parking, access and what to wear.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'accordion', label: 'Fold-out' }, { value: 'columns', label: 'All open' }] }],
    fields: [
      { key: 'heading', kind: 'text', label: 'Heading', max: 50 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'items', kind: 'list', label: 'Questions', itemLabel: 'Question', min: 1, max: 16,
        itemFields: [
          { key: 'question', kind: 'text', label: 'Question', max: 90, placeholder: 'Question' },
          { key: 'answer', kind: 'textarea', label: 'Answer', max: 500, placeholder: 'Answer' }
        ],
        blank: () => ({ question: 'New question?', answer: '' })
      }
    ],
    sample: () => ({
      heading: 'Good to know',
      intro: 'Anything else? Call us at (555) 014-2290.',
      items: [
        { id: uid(), question: 'Is there parking?', answer: 'Valet parking is at the front door for $10. Free self-parking is in the garage on Bayfront Drive, a two-minute walk away.' },
        { id: uid(), question: 'Can my company buy a table?', answer: 'Yes. A table seats eight and comes with reserved seating near the stage. Sponsorships at $2,500 and above include tickets too.' },
        { id: uid(), question: 'Is the venue accessible?', answer: 'The Harbor Room is step-free from the entrance to every table, with accessible restrooms on the same floor. Tell us about any needs when you book.' },
        { id: uid(), question: 'What should I wear?', answer: 'Cocktail attire. Sparkle is encouraged.' }
      ]
    }),
    Render: FaqBlock
  },
  people: {
    name: 'People',
    blurb: 'Staff, board members or musicians with photos and roles.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'With bios' }] }, sourceGroup('Team members')],
    fields: [
      liveNote('Team members'),
      { key: 'group', kind: 'select', label: 'Which team', options: [['staff', 'Staff'], ['board', 'Board members'], ['musicians', 'Musicians']], when: (v) => v.source === 'live' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 50 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 180, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'people', kind: 'list', label: 'People', itemLabel: 'Person', min: 1, max: 40, library: 'photos', when: typedOnly,
        itemFields: [
          { key: 'image', kind: 'image', label: 'Photo' },
          { key: 'name', kind: 'text', label: 'Name', max: 50, placeholder: 'Name' },
          { key: 'role', kind: 'text', label: 'Role', max: 60, placeholder: 'Role' },
          { key: 'bio', kind: 'textarea', label: 'Short bio', max: 300, optional: true, placeholder: 'Short bio (optional)', when: (v) => v.layout === 'list' }
        ],
        blank: () => ({ image: { src: '', alt: '' }, name: 'New person', role: '', bio: '' })
      }
    ],
    sample: () => ({
      group: 'staff',
      heading: 'Meet the team',
      intro: '',
      people: [
        { id: uid(), image: { src: IMG.portrait, alt: 'Portrait of Dana Whitfield' }, name: 'Dana Whitfield', role: 'Executive Director', bio: 'Dana has led Bayside Pops since 2016 and doubled the number of free park concerts.' },
        { id: uid(), image: { src: IMG.portrait2, alt: 'Portrait of Marcus Lee' }, name: 'Marcus Lee', role: 'Music Director and Conductor', bio: 'Marcus programs every season and conducts the full orchestra.' },
        { id: uid(), image: { src: IMG.portrait3, alt: 'Portrait of Priya Raman' }, name: 'Priya Raman', role: 'Education Manager', bio: 'Priya runs Side-by-Side and our summer music camp.' },
        { id: uid(), image: { src: IMG.portrait4, alt: 'Portrait of Tom Alvarez' }, name: 'Tom Alvarez', role: 'Box Office and Patron Services', bio: 'Tom is who you talk to when you call about tickets.' }
      ]
    }),
    Render: PeopleBlock
  },
  pageHeader: {
    name: 'Page header',
    blurb: 'The banner at the top of an inner page, with breadcrumb, heading and intro.',
    variants: [
      { key: 'background', label: 'Background', options: [{ value: 'photo', label: 'Photo' }, { value: 'plain', label: 'Plain' }] },
      { key: 'align', label: 'Text position', options: [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Centered' }] }
    ],
    fields: [
      { key: 'crumb', kind: 'text', label: 'Breadcrumb name for this page', max: 30, placeholder: 'This page' },
      { key: 'parent', kind: 'text', label: 'Parent page in the breadcrumb', max: 30, optional: true, placeholder: 'Parent page (optional)' },
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 70 },
      { key: 'description', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'A sentence or two of intro (optional)' },
      { key: 'image', kind: 'image', label: 'Background photo', when: (v) => v.background === 'photo' }
    ],
    sample: () => ({
      crumb: 'Concerts',
      parent: '',
      eyebrow: 'Bayside Pops',
      heading: '2026–27 Season Concerts',
      description: 'Join us for a season of live orchestral music across the Gulf Coast.',
      image: { src: IMG.stage, alt: 'Stage lights over a packed concert crowd' }
    }),
    Render: PageHeaderBlock
  },
  concerts: {
    name: 'Concerts',
    blurb: 'Your concerts, dates and ticket status, straight from CueBox.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'cards', label: 'Cards' }, { value: 'lineup', label: 'Season lineup' }] }],
    fields: [
      { key: 'live', kind: 'note', text: 'Concerts, showtimes and ticket status come from CueBox. Change them there and this block updates on its own.' },
      { key: 'source', kind: 'select', label: 'Which concerts', options: [['all', 'All concerts'], ['season', 'Main season'], ['sundays', 'Sundays at the Bandshell']] },
      { key: 'limit', kind: 'select', label: 'How many', options: [['all', 'All upcoming'], ['3', 'Next 3'], ['6', 'Next 6']] },
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' },
      { key: 'all', kind: 'link', label: 'Link to all concerts', optional: true },
      { key: 'buttonLabel', kind: 'text', label: 'Ticket button text', max: 20, placeholder: 'Tickets' }
    ],
    sample: () => ({
      source: 'all',
      limit: 'all',
      eyebrow: '',
      heading: 'This season',
      intro: 'Subscribers save 20% and keep the same seats all year.',
      all: link('', ''),
      buttonLabel: 'Tickets'
    }),
    Render: ConcertsBlock
  },
  features: {
    name: 'Feature cards',
    blurb: 'Short reasons or benefits, each with an icon, title and a line of text.',
    variants: [
      { key: 'layout', label: 'Style', options: [{ value: 'cards', label: 'Cards' }, { value: 'simple', label: 'Simple' }] },
      { key: 'columns', label: 'Columns', options: [{ value: 'three', label: '3 across' }, { value: 'two', label: '2 across' }] }
    ],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'items', kind: 'list', label: 'Cards', itemLabel: 'Card', min: 2, max: 9,
        itemFields: [
          { key: 'icon', kind: 'select', label: 'Icon', options: [['', 'No icon'], ...FEATURE_ICONS.map((n) => [n, n[0].toUpperCase() + n.slice(1)])] },
          { key: 'title', kind: 'text', label: 'Title', max: 50, placeholder: 'Title' },
          { key: 'text', kind: 'textarea', label: 'Text', max: 200, placeholder: 'A sentence or two' }
        ],
        blank: () => ({ icon: 'star', title: 'New card', text: '' })
      }
    ],
    sample: () => ({
      eyebrow: 'Why give',
      heading: 'Where your gift goes',
      intro: 'Tickets cover less than half of what each concert costs. Donors cover the rest.',
      items: [
        { id: uid(), icon: 'music', title: 'Musicians on stage', text: 'Fair pay for 70 local players at every rehearsal and concert.' },
        { id: uid(), icon: 'graduation', title: 'Young musicians', text: 'Scholarships, summer camp and a seat in Side-by-Side.' },
        { id: uid(), icon: 'ticket', title: 'Free concerts', text: 'Twelve free park concerts so anyone can hear live music.' },
        { id: uid(), icon: 'heart', title: 'A stronger community', text: 'Music that brings neighbors together every season.' }
      ]
    }),
    Render: FeaturesBlock
  },
  funds: {
    name: 'Ways to give',
    blurb: 'Donation options with a photo, description and their own button.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'grid', label: 'Grid' }, { value: 'rows', label: 'Rows' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'cards', kind: 'list', label: 'Ways to give', itemLabel: 'Way to give', min: 1, max: 8, library: 'photos',
        itemFields: [
          { key: 'image', kind: 'image', label: 'Photo' },
          { key: 'label', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
          { key: 'title', kind: 'text', label: 'Title', max: 50, placeholder: 'Title' },
          { key: 'description', kind: 'textarea', label: 'Description', max: 260, placeholder: 'What this gift does' },
          { key: 'options', kind: 'lines', label: 'Options or amounts', max: 8, placeholder: 'Add an option, like “Section chair · $1,000”' },
          { key: 'note', kind: 'text', label: 'Note', max: 120, optional: true, placeholder: 'Note (optional)' },
          { key: 'button', kind: 'link', label: 'Button' }
        ],
        blank: () => ({ image: { src: '', alt: '' }, label: '', title: 'New way to give', description: '', options: [], note: '', button: link('Give now', '') })
      }
    ],
    sample: () => ({
      eyebrow: '',
      heading: 'Ways to give',
      intro: 'Every gift is tax-deductible. Choose where yours goes.',
      cards: [
        { id: uid(), image: { src: IMG.hall, alt: 'Rows of red seats in the concert hall' }, label: 'Where it’s needed most', title: 'General fund', description: 'Pays musicians, rents halls and buys music for every concert we play.', options: [], note: '', button: link('Give now', 'https://give.baysidepops.org/general') },
        { id: uid(), image: { src: IMG.orchestra, alt: 'Violinists in warm stage light' }, label: 'Musician chairs', title: 'Sponsor a chair', description: 'Put your name beside a musician in the program for the whole season.', options: ['Principal chair · $2,500', 'Section chair · $1,000', 'Student chair · $500'], note: '', button: link('Sponsor a chair', 'https://give.baysidepops.org/chairs') },
        { id: uid(), image: { src: IMG.park, alt: 'The bandshell glowing at dusk under strings of lights' }, label: 'Young musicians', title: 'Education fund', description: 'Funds Side-by-Side, summer camp and scholarships for local students.', options: [], note: 'Gifts to this fund are matched up to $10,000 this season.', button: link('Support students', 'https://give.baysidepops.org/education') },
        { id: uid(), image: { src: IMG.conductor, alt: 'The conductor in a single spotlight' }, label: 'Planned gifts', title: 'Leave a legacy', description: 'Include Bayside Pops in your will or trust and keep the music playing for the next generation.', options: ['Bequests in a will or trust', 'Gifts of stock', 'IRA charitable rollovers'], note: '', button: link('Talk to us', '/contact') }
      ]
    }),
    Render: FundsBlock
  },
  video: {
    name: 'Video',
    blurb: 'YouTube videos as one player, a player with a list, or a grid.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'gallery', label: 'Player and list' }, { value: 'single', label: 'One video' }, { value: 'grid', label: 'Grid' }] }],
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' },
      {
        key: 'videos', kind: 'list', label: 'Videos', itemLabel: 'Video', min: 1, max: 16,
        itemFields: [
          { key: 'url', kind: 'youtube', label: 'YouTube link' },
          { key: 'title', kind: 'text', label: 'Title', max: 80, placeholder: 'Video title' }
        ],
        blank: () => ({ url: '', title: 'New video' })
      }
    ],
    sample: () => ({
      eyebrow: 'Watch',
      heading: 'Concert highlights',
      intro: '',
      videos: [
        { id: uid(), url: 'https://youtu.be/PopsSample1', title: 'Holiday Pops: Sleigh Ride', thumb: IMG.stage },
        { id: uid(), url: 'https://youtu.be/PopsSample2', title: 'Side-by-Side with our students', thumb: IMG.orchestra },
        { id: uid(), url: 'https://youtu.be/PopsSample3', title: 'Sundays at the Bandshell', thumb: IMG.park },
        { id: uid(), url: 'https://youtu.be/PopsSample4', title: 'The brass section warms up', thumb: IMG.brass }
      ]
    }),
    Render: VideoBlock
  },
  news: {
    name: 'Latest news',
    blurb: 'Your newest articles from News, laid out for you.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'featured', label: 'Featured' }, { value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }] }],
    fields: [
      liveNote('News'),
      { key: 'count', kind: 'select', label: 'How many articles', options: [['3', '3'], ['4', '4'], ['6', '6']] },
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'all', kind: 'link', label: 'Link to all news', optional: true }
    ],
    sample: () => ({ count: '3', eyebrow: 'News', heading: 'From the orchestra', all: link('All news', '/news') }),
    Render: NewsBlock
  },
  testimonials: {
    name: 'Testimonials',
    blurb: 'Published testimonials, one at a time or all together.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'carousel', label: 'One at a time' }, { value: 'wall', label: 'All together' }] }],
    fields: [
      liveNote('Testimonials'),
      { key: 'count', kind: 'select', label: 'How many', options: [['all', 'All published'], ['3', '3'], ['6', '6']] },
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60, optional: true, placeholder: 'Heading (optional)' }
    ],
    sample: () => ({ count: 'all', eyebrow: 'In their words', heading: 'Why people come back' }),
    Render: TestimonialsBlock
  },
  venues: {
    name: 'Venues',
    blurb: 'Your venues with photos, parking and access details.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'cards', label: 'Cards' }, { value: 'rows', label: 'Rows' }] }],
    fields: [
      liveNote('Venues'),
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' }
    ],
    sample: () => ({ eyebrow: 'Where we play', heading: 'Our venues', intro: '' }),
    Render: VenuesBlock
  },
  packages: {
    name: 'Ticket packages',
    blurb: 'Season and series packages from Subscriptions, with prices and a buy button.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'cards', label: 'Cards' }, { value: 'rows', label: 'Rows' }] }],
    fields: [
      liveNote('Subscriptions'),
      { key: 'eyebrow', kind: 'text', label: 'Small label', max: 40, optional: true, placeholder: 'Small label (optional)' },
      { key: 'heading', kind: 'text', label: 'Heading', max: 60 },
      { key: 'intro', kind: 'textarea', label: 'Intro', max: 220, optional: true, placeholder: 'Short intro (optional)' },
      { key: 'buttonLabel', kind: 'text', label: 'Buy button text', max: 24, placeholder: 'Buy this package' },
      { key: 'help', kind: 'textarea', label: 'Help line under the packages', max: 200, optional: true, placeholder: 'How to get help (optional)' }
    ],
    sample: () => ({ eyebrow: 'Bundle and save', heading: 'Season packages', intro: 'Coming to more than one concert? Every seat costs less when you book them together.', buttonLabel: 'Buy this package', help: 'Prefer a little help? Call the box office at (555) 014-2290 and we’ll walk you through it.' }),
    Render: PackagesBlock
  },
  divider: {
    name: 'Divider',
    blurb: 'A small ornament between two sections.',
    variants: [
      { key: 'style', label: 'Ornament', options: ORN_STYLES, preview: (value) => <Ornament kind={value} /> },
      { key: 'space', label: 'Space around it', options: [{ value: 'small', label: 'Tight' }, { value: 'large', label: 'Roomy' }] }
    ],
    fields: [],
    sample: () => ({}),
    Render: DividerBlock
  },
  contact: {
    name: 'Contact',
    blurb: 'A closing line with phone, email and website. They become tap-to-call and email links.',
    variants: [{ key: 'layout', label: 'Layout', options: [{ value: 'strip', label: 'Closing line' }, { value: 'columns', label: 'Columns' }] }],
    fields: [
      { key: 'closing', kind: 'text', label: 'Closing line', max: 70 },
      { key: 'phone', kind: 'text', label: 'Phone', max: 30, optional: true, placeholder: 'Phone (optional)', hint: 'Becomes a tap-to-call link once it has 10 digits.' },
      { key: 'email', kind: 'text', label: 'Email', max: 60, optional: true, placeholder: 'Email (optional)' },
      { key: 'website', kind: 'text', label: 'Website', max: 60, optional: true, placeholder: 'Website (optional)' },
      { key: 'address', kind: 'text', label: 'Address', max: 100, optional: true, placeholder: 'Address (optional)', hint: 'Becomes a map link.' },
      { key: 'hours', kind: 'lines', label: 'Office hours', max: 6, placeholder: 'Mon–Fri · 9 AM to 4 PM' },
      { key: 'facebook', kind: 'url', label: 'Facebook page', hint: 'Social links show as icons. Leave any of them blank to hide it.' },
      { key: 'instagram', kind: 'url', label: 'Instagram' },
      { key: 'youtube', kind: 'url', label: 'YouTube channel' }
    ],
    sample: () => ({
      closing: 'We can’t wait to celebrate with you!',
      phone: '(555) 014-2290',
      email: 'events@baysidepops.org',
      website: 'baysidepops.org',
      address: '',
      hours: [],
      facebook: '',
      instagram: '',
      youtube: ''
    }),
    Render: ContactBlock
  }
}

const GROUPS = [
  { name: 'Page basics', types: ['pageHeader', 'hero', 'richText', 'textImage', 'features'] },
  { name: 'Concerts and events', types: ['concerts', 'packages', 'venues', 'eventHero', 'eventDetails', 'schedule', 'tickets'] },
  { name: 'Fundraising', types: ['funds', 'tiers', 'stats'] },
  { name: 'Photos and video', types: ['video', 'photoGrid'] },
  { name: 'People and information', types: ['people', 'testimonials', 'quote', 'faq', 'contact'] },
  { name: 'News and promotion', types: ['news', 'events', 'cta', 'logos'] },
  { name: 'Decoration', types: ['divider'] }
]

function newBlock(type, variant, content, decor) {
  const def = BLOCKS[type]
  return {
    id: uid(),
    type,
    hidden: false,
    decor: { ...(HEROES.includes(type) ? { scrollCue: { label: 'Scroll down' } } : {}), ...decor },
    variant: { ...Object.fromEntries(def.variants.map((g) => [g.key, g.options[0].value])), ...variant },
    content: { ...def.sample(), ...content }
  }
}
const PAGE_META = {
  home: { title: 'Home', path: '', theme: 'stage' },
  concerts: { title: 'Concerts', path: '/concerts', theme: 'stage' },
  donate: { title: 'Donate', path: '/donate', theme: 'stage' },
  media: { title: 'Media', path: '/media', theme: 'stage' },
  'bubbles-bash': { title: 'Bubbles Bash 2027', path: '/bubbles-bash', theme: 'gala' }
}
const SAMPLES = {
  home: () => {
    const rt = newBlock('richText', { style: 'lead' })
    rt.hidden = true
    return [
      newBlock('hero'),
      newBlock('stats'),
      newBlock('concerts', { layout: 'lineup' }, { source: 'season', eyebrow: '2026–27 season', heading: 'The season lineup', intro: '', all: link('See all concerts', '/concerts') }, { glow: true }),
      newBlock('events'),
      newBlock('cta', { style: 'photo' }, {
        eyebrow: 'Annual fundraising dinner',
        heading: 'Bubbles Bash 2027',
        body: 'An evening of celebration, music and entertainment in support of the orchestra. Saturday, January 30, at the Harbor Room.',
        primary: link('Learn more', '/bubbles-bash'),
        secondary: link('', ''),
        image: { src: BUBBLES_POSTER, alt: 'Floating bubbles' }
      }),
      newBlock('textImage', null, {
        facts: [{ id: uid(), label: 'Ages', value: '14 to 18' }, { id: uid(), label: 'Rehearsals', value: 'Six Tuesday evenings with section leaders' }, { id: uid(), label: 'Concert', value: 'Broadway Spectacular, April 24' }, { id: uid(), label: 'Cost', value: 'Free. Scholarships cover everything.' }],
        badges: [{ id: uid(), value: '40', label: 'Students a year' }, { id: uid(), value: '6', label: 'Weeks of coaching' }]
      }),
      newBlock('testimonials', null, null, { ambient: 'notes' }),
      newBlock('news'),
      newBlock('photoGrid'),
      newBlock('people', { source: 'live' }),
      rt,
      newBlock('cta'),
      newBlock('logos', { layout: 'scroll', source: 'live' }, { heading: 'Thank you to our sponsors' })
    ]
  },
  concerts: () => [
    newBlock('pageHeader', null, null, { ambient: 'particles' }),
    newBlock('concerts'),
    newBlock('packages', null, null, { backdrop: { src: IMG.hall, alt: '' } }),
    newBlock('venues', { layout: 'rows' })
  ],
  donate: () => [
    newBlock('pageHeader', null, { crumb: 'Donate', eyebrow: 'Support the music', heading: 'Every gift keeps the music playing', description: 'Bayside Pops is a nonprofit. Donors make every concert, scholarship and free park show possible.', image: { src: IMG.conductor, alt: 'The conductor in a single spotlight' } }, { ambient: 'particles' }),
    newBlock('features', { layout: 'simple', columns: 'two' }),
    newBlock('funds'),
    newBlock('contact', { layout: 'columns' }, { closing: 'Questions about giving? Talk to Dana.', phone: '(555) 014-2290', email: 'giving@baysidepops.org', website: '', address: '', hours: ['Mon–Fri · 9 AM to 4 PM', 'Concert days · until curtain'], facebook: 'https://facebook.com/baysidepops', instagram: 'https://instagram.com/baysidepops', youtube: '' })
  ],
  media: () => [
    newBlock('pageHeader', null, { crumb: 'Media', eyebrow: 'Photos and video', heading: 'See and hear the Pops', description: 'Highlights from the stage, the park and the rehearsal room.', image: { src: IMG.brass, alt: 'Close-up of a polished French horn bell' } }, { ambient: 'particles' }),
    newBlock('video'),
    newBlock('photoGrid', { layout: 'three', source: 'live' }, { heading: 'Photo gallery', intro: 'Click any photo to see it larger.' })
  ],
  'bubbles-bash': () => [
    newBlock('eventHero'),
    newBlock('eventDetails', null, null, { ambient: 'bubbles', flourish: { kind: 'star', place: 'both' } }),
    newBlock('schedule'),
    newBlock('tickets', null, null, { glow: true }),
    newBlock('divider', { style: 'bubbles' }),
    newBlock('tiers'),
    newBlock('tiers', { style: 'compact' }, {
      eyebrow: '',
      heading: 'Underwriting opportunities',
      intro: 'Underwrite one part of the evening and see your name right where guests enjoy it.',
      cardButton: 'Become an underwriter',
      levels: [
        { id: uid(), name: 'Bar underwriter', price: '$1,000', availability: '', credit: 'Coastal Wine Co.', description: 'Keep the bubbles flowing, with recognition at the event bar.', benefits: [] },
        { id: uid(), name: 'Entertainment underwriter', price: '$1,000', availability: '', credit: '', description: 'Bring the evening to life, with recognition on entertainment signage.', benefits: [] },
        { id: uid(), name: 'Dessert underwriter', price: '$1,000', availability: '', credit: '', description: 'Make the night a little sweeter, with recognition at the dessert display.', benefits: [] },
        { id: uid(), name: 'Décor underwriter', price: '$1,000', availability: '', credit: '', description: 'Help set the stage, with recognition on décor signage.', benefits: [] }
      ]
    }),
    newBlock('faq'),
    newBlock('contact', null, null, { ambient: 'sparkles', flourish: { kind: 'diamond', place: 'top' } })
  ]
}
function blockSummary(b) {
  const c = b.content
  const s = c.heading || c.title || c.quote || c.closing || ''
  if (s) return s
  if (c.logos) return `${c.logos.length} logos`
  if (c.photos) return `${c.photos.length} photos`
  if (b.type === 'divider') return (ORN_STYLES.find((o) => o.value === b.variant.style) || {}).label || 'Ornament'
  return 'Untitled'
}

/* Hands each block renderer the props for one field: value, onChange, limits. */
function makeBinder(def, block, api, edit) {
  const c = block.content
  const fd = (k) => def.fields.find((x) => x.key === k) || {}
  const props = (d, value, onChange) => ({ value, onChange, edit, max: d.max, placeholder: d.placeholder || d.label, multiline: d.kind === 'textarea', library: d.library })
  const f = (k) => props(fd(k), c[k], (v) => api.set({ [k]: v }, k))
  f.item = (lk, i, k) => {
    const d = (fd(lk).itemFields || []).find((x) => x.key === k) || {}
    return props({ ...d, library: d.library || fd(lk).library }, c[lk][i][k], (v) => api.setItem(lk, i, { [k]: v }))
  }
  return f
}

/* ── History ────────────────────────────────────────── */
/* Each page keeps its own undo history; edits always apply to the page being viewed. */
function usePages() {
  const [st, setSt] = useState(() => ({
    page: 'concerts',
    h: Object.fromEntries(Object.keys(SAMPLES).map((k) => [k, { past: [], present: SAMPLES[k](), future: [], key: null, t: 0 }]))
  }))
  const onPage = (fn) => (s) => {
    const next = fn(s.h[s.page])
    return next === s.h[s.page] ? s : { ...s, h: { ...s.h, [s.page]: next } }
  }
  const commit = useCallback(
    (fn, key) =>
      setSt(
        onPage((cur) => {
          const next = typeof fn === 'function' ? fn(cur.present) : fn
          if (next === cur.present) return cur
          const now = Date.now()
          const merge = key && key === cur.key && now - cur.t < 1500
          return { past: merge ? cur.past : [...cur.past.slice(-100), cur.present], present: next, future: [], key: key || null, t: now }
        })
      ),
    []
  )
  const undo = useCallback(() => setSt(onPage((c) => (c.past.length ? { past: c.past.slice(0, -1), present: c.past[c.past.length - 1], future: [c.present, ...c.future], key: null, t: 0 } : c))), [])
  const redo = useCallback(() => setSt(onPage((c) => (c.future.length ? { past: [...c.past, c.present], present: c.future[0], future: c.future.slice(1), key: null, t: 0 } : c))), [])
  const setPage = useCallback((page) => setSt((s) => ({ ...s, page })), [])
  const cur = st.h[st.page]
  return { page: st.page, setPage, blocks: cur.present, commit, undo, redo, canUndo: cur.past.length > 0, canRedo: cur.future.length > 0 }
}

function moveTo(list, id, at) {
  const from = list.findIndex((b) => b.id === id)
  if (from < 0) return list
  const to = at > from ? at - 1 : at
  if (to === from) return list
  const next = [...list]
  const [b] = next.splice(from, 1)
  next.splice(to, 0, b)
  return next
}
const mapBlock = (list, id, fn) => list.map((b) => (b.id === id ? fn(b) : b))

/* ── Site chrome (locked) ───────────────────────────── */
function SiteHeader({ edit, motion }) {
  const { paused, toggle } = useContext(MotionCtx)
  return (
    <header className={cx('s-head locked', edit && 'is-edit')}>
      <span className="s-logo">Bayside <b>Pops</b></span>
      <nav className="s-nav" aria-label="Site">
        <span>Concerts</span><span>Tickets</span><span>Education</span><span>Support</span><span>About</span>
      </nav>
      <span className="s-head-end">
        {motion && (
          <button type="button" className="s-motion" onMouseDown={(e) => e.stopPropagation()} onClick={toggle}>
            <Icon name={paused ? 'play' : 'pause'} size={12} />
            <span>{paused ? 'Play animation' : 'Pause animation'}</span>
          </button>
        )}
        <span className="s-btn pri">Buy tickets</span>
        <span className="s-menu" aria-hidden="true" />
      </span>
      {edit && <span className="lock-tag"><Icon name="lock" size={13} /> Site header · managed by your web team</span>}
    </header>
  )
}
function SiteFooter({ edit }) {
  return (
    <footer className={cx('s-foot locked', edit && 'is-edit')}>
      <div className="s-foot-in">
        <div className="s-foot-grid">
          <div>
            <div className="s-logo">Bayside <b>Pops</b></div>
            <p>PO Box 1187, Bayside<br />(555) 014-2290 · hello@baysidepops.org</p>
          </div>
          <div><h4>Concerts</h4><ul><li>Season</li><li>Tickets</li><li>Venues</li></ul></div>
          <div><h4>Support</h4><ul><li>Donate</li><li>Sponsor</li><li>Volunteer</li></ul></div>
          <div><h4>About</h4><ul><li>Musicians</li><li>Staff</li><li>Contact</li></ul></div>
        </div>
        <div className="s-foot-base"><span>© 2026 Bayside Pops Orchestra</span><span>A 501(c)(3) nonprofit</span></div>
      </div>
      {edit && <span className="lock-tag"><Icon name="lock" size={13} /> Site footer · managed by your web team</span>}
    </footer>
  )
}

/* ── Inspector ──────────────────────────────────────── */
const PAGES = ['/tickets', '/concerts', '/donate', '/sponsorship', '/education', '/about', '/contact', '/rsvp']

function Counter({ value, max }) {
  if (!max) return null
  const n = (value || '').length
  return <span className={cx('count', n >= max * 0.9 && 'warn')}>{n}/{max}</span>
}
function LinkField({ fd, value, onChange, id }) {
  const v = value || { label: '', href: '' }
  const bad = v.href && !safeHref(v.href)
  return (
    <div className="fld">
      <div className="fl-row">
        <span className="fl-label">{fd.label}{fd.optional && <em>optional</em>}</span>
        {fd.optional && (v.label || v.href) && <button type="button" className="text-btn" onClick={() => onChange({ label: '', href: '' })}>Remove</button>}
      </div>
      <label className="sub" htmlFor={id + '-label'}>Text</label>
      <input className="inp" id={id + '-label'} value={v.label} maxLength={28} placeholder={fd.optional ? 'Leave empty to hide it' : 'Button text'} onChange={(e) => onChange({ ...v, label: e.target.value })} />
      <label className="sub" htmlFor={id + '-href'}>Goes to</label>
      <input className="inp" id={id + '-href'} list="site-pages" value={v.href} placeholder="/concerts or https://…" onChange={(e) => onChange({ ...v, href: e.target.value.trim() })} />
      {bad && <p className="err">Start with / for a page on this site, or https:// for another website.</p>}
    </div>
  )
}
function VideoField({ fd, value, onChange }) {
  const { openImage } = useContext(Ctx)
  const v = value || { src: '', poster: '' }
  return (
    <div className="fld">
      <span className="fl-label">{fd.label}</span>
      <div className="imgf">
        <button type="button" className="imgf-thumb" aria-label={v.src ? 'Replace video' : 'Choose video'} onClick={() => openImage(v, onChange, 'video')}>
          {v.poster ? <img src={v.poster} alt="" /> : <Icon name="video" size={20} />}
        </button>
        <div className="imgf-side">
          <button type="button" className="ed-btn sm" onClick={() => openImage(v, onChange, 'video')}>{v.src ? 'Replace video' : 'Choose video'}</button>
          {fd.hint && <p className="hint">{fd.hint}</p>}
        </div>
      </div>
    </div>
  )
}
function ImageField({ fd, value, onChange, id }) {
  const { openImage } = useContext(Ctx)
  const v = value || { src: '', alt: '' }
  const logos = fd.library === 'logos'
  return (
    <div className="fld">
      <span className="fl-label">{fd.label}</span>
      <div className="imgf">
        <button type="button" className={cx('imgf-thumb', logos && 'contain')} aria-label={v.src ? 'Replace' : 'Choose'} onClick={() => openImage(v, onChange, fd.library)}>
          {v.src ? <img src={v.src} alt="" /> : <Icon name="image" size={20} />}
        </button>
        <div className="imgf-side">
          <button type="button" className="ed-btn sm" onClick={() => openImage(v, onChange, fd.library)}>{v.src ? 'Replace' : 'Choose'}</button>
          <label className="sub" htmlFor={id + '-alt'}>{fd.altLabel || 'Description for screen readers'}</label>
          <input className="inp" id={id + '-alt'} value={v.alt} maxLength={140} placeholder={logos ? 'Sponsor name' : 'What’s in the photo?'} onChange={(e) => onChange({ ...v, alt: e.target.value })} />
        </div>
      </div>
    </div>
  )
}
function Field({ fd, value, onChange, id }) {
  if (fd.kind === 'link') return <LinkField fd={fd} value={value} onChange={onChange} id={id} />
  if (fd.kind === 'image') return <ImageField fd={fd} value={value} onChange={onChange} id={id} />
  if (fd.kind === 'video') return <VideoField fd={fd} value={value} onChange={onChange} />
  if (fd.kind === 'select')
    return (
      <div className="fld">
        <label htmlFor={id}>{fd.label}</label>
        <select className="inp" id={id} value={value || fd.options[0][0]} onChange={(e) => onChange(e.target.value)}>
          {fd.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
    )
  if (fd.kind === 'lines')
    return (
      <div className="fld">
        <label htmlFor={id}>{fd.label} <em>one per line</em></label>
        <textarea className="inp" id={id} rows={4} value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n').slice(0, fd.max || 8))} />
        {fd.hint && <p className="hint">{fd.hint}</p>}
      </div>
    )
  if (fd.kind === 'note')
    return <p className="hint live-note"><Icon name="link" size={13} /> {fd.text}</p>
  if (fd.kind === 'youtube')
    return (
      <div className="fld">
        <label htmlFor={id}>{fd.label}</label>
        <input className="inp" id={id} value={value || ''} placeholder="https://youtu.be/…" onChange={(e) => onChange(e.target.value.trim())} />
        {value && !ytId(value) ? <p className="err">That isn’t a YouTube link. Copy it from the Share button under the video.</p> : <p className="hint">Paste the link from YouTube’s Share button.</p>}
      </div>
    )
  if (fd.kind === 'url')
    return (
      <div className="fld">
        <label htmlFor={id}>{fd.label}</label>
        <input className="inp" id={id} list="site-pages" value={value || ''} placeholder="/page or https://…" onChange={(e) => onChange(e.target.value.trim())} />
        {value && !safeHref(value) ? <p className="err">Start with / for a page on this site, or https:// for another website.</p> : fd.hint && <p className="hint">{fd.hint}</p>}
      </div>
    )
  if (fd.kind === 'rich')
    return (
      <div className="fld">
        <span className="fl-label">{fd.label}</span>
        <p className="hint">Click the text on the page to edit it. Select words to make them bold, italic or a link.</p>
      </div>
    )
  const input =
    fd.kind === 'textarea' ? (
      <textarea className="inp" id={id} rows={3} value={value || ''} maxLength={fd.max} placeholder={fd.placeholder} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input className="inp" id={id} type={fd.kind === 'date' || fd.kind === 'time' ? fd.kind : 'text'} value={value || ''} maxLength={fd.max} placeholder={fd.placeholder} onChange={(e) => onChange(e.target.value)} />
    )
  return (
    <div className="fld">
      <div className="fl-row">
        <label htmlFor={id}>{fd.label}{fd.optional && <em>optional</em>}</label>
        <Counter value={value} max={fd.max} />
      </div>
      {input}
      {fd.hint && <p className="hint">{fd.hint}</p>}
    </div>
  )
}
function ListField({ fd, items, blockId, api, variant }) {
  const [open, setOpen] = useState(null)
  const summary = (it, i) =>
    [it.time && fmtTime(it.time), it.title || it.name || it.question || it.caption || it.image?.alt, it.value].filter(Boolean).join(' · ') || `${fd.itemLabel} ${i + 1}`
  return (
    <div className="lf">
      <div className="fl-row">
        <span className="fl-label">{fd.label}</span>
        <span className="count">{items.length}/{fd.max}</span>
      </div>
      {fd.note && <p className="hint">{fd.note}</p>}
      <ol className="lf-list">
        {items.map((it, i) => (
          <li key={it.id} className={cx('lf-item', open === it.id && 'open')}>
            <div className="lf-row">
              <button type="button" className="lf-toggle" aria-expanded={open === it.id} onClick={() => setOpen(open === it.id ? null : it.id)}>
                {it.image && (it.image.src ? <img className={cx('lf-thumb', fd.library === 'logos' && 'contain')} src={it.image.src} alt="" /> : <span className="lf-thumb" />)}
                <span>{summary(it, i)}</span>
                <Icon name="chev" className="ic-chev" />
              </button>
              {!fd.sorted && (
                <>
                  <button type="button" className="icon-btn" aria-label="Move up" disabled={i === 0} onClick={() => api.moveItem(fd.key, i, i - 1)}><Icon name="up" size={14} /></button>
                  <button type="button" className="icon-btn" aria-label="Move down" disabled={i === items.length - 1} onClick={() => api.moveItem(fd.key, i, i + 1)}><Icon name="down" size={14} /></button>
                </>
              )}
              <button type="button" className="icon-btn danger" aria-label={`Remove ${fd.itemLabel.toLowerCase()}`} disabled={items.length <= fd.min} onClick={() => api.removeItem(fd.key, i)}><Icon name="trash" size={14} /></button>
            </div>
            {open === it.id && (
              <div className="lf-body">
                {fd.itemFields.filter((sub) => !sub.when || sub.when(variant)).map((sub) => (
                  <Field key={sub.key} fd={{ ...sub, library: sub.library || fd.library }} id={`f-${blockId}-${it.id}-${sub.key}`} value={it[sub.key]} onChange={(v) => api.setItem(fd.key, i, { [sub.key]: v })} />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
      <button type="button" className="ed-btn sm" disabled={items.length >= fd.max} onClick={() => api.addItem(fd.key)}>
        <Icon name="plus" size={14} /> Add {fd.itemLabel.toLowerCase()}
      </button>
    </div>
  )
}

/* ── Page color ─────────────────────────────────────────
   The one color a client may choose. Everything that depends on it is derived here
   and pushed until it passes contrast checks against the theme's background. */
const THEME_BG = { stage: '#0e0b0c', harbor: '#f2f5f6', metro: '#ffffff', gala: '#050709' }
const THEME_ACCENT = { stage: '#e3304a', harbor: '#0b6b74', metro: '#ffd200', gala: '#d4af37' }
const PAGE_COLORS = [['Gold', '#d4af37'], ['Champagne', '#e2c39b'], ['Coral', '#ff6f5e'], ['Crimson', '#e3304a'], ['Rose', '#e5679f'], ['Violet', '#8f6df2'], ['Sapphire', '#3f7be0'], ['Teal', '#16a39b'], ['Emerald', '#2f9e5c']]

const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const hexOf = (rgb) => '#' + rgb.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('')
const luminance = (hex) =>
  rgbOf(hex)
    .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
function toHsl([r, g, b]) {
  ;[r, g, b] = [r / 255, g / 255, b / 255]
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2
  if (mx === mn) return [0, 0, l]
  const d = mx - mn
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
function fromHsl([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q
  const ch = (t) => {
    t = (t + 1) % 1
    return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p)
  }
  return [ch(h + 1 / 3), ch(h), ch(h - 1 / 3)]
}
const lighten = (hex, d) => {
  const [h, s, l] = toHsl(rgbOf(hex))
  return hexOf(fromHsl([h, s, Math.min(1, Math.max(0, l + d))]))
}
/* Lighten on dark pages, darken on light ones, until the color reaches the target contrast. */
function reach(hex, bg, target) {
  const step = luminance(bg) < 0.2 ? 0.02 : -0.02
  let c = hex
  for (let i = 0; i < 50 && contrast(c, bg) < target; i++) c = lighten(c, step)
  return c
}
function accentTokens(hex, theme) {
  const bg = THEME_BG[theme]
  const accent = reach(hex, bg, 3)
  const fg = reach(accent, bg, 4.5)
  const ink = contrast(accent, '#111111') >= contrast(accent, '#ffffff') ? '#111111' : '#ffffff'
  const hi = lighten(accent, 0.14), lo = lighten(accent, -0.1)
  const [r, g, b] = rgbOf(accent)
  const gala = theme === 'gala'
  return {
    adjusted: accent.toLowerCase() !== hex.toLowerCase(),
    tokens: {
      '--s-accent': accent,
      '--s-accent-fg': fg,
      '--s-accent-ink': ink,
      '--s-dgrad': `linear-gradient(135deg, ${accent} 0%, ${hi} 25%, ${accent} 50%, ${lo} 75%, ${accent} 100%)`,
      '--s-btn-bg': gala ? `linear-gradient(135deg, ${accent}, ${hi}, ${lo})` : accent,
      '--s-btn-shadow': gala ? `0 4px 20px rgba(${r}, ${g}, ${b}, .35), inset 0 1px 0 rgba(255, 255, 255, .3)` : 'none'
    }
  }
}

function PageColor({ theme, value, onChange, allowCustom }) {
  const themeColor = THEME_ACCENT[theme]
  const adjusted = value && accentTokens(value, theme).adjusted
  return (
    <div className="ov-card pc">
      <div className="fl-row">
        <h3><Icon name="palette" size={14} /> Page color</h3>
        {value && <button type="button" className="text-btn" onClick={() => onChange(null)}>Use theme color</button>}
      </div>
      <p className="hint">Buttons, labels and highlights on this page use this color.</p>
      <div className="swatches" role="radiogroup" aria-label="Page color">
        <button type="button" role="radio" aria-checked={!value} className="sw-theme" title="The theme’s own color" onClick={() => onChange(null)}>
          <i style={{ background: themeColor }} /> Theme
        </button>
        {PAGE_COLORS.filter(([, hex]) => hex !== themeColor).map(([name, hex]) => (
          <button type="button" key={hex} role="radio" aria-checked={value === hex} aria-label={name} title={name} className="sw" style={{ background: hex }} onClick={() => onChange(hex)} />
        ))}
        {allowCustom && (
          <label className={cx('sw sw-custom', value && !PAGE_COLORS.some(([, h]) => h === value) && 'on')} title="Pick any color" style={value && !PAGE_COLORS.some(([, h]) => h === value) ? { background: value } : undefined}>
            <span className="sr-only">Pick any color</span>
            <input id="page-color-custom" type="color" value={value || themeColor} onChange={(e) => onChange(e.target.value)} />
          </label>
        )}
      </div>
      {adjusted && <p className="hint">Adjusted slightly so buttons and text stay easy to read on this page.</p>}
    </div>
  )
}

function Inspector({ block, actions, onClose, count, hiddenCount, pageTitle, pageColor }) {
  if (!block)
    return (
      <div className="ov">
        <div style={{ display: 'grid', gap: 6 }}>
          <h2>{pageTitle}</h2>
          <p>{count} blocks{hiddenCount ? ` · ${hiddenCount} hidden` : ''}. Click any block to edit it, or click straight into the words on the page and type.</p>
        </div>
        {pageColor}
        <div className="ov-cols">
          <div className="ov-card ok">
            <h3><Icon name="pencil" size={14} /> You can change</h3>
            <ul>
              <li><Icon name="check" size={14} /> Words, photos and logos</li>
              <li><Icon name="check" size={14} /> Buttons and where they go</li>
              <li><Icon name="check" size={14} /> Each block’s layout options</li>
              <li><Icon name="check" size={14} /> The page’s main color</li>
              <li><Icon name="check" size={14} /> Optional artistic touches</li>
              <li><Icon name="check" size={14} /> Block order, copies and visibility</li>
            </ul>
          </div>
          <div className="ov-card no">
            <h3><Icon name="lock" size={14} /> Set by your site’s theme</h3>
            <ul>
              <li><Icon name="dash" size={14} /> Fonts and text sizes</li>
              <li><Icon name="dash" size={14} /> Every other color, and contrast</li>
              <li><Icon name="dash" size={14} /> Spacing and alignment</li>
              <li><Icon name="dash" size={14} /> Site header and footer</li>
            </ul>
          </div>
        </div>
        <div className="keys">
          <kbd>⌘ Z</kbd><span>Undo</span>
          <kbd>⇧ ⌘ Z</kbd><span>Redo</span>
          <kbd>⌘ D</kbd><span>Duplicate the selected block</span>
          <kbd>Delete</kbd><span>Delete the selected block</span>
          <kbd>⌥ ↑ / ↓</kbd><span>Move a block in the page list</span>
          <kbd>Esc</kbd><span>Stop editing</span>
        </div>
      </div>
    )
  const def = BLOCKS[block.type]
  const api = actions.forBlock(block.id)
  return (
    <>
      <div className="insp-head">
        <Art spec={blockArt(block)} />
        <div>
          <h2>{def.name}</h2>
          <p>{def.blurb}</p>
        </div>
        <button type="button" className="icon-btn insp-close only-lt-900" aria-label="Close settings" onClick={onClose}><Icon name="x" /></button>
      </div>
      <DecorPanel block={block} onChange={(patch) => actions.setDecor(block.id, patch)} />
      {def.variants.map((g) => (
        <section className="insp-sec" key={g.key}>
          <h3 id={`vg-${g.key}`}>{g.label}</h3>
          <div className="variant-grid" role="radiogroup" aria-labelledby={`vg-${g.key}`}>
            {g.options.map((o) => (
              <button type="button" key={o.value} role="radio" aria-checked={block.variant[g.key] === o.value} className="variant" onClick={() => actions.setVariant(block.id, g.key, o.value)}>
                {g.preview ? <span className="orn-tile">{g.preview(o.value)}</span> : <Art spec={ART[`${block.type}.${g.key}.${o.value}`]} />}
                <span>{o.label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <section className="insp-sec">
        <h3>Content</h3>
        {!def.fields.length && <p className="hint">Nothing to fill in. Pick the ornament and spacing above.</p>}
        {def.fields
          .filter((fd) => !fd.when || fd.when(block.variant))
          .map((fd) =>
            fd.kind === 'list' ? (
              <ListField key={fd.key} fd={fd} items={block.content[fd.key]} blockId={block.id} api={api} variant={block.variant} />
            ) : (
              <Field key={fd.key} fd={fd} id={`f-${block.id}-${fd.key}`} value={block.content[fd.key]} onChange={(v) => api.set({ [fd.key]: v }, fd.key)} />
            )
          )}
      </section>
      <section className="insp-sec insp-actions">
        <button type="button" className="ed-btn sm" onClick={() => actions.duplicate(block.id)}><Icon name="copy" size={14} /> Duplicate</button>
        <button type="button" className="ed-btn sm" onClick={() => actions.toggleHidden(block.id)}><Icon name={block.hidden ? 'eye' : 'eyeOff'} size={14} /> {block.hidden ? 'Show' : 'Hide'}</button>
        <button type="button" className="ed-btn sm danger" onClick={() => actions.remove(block.id)}><Icon name="trash" size={14} /> Delete</button>
      </section>
      <p className="locked-note"><Icon name="lock" size={14} /> Fonts, colors and spacing come from your site’s theme, so every block stays on-brand no matter what you type.</p>
    </>
  )
}

/* ── Outline ────────────────────────────────────────── */
function Outline({ blocks, sel, onSelect, actions, dnd, onAdd }) {
  return (
    <>
      <div className="panel-head"><h2>Page blocks</h2><span>{blocks.length}</span></div>
      <div className="ol-locked"><Icon name="lock" size={13} /> Site header</div>
      <ol className="ol-list" onDragOver={(e) => dnd.drag && e.preventDefault()} onDrop={dnd.drop}>
        {blocks.map((b, i) => {
          const def = BLOCKS[b.type]
          return (
            <li
              key={b.id}
              className={cx('ol-item', sel === b.id && 'on', b.hidden && 'hid', dnd.drag === b.id && 'dragging', dnd.showAt(i) && 'drop-before', i === blocks.length - 1 && dnd.showAt(blocks.length) && 'drop-after')}
              draggable
              onDragStart={(e) => dnd.start(e, b)}
              onDragOver={(e) => dnd.over(e, i)}
              onDragEnd={dnd.end}
            >
              <button
                type="button"
                className="ol-main"
                onClick={() => onSelect(b.id)}
                onKeyDown={(e) => {
                  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                    e.preventDefault()
                    actions.nudge(b.id, e.key === 'ArrowUp' ? -1 : 1)
                  }
                }}
              >
                <Icon name="grip" size={14} className="ol-grip" />
                <Art spec={blockArt(b)} className="ol-art" />
                <span className="ol-text">
                  <span className="ol-name">{def.name}{b.hidden && ' · hidden'}</span>
                  <span className="ol-sum">{blockSummary(b)}</span>
                </span>
              </button>
              <button type="button" className="icon-btn ol-eye" aria-label={b.hidden ? `Show ${def.name}` : `Hide ${def.name}`} title={b.hidden ? 'Show on the page' : 'Hide from visitors'} onClick={() => actions.toggleHidden(b.id)}>
                <Icon name={b.hidden ? 'eyeOff' : 'eye'} size={15} />
              </button>
            </li>
          )
        })}
      </ol>
      <button type="button" className="ed-btn ol-add" onClick={() => onAdd(blocks.length)}><Icon name="plus" size={14} /> Add block</button>
      <div className="ol-locked"><Icon name="lock" size={13} /> Site footer</div>
      <p className="ol-foot">Drag blocks to reorder them, or focus one and press <kbd>⌥ ↑</kbd> <kbd>⌥ ↓</kbd>.</p>
    </>
  )
}

/* ── Modals ─────────────────────────────────────────── */
function Modal({ title, onClose, children, footer, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    const first = ref.current.querySelector('.modal-body button, .modal-body input')
    ;(first || ref.current).focus()
    const key = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      prev && prev.focus && prev.focus()
    }
  }, [])
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx('modal', wide && 'wide')} role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  )
}

function Picker({ onPick, onClose }) {
  return (
    <Modal title="Add a block" onClose={onClose} wide>
      <p className="modal-sub">Every block is already designed to match the site. Pick one, then put in your own words and photos.</p>
      {GROUPS.map((g) => (
        <section key={g.name} className="pk-group">
          <h3>{g.name}</h3>
          <div className="pk-grid">
            {g.types.map((type) => (
              <button type="button" key={type} className="pk-card" onClick={() => onPick(type)}>
                <Art spec={defaultArt(type)} />
                <span className="pk-name">{BLOCKS[type].name}</span>
                <span className="pk-blurb">{BLOCKS[type].blurb}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </Modal>
  )
}

function ImageDialog({ initial, library, onSave, onClose }) {
  const logos = library === 'logos'
  const video = library === 'video'
  const noun = MEDIA_WORDS[library]
  const lib = video ? VIDEO_LIBRARY : logos ? LOGO_LIBRARY : PHOTO_LIBRARY
  const [src, setSrc] = useState(initial?.src || '')
  const [alt, setAlt] = useState(initial?.alt || '')
  const [poster, setPoster] = useState(initial?.poster || '')
  const [err, setErr] = useState('')
  const [over, setOver] = useState(false)
  const read = (file) => {
    if (!file) return
    if (video) {
      if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) return setErr('That file isn’t a video we can play. Use an MP4 or WebM file.')
      if (file.size > 60 * 1024 * 1024) return setErr('That video is over 60 MB. Export a shorter or smaller version and try again.')
      setErr('')
      const url = URL.createObjectURL(file)
      setSrc(url)
      setPoster('')
      posterFrom(url).then(setPoster)
      return
    }
    if (!/^image\/(jpeg|png|webp|gif|avif|svg\+xml)$/.test(file.type)) return setErr('That file isn’t an image. Use a JPG, PNG, WebP or SVG.')
    if (file.size > 10 * 1024 * 1024) return setErr('That file is over 10 MB. Save a smaller copy and try again.')
    setErr('')
    const fr = new FileReader()
    fr.onload = () => {
      setSrc(fr.result)
      if (!alt) setAlt(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
    }
    fr.readAsDataURL(file)
  }
  const hint = video
    ? 'Short, slow loops work best: 10 to 30 seconds, no sound.'
    : src && !alt
      ? logos ? 'Add the sponsor’s name so screen readers can announce it.' : 'Add a description so screen readers can describe the photo.'
      : 'Prototype: uploads stay in this browser tab.'
  return (
    <Modal
      title={`Choose a ${noun}`}
      onClose={onClose}
      wide
      footer={
        <>
          <span className="hint">{hint}</span>
          <button type="button" className="ed-btn" onClick={onClose}>Cancel</button>
          <button type="button" className="ed-btn primary" disabled={!src} onClick={() => { onSave(video ? { src, poster } : { src, alt: alt.trim() }); onClose() }}>Use this {noun}</button>
        </>
      }
    >
      <div className="imgdlg">
        <div className="imgdlg-preview">
          {!src ? <span>No {noun} chosen yet</span>
            : video ? <video src={src} poster={poster || undefined} muted loop autoPlay playsInline controls />
            : <img src={src} alt="" style={logos ? { padding: 32, background: '#fff' } : undefined} />}
        </div>
        <div className="imgdlg-side">
          <label
            className={cx('drop', over && 'over')}
            htmlFor="img-upload"
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]) }}
          >
            <Icon name="upload" size={20} />
            <strong>Upload a {noun}</strong>
            <span>Drag a file here or click to browse. {video ? 'MP4 or WebM, up to 60 MB' : logos ? 'PNG or SVG, up to 10 MB' : 'JPG, PNG or WebP, up to 10 MB'}.</span>
            <input id="img-upload" type="file" accept={video ? 'video/mp4,video/webm,video/quicktime' : 'image/*'} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} onChange={(e) => read(e.target.files[0])} />
          </label>
          {err && <p className="err" role="alert">{err}</p>}
          <span className="fl-label">Or pick from the library</span>
          <div className={cx('lib', logos && 'logos')}>
            {lib.map((im, i) => (
              <button type="button" key={i} className="lib-item" aria-pressed={src === im.src} aria-label={im.alt} title={im.alt} onClick={() => { setSrc(im.src); setAlt(im.alt); setPoster(im.poster || '') }}>
                <img src={im.poster || im.src} alt="" />
              </button>
            ))}
          </div>
          {!video && (
            <div className="fld">
              <label htmlFor="img-alt">{logos ? 'Sponsor name' : 'Description'} <em>read aloud by screen readers</em></label>
              <input className="inp" id="img-alt" value={alt} maxLength={140} placeholder={logos ? 'e.g. Northshore Bank' : 'e.g. The orchestra on stage at the bandshell'} onChange={(e) => setAlt(e.target.value)} />
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

const THEMES = [
  { key: 'stage', name: 'Stage', fonts: 'Barlow Condensed · Figtree', sw: ['#0e0b0c', '#f3ede6', '#e3304a'] },
  { key: 'harbor', name: 'Harbor', fonts: 'Fraunces · Public Sans', sw: ['#f2f5f6', '#10232e', '#0b6b74'] },
  { key: 'metro', name: 'Metro', fonts: 'Archivo Expanded · Archivo', sw: ['#ffffff', '#111111', '#ffd200'] },
  { key: 'gala', name: 'Gala', fonts: 'Changa · Figtree', sw: ['#050709', '#f5f2ea', '#d4af37'] }
]
function DevPanel({ theme, setTheme, blocks, page, accent, allowCustom, setAllowCustom, onReset, onClose, toast }) {
  const json = useMemo(
    () =>
      JSON.stringify({ slug: page, title: PAGE_META[page].title, theme, accent, blocks }, (k, v) => (typeof v === 'string' && /^(data|blob):/.test(v) ? `<${v.startsWith('blob:') ? 'uploaded video' : v.startsWith('data:image/svg') ? 'svg' : 'image'} ${Math.round(v.length / 1024)} KB>` : v), 2),
    [blocks, page, theme, accent]
  )
  const pre = useRef(null)
  const copy = () => {
    navigator.clipboard.writeText(json).then(
      () => toast('Copied page data'),
      () => {
        const r = document.createRange()
        r.selectNodeContents(pre.current)
        const s = window.getSelection()
        s.removeAllRanges()
        s.addRange(r)
        toast('Press ⌘C to copy the selected data')
      }
    )
  }
  return (
    <Modal title="Developer preview" onClose={onClose} wide footer={<><button type="button" className="ed-btn" onClick={onReset}>Reset this page</button><button type="button" className="ed-btn primary" onClick={onClose}>Done</button></>}>
      <p className="modal-sub">Clients never see this panel. It shows how the same blocks look under another client’s theme, and the data the page would store.</p>
      <h3 className="dev-h">Theme tokens for “{PAGE_META[page].title}”</h3>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <button type="button" key={t.key} className="theme-card" aria-pressed={theme === t.key} onClick={() => setTheme(t.key)}>
            <span className="theme-sw">{t.sw.map((c) => <i key={c} style={{ background: c }} />)}</span>
            <strong>{t.name}</strong>
            <small>{t.fonts}</small>
          </button>
        ))}
      </div>
      <label className="dev-check" htmlFor="allow-custom">
        <input id="allow-custom" type="checkbox" checked={allowCustom} onChange={(e) => setAllowCustom(e.target.checked)} />
        <span>Let clients pick any page color, not just the swatches. Either way, contrast is corrected automatically.</span>
      </label>
      <div className="fl-row">
        <h3 className="dev-h">Page data</h3>
        <button type="button" className="text-btn" onClick={copy}>Copy JSON</button>
      </div>
      <pre className="json" ref={pre}>{json}</pre>
    </Modal>
  )
}

/* ── App ────────────────────────────────────────────── */
const WIDTHS = { desktop: 1280, tablet: 834, phone: 390 }

function App() {
  const { page, setPage, blocks, commit, undo, redo, canUndo, canRedo } = usePages()
  const [themes, setThemes] = useState(() => Object.fromEntries(Object.entries(PAGE_META).map(([k, m]) => [k, m.theme])))
  const theme = themes[page]
  const [accents, setAccents] = useState({})
  const [allowCustom, setAllowCustom] = useState(true)
  const accent = accents[page] || null
  const setAccent = (hex) => setAccents((all) => ({ ...all, [page]: hex }))
  const accentStyle = useMemo(() => (accent ? accentTokens(accent, theme).tokens : undefined), [accent, theme])
  const setTheme = (t) => setThemes((all) => ({ ...all, [page]: t }))
  const [sel, setSel] = useState(null)
  const [mode, setMode] = useState('edit')
  const [device, setDevice] = useState('desktop')
  const [picker, setPicker] = useState(null)
  const [imgDlg, setImgDlg] = useState(null)
  const [dev, setDev] = useState(false)
  const [drawer, setDrawer] = useState(null)
  const [toastState, setToastState] = useState(null)
  const [scrollReq, setScrollReq] = useState(null)
  const [drag, setDrag] = useState(null)
  const [dropAt, setDropAt] = useState(null)
  const toastTimer = useRef(null)
  const [paused, setPaused] = useState(REDUCED_MOTION)
  const motion = useMemo(() => ({ paused, toggle: () => setPaused((p) => !p) }), [paused])
  const blocksRef = useRef(blocks)
  blocksRef.current = blocks
  const edit = mode === 'edit'

  const toast = useCallback((msg, action) => {
    clearTimeout(toastTimer.current)
    setToastState({ msg, action, k: Date.now() })
    toastTimer.current = setTimeout(() => setToastState(null), action ? 6000 : 2600)
  }, [])

  const actions = useMemo(() => {
    const a = {
      add(type, at) {
        const b = newBlock(type)
        commit((bs) => [...bs.slice(0, at), b, ...bs.slice(at)])
        setSel(b.id)
        setScrollReq({ id: b.id, block: 'center' })
      },
      duplicate(id) {
        const nid = uid()
        commit((bs) => {
          const i = bs.findIndex((b) => b.id === id)
          if (i < 0) return bs
          const copy = clone(bs[i])
          copy.id = nid
          for (const v of Object.values(copy.content)) if (Array.isArray(v)) v.forEach((it) => (it.id = uid()))
          return [...bs.slice(0, i + 1), copy, ...bs.slice(i + 1)]
        })
        setSel(nid)
        setScrollReq({ id: nid, block: 'center' })
        toast('Block duplicated')
      },
      remove(id) {
        commit((bs) => bs.filter((b) => b.id !== id))
        setSel((s) => (s === id ? null : s))
        toast('Block deleted', { label: 'Undo', fn: undo })
      },
      toggleHidden(id) {
        commit((bs) => mapBlock(bs, id, (b) => ({ ...b, hidden: !b.hidden })))
      },
      move(id, at) {
        commit((bs) => moveTo(bs, id, at))
      },
      nudge(id, d) {
        commit((bs) => {
          const i = bs.findIndex((b) => b.id === id)
          const j = i + d
          if (i < 0 || j < 0 || j >= bs.length) return bs
          const next = [...bs]
          ;[next[i], next[j]] = [next[j], next[i]]
          return next
        })
        setScrollReq({ id, block: 'nearest' })
      },
      setDecor(id, patch) {
        commit((bs) => mapBlock(bs, id, (b) => ({ ...b, decor: { ...b.decor, ...patch } })), patch.scrollCue && patch.scrollCue.label != null ? `${id}.cue` : undefined)
      },
      setVariant(id, key, value) {
        commit((bs) => mapBlock(bs, id, (b) => ({ ...b, variant: { ...b.variant, [key]: value } })))
      },
      forBlock(id) {
        const setList = (lk, fn, key) => commit((bs) => mapBlock(bs, id, (b) => ({ ...b, content: { ...b.content, [lk]: fn(b.content[lk], b) } })), key)
        const api = {
          set: (patch, key) => commit((bs) => mapBlock(bs, id, (b) => ({ ...b, content: { ...b.content, ...patch } })), key && `${id}.${key}`),
          setItem: (lk, i, patch) => setList(lk, (items) => items.map((it, j) => (j === i ? { ...it, ...patch } : it)), `${id}.${lk}.${i}.${Object.keys(patch)[0]}`),
          removeItem: (lk, i) => setList(lk, (items) => items.filter((_, j) => j !== i)),
          moveItem: (lk, i, j) =>
            setList(lk, (items) => {
              const next = [...items]
              const [it] = next.splice(i, 1)
              next.splice(j, 0, it)
              return next
            }),
          addItem: (lk) => {
            setList(lk, (items, b) => {
              const fd = BLOCKS[b.type].fields.find((x) => x.key === lk)
              return [...items, { id: uid(), ...fd.blank() }]
            })
          }
        }
        // Photo and logo items start by asking for the image.
        const addItem = api.addItem
        api.addItem = (lk) => {
          const b = blocksRef.current.find((x) => x.id === id)
          const fd = BLOCKS[b.type].fields.find((x) => x.key === lk)
          if (fd.library) {
            setImgDlg({ value: null, library: fd.library, onSave: (img) => setList(lk, (items) => [...items, { id: uid(), ...fd.blank(), image: img }]) })
          } else addItem(lk)
        }
        return api
      }
    }
    return a
  }, [commit, undo, toast])

  const openImage = useCallback((value, onSave, library = 'photos') => setImgDlg({ value, onSave, library }), [])
  const ctx = useMemo(() => ({ openImage, toast }), [openImage, toast])

  useEffect(() => {
    if (!scrollReq) return
    const el = document.querySelector(`[data-block="${scrollReq.id}"]`)
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: scrollReq.block || 'start' })
    setScrollReq(null)
  }, [scrollReq, blocks])

  useEffect(() => {
    if (sel && !blocks.some((b) => b.id === sel)) setSel(null)
  }, [blocks, sel])

  useEffect(() => {
    const onKey = (e) => {
      if (picker || imgDlg || dev) return
      const t = e.target
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
      const mod = e.metaKey || e.ctrlKey
      const k = e.key.toLowerCase()
      if (mod && k === 'z' && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo() }
      else if (mod && k === 'y' && !typing) { e.preventDefault(); redo() }
      else if (mod && k === 'd' && sel && edit && !typing) { e.preventDefault(); actions.duplicate(sel) }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && sel && edit && !typing) { e.preventDefault(); actions.remove(sel) }
      else if (e.key === 'Escape') {
        if (typing) t.blur()
        else if (drawer) setDrawer(null)
        else setSel(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* Drag to reorder (shared by the canvas and the page list) */
  const fromIdx = drag ? blocks.findIndex((b) => b.id === drag) : -1
  const dnd = {
    drag,
    showAt: (i) => drag && dropAt === i && i !== fromIdx && i !== fromIdx + 1,
    start(e, b) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', b.id)
      const chip = document.createElement('div')
      chip.className = 'drag-chip'
      chip.textContent = BLOCKS[b.type].name
      document.body.appendChild(chip)
      e.dataTransfer.setDragImage(chip, 16, 16)
      setTimeout(() => chip.remove(), 0)
      setDrag(b.id)
      setSel(b.id)
    },
    over(e, i) {
      if (!drag) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      const r = e.currentTarget.getBoundingClientRect()
      const at = e.clientY > r.top + r.height / 2 ? i + 1 : i
      if (at !== dropAt) setDropAt(at)
    },
    drop(e) {
      if (!drag) return
      e.preventDefault()
      if (dropAt != null) {
        actions.move(drag, dropAt)
        setScrollReq({ id: drag, block: 'nearest' })
      }
      setDrag(null)
      setDropAt(null)
    },
    end() {
      setDrag(null)
      setDropAt(null)
    }
  }

  const selected = blocks.find((b) => b.id === sel) || null
  const selectFromList = (id) => {
    setSel(id)
    setScrollReq({ id, block: 'start' })
    setDrawer(null)
  }
  const openPicker = (at) => {
    setPicker(at)
    setDrawer(null)
  }
  const guardLinks = (e) => {
    const a = e.target.closest('a')
    if (!a) return
    e.preventDefault()
    if (!edit) toast(`On the live site this goes to ${a.getAttribute('href')}`)
  }

  const visible = edit ? blocks : blocks.filter((b) => !b.hidden)

  return (
    <Ctx.Provider value={ctx}>
    <MotionCtx.Provider value={motion}>
      <div className={cx('app', !edit && 'is-preview')} data-drawer={drawer || undefined}>
        <header className="topbar">
          {edit && (
            <button type="button" className="icon-btn only-lt-1280" aria-label="Page blocks" title="Page blocks" onClick={() => setDrawer(drawer === 'outline' ? null : 'outline')}>
              <Icon name="layers" />
            </button>
          )}
          <div className="brand">
            <span className="brand-mark"><Icon name="layers" size={16} /></span>
            <span className="crumbs">
              <small>Bayside Pops · Pages</small>
              <strong>
                <span className="page-pick">
                  <label htmlFor="page-select" className="sr-only">Page</label>
                  <select id="page-select" value={page} onChange={(e) => { setPage(e.target.value); setSel(null); setDrawer(null) }}>
                    {Object.entries(PAGE_META).map(([k, m]) => <option key={k} value={k}>{m.title}</option>)}
                  </select>
                  <Icon name="chev" size={14} />
                </span>
                <span className="pill" title="Changes in this prototype stay in this browser tab">Draft</span>
              </strong>
            </span>
          </div>
          <div className="seg" role="group" aria-label="Mode">
            <button type="button" aria-pressed={edit} onClick={() => setMode('edit')}><Icon name="pencil" size={14} /><span className="lbl">Edit</span></button>
            <button type="button" aria-pressed={!edit} onClick={() => { setMode('preview'); setDrawer(null) }}><Icon name="eye" size={14} /><span className="lbl">Preview</span></button>
          </div>
          <div className="seg" role="group" aria-label="Screen size">
            {[['desktop', 'monitor', 'Desktop'], ['tablet', 'tablet', 'Tablet'], ['phone', 'phone', 'Phone']].map(([k, ic, label]) => (
              <button type="button" key={k} className="ico" aria-pressed={device === k} aria-label={label} title={`${label} (${WIDTHS[k]} px)`} onClick={() => setDevice(k)}>
                <Icon name={ic} size={15} />
              </button>
            ))}
          </div>
          <div className="tb-group">
            {edit && (
              <button type="button" className="icon-btn" aria-label="Page color" title="Page color" onClick={() => { setSel(null); if (matchMedia('(max-width: 899px)').matches) setDrawer('inspector') }}>
                <Icon name="palette" />
              </button>
            )}
            <button type="button" className="icon-btn" aria-label="Undo" title="Undo (⌘Z)" disabled={!canUndo} onClick={undo}><Icon name="undo" /></button>
            <button type="button" className="icon-btn" aria-label="Redo" title="Redo (⇧⌘Z)" disabled={!canRedo} onClick={redo}><Icon name="redo" /></button>
            {edit && (
              <button type="button" className="icon-btn only-lt-900" aria-label="Block settings" title="Block settings" onClick={() => setDrawer(drawer === 'inspector' ? null : 'inspector')}>
                <Icon name="sliders" />
              </button>
            )}
            <span className="tb-sep" />
            <button type="button" className="ed-btn" onClick={() => setDev(true)} title="Theme tokens and page data"><Icon name="braces" size={14} /><span className="lbl">Developer</span></button>
            <button type="button" className="ed-btn primary" onClick={() => toast('Publishing arrives in Phase 2. Changes stay in this tab for now.')}>Publish</button>
          </div>
        </header>

        <div className="workspace">
          <nav className="outline" aria-label="Page blocks">
            <Outline blocks={blocks} sel={sel} onSelect={selectFromList} actions={actions} dnd={dnd} onAdd={openPicker} />
          </nav>

          <main className="canvas" onMouseDown={(e) => e.target === e.currentTarget && setSel(null)}>
            <div className="frame" style={{ '--frame-w': WIDTHS[device] + 'px' }}>
              <div className="frame-bar">
                <span className="frame-dots"><i /><i /><i /></span>
                <span className="frame-url"><Icon name="lock" size={11} /> baysidepops.org{PAGE_META[page].path}</span>
                <span className="frame-w">{edit ? 'Editing' : 'Preview'} · {WIDTHS[device]} px</span>
              </div>
              <div className="site" data-site-theme={theme} data-motion={paused ? 'paused' : undefined} style={accentStyle} onClickCapture={guardLinks}>
                <SiteHeader edit={edit} motion={visible.some(hasMotion)} />
                {visible.length === 0 && (
                  <div className="empty-page">
                    <strong>This page is empty</strong>
                    <span>{edit ? 'Add a block to start building it.' : 'Nothing is visible to visitors yet.'}</span>
                  </div>
                )}
                {visible.map((b, i) => {
                  const def = BLOCKS[b.type]
                  if (!edit) {
                    const f = makeBinder(def, b, null, false)
                    return (
                      <div className={cx('blk-body', b.decor?.backdrop && 'has-backdrop')} key={b.id}>
                        <def.Render c={b.content} v={b.variant} f={f} edit={false} def={def} />
                        <Decor decor={b.decor} id={b.id} />
                      </div>
                    )
                  }
                  const api = actions.forBlock(b.id)
                  const f = makeBinder(def, b, api, true)
                  return (
                    <React.Fragment key={b.id}>
                      <div className="ins">
                        <span className="ins-line" />
                        <button type="button" className="ins-btn" onClick={() => openPicker(i)}><Icon name="plus" size={14} /> Add block</button>
                      </div>
                      <div
                        className={cx('blk', sel === b.id && 'is-selected', b.hidden && 'is-hidden', drag === b.id && 'dragging', dnd.showAt(i) && 'drop-before', i === visible.length - 1 && dnd.showAt(visible.length) && 'drop-after')}
                        data-block={b.id}
                        onMouseDown={() => sel !== b.id && setSel(b.id)}
                        onFocus={() => sel !== b.id && setSel(b.id)}
                        onDragOver={(e) => dnd.over(e, i)}
                        onDrop={dnd.drop}
                      >
                        <div className="blk-tools" role="toolbar" aria-label={`${def.name} block`}>
                          <button type="button" className="icon-btn grip" draggable aria-label="Drag to reorder" title="Drag to reorder" onDragStart={(e) => dnd.start(e, b)} onDragEnd={dnd.end}><Icon name="grip" size={15} /></button>
                          <span className="blk-name">{def.name}</span>
                          {b.hidden && <span className="tag-hidden"><Icon name="eyeOff" size={12} /> Hidden</span>}
                          <button type="button" className="icon-btn" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => actions.nudge(b.id, -1)}><Icon name="up" size={15} /></button>
                          <button type="button" className="icon-btn" aria-label="Move down" title="Move down" disabled={i === blocks.length - 1} onClick={() => actions.nudge(b.id, 1)}><Icon name="down" size={15} /></button>
                          <button type="button" className="icon-btn" aria-label="Duplicate" title="Duplicate (⌘D)" onClick={() => actions.duplicate(b.id)}><Icon name="copy" size={15} /></button>
                          <button type="button" className="icon-btn" aria-label={b.hidden ? 'Show block' : 'Hide block'} title={b.hidden ? 'Show to visitors' : 'Hide from visitors'} onClick={() => actions.toggleHidden(b.id)}><Icon name={b.hidden ? 'eye' : 'eyeOff'} size={15} /></button>
                          <button type="button" className="icon-btn danger" aria-label="Delete" title="Delete" onClick={() => actions.remove(b.id)}><Icon name="trash" size={15} /></button>
                          <button type="button" className="icon-btn only-lt-900" aria-label="Block settings" title="Block settings" onClick={() => { setSel(b.id); setDrawer('inspector') }}><Icon name="sliders" size={15} /></button>
                        </div>
                        <div className={cx('blk-body', b.decor?.backdrop && 'has-backdrop')}>
                          <def.Render c={b.content} v={b.variant} f={f} edit api={api} def={def} />
                          <Decor decor={b.decor} id={b.id} edit onCueLabel={(label) => actions.setDecor(b.id, { scrollCue: { label } })} />
                        </div>
                      </div>
                    </React.Fragment>
                  )
                })}
                {edit && (
                  <div className="add-end">
                    <button type="button" onClick={() => openPicker(blocks.length)}><Icon name="plus" size={16} /> Add a block</button>
                  </div>
                )}
                <SiteFooter edit={edit} />
              </div>
            </div>
          </main>

          <aside className="inspector" aria-label="Block settings">
            <Inspector block={selected} actions={actions} onClose={() => setDrawer(null)} count={blocks.length} hiddenCount={blocks.filter((b) => b.hidden).length} pageTitle={PAGE_META[page].title} pageColor={<PageColor theme={theme} value={accent} onChange={setAccent} allowCustom={allowCustom} />} />
          </aside>
          {drawer && <button type="button" className="drawer-scrim" aria-label="Close panel" onClick={() => setDrawer(null)} />}
        </div>

        <datalist id="site-pages">{PAGES.map((p) => <option key={p} value={p} />)}</datalist>

        {picker != null && <Picker onClose={() => setPicker(null)} onPick={(type) => { actions.add(type, picker); setPicker(null) }} />}
        {imgDlg && <ImageDialog initial={imgDlg.value} library={imgDlg.library} onSave={imgDlg.onSave} onClose={() => setImgDlg(null)} />}
        {dev && (
          <DevPanel
            theme={theme}
            setTheme={setTheme}
            blocks={blocks}
            page={page}
            accent={accent}
            allowCustom={allowCustom}
            setAllowCustom={setAllowCustom}
            toast={toast}
            onClose={() => setDev(false)}
            onReset={() => { commit(SAMPLES[page]()); setSel(null); toast('Page restored', { label: 'Undo', fn: undo }) }}
          />
        )}
        {toastState && (
          <div className="toast" role="status" key={toastState.k}>
            <span>{toastState.msg}</span>
            {toastState.action && <button type="button" onClick={() => { toastState.action.fn(); setToastState(null) }}>{toastState.action.label}</button>}
          </div>
        )}
      </div>
    </MotionCtx.Provider>
    </Ctx.Provider>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
