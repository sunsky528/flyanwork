/**
 * 环形展厅（three.js）
 *
 * 一条环形走廊：外墙、内墙各挂一圈展品。访客沿走廊行走（滚轮 / 拖动 / 方向键），
 * 点击展品时镜头走近，再次点击进入详情。
 *
 * 展品的挂法由后台「展厅边框」决定（见 lib/frames.ts）：黑 / 白 / 原木 / 胡桃木细框、金色古典框、
 * 浮框、无框画布、亚克力、原木展示盒、纸张胶带、木夹海报、立轴装裱。案例集在正面画框后面
 * 再错位叠放两层，像一叠作品集。
 *
 * 画面质感全部“烘焙”在画布纹理里：射灯光斑、石膏墙面肌理、墙脚线、天花灯槽、
 * 水磨石地面与倒影（大屏才开）。只用 MeshBasicMaterial，不做实时光照，
 * 手机上也能稳定 60fps；静止时不重绘，省电。
 */
import * as THREE from 'three'
import { glPixelRatio, isSmallViewport } from './env'
import { kindLabel, type GalleryImage, type GalleryItem } from './types'
import type { FrameStyle } from '@/lib/frames'

export type { GalleryItem }

export type GalleryOptions = {
  container: HTMLElement
  items: GalleryItem[]
  /** 内墙上方的大字标语（如「以文造物 · 为域赋新」），留空不显示 */
  frieze?: string
  /** 事先创建好的画布与 WebGL2 上下文（createGlContext） */
  gl: { canvas: HTMLCanvasElement; context: WebGL2RenderingContext }
  /** 墙上铭牌使用的字体族（已加载的网页字体） */
  serifFamily: string
  sansFamily: string
  /** 上次离开时所在位置（从详情页返回时恢复） */
  startAngle?: number
  /** 一进来就走到这件展品面前（从列表页点进来时） */
  focusIndex?: number
  reducedMotion: boolean
  onFocusChange?: (index: number | null) => void
  onOpen?: (index: number, rect: DOMRect) => void
  onHover?: (state: { x: number; y: number } | null) => void
  onReady?: () => void
}

export type GalleryControl = {
  step: (direction: 1 | -1) => void
  leave: () => boolean
  openFocused: () => void
  getAngle: () => number
  dispose: () => void
}

/* ───── 场景尺度（米） ───── */
const R = 18 // 外墙半径
const INNER_R = 12.2 // 内墙半径
const WALL_H = 5.6
const ART_MAX_W = 2.25
const ART_MAX_H = 1.6
const ART_Y = 1.72 // 作品中心高度
const MAT = 0.13 // 卡纸留白
const FRAME = 0.035 // 画框正面宽度
const FULL = Math.PI * 2

/* ───── 色彩 ───── */
const AIR = '#f1eee8' // 远处空气（雾）的颜色：日光白盒子
const ACCENT = '#c4532e'
const INK = '#1d1c1a'

/** 各种边框下画面的缩放：装裱越宽，画面越小 */
const ART_SCALE: Record<FrameStyle, number> = {
  black: 1,
  white: 1,
  oak: 0.97,
  walnut: 0.96,
  gold: 0.86,
  float: 0.95,
  canvas: 1,
  acrylic: 0.95,
  shadowbox: 0.84,
  tape: 0.92,
  clip: 0.9,
  scroll: 0.66,
  museum: 0.8,
  ebony: 0.9,
  navy: 0.97,
  red: 0.96,
  silver: 1,
  champagne: 1,
  oakfloat: 0.95,
  linen: 0.93,
  glass: 0.92,
  pin: 0.95,
  polaroid: 0.78,
}

/* ───── 展签尺寸 ───── */
const LABEL_W = 0.7
const LABEL_H = 0.448

/** 简单的确定性随机数（每次进入展厅，墙面肌理都一样） */
function seeded(seed: number) {
  return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
}

/** 让出主线程，避免一次性构建场景造成长任务（影响页面响应） */
const yieldToMain = () =>
  new Promise<void>((resolve) => {
    const sched = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler
    if (sched?.yield) sched.yield().then(resolve)
    else setTimeout(resolve, 0)
  })

/** 平面圆环，UV 为极坐标：u 沿圆周（与 CylinderGeometry 同向），v 从内到外 */
function polarRing(inner: number, outer: number, segments: number) {
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    const theta = u * FULL
    for (const [r, v] of [
      [inner, 0],
      [outer, 1],
    ]) {
      pos.push(r * Math.sin(theta), 0, r * Math.cos(theta))
      uv.push(u, v)
    }
    if (i < segments) {
      const a = i * 2
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  return g
}

/** 把文字按宽度断行（中文逐字断） */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const lines: string[] = []
  let line = ''
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxWidth && line) {
      lines.push(line)
      line = ch
      if (lines.length === maxLines) break
    } else line += ch
  }
  if (lines.length < maxLines && line) lines.push(line)
  const used = lines.join('').length
  if (used < [...text].length && lines.length) {
    let last = lines[lines.length - 1]
    while (last && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1)
    lines[lines.length - 1] = last + '…'
  }
  return lines
}

