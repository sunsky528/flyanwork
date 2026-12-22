/**
 * 演示用占位图（纯 SVG → sharp 渲染）。
 */
import sharp from 'sharp'

/** 演示用“二维码”占位图：明确标注需替换，避免误扫 */
export async function renderQrPlaceholder(): Promise<Buffer> {
  const n = 25
  const cell = 24
  const size = n * cell
  let seed = 7
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  const finder = (x: number, y: number) =>
    `<rect x="${x * cell}" y="${y * cell}" width="${cell * 7}" height="${cell * 7}" fill="#2a2623"/>
     <rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${cell * 5}" height="${cell * 5}" fill="#fff"/>
     <rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${cell * 3}" height="${cell * 3}" fill="#2a2623"/>`
  let cells = ''
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const inFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
      const inCenter = x > 7 && x < 17 && y > 9 && y < 15
      if (!inFinder && !inCenter && rnd() > 0.55)
        cells += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="#2a2623"/>`
    }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="100%" height="100%" fill="#fff"/>${cells}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}
    <rect x="${8 * cell}" y="${10 * cell}" width="${9 * cell}" height="${5 * cell}" fill="#fff"/>
    <text x="50%" y="${12.2 * cell}" font-size="${cell * 1.05}" text-anchor="middle" font-family="PingFang SC, Noto Sans CJK SC, sans-serif" fill="#a73d25">示例二维码</text>
    <text x="50%" y="${13.9 * cell}" font-size="${cell * 0.8}" text-anchor="middle" font-family="PingFang SC, Noto Sans CJK SC, sans-serif" fill="#8a8279">请在后台替换</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

/* ───────────── 定制素材的演示图（纯 SVG 生成，正式上线时替换为真实素材） ───────────── */

const rng = (seed: number) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
const jpeg = (svg: string) => sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer()

/** 一朵五瓣樱花 */
function blossom(x: number, y: number, r: number, rot: number, petal: string, heart: string) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`
  for (let i = 0; i < 5; i++) {
    s += `<path transform="rotate(${i * 72})" d="M0 0 C ${-r * 0.55} ${-r * 0.35}, ${-r * 0.5} ${-r * 0.95}, ${-r * 0.12} ${-r}
      L 0 ${-r * 0.84} L ${r * 0.12} ${-r} C ${r * 0.5} ${-r * 0.95}, ${r * 0.55} ${-r * 0.35}, 0 0 Z" fill="${petal}"/>`
  }
  s += `<circle r="${r * 0.16}" fill="${heart}"/>`
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 + 36) * Math.PI) / 180
    s += `<circle cx="${Math.sin(a) * r * 0.32}" cy="${-Math.cos(a) * r * 0.32}" r="${r * 0.05}" fill="${heart}"/>`
  }
  return s + '</g>'
}

/** 樱花纹样：错位排列的樱花与飘落的花瓣 */
export function renderSakuraPattern(w = 1200, h = 1200) {
  const rnd = rng(21)
  let body = ''
  const step = 200
  for (let row = -1; row <= h / step + 1; row++)
    for (let col = -1; col <= w / step + 1; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0) + (rnd() - 0.5) * 30
      const y = row * step * 0.86 + (rnd() - 0.5) * 30
      const big = rnd() > 0.35
      body += blossom(x, y, big ? 52 : 34, rnd() * 72, big ? '#eba7ae' : '#f4c9cb', '#b8432d')
      // 飘落的花瓣
      const px = x + 90 + rnd() * 30
      const py = y + 60 + rnd() * 40
      body += `<ellipse cx="${px}" cy="${py}" rx="9" ry="15" transform="rotate(${rnd() * 180} ${px} ${py})" fill="#f2bcc0"/>`
    }
  return jpeg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="#f8ecea"/>${body}</svg>`)
}

/** 回纹：连续的方折线，传统器物的边饰 */
export function renderMeanderPattern(w = 1200, h = 1200) {
  const u = 20 // 一格
  const tile = (x: number, y: number) =>
    `<path transform="translate(${x} ${y})" d="M0 ${u * 6} V0 H${u * 6} V${u * 5} H${u} V${u} H${u * 5} V${u * 4} H${u * 2} V${u * 2} H${u * 4} V${u * 3} H${u * 3}" fill="none" stroke="#a73d25" stroke-width="${u * 0.55}" stroke-linecap="square"/>`
  let band = ''
  const size = u * 8
  for (let y = 0; y < h + size; y += size * 2) {
    for (let x = 0; x < w + size; x += size) band += tile(x + u, y + u)
    // 两条回纹带之间是一条细线 + 留白
    band += `<rect x="0" y="${y + size + u * 0.6}" width="${w}" height="${u * 0.35}" fill="#a73d25" opacity=".55"/>`
    for (let x = size / 2; x < w + size; x += size)
      band += `<rect x="${x - u * 0.6}" y="${y + size * 1.45}" width="${u * 1.2}" height="${u * 1.2}" transform="rotate(45 ${x} ${y + size * 1.45 + u * 0.6})" fill="#c4532e" opacity=".8"/>`
  }
  return jpeg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="#f3ead9"/>${band}</svg>`)
}