export async function createGallery(opts: GalleryOptions): Promise<GalleryControl> {
  const { container, items, reducedMotion } = opts
  const n = items.length

  // 展品少时在环上重复出现，保证一圈都挂满；数量多时自动加大圆环
  const minOuter = 30
  const outerCount = n >= minOuter ? n : n * Math.ceil(minOuter / n)
  const slot = FULL / outerCount
  const ringR = n > minOuter ? (R * n) / minOuter : R
  const innerR = ringR - (R - INNER_R)
  const innerCount = Math.max(1, Math.round(outerCount * (innerR / ringR) * 0.62))

  const small = isSmallViewport
  const portrait = () => small() && container.clientWidth < container.clientHeight
  // 地面倒影会让绘制量翻倍，只在大屏开启
  const reflections = !small()

  /* ───── 渲染器 ───── */
  // 上下文由调用方事先创建（见 env.ts）；像素密度由我们自己换算，画布已是最终尺寸
  const { canvas: glCanvas, context } = opts.gl
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, context, antialias: !small() })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  container.prepend(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(AIR)
  scene.fog = new THREE.Fog(AIR, 10, 46)
  const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 120)
  const world = new THREE.Group() // 会被地面“倒映”的部分
  const mirror = new THREE.Group()
  mirror.scale.y = -1
  scene.add(world)
  if (reflections) scene.add(mirror)

  const disposables: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x)
  const bakedTextures: THREE.Texture[] = []
  // 各向异性过滤只给照片和铭牌（需要斜看也清晰）；手机上限 4，省 GPU
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), small() ? 4 : 8)

  /** 画布纹理。墙、地、天花都是平滑渐变，不需要各向异性过滤（大面积开启非常耗 GPU） */
  function canvasTexture(
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    anisotropy = 1,
  ) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d')!, w, h)
    const map = keep(new THREE.CanvasTexture(canvas))
    bakedTextures.push(map)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = anisotropy
    return map
  }
  /** 在 (x, y) 画一团椭圆形柔光 */
  function glow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, stops: [number, string][]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, ry / rx)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
    stops.forEach(([p, c]) => g.addColorStop(p, c))
    ctx.fillStyle = g
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2)
    ctx.restore()
  }

  /** 极细的噪点：像涂料的质感，同时消掉深色渐变的色阶条纹。只算一小块再平铺，手机上也不费时 */
  const noise = document.createElement('canvas')
  noise.width = noise.height = 128
  {
    const ctx = noise.getContext('2d')!
    const img = ctx.createImageData(128, 128)
    const rnd = seeded(11)
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i + 3] = rnd() * 4 // 黑色，只有透明度
    }
    ctx.putImageData(img, 0, 0)
  }
  function grain(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.fillStyle = ctx.createPattern(noise, 'repeat')!
    ctx.fillRect(0, 0, w, h)
  }

  await yieldToMain()

  /* ───── 墙：每个挂画位一块“灯光贴图”，沿圆周重复 ───── */
  function wallTexture(count: number, phase: number, tileMeters: number) {
    const W = 512
    const H = 1024
    const map = canvasTexture(W, H, (ctx) => {
      const base = ctx.createLinearGradient(0, 0, 0, H)
      base.addColorStop(0, '#e2ddd4')
      base.addColorStop(0.22, '#ebe6de')
      base.addColorStop(0.62, '#f0ece5')
      base.addColorStop(0.95, '#e9e4dc')
      base.addColorStop(1, '#ded8ce')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, W, H)
      const yOf = (m: number) => H * (1 - m / WALL_H)
      const px = W / tileMeters // 每米多少像素（横向）
      // 射灯：从天花板洒下来的光束 + 作品周围的亮区
      glow(ctx, W / 2, yOf(WALL_H - 0.3), px * 0.7, H * 0.5, [
        [0, 'rgba(255,253,248,0.95)'],
        [0.45, 'rgba(255,253,248,0.4)'],
        [1, 'rgba(255,253,248,0)'],
      ])
      glow(ctx, W / 2, yOf(ART_Y + 0.2), px * 1.75, H * 0.31, [
        [0, 'rgba(255,254,251,1)'],
        [0.42, 'rgba(255,254,251,0.85)'],
        [0.72, 'rgba(255,254,251,0.3)'],
        [1, 'rgba(255,254,251,0)'],
      ])
      const skirting = yOf(0.09)
      // 踢脚：一道内凹的细缝，墙像浮在地面上
      ctx.fillStyle = '#f7f4ef'
      ctx.fillRect(0, skirting, W, H - skirting)
      ctx.fillStyle = 'rgba(70,56,42,0.5)'
      ctx.fillRect(0, H - 5, W, 5)
      grain(ctx, W, H)
    })
    map.wrapS = THREE.RepeatWrapping
    map.repeat.set(count, 1)
    map.offset.x = (((0.5 - count / 4 - phase) % 1) + 1) % 1
    return map
  }
  function wall(radius: number, count: number, phase: number, side: THREE.Side) {
    const mesh = new THREE.Mesh(
      keep(new THREE.CylinderGeometry(radius, radius, WALL_H, count * 8, 1, true)),
      keep(new THREE.MeshBasicMaterial({ map: wallTexture(count, phase, (FULL * radius) / count), side })),
    )
    mesh.position.y = WALL_H / 2
    world.add(mesh)
  }
  wall(ringR, outerCount, 0, THREE.BackSide)
  // 内墙的画位与外墙错开半格
  wall(innerR, innerCount, 0.5, THREE.FrontSide)
  await yieldToMain()

  /* ───── 天花：中间一道灯槽，靠墙两条灯轨 ───── */
  const ceilingMap = canvasTexture(64, 512, (ctx, w, h) => {
    // 天花压暗一档，灯槽和射灯的光才显得亮
    ctx.fillStyle = '#e2ded7'
    ctx.fillRect(0, 0, w, h)
    const at = (r: number) => h * (1 - (r - innerR) / (ringR - innerR)) // 画布顶部 = 外墙
    const mid = at((ringR + innerR) / 2)
    const slotGlow = ctx.createLinearGradient(0, mid - 70, 0, mid + 70)
    slotGlow.addColorStop(0, 'rgba(255,253,248,0)')
    slotGlow.addColorStop(0.5, 'rgba(255,253,248,1)')
    slotGlow.addColorStop(1, 'rgba(255,253,248,0)')
    ctx.fillStyle = slotGlow
    ctx.fillRect(0, mid - 70, w, 140)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, mid - 5, w, 10)
    ctx.fillStyle = '#c9c3b9'
    for (const r of [ringR - 1.25, innerR + 1.25]) ctx.fillRect(0, at(r) - 2, w, 4)
  })
  const ringSegments = Math.max(192, outerCount * 6)
  const ceiling = new THREE.Mesh(
    keep(polarRing(innerR, ringR, ringSegments)),
    keep(new THREE.MeshBasicMaterial({ map: ceilingMap, side: THREE.DoubleSide })),
  )
  ceiling.position.y = WALL_H
  world.add(ceiling)

  // 轨道射灯：每个画位一盏，灯头朝向作品
  const fixtureGeo = keep(new THREE.CylinderGeometry(0.055, 0.07, 0.24, 12))
  const fixtureMat = keep(new THREE.MeshBasicMaterial({ color: '#b9b2a7' }))
  const fixtures = new THREE.InstancedMesh(fixtureGeo, fixtureMat, outerCount + innerCount)
  {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3(1, 1, 1)
    const place = (k: number, angle: number, r: number, tilt: number) => {
      const p = new THREE.Vector3(r * Math.cos(angle), WALL_H - 0.2, r * Math.sin(angle))
      // 先朝下，再向墙的方向倾斜
      q.setFromEuler(new THREE.Euler(0, -angle, tilt, 'YXZ'))
      fixtures.setMatrixAt(k, m.compose(p, q, s))
    }
    for (let i = 0; i < outerCount; i++) place(i, -i * slot, ringR - 1.25, 0.55)
    for (let j = 0; j < innerCount; j++) place(outerCount + j, -(j + 0.5) * (FULL / innerCount), innerR + 1.25, -0.55)
  }
  world.add(fixtures)
  // 灯头里亮着的镜片：与灯具共用同一组位置
  const lensGeo = keep(new THREE.CircleGeometry(0.056, 16).rotateX(Math.PI / 2).translate(0, -0.122, 0))
  const lenses = new THREE.InstancedMesh(lensGeo, keep(new THREE.MeshBasicMaterial({ color: '#ffffff' })), fixtures.count)
  lenses.instanceMatrix = fixtures.instanceMatrix
  world.add(lenses)
  await yieldToMain()

  /* ───── 地面：抛光地坪；大屏半透明，透出下方的倒影 ───── */
  const floorMap = canvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h) // 画布顶部 = 外墙
    g.addColorStop(0, '#d9c8b0')
    g.addColorStop(0.5, '#d2bfa5')
    g.addColorStop(1, '#c9b599')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    // 浅橡木地板：每块板深浅略有不同，顺着板子有细木纹
    const rnd = seeded(5)
    const boards = 14
    for (let i = 0; i < boards; i++) {
      const x = (i * w) / boards
      ctx.fillStyle = rnd() > 0.5 ? `rgba(255,244,226,${0.2 * rnd()})` : `rgba(120,84,48,${0.1 * rnd()})`
      ctx.fillRect(x, 0, w / boards, h)
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = `rgba(120,84,48,${0.05 + rnd() * 0.06})`
        ctx.fillRect(x + rnd() * (w / boards), 0, 0.8, h)
      }
      ctx.fillStyle = 'rgba(96,66,38,0.28)'
      ctx.fillRect(x, 0, 1, h)
    }
    glow(ctx, w / 2, 0, w * 0.62, h * 0.4, [
      [0, 'rgba(255,252,244,0.6)'],
      [1, 'rgba(255,252,244,0)'],
    ])
    grain(ctx, w, h)
  })
  floorMap.wrapS = THREE.RepeatWrapping
  floorMap.repeat.set(outerCount, 1)
  floorMap.offset.x = (((0.5 - outerCount / 4) % 1) + 1) % 1
  const floor = new THREE.Mesh(
    keep(polarRing(innerR, ringR, ringSegments)),
    keep(
      new THREE.MeshBasicMaterial({
        map: floorMap,
        side: THREE.DoubleSide,
        transparent: reflections,
        opacity: reflections ? 0.86 : 1,
      }),
    ),
  )
  floor.renderOrder = 1
  scene.add(floor)
  await yieldToMain()

  /* ───── 标语：展品上方的古铜字，每隔 5 件展品出现一次 ───── */
  if (opts.frieze) {
    const H = 0.62
    const text = opts.frieze.replace(/\s*·\s*/g, '　')
    const font = `500 104px ${opts.serifFamily}`
    const measure = document.createElement('canvas').getContext('2d')!
    measure.font = font
    measure.letterSpacing = '14px'
    const tw = Math.ceil(measure.measureText(text).width) + 40
    const map = canvasTexture(tw, 160, (ctx) => {
      ctx.font = font
      ctx.letterSpacing = '14px'
      ctx.textBaseline = 'middle'
      // 古铜色金属字：只留一道很轻的影子
      ctx.shadowColor = 'rgba(70,48,26,0.35)'
      ctx.shadowBlur = 4
      ctx.shadowOffsetY = 4
      const bronze = ctx.createLinearGradient(0, 30, 0, 130)
      bronze.addColorStop(0, '#a5814f')
      bronze.addColorStop(1, '#6d5030')
      ctx.fillStyle = bronze
      ctx.fillText(text, 24, 80)
    })
    // 从圆筒内侧看，贴图左右是反的
    map.wrapS = THREE.RepeatWrapping
    map.repeat.x = -1
    const radius = ringR - 0.015
    const arc = (tw * H) / 160 / radius
    const geo = keep(new THREE.CylinderGeometry(radius, radius, H, 48, 1, true, -arc / 2, arc))
    const mat = keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.BackSide }))
    const every = 5
    // 放进 Group：地面倒影只复制 Group 以外的东西，免得倒影垫在左下角的标题后面
    const signs = new THREE.Group()
    world.add(signs)
    for (let i = 0; i < Math.floor(outerCount / every); i++) {
      const letters = new THREE.Mesh(geo, mat)
      letters.position.y = 3.3
      letters.rotation.y = Math.PI / 2 + (2.5 + i * every) * slot
      signs.add(letters)
    }
  }

  /* ───── 展品 ───── */
  const glowMap = canvasTexture(128, 128, (ctx, w, h) =>
    glow(ctx, w / 2, h / 2, w / 2, h / 2, [
      [0, 'rgba(255,252,244,1)'],
      [0.5, 'rgba(255,252,244,0.45)'],
      [1, 'rgba(255,252,244,0)'],
    ]),
  )
  const shadowMap = canvasTexture(128, 128, (ctx, w, h) =>
    glow(ctx, w / 2, h / 2, w / 2, h / 2, [
      [0, 'rgba(62,44,26,0.62)'],
      [0.55, 'rgba(62,44,26,0.3)'],
      [1, 'rgba(40,28,16,0)'],
    ]),
  )
  const basic = (color: string) => keep(new THREE.MeshBasicMaterial({ color }))
  const textured = (map: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) =>
    keep(new THREE.MeshBasicMaterial({ map, ...extra }))
  const shadowMat = textured(shadowMap, { transparent: true, depthWrite: false })
  const placeholderMat = basic('#e3ded6')
  const backMatMat = basic('#f1ede6')
  const gapMat = basic('#4a433c')

  /** 画框边条：画布顶部是外沿，向下渐变到内沿，看起来有起伏；木框加木纹，金框加连珠纹 */
  function barMaterial(stops: [number, string][], opts: { grain?: [string, string]; beads?: string } = {}) {
    return textured(
      canvasTexture(
        256,
        64,
        (ctx, w, h) => {
          const g = ctx.createLinearGradient(0, 0, 0, h)
          stops.forEach(([p, c]) => g.addColorStop(p, c))
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
          if (opts.grain) {
            const rnd = seeded(7)
            for (let i = 0; i < 22; i++) {
              ctx.strokeStyle = opts.grain[i % 2]
              ctx.lineWidth = 0.5 + rnd()
              ctx.beginPath()
              const y0 = rnd() * h
              ctx.moveTo(0, y0)
              for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y0 + Math.sin(x / 38 + i) * 1.4)
              ctx.stroke()
            }
          }
          if (opts.beads) {
            ctx.fillStyle = opts.beads
            for (let x = 4; x < w; x += 8) {
              ctx.beginPath()
              ctx.arc(x, h * 0.6, 1.9, 0, Math.PI * 2)
              ctx.fill()
            }
          }
        },
        maxAniso,
      ),
    )
  }
  const blackBar = barMaterial([
    [0, '#3d3a36'],
    [0.18, '#1f1d1b'],
    [1, '#121110'],
  ])
  const oakGrain: [string, string] = ['rgba(150,108,68,0.32)', 'rgba(236,206,168,0.32)']
  const oakBar = barMaterial(
    [
      [0, '#dcbd93'],
      [0.45, '#c9a577'],
      [1, '#a27c53'],
    ],
    { grain: oakGrain },
  )
  const bars = {
    black: blackBar,
    float: blackBar,
    museum: blackBar,
    oak: oakBar,
    oakfloat: oakBar,
    ebony: barMaterial(
      [
        [0, '#3e2e24'],
        [0.4, '#24180f'],
        [1, '#110b07'],
      ],
      { grain: ['rgba(90,62,40,0.38)', 'rgba(8,5,3,0.4)'] },
    ),
    navy: barMaterial([
      [0, '#4a5873'],
      [0.25, '#2b3752'],
      [1, '#161d2e'],
    ]),
    // 朱红漆：顶部一道漆面高光
    red: barMaterial([
      [0, '#d9705a'],
      [0.18, '#b23a27'],
      [0.6, '#962d1d'],
      [1, '#651a10'],
    ]),
    // 拉丝铝 / 香槟金：窄而亮，中间一道反光
    silver: barMaterial([
      [0, '#f4f4f2'],
      [0.35, '#c6c5c1'],
      [0.55, '#ecebe7'],
      [1, '#97958f'],
    ]),
    champagne: barMaterial([
      [0, '#f3e6c6'],
      [0.35, '#cbb387'],
      [0.55, '#ecdcb4'],
      [1, '#9f885d'],
    ]),
    white: barMaterial([
      [0, '#ffffff'],
      [0.55, '#f2eee7'],
      [1, '#d9d2c6'],
    ]),
    walnut: barMaterial(
      [
        [0, '#7a543b'],
        [0.5, '#5a3b28'],
        [1, '#36231a'],
      ],
      { grain: ['rgba(30,18,10,0.35)', 'rgba(140,100,70,0.3)'] },
    ),
    gold: barMaterial(
      [
        [0, '#6f5220'],
        [0.1, '#c79f4b'],
        [0.22, '#f4de98'],
        [0.36, '#b4883a'],
        [0.5, '#6a4d1f'],
        [0.64, '#d8b866'],
        [0.8, '#f6e4a6'],
        [0.92, '#a67c33'],
        [1, '#5a4019'],
      ],
      { beads: 'rgba(255,240,196,0.7)' },
    ),
  }
  /** 有边条的画框：边条宽、深度、卡纸（或衬边 / 凹槽）宽度与颜色 */
  type BarStyle = keyof typeof bars
  const BAR: Record<
    BarStyle,
    { F: number; D: number; matW: number; mat: THREE.MeshBasicMaterial; bevel?: THREE.MeshBasicMaterial; float?: boolean }
  > = {
    black: { F: 0.035, D: 0.045, matW: 0.13, mat: basic('#fbfaf7'), bevel: basic('#ebe5db') },
    white: { F: 0.038, D: 0.045, matW: 0.12, mat: basic('#fdfcf9'), bevel: basic('#e9e3d9') },
    oak: { F: 0.05, D: 0.05, matW: 0.12, mat: basic('#fbfaf7'), bevel: basic('#ebe5db') },
    walnut: { F: 0.058, D: 0.055, matW: 0.12, mat: basic('#f1eadc'), bevel: basic('#ddd3c1') },
    // 金框不用卡纸，只有一圈窄的亚麻衬边
    gold: { F: 0.11, D: 0.07, matW: 0.045, mat: basic('#e6ddc9'), bevel: basic('#c9bc9f') },
    // 浮框：作品前移，四周是一圈深色凹槽
    float: { F: 0.024, D: 0.085, matW: 0.055, mat: basic('#2a2724'), float: true },
    oakfloat: { F: 0.028, D: 0.085, matW: 0.055, mat: basic('#e6dccb'), float: true },
    // 博物馆：细黑框 + 超宽卡纸
    museum: { F: 0.03, D: 0.045, matW: 0.24, mat: basic('#fcfbf8'), bevel: basic('#ece6dc') },
    ebony: { F: 0.095, D: 0.068, matW: 0.05, mat: basic('#e4dccb'), bevel: basic('#c8bca6') },
    navy: { F: 0.045, D: 0.05, matW: 0.12, mat: basic('#fbfaf7'), bevel: basic('#e6e3de') },
    red: { F: 0.05, D: 0.05, matW: 0.11, mat: basic('#f3ecdc'), bevel: basic('#e0d5bf') },
    silver: { F: 0.016, D: 0.03, matW: 0.12, mat: basic('#fdfcf9'), bevel: basic('#e9e5de') },
    champagne: { F: 0.02, D: 0.032, matW: 0.12, mat: basic('#fdfcf9'), bevel: basic('#ebe4d6') },
  }
  const isBar = (f: FrameStyle): f is BarStyle => f in BAR

  // 商品展示盒：浅橡木 + 米色衬板 + 内侧阴影
  const woodMat = textured(
    canvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#c49c70'
      ctx.fillRect(0, 0, w, h)
      const rnd = seeded(3)
      for (let i = 0; i < 26; i++) {
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(150,108,68,0.35)' : 'rgba(225,190,150,0.35)'
        ctx.lineWidth = 0.6 + rnd() * 1.4
        ctx.beginPath()
        const y0 = rnd() * h
        ctx.moveTo(0, y0)
        for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y0 + Math.sin(x / 22 + i) * 2.2)
        ctx.stroke()
      }
    }),
  )
  const panelMat = basic('#efe8dc')
  const innerShadowMat = textured(
    canvasTexture(128, 128, (ctx, w, h) => {
      const edge = (x0: number, y0: number, x1: number, y1: number) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1)
        g.addColorStop(0, 'rgba(60,40,20,0.42)')
        g.addColorStop(1, 'rgba(60,40,20,0)')
        return g
      }
      ctx.fillStyle = edge(0, 0, 0, 30)
      ctx.fillRect(0, 0, w, 30)
      ctx.fillStyle = edge(0, 0, 22, 0)
      ctx.fillRect(0, 0, 22, h)
      ctx.fillStyle = edge(w, 0, w - 14, 0)
      ctx.fillRect(w - 14, 0, 14, h)
    }),
    { transparent: true, depthWrite: false },
  )
  // 定制素材：纸张 + 和纸胶带
  const paperMat = textured(
    canvasTexture(64, 64, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#fffefb')
      g.addColorStop(0.6, '#fbf8f2')
      g.addColorStop(1, '#f1ece3')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }),
  )
  const tapeMat = keep(new THREE.MeshBasicMaterial({ color: '#e7bea7', transparent: true, opacity: 0.86 }))
  // 亚克力：透明面板上一道斜向反光 + 亮边；四角不锈钢装饰钉
  const acrylicMat = textured(
    canvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      ctx.fillRect(0, 0, w, h)
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0.28, 'rgba(255,255,255,0)')
      g.addColorStop(0.4, 'rgba(255,255,255,0.2)')
      g.addColorStop(0.47, 'rgba(255,255,255,0.05)')
      g.addColorStop(0.56, 'rgba(255,255,255,0.14)')
      g.addColorStop(0.7, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'
      ctx.lineWidth = 3
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3)
    }),
    { transparent: true, depthWrite: false },
  )
  const printEdgeMat = basic('#f6f4ef')
  const metalMat = basic('#b9b5ae')
  const metalCapMat = basic('#e4e1db')
  // 木夹海报与立轴
  const darkWoodMat = basic('#3a2a20')
  const ivoryMat = basic('#e9e1d0')
  const stringMat = basic('#4a4038')
  const silkMat = textured(
    canvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e6dfcd'
      ctx.fillRect(0, 0, w, h)
      const rnd = seeded(13)
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,253,245,0.18)' : 'rgba(120,100,70,0.06)'
        ctx.fillRect(rnd() * w, rnd() * h, 1, 1 + rnd() * 3)
      }
    }),
  )
  const brocadeMat = textured(
    canvasTexture(64, 64, (ctx, w, h) => {
      ctx.fillStyle = '#a98c5c'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(236,214,160,0.45)'
      ctx.lineWidth = 1
      for (let x = -h; x < w; x += 6) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + h, h)
        ctx.stroke()
      }
    }),
  )
  const swallowMat = basic('#c9b996')
  // 亚麻裱板：细密的经纬纹
  const linenMat = textured(
    canvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#ddd3c1'
      ctx.fillRect(0, 0, w, h)
      const rnd = seeded(21)
      for (let i = 0; i < w; i += 2) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,250,240,0.22)' : 'rgba(110,90,60,0.1)'
        ctx.fillRect(i, 0, 1, h)
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,250,240,0.16)' : 'rgba(110,90,60,0.08)'
        ctx.fillRect(0, i, w, 1)
      }
    }),
  )
  // 图钉：朱红圆帽 + 亮面
  const pinMat = basic('#c4532e')
  const pinCapMat = basic('#e3876a')
  // 案例集后面叠放的画框：沿用正面画框的颜色
  const stackDark = basic('#2b2825')
  const stackFrameMat = (f: FrameStyle) =>
    isBar(f)
      ? bars[f]
      : f === 'shadowbox'
        ? woodMat
        : f === 'linen'
          ? linenMat
          : f === 'pin' || f === 'polaroid' || f === 'tape'
            ? paperMat
            : stackDark

  const loader = new THREE.TextureLoader()
  let needsRender = true
  let pending = 0
  const pick = (img: GalleryImage) => (small() && img.srcSmall) || img.src
  /**
   * 图片先在后台线程解码，再单独上传到显卡：
   * 否则解码会在上传时同步发生在主线程上，好几张图一起到时会让页面卡一下
   */
  function upload(tex: THREE.Texture, done: () => void) {
    const img = tex.image as HTMLImageElement
    const decoded = typeof img?.decode === 'function' ? img.decode() : Promise.resolve()
    decoded
      .catch(() => {})
      .then(() => {
        renderer.initTexture(tex)
        done()
      })
  }

  /** 下载图片；网络断了会隔几秒自动重试，免得画框一直空着。onSettled 只在第一次有结果时调用 */
  function loadImage(img: GalleryImage, onLoad: (tex: THREE.Texture) => void, onSettled?: () => void, attempt = 0) {
    loader.load(pick(img), onLoad, undefined, () => {
      if (attempt === 0) onSettled?.()
      if (attempt < 4) setTimeout(() => !disposed && loadImage(img, onLoad, onSettled, attempt + 1), 2000 * 2 ** attempt)
    })
  }

  /** 把图片“裁切填满”到指定比例的画面上（叠放的案例图用） */
  function loadCover(img: GalleryImage, aspect: number) {
    const material = keep(new THREE.MeshBasicMaterial({ color: '#ffffff', map: null }))
    loadImage(img, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      const r = img.width / img.height / aspect
      if (r > 1) {
        tex.repeat.set(1 / r, 1)
        tex.offset.set((1 - 1 / r) / 2, 0)
      } else {
        tex.repeat.set(1, r)
        tex.offset.set(0, (1 - r) / 2)
      }
      keep(tex)
      upload(tex, () => {
        material.map = tex
        material.needsUpdate = true
        needsRender = true
      })
    })
    return material
  }

  // 每件展品一份材质与尺寸（同一展品在环上多次出现时共享纹理）
  type Asset = {
    width: number
    height: number
    material: THREE.MeshBasicMaterial
    stack: THREE.MeshBasicMaterial[]
    label: THREE.MeshBasicMaterial
    frame: FrameStyle
  }
  const assets: Asset[] = []
  const makeAsset = (item: GalleryItem, index: number): Asset => {
    const ratio = item.image ? item.image.width / item.image.height : 4 / 3
    // 边框越宽、装裱越大，画面越小一点，让每件展品的整体尺寸差不多
    const scale = ART_SCALE[item.frame]
    let width = ART_MAX_W * scale
    let height = width / ratio
    if (height > ART_MAX_H * scale) {
      height = ART_MAX_H * scale
      width = height * ratio
    }
    const material = keep(new THREE.MeshBasicMaterial({ color: '#ffffff' }))
    if (item.image) {
      pending++
      let settled = false
      const settle = () => {
        if (settled) return
        settled = true
        if (--pending === 0) opts.onReady?.()
      }
      if (item.image.blur) {
        loader.load(item.image.blur, (tex) => {
          keep(tex)
          if (material.map) return
          tex.colorSpace = THREE.SRGBColorSpace
          tex.generateMipmaps = false
          tex.minFilter = THREE.LinearFilter
          material.map = tex
          material.needsUpdate = true
          needsRender = true
        })
      }
      loadImage(
        item.image,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = maxAniso
          keep(tex)
          upload(tex, () => {
            material.map = tex
            material.needsUpdate = true
            needsRender = true
            settle()
          })
        },
        settle,
      )
    }
    const stack = (item.kind === 'set' ? item.stack ?? [] : []).slice(0, 2).map((img) => loadCover(img, width / height))
    return { width, height, material, stack, label: labelMaterial(item, index), frame: item.frame }
  }
  // 每画几张展签就让出一次主线程（画布绘字比较耗时）
  for (const [index, item] of items.entries()) {
    assets.push(makeAsset(item, index))
    if (index % 4 === 3) await yieldToMain()
  }
  if (pending === 0) queueMicrotask(() => opts.onReady?.())

  /** 博物馆式展签：编号 · 类型 / 名称 / 客户、价格或品类 */
  function labelMaterial(item: GalleryItem, index: number) {
    const map = canvasTexture(640, 410, (ctx, cw, ch) => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, cw, ch)
      ctx.strokeStyle = 'rgba(120,100,80,0.18)'
      ctx.lineWidth = 3
      ctx.strokeRect(1.5, 1.5, cw - 3, ch - 3)
      const pad = 40
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = ACCENT
      ctx.font = `600 30px ${opts.sansFamily}`
      const num = String(index + 1).padStart(2, '0')
      ctx.fillText(num, pad, 72)
      if (item.kind !== 'work') {
        const x = pad + ctx.measureText(num).width + 18
        ctx.font = `500 26px ${opts.sansFamily}`
        ctx.fillText(kindLabel[item.kind], x, 72)
      }
      if (item.category) {
        ctx.fillStyle = '#8a857e'
        ctx.font = `400 26px ${opts.sansFamily}`
        ctx.textAlign = 'right'
        ctx.fillText(item.category, cw - pad, 72)
        ctx.textAlign = 'left'
      }
      ctx.fillStyle = '#e2dcd2'
      ctx.fillRect(pad, 98, cw - pad * 2, 2)
      ctx.fillStyle = INK
      ctx.font = `500 46px ${opts.serifFamily}`
      const lines = wrap(ctx, item.title, cw - pad * 2, 2)
      lines.forEach((l, i) => ctx.fillText(l, pad, 170 + i * 62))
      if (item.meta) {
        const y = 170 + lines.length * 62 + 32
        if (item.kind === 'product') {
          ctx.fillStyle = ACCENT
          ctx.font = `500 36px ${opts.serifFamily}`
        } else {
          ctx.fillStyle = '#6c6760'
          ctx.font = `400 28px ${opts.sansFamily}`
        }
        ctx.fillText(item.meta, pad, y, cw - pad * 2)
      }
    }, maxAniso)
    return keep(new THREE.MeshBasicMaterial({ map, transparent: true }))
  }

  await yieldToMain()
  const plane = keep(new THREE.PlaneGeometry(1, 1))
  const box = keep(new THREE.BoxGeometry(1, 1, 1))
  const cyl = keep(new THREE.CylinderGeometry(1, 1, 1, 20))
  const artMeshes: THREE.Mesh[] = []
  /** 可点击的范围：画面、画框和旁边的展签，都指向同一件展品 */
  const hitTargets: THREE.Object3D[] = []

  type Target = THREE.Object3D
  const add = (target: Target, geo: THREE.BufferGeometry, mat: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat)
    m.scale.set(sx, sy, sz)
    m.position.set(x, y, z)
    target.add(m)
    return m
  }
  /** 一根细线（挂绳）：从 (x0, y0) 到 (x1, y1) */
  const line = (target: Target, x0: number, y0: number, x1: number, y1: number, z: number) => {
    const m = add(target, box, stringMat, Math.hypot(x1 - x0, y1 - y0), 0.006, 0.004, (x0 + x1) / 2, (y0 + y1) / 2, z)
    m.rotation.z = Math.atan2(y1 - y0, x1 - x0)
  }

  /* 立轴的比例：两侧留边、天头、地头、锦缎镶边 */
  const SCROLL = { side: 0.1, top: 0.46, bottom: 0.24, border: 0.022 }
  /* 拍立得：三边窄、下边宽 */
  const POLAROID = { side: 0.06, bottom: 0.22 }

  /**
   * 各种挂法的外形尺寸
   * fw / fh：外框宽高；cy：外框中心相对作品中心的高度差（立轴天头比地头长）
   * artZ：作品画面离墙的距离；extraRight / extraTop：叠放层、挂绳需要额外让出的空间
   */
  type Build = { fw: number; fh: number; cy: number; artZ: number; extraRight: number; extraTop: number; soft: boolean }
  function layout(frame: FrameStyle, kind: GalleryItem['kind'], w: number, h: number): Build {
    let b: Build
    const base = { cy: 0, extraRight: 0, extraTop: 0, soft: false }
    if (frame === 'shadowbox') {
      const B = 0.07
      const M = 0.1
      b = { ...base, fw: w + (M + B) * 2, fh: h + (M + B) * 2, artZ: 0.03 }
    } else if (frame === 'tape') {
      const P = 0.075
      b = { ...base, fw: w + P * 2, fh: h + P * 2, artZ: 0.026, extraTop: 0.05, soft: true }
    } else if (frame === 'canvas') {
      b = { ...base, fw: w, fh: h, artZ: 0.047 }
    } else if (frame === 'acrylic') {
      b = { ...base, fw: w + 0.12, fh: h + 0.12, artZ: 0.036 }
    } else if (frame === 'clip') {
      b = { ...base, fw: w + 0.08, fh: h + 0.05, artZ: 0.012, extraTop: 0.3, soft: true }
    } else if (frame === 'scroll') {
      const pw = w + SCROLL.side * 2
      const ph = h + SCROLL.top + SCROLL.bottom
      b = { ...base, fw: pw + 0.14, fh: ph + 0.05, cy: (SCROLL.top - SCROLL.bottom) / 2, artZ: 0.016, extraTop: 0.26, soft: true }
    } else if (frame === 'linen') {
      b = { ...base, fw: w + 0.17, fh: h + 0.17, artZ: 0.032 }
    } else if (frame === 'glass') {
      b = { ...base, fw: w + 0.2, fh: h + 0.2, artZ: 0.028 }
    } else if (frame === 'pin') {
      b = { ...base, fw: w + 0.05, fh: h + 0.05, artZ: 0.012, soft: true }
    } else if (frame === 'polaroid') {
      const { side, bottom } = POLAROID
      b = { ...base, fw: w + side * 2, fh: h + side + bottom, cy: -(bottom - side) / 2, artZ: 0.013, extraTop: 0.04, soft: true }
    } else {
      const s = BAR[frame]
      const pad = (s.matW + s.F) * 2
      const matZ = s.D - 0.012
      b = { ...base, fw: w + pad, fh: h + pad, artZ: s.float ? matZ + 0.03 : matZ + 0.005 }
    }
    if (kind === 'set') {
      b.extraRight = 0.26
      b.extraTop = Math.max(b.extraTop, 0.22)
    }
    return b
  }

  /** 四根边条围成的画框：上下边条通长，左右夹在中间；转动边条让渐变的“外沿”始终朝外 */
  function barFrame(target: Target, mat: THREE.Material, F: number, D: number, fw: number, fh: number, y: number) {
    const top = add(target, box, mat, fw, F, D, 0, y + fh / 2 - F / 2, D / 2)
    const bottom = add(target, box, mat, fw, F, D, 0, y - fh / 2 + F / 2, D / 2)
    bottom.rotation.z = Math.PI
    const left = add(target, box, mat, fh - F * 2, F, D, -fw / 2 + F / 2, y, D / 2)
    left.rotation.z = Math.PI / 2
    const right = add(target, box, mat, fh - F * 2, F, D, fw / 2 - F / 2, y, D / 2)
    right.rotation.z = -Math.PI / 2
    void top
  }

  function build(target: Target, frame: FrameStyle, kind: GalleryItem['kind'], a: Asset, artMat: THREE.Material, L: Build) {
    const { fw, fh } = L
    const w = a.width
    const h = a.height
    if (kind === 'set') {
      // 案例集：后面两层画框错位叠放，像一叠作品集
      ;[
        { dx: 0.26, dy: 0.22, rot: -0.022, z: 0.006, img: a.stack[1] },
        { dx: 0.13, dy: 0.11, rot: 0.016, z: 0.02, img: a.stack[0] },
      ].forEach(({ dx, dy, rot, z, img }) => {
        const layer = new THREE.Group()
        layer.position.set(dx, dy, z)
        layer.rotation.z = rot
        add(layer, box, stackFrameMat(frame), fw, fh, 0.03, 0, ART_Y, 0.015)
        add(layer, plane, backMatMat, fw - 0.07, fh - 0.07, 1, 0, ART_Y, 0.032)
        add(layer, plane, img ?? placeholderMat, w, h, 1, 0, ART_Y, 0.034)
        target.add(layer)
      })
      // 封面这一幅要整体放到两层叠放画框的前面，否则会被它们盖住
      const front = new THREE.Group()
      front.position.z = 0.06
      target.add(front)
      target = front
    }

    if (frame === 'shadowbox') {
      // 展示盒：四条有厚度的木边 + 衬板 + 内阴影，作品凹在盒子里
      const B = 0.07
      const D = 0.13
      add(target, box, woodMat, fw, B, D, 0, ART_Y + fh / 2 - B / 2, D / 2)
      add(target, box, woodMat, fw, B, D, 0, ART_Y - fh / 2 + B / 2, D / 2)
      add(target, box, woodMat, B, fh - B * 2, D, -fw / 2 + B / 2, ART_Y, D / 2)
      add(target, box, woodMat, B, fh - B * 2, D, fw / 2 - B / 2, ART_Y, D / 2)
      add(target, plane, panelMat, fw - B * 2, fh - B * 2, 1, 0, ART_Y, 0.012)
      add(target, plane, innerShadowMat, fw - B * 2, fh - B * 2, 1, 0, ART_Y, 0.04)
    } else if (frame === 'tape') {
      // 设计稿：一张纸 + 两条斜贴的和纸胶带
      add(target, plane, paperMat, fw, fh, 1, 0, ART_Y, 0.02)
      for (const side of [-1, 1]) {
        const tape = add(target, plane, tapeMat, 0.3, 0.085, 1, side * (fw / 2 - 0.06), ART_Y + fh / 2 - 0.04, 0.03)
        tape.rotation.z = -side * 0.72
      }
    } else if (frame === 'canvas') {
      // 无框画布：有厚度的画芯，侧边是画面包过去的颜色
      add(target, box, artMat, w, h, 0.045, 0, ART_Y, 0.0225)
    } else if (frame === 'acrylic') {
      // 亚克力：画面印在薄板上，前面一块透明面板，四角装饰钉
      add(target, box, printEdgeMat, w, h, 0.03, 0, ART_Y, 0.019)
      add(target, plane, acrylicMat, fw, fh, 1, 0, ART_Y, 0.058)
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const x = sx * (fw / 2 - 0.032)
          const y = ART_Y + sy * (fh / 2 - 0.032)
          add(target, cyl, metalMat, 0.016, 0.06, 0.016, x, y, 0.03).rotation.x = Math.PI / 2
          add(target, cyl, metalCapMat, 0.022, 0.012, 0.022, x, y, 0.064).rotation.x = Math.PI / 2
        }
      }
    } else if (frame === 'clip') {
      // 木夹海报：上下两根木条夹住画面，挂绳系在墙钉上
      add(target, plane, paperMat, w, h, 1, 0, ART_Y, 0.01)
      const barH = 0.05
      const topY = ART_Y + h / 2 - 0.005
      add(target, box, bars.oak, fw, barH, 0.03, 0, topY, 0.028)
      add(target, box, bars.oak, fw, barH, 0.03, 0, ART_Y - h / 2 + 0.005, 0.028)
      const nailY = topY + barH / 2 + 0.26
      line(target, -fw / 2 + 0.06, topY + barH / 2, 0, nailY, 0.02)
      line(target, fw / 2 - 0.06, topY + barH / 2, 0, nailY, 0.02)
      add(target, cyl, darkWoodMat, 0.012, 0.03, 0.012, 0, nailY, 0.015).rotation.x = Math.PI / 2
    } else if (frame === 'scroll') {
      // 立轴：绫绢裱边（天头长、地头短）+ 锦缎镶边 + 惊燕 + 天杆地轴
      const pw = w + SCROLL.side * 2
      const ph = h + SCROLL.top + SCROLL.bottom
      const cy = ART_Y + (SCROLL.top - SCROLL.bottom) / 2
      const panelTop = cy + ph / 2
      const panelBottom = cy - ph / 2
      add(target, plane, silkMat, pw, ph, 1, 0, cy, 0.008)
      add(target, plane, brocadeMat, w + SCROLL.border * 2, h + SCROLL.border * 2, 1, 0, ART_Y, 0.012)
      const swallow = SCROLL.top * 0.72
      for (const sx of [-1, 1]) add(target, plane, swallowMat, 0.016, swallow, 1, (sx * pw) / 6, panelTop - swallow / 2, 0.011)
      add(target, box, darkWoodMat, pw + 0.01, 0.026, 0.02, 0, panelTop + 0.004, 0.014)
      add(target, cyl, darkWoodMat, 0.03, pw + 0.04, 0.03, 0, panelBottom - 0.01, 0.03).rotation.z = Math.PI / 2
      for (const sx of [-1, 1]) {
        add(target, cyl, ivoryMat, 0.036, 0.05, 0.036, sx * (pw / 2 + 0.045), panelBottom - 0.01, 0.03).rotation.z = Math.PI / 2
      }
      const hookY = panelTop + 0.24
      line(target, -pw / 2 + 0.04, panelTop + 0.01, 0, hookY, 0.016)
      line(target, pw / 2 - 0.04, panelTop + 0.01, 0, hookY, 0.016)
      add(target, cyl, darkWoodMat, 0.012, 0.03, 0.012, 0, hookY, 0.015).rotation.x = Math.PI / 2
    } else if (frame === 'linen') {
      // 亚麻裱板：布面底板有厚度，作品平贴在上面
      add(target, box, linenMat, fw, fh, 0.03, 0, ART_Y, 0.015)
      add(target, plane, shadowMat, w * 1.05, h * 1.06, 1, 0.006, ART_Y - 0.012, 0.0305)
    } else if (frame === 'glass') {
      // 玻璃夹框：极细黑边 + 两层玻璃，作品四周透出墙面
      barFrame(target, bars.black, 0.012, 0.04, fw, fh, ART_Y)
      add(target, plane, shadowMat, w * 1.1, h * 1.1, 1, 0.012, ART_Y - 0.035, 0.008)
      add(target, plane, acrylicMat, fw - 0.024, fh - 0.024, 1, 0, ART_Y, 0.038)
    } else if (frame === 'pin') {
      // 图钉海报：白边印刷品 + 上方两枚图钉
      add(target, plane, paperMat, fw, fh, 1, 0, ART_Y, 0.01)
      for (const sx of [-1, 1]) {
        const x = sx * (fw / 2 - 0.045)
        const y = ART_Y + fh / 2 - 0.045
        add(target, cyl, pinMat, 0.022, 0.016, 0.022, x, y, 0.022).rotation.x = Math.PI / 2
        add(target, cyl, pinCapMat, 0.011, 0.004, 0.011, x - 0.005, y + 0.005, 0.031).rotation.x = Math.PI / 2
      }
    } else if (frame === 'polaroid') {
      // 拍立得：白色相纸（下边宽）+ 顶部一段胶带
      add(target, box, paperMat, fw, fh, 0.006, 0, ART_Y + L.cy, 0.009)
      const tape = add(target, plane, tapeMat, 0.24, 0.075, 1, 0, ART_Y + L.cy + fh / 2 - 0.01, 0.02)
      tape.rotation.z = 0.05
    } else {
      // 有边条的画框：边条 + 凹进去一点的卡纸（或衬边 / 凹槽）+ 卡纸开窗的斜边
      const s = BAR[frame]
      barFrame(target, bars[frame], s.F, s.D, fw, fh, ART_Y)
      const iw = fw - s.F * 2
      const ih = fh - s.F * 2
      const matZ = s.D - 0.012
      add(target, plane, gapMat, iw, ih, 1, 0, ART_Y, 0.004)
      add(target, plane, s.mat, iw - 0.006, ih - 0.006, 1, 0, ART_Y, matZ)
      if (s.float) add(target, plane, shadowMat, w * 1.12, h * 1.12, 1, 0.012, ART_Y - 0.03, matZ + 0.003)
      else if (s.bevel) add(target, plane, s.bevel, w + 0.016, h + 0.016, 1, 0, ART_Y, matZ + 0.0025)
    }
    return add(target, plane, artMat, w, h, 1, 0, ART_Y, L.artZ)
  }

  function hang(angle: number, index: number, outside: boolean) {
    const a = assets[index]
    const item = items[index]
    const radius = outside ? ringR - 0.02 : innerR + 0.02
    const group = new THREE.Group()
    group.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle))
    group.lookAt(outside ? new THREE.Vector3(0, 0, 0) : group.position.clone().multiplyScalar(2))
    const reflected = group.clone()

    const frame = a.frame
    const L = layout(frame, item.kind, a.width, a.height)
    const { fw, fh, cy } = L
    // 投影：纸张类贴墙近、影子柔；展示盒、金框这类厚重的影子更深更靠下
    const deep = ['shadowbox', 'gold', 'float', 'oakfloat', 'canvas', 'ebony', 'linen'].includes(frame)
    const drop = L.soft ? 0.09 : deep ? 0.19 : 0.16
    add(group, plane, shadowMat, fw * (L.soft ? 1.07 : 1.13), fh * 1.1, 1, L.soft ? 0.03 : 0.05, ART_Y + cy - drop, 0.006)
    // 悬停时亮起的光晕
    const glowMat = keep(new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, opacity: 0, depthWrite: false }))
    add(group, plane, glowMat, fw * 1.9, fh * 1.7, 1, 0, ART_Y + cy + 0.05, 0.004)

    const artMat = item.image ? a.material : placeholderMat
    const body = new THREE.Group() // 悬停时整体微微前移
    group.add(body)
    const art = build(body, frame, item.kind, a, artMat, L)
    if (reflections) build(reflected, frame, item.kind, a, artMat, L)
    art.userData = {
      angle,
      index,
      outside,
      width: fw + L.extraRight,
      height: fh + L.extraTop,
      extraRight: L.extraRight,
      // 整件展品（含挂绳、天头）的视觉中心相对作品中心的高度
      centerY: L.cy + L.extraTop / 2,
      body,
      glowMat,
    }
    artMeshes.push(art)

    // 展签：画框右侧，与画框底边对齐（立轴的地头很长，改为与画心底边对齐）。
    // 墙是弧形的，展签要顺着弧度贴在墙面上，否则宽幅展品旁的展签会“陷”进外墙里
    const lx = fw / 2 + 0.16 + L.extraRight + LABEL_W / 2
    const r = outside ? ringR : innerR
    const sign = outside ? 1 : -1
    const bottom = frame === 'scroll' ? ART_Y - a.height / 2 : ART_Y + cy - fh / 2
    const label = add(
      group,
      plane,
      a.label,
      LABEL_W,
      LABEL_H,
      1,
      lx,
      bottom + LABEL_H / 2,
      0.014 + sign * (r - Math.sqrt(r * r - lx * lx)),
    )
    label.rotation.y = -sign * Math.asin(lx / r)
    body.userData.art = label.userData.art = art
    hitTargets.push(body, label)
    world.add(group)
    if (reflections) mirror.add(reflected)
  }

  for (let i = 0; i < outerCount; i++) {
    hang(-i * slot, i % n, true)
    if (i % 10 === 9) await yieldToMain()
  }
  for (let i = 0; i < innerCount; i++) {
    hang(-(i + 0.5) * (FULL / innerCount), (i + Math.ceil(n / 2)) % n, false)
  }
  if (reflections) {
    // 墙、天花与灯具也要出现在倒影里（共享几何体与材质，不额外占内存）
    for (const child of world.children) if (!(child instanceof THREE.Group)) mirror.add(child.clone())
  }

  await yieldToMain()

  /* ───── 镜头姿态 ───── */
  type Pose = { angle: number; radius: number; yaw: number; y: number; pitch: number }
  const corridorR = (ringR + innerR) / 2 + 0.5
  // 起点让第 1 件展品正好出现在右前方
  const offset = () => 0.13 * (R / ringR) + slot + (portrait() ? -0.1 * slot : 0)
  // 镜头朝向挂展品的外墙：展品大，天花和地面少
  const walkPose = (angle: number): Pose => ({
    angle,
    radius: corridorR + (portrait() ? -1.6 : -0.9),
    yaw: portrait() ? 0.5 : 0.22,
    y: 1.72,
    pitch: portrait() ? -0.05 : -0.06,
  })
  const nearestAngle = (angle: number, near: number) => angle + Math.round((near - angle) / FULL) * FULL
  const focusPose = (art: THREE.Mesh, near: number): Pose => {
    const { angle, outside, width, height, centerY } = art.userData as {
      angle: number
      outside: boolean
      width: number
      height: number
      centerY: number
    }
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    // 画框连同展签，占画面宽度约 72%、高度约 52%
    // 竖屏放不下展签，只保证画框完整
    const span = portrait() ? width * 1.12 : width + (LABEL_W + 0.16) * 2
    const fitDistance = Math.max(height / (2 * tan * 0.52), span / (2 * tan * camera.aspect * 0.72), 2.2)
    // 不能退到走廊外面去
    const distance = Math.min(fitDistance, ringR - innerR - 0.45)
    return {
      angle: nearestAngle(angle, near),
      radius: outside ? ringR - distance : innerR + distance,
      yaw: outside ? Math.PI / 2 : -Math.PI / 2,
      // 镜头略低于作品中心：作品落在画面中上部，给下方文字留出位置
      y: ART_Y + centerY - distance * tan * (portrait() ? 0.3 : 0.16),
      pitch: 0,
    }
  }

  const focusIndex = opts.focusIndex !== undefined && opts.focusIndex >= 0 && opts.focusIndex < n ? opts.focusIndex : undefined
  let targetAngle = focusIndex !== undefined ? -focusIndex * slot + offset() : (opts.startAngle ?? offset())
  let pose = walkPose(targetAngle)
  let focused: THREE.Mesh | null = null
  let transition: null | {
    start: number
    from: Pose
    to: Pose
    duration: number
    ease: (t: number, key: keyof Pose) => number
  } = null
  let prior = performance.now()
  let raf = 0
  let disposed = false
  // 悬停：光晕亮起、展品微微前移（0 → 1 缓动）
  let hovered: THREE.Mesh | null = null
  const hoverT = new Map<THREE.Mesh, number>()
  function setHovered(art: THREE.Mesh | null) {
    if (art === hovered) return
    hovered = art
    if (art && !hoverT.has(art)) hoverT.set(art, 0)
    needsRender = true
  }
  function stepHover(dt: number) {
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt / 0.12)
    for (const [art, t] of hoverT) {
      const goal = art === hovered ? 1 : 0
      let next = t + (goal - t) * k
      if (Math.abs(goal - next) < 0.002) next = goal
      const { body, glowMat } = art.userData as { body: THREE.Group; glowMat: THREE.MeshBasicMaterial }
      body.position.z = 0.035 * next
      glowMat.opacity = 0.55 * next
      if (next === 0 && goal === 0) hoverT.delete(art)
      else hoverT.set(art, next)
      needsRender = true
    }
  }

  /** 走近一件展品时，其他展签淡出，免得垫在左下角的标题后面 */
  function stepLabels(dt: number) {
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt / 0.2)
    assets.forEach(({ label }, i) => {
      const goal = !focused || focused.userData.index === i ? 1 : 0
      if (label.opacity === goal) return
      label.opacity += (goal - label.opacity) * k
      if (Math.abs(goal - label.opacity) < 0.01) label.opacity = goal
      needsRender = true
    })
  }

  function glide(to: Pose, duration: number, ease: (t: number, key: keyof Pose) => number) {
    transition = { start: performance.now(), from: { ...pose }, to, duration: reducedMotion ? 0 : duration, ease }
    needsRender = true
  }

  // 鼠标带来的极轻微视差：画面像有纵深，不影响行走
  const sway = { x: 0, y: 0, toX: 0, toY: 0 }
  function stepSway(dt: number) {
    const k = 1 - Math.exp(-dt / 0.5)
    const dx = sway.toX - sway.x
    const dy = sway.toY - sway.y
    if (Math.abs(dx) + Math.abs(dy) < 1e-4) return
    sway.x += dx * k
    sway.y += dy * k
    needsRender = true
  }

  function paint() {
    const cos = Math.cos(pose.angle)
    const sin = Math.sin(pose.angle)
    camera.position.set(pose.radius * cos, pose.y, pose.radius * sin)
    const yaw = pose.yaw + sway.x
    camera.lookAt(
      camera.position.x + Math.cos(yaw) * sin + Math.sin(yaw) * cos,
      camera.position.y + pose.pitch + sway.y,
      camera.position.z - Math.cos(yaw) * cos + Math.sin(yaw) * sin,
    )
    renderer.render(scene, camera)
  }

  function select(art: THREE.Mesh) {
    focused = art
    setHovered(null)
    opts.onHover?.(null)
    opts.onFocusChange?.(art.userData.index)
    glide(focusPose(art, pose.angle), 1000, (t, key) => 1 - (1 - t) ** (key === 'angle' ? 4 : key === 'yaw' ? 2 : 3))
  }

  function leave() {
    if (!focused) return false
    const art = focused
    focused = null
    // 回到正对这件作品的漫步位置
    const { angle } = art.userData as { angle: number }
    targetAngle = Math.round(nearestAngle(angle, pose.angle) / slot) * slot + offset()
    opts.onFocusChange?.(null)
    opts.onHover?.(null)
    glide(walkPose(targetAngle), 1000, (t) => 1 - (1 - t) ** 3)
    return true
  }

  function step(direction: 1 | -1) {
    if (leave()) return
    transition = null
    targetAngle = (Math.round((targetAngle - offset()) / slot) - direction) * slot + offset()
    needsRender = true
  }

  function screenRect(art: THREE.Mesh) {
    const rect = container.getBoundingClientRect()
    const pts = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([x, y]) => art.localToWorld(new THREE.Vector3(x * 0.5, y * 0.5, 0)).project(camera))
    const xs = pts.map((p) => rect.left + ((p.x + 1) * rect.width) / 2)
    const ys = pts.map((p) => rect.top + ((1 - p.y) * rect.height) / 2)
    const left = Math.min(...xs)
    const top = Math.min(...ys)
    return new DOMRect(left, top, Math.max(...xs) - left, Math.max(...ys) - top)
  }

  function openFocused() {
    if (focused) opts.onOpen?.(focused.userData.index, screenRect(focused))
  }

  const caster = new THREE.Raycaster()
  function hit(clientX: number, clientY: number) {
    const rect = container.getBoundingClientRect()
    caster.setFromCamera(
      new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, 1 - ((clientY - rect.top) / rect.height) * 2),
      camera,
    )
    let object: THREE.Object3D | null = caster.intersectObjects(hitTargets, true)[0]?.object ?? null
    while (object && !object.userData.art) object = object.parent
    return (object?.userData.art as THREE.Mesh | undefined) ?? null
  }

  function animate(now: number) {
    if (disposed) return
    const dt = Math.min((now - prior) / 1000, 0.08)
    prior = now
    if (transition) {
      const { start, from, to, duration, ease } = transition
      const t = duration ? Math.min(1, (now - start) / duration) : 1
      for (const key of Object.keys(to) as (keyof Pose)[]) pose[key] = from[key] + (to[key] - from[key]) * ease(t, key)
      if (t >= 1) transition = null
      needsRender = true
    } else if (!focused) {
      // 漫步：所有姿态分量都缓动回走廊上的位置（即使走近动画被中途打断也能平滑回来）
      const goal = walkPose(targetAngle)
      const k = reducedMotion ? 1 : 1 - Math.exp(-dt / 0.38)
      for (const key of Object.keys(goal) as (keyof Pose)[]) {
        const d = goal[key] - pose[key]
        if (Math.abs(d) > 1e-5) {
          pose[key] += d * k
          needsRender = true
        } else pose[key] = goal[key]
      }
    }
    if (hoverT.size) stepHover(dt)
    stepLabels(dt)
    stepSway(dt)
    if (needsRender) {
      paint()
      needsRender = false
    }
    raf = requestAnimationFrame(animate)
  }

  function fit() {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.fov = camera.aspect < 1 ? 56 : 46
    camera.updateProjectionMatrix()
    const pw = Math.max(1, Math.floor(w * glPixelRatio()))
    const ph = Math.max(1, Math.floor(h * glPixelRatio()))
    if (glCanvas.width !== pw || glCanvas.height !== ph) renderer.setSize(pw, ph, false)
    else renderer.setViewport(0, 0, pw, ph)
    if (!transition) pose = focused ? focusPose(focused, pose.angle) : walkPose(pose.angle)
    needsRender = true
  }

  /* ───── 交互 ───── */
  const el = renderer.domElement
  let pointer: null | { id: number; x: number; y: number; angle: number; drag: boolean } = null

  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    if (leave()) return
    transition = null
    const k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? container.clientHeight : 1
    // 触控板横向滑动也能行走
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    targetAngle -= d * k * 0.0016 * (R / ringR)
    needsRender = true
  }
  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: targetAngle, drag: false }
    el.setPointerCapture(e.pointerId)
  }
  let hoverFrame = 0
  const onMove = (e: PointerEvent) => {
    if (!pointer || pointer.id !== e.pointerId) {
      if (e.pointerType !== 'mouse') return
      if (!reducedMotion) {
        sway.toX = (e.clientX / window.innerWidth - 0.5) * 0.035
        sway.toY = (0.5 - e.clientY / window.innerHeight) * 0.02
      }
      cancelAnimationFrame(hoverFrame)
      hoverFrame = requestAnimationFrame(() => {
        const art = hit(e.clientX, e.clientY)
        container.dataset.over = art ? 'art' : ''
        setHovered(art && art !== focused ? art : null)
        opts.onHover?.(art && art === focused ? { x: e.clientX, y: e.clientY } : null)
      })
      return
    }
    const dx = e.clientX - pointer.x
    const dy = e.clientY - pointer.y
    if (!pointer.drag && Math.hypot(dx, dy) <= 6) return
    if (!pointer.drag) {
      pointer.drag = true
      container.dataset.grabbing = 'true'
      if (leave()) pointer.angle = targetAngle
    }
    transition = null
    const k = (small() ? 0.0042 : 0.0022) * (R / ringR)
    targetAngle = pointer.angle + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * k
    needsRender = true
  }
  const onUp = (e: PointerEvent) => {
    if (!pointer || pointer.id !== e.pointerId) return
    const dragged = pointer.drag
    pointer = null
    delete container.dataset.grabbing
    if (dragged) return
    const art = hit(e.clientX, e.clientY)
    if (!art) leave()
    else if (art === focused) openFocused()
    else select(art)
  }
  const onCancel = () => {
    pointer = null
    delete container.dataset.grabbing
  }
  const onLeaveEl = () => {
    container.dataset.over = ''
    setHovered(null)
    opts.onHover?.(null)
  }

  el.addEventListener('wheel', onWheel, { passive: false })
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp)
  el.addEventListener('pointercancel', onCancel)
  el.addEventListener('lostpointercapture', onCancel)
  el.addEventListener('pointerleave', onLeaveEl)
  const ro = new ResizeObserver(fit)
  ro.observe(container)
  fit()

  // 入场：从稍远处缓缓走近
  const entry = walkPose(targetAngle)
  if (!reducedMotion && opts.startAngle === undefined && focusIndex === undefined) {
    pose = { ...entry, angle: entry.angle + 0.16 * (R / ringR), radius: entry.radius - 0.35 }
    glide(entry, 1700, (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)))
  }
  // 先在后台编译着色器、逐张上传贴图，每步之间把主线程让出来，避免首帧一次性卡住页面
  await renderer.compileAsync(scene, camera)
  for (const tex of bakedTextures) {
    renderer.initTexture(tex)
    await yieldToMain()
  }
  paint()
  raf = requestAnimationFrame(animate)
  if (focusIndex !== undefined) {
    // 外墙上第 focusIndex 个画位挂的就是这件展品：直接走近
    const art = artMeshes.find((m) => m.userData.outside && m.userData.index === focusIndex)
    if (art) select(art)
  }

  return {
    step,
    leave,
    openFocused,
    getAngle: () => targetAngle,
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(hoverFrame)
      ro.disconnect()
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onCancel)
      el.removeEventListener('lostpointercapture', onCancel)
      el.removeEventListener('pointerleave', onLeaveEl)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      el.remove()
    },
  }
}