/** IP 形象「然然」：一颗从山后升起的小太阳（取自飞然标志） */
function mascot(cx: number, cy: number, s: number, mood: 'smile' | 'wink' | 'wow') {
  const eyes =
    mood === 'wink'
      ? `<circle cx="${-0.32 * s}" cy="${-0.05 * s}" r="${0.07 * s}" fill="#2a2320"/><path d="M${0.2 * s} ${-0.05 * s} q ${0.12 * s} ${-0.1 * s} ${0.24 * s} 0" stroke="#2a2320" stroke-width="${0.05 * s}" fill="none" stroke-linecap="round"/>`
      : `<circle cx="${-0.32 * s}" cy="${-0.05 * s}" r="${0.07 * s}" fill="#2a2320"/><circle cx="${0.32 * s}" cy="${-0.05 * s}" r="${0.07 * s}" fill="#2a2320"/>`
  const mouth =
    mood === 'wow'
      ? `<ellipse cx="0" cy="${0.2 * s}" rx="${0.08 * s}" ry="${0.1 * s}" fill="#8f2f1d"/>`
      : `<path d="M${-0.14 * s} ${0.14 * s} q ${0.14 * s} ${0.16 * s} ${0.28 * s} 0" stroke="#8f2f1d" stroke-width="${0.05 * s}" fill="none" stroke-linecap="round"/>`
  let rays = ''
  for (let i = 0; i < 12; i++)
    rays += `<rect x="${-0.04 * s}" y="${-1.32 * s}" width="${0.08 * s}" height="${0.2 * s}" rx="${0.04 * s}" transform="rotate(${i * 30})" fill="#f0a64a"/>`
  return `<g transform="translate(${cx} ${cy})">
    ${rays}
    <circle r="${s}" fill="#f2b552"/>
    <circle r="${s}" fill="url(#shine)"/>
    <ellipse cx="${-0.5 * s}" cy="${0.12 * s}" rx="${0.14 * s}" ry="${0.08 * s}" fill="#e8806a" opacity=".7"/>
    <ellipse cx="${0.5 * s}" cy="${0.12 * s}" rx="${0.14 * s}" ry="${0.08 * s}" fill="#e8806a" opacity=".7"/>
    ${eyes}${mouth}
    <path d="M${-1.05 * s} ${0.72 * s} L${-0.45 * s} ${0.2 * s} L${-0.1 * s} ${0.5 * s} L${0.35 * s} ${0.05 * s} L${1.05 * s} ${0.72 * s} Z" fill="#2d2a27"/>
    <path d="M${-0.45 * s} ${0.2 * s} L${-0.3 * s} ${0.33 * s} L${-0.55 * s} ${0.36 * s} Z M${0.35 * s} ${0.05 * s} L${0.52 * s} ${0.22 * s} L${0.2 * s} ${0.22 * s} Z" fill="#fbf6ee"/>
  </g>`
}

const shineDef = `<defs><radialGradient id="shine" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6dc" stop-opacity=".7"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`

/** IP 形象设定稿：主形象 + 三个表情 */
export function renderMascotSheet(w = 1200, h = 1500) {
  let grid = ''
  for (let x = 0; x < w; x += 60) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#e7dfd2" stroke-width="1"/>`
  for (let y = 0; y < h; y += 60) grid += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#e7dfd2" stroke-width="1"/>`
  return jpeg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shineDef}
    <rect width="100%" height="100%" fill="#fbf7f0"/>${grid}
    <circle cx="${w / 2}" cy="560" r="380" fill="#f6e2c8"/>
    ${mascot(w / 2, 560, 250, 'smile')}
    <rect x="120" y="1000" width="${w - 240}" height="2" fill="#d9cdbb"/>
    ${mascot(280, 1230, 120, 'wink')}${mascot(w / 2, 1230, 120, 'wow')}${mascot(w - 280, 1230, 120, 'smile')}
  </svg>`)
}

/** 城市地标线稿：天际线、塔、桥与水面 */
export function renderLandmarkLines(w = 1600, h = 1100) {
  const ink = '#2c2925'
  const line = (d: string, sw = 4) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`
  const ground = 760
  let city = ''
  // 远处楼群（细线）
  const rnd = rng(9)
  for (let x = 80; x < w - 80; ) {
    const bw = 50 + rnd() * 70
    const bh = 120 + rnd() * 230
    city += line(`M${x} ${ground} V${ground - bh} H${x + bw} V${ground}`, 2.5)
    for (let yy = ground - bh + 24; yy < ground - 20; yy += 28) city += line(`M${x + 10} ${yy} H${x + bw - 10}`, 1.2)
    x += bw + 8 + rnd() * 20
  }
  // 电视塔
  const tx = 1080
  city += line(`M${tx - 40} ${ground} L${tx - 8} 330 L${tx + 8} 330 L${tx + 40} ${ground}`, 5)
  city += `<ellipse cx="${tx}" cy="330" rx="46" ry="22" fill="#fbf7f0" stroke="${ink}" stroke-width="5"/>`
  city += line(`M${tx} 308 V190`, 4)
  // 楼阁（古建）
  const px = 470
  for (let i = 0; i < 3; i++) {
    const y = ground - 70 - i * 95
    const half = 120 - i * 26
    city += `<path d="M${px - half - 30} ${y} Q ${px} ${y - 40} ${px + half + 30} ${y} Q ${px} ${y - 14} ${px - half - 30} ${y} Z" fill="#fbf7f0" stroke="${ink}" stroke-width="5"/>`
    city += line(`M${px - half + 10} ${y} V${y + 70} M${px + half - 10} ${y} V${y + 70}`, 4)
  }
  city += line(`M${px} ${ground - 70 - 2 * 95 - 24} V${ground - 70 - 2 * 95 - 80}`, 4)
  // 拱桥与水面
  const water = [0, 1, 2, 3].map((i) => line(`M${140 + i * 40} ${ground + 70 + i * 34} H${w - 160 - i * 60}`, 2)).join('')
  const bridge = line(`M120 ${ground + 10} Q 400 ${ground - 120} 680 ${ground + 10}`, 5) + line(`M120 ${ground + 10} H${w - 120}`, 5)
  return jpeg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="#fbf7f0"/>
    <circle cx="1290" cy="300" r="96" fill="#e9875f" opacity=".9"/>
    ${city}${bridge}${water}
    <path d="M220 230 q 40 -30 80 0 q 40 -30 80 0" fill="none" stroke="${ink}" stroke-width="3"/>
  </svg>`)
}

/** 应用示意：把纹样做成笔记本封面 */
export async function renderNotebookMock(pattern: Buffer, w = 1400, h = 1050) {
  const cover = await sharp(pattern).resize(520, 700, { fit: 'cover' }).png().toBuffer()
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><radialGradient id="g" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#f6f1e9"/><stop offset="1" stop-color="#e6dccd"/></radialGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="${w / 2 - 250}" y="215" width="560" height="700" rx="14" fill="#5a4632" opacity=".35" filter="url(#s)"/>
    <rect x="${w / 2 - 270}" y="170" width="540" height="720" rx="12" fill="#fdfbf7"/>
  </svg>`
  const spine = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="700">
    <rect width="34" height="700" fill="#000" opacity=".12"/><rect x="34" width="3" height="700" fill="#fff" opacity=".35"/>
    <rect x="410" y="0" width="22" height="700" fill="#c4532e" opacity=".85"/></svg>`)
  return sharp(Buffer.from(bg))
    .composite([
      { input: cover, left: w / 2 - 260, top: 180 },
      { input: spine, left: w / 2 - 260, top: 180 },
    ])
    .jpeg({ quality: 88 })
    .toBuffer()
}

/** 应用示意：把 IP 形象印在帆布袋上 */
export function renderToteMock(w = 1200, h = 1200) {
  return jpeg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shineDef}
    <defs><filter id="s"><feGaussianBlur stdDeviation="20"/></filter></defs>
    <rect width="100%" height="100%" fill="#e9e2d6"/>
    <path d="M430 330 C 430 130, 770 130, 770 330" fill="none" stroke="#d8ccb6" stroke-width="34"/>
    <path d="M330 340 L870 340 L900 1060 L300 1060 Z" fill="#6a5a44" opacity=".3" filter="url(#s)" transform="translate(16 26)"/>
    <path d="M330 330 L870 330 L900 1050 L300 1050 Z" fill="#f1e8d6"/>
    <path d="M330 330 L870 330 L872 370 L328 370 Z" fill="#e3d6bd"/>
    ${mascot(600, 700, 170, 'smile')}
  </svg>`)
}
