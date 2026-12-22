/**
 * 演示数据：pnpm seed（内容取自 flyansolutions.com）
 * - 已有案例时自动跳过（不会覆盖站主的真实内容）；加 --force 可强制追加
 * - 设置了 SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD 时顺便创建管理员
 */
import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'
import { generateNKeysBetween } from 'payload/shared'
import sharp from 'sharp'
import {
  renderLandmarkLines,
  renderMascotSheet,
  renderMeanderPattern,
  renderNotebookMock,
  renderQrPlaceholder,
  renderSakuraPattern,
  renderToteMock,
} from './art'

const payload = await getPayload({ config })
const ctx = { disableRevalidate: true }
const force = process.argv.includes('--force')
const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), 'seed-assets')

const existing = await payload.count({ collection: 'works' })
if (existing.totalDocs > 0 && !force) {
  payload.logger.info('已有案例数据，跳过演示数据（如需追加请加 --force）。')
  process.exit(0)
}

/* ---------- Lexical 富文本构造 ---------- */
const t = (text: string, format = 0) => ({ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 })
const block = { direction: 'ltr', format: '', indent: 0, version: 1 }
const p = (...parts: (string | ReturnType<typeof t>)[]) => ({
  type: 'paragraph',
  children: parts.map((c) => (typeof c === 'string' ? t(c) : c)),
  textFormat: 0,
  textStyle: '',
  ...block,
})
const b = (s: string) => t(s, 1)
const h2 = (s: string) => ({ type: 'heading', tag: 'h2', children: [t(s)], ...block })
const quote = (s: string) => ({ type: 'quote', children: [t(s)], ...block })
const ul = (items: string[]) => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((s, i) => ({ type: 'listitem', value: i + 1, children: [t(s)], ...block })),
  ...block,
})
const img = (id: number | string) => ({ type: 'upload', relationTo: 'media', value: id, fields: null, format: '', version: 3 })
const doc = (...children: object[]) => ({ root: { type: 'root', children, ...block } }) as never

/* ---------- 图片 ---------- */
async function media(file: string, alt: string) {
  const buf = await readFile(path.join(assets, file))
  const m = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data: buf, mimetype: file.endsWith('.png') ? 'image/png' : 'image/jpeg', name: file, size: buf.length },
    // 每次新建：Blob 插件会在 req.context 上留下 skipCloudStorage，共用会让后续图片不再上传
    context: { ...ctx },
  })
  return m.id
}

/** 直接上传一段图片数据（裁切图、生成的素材图） */
async function mediaBuf(buf: Buffer, name: string, alt: string) {
  const m = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data: buf, mimetype: name.endsWith('.png') ? 'image/png' : 'image/jpeg', name, size: buf.length },
    // 每次新建：Blob 插件会在 req.context 上留下 skipCloudStorage，共用会让后续图片不再上传
    context: { ...ctx },
  })
  return m.id
}
/** 从演示照片里裁出一件商品 */
async function crop(file: string, left: number, top: number, width: number, height: number, name: string, alt: string) {
  const buf = await sharp(path.join(assets, file)).extract({ left, top, width, height }).jpeg({ quality: 90 }).toBuffer()
  return mediaBuf(buf, name, alt)
}

payload.logger.info('上传图片…')
const imgSuda = await media('suda-kit.jpg', '苏大风物打卡精装小方本整套展示')
const imgSakura = await media('hero-suda-cherry.jpg', '樱花树下的中科大樱花季亚克力周边')
const imgChery = await media('chery-gift.jpg', '奇瑞股份定制礼盒整体套装')
const imgTech = await media('tech-kit.jpg', '晶合四季文创冰箱贴礼盒')
const imgBookstore = await media('bookstore-area.jpg', '新华书店文创零售区')
const imgShowroom = await media('showroom-products.jpg', '飞然产品展厅的选品陈列')
const imgBusiness = await media('business-gift.jpg', '商务礼品套装')
const imgWall = await media('display-wall.jpg', '飞然文创产品展示墙')
const imgTable = await media('supplier-table.jpg', '文创供应链样品桌')
const logo = await media('feiran-logo.png', '飞然标志')
const qrBuf = await renderQrPlaceholder()
const qr = (
  await payload.create({
    collection: 'media',
    data: { alt: '咨询二维码（示例，请在后台替换）' },
    file: { data: qrBuf, mimetype: 'image/png', name: 'qr-placeholder.png', size: qrBuf.length },
    context: { ...ctx },
  })
).id

const day = (d: number) => new Date(Date.now() - d * 86400000).toISOString()
const process5 = p('项目流程：', b('策划'), ' → ', b('设计'), ' → ', b('打样'), ' → ', b('生产'), ' → ', b('交付'), '，由一个团队全程负责。')

/* ---------- 案例：默认按发布日期从新到旧排列，后台可用「手动排序」干预 ---------- */
payload.logger.info('创建案例…')
const works = [
  {
    title: '苏大风物打卡精装小方本', slug: 'suda-notebook', client: '苏州大学', category: 'campus',
    tagline: '把校园风物转译为日常书写用品，形成可收藏、可传播的校园记忆。',
    images: [imgSuda],
    moreSpecs: '产品：精装小方本 · 校园风物插画',
    frame: 'oak',
    description: doc(p('苏州大学希望把校园里最常被拍下的风景，变成学生每天会用到的东西。我们以全景手绘插画串起钟楼、林荫道和湖面，做成一本能放进书包的精装小方本。'), p('封面烫金校徽，内页按课堂笔记与手账两种用法排版，配套书签与外盒一起交付。'), process5),
  },
  {
    title: '中科大樱花季系列', slug: 'ustc-sakura', client: '中国科学技术大学', category: 'campus',
    tagline: '围绕樱花季节点开发徽章、明信片和场景周边，让限定内容延长传播周期。',
    images: [imgSakura],
    moreSpecs: '产品：徽章 · 明信片 · 场景周边',
    frame: 'red',
    description: doc(p('樱花季是中科大校园里最热闹的两周。我们把花期拆成「初开、盛放、落樱」三个节点，分批上新徽章、明信片和拍照道具，让限定内容在整个春天持续被讨论。'), p('徽章采用透明亚克力叠印，举起来就能和真实的樱花合影。'), process5),
  },
  {
    title: '奇瑞股份定制礼盒', slug: 'chery-gift-box', client: '奇瑞股份', category: 'brand',
    tagline: '将企业品牌资产、商务礼赠场景与实用产品组合成更完整的交付方案。',
    images: [imgChery],
    frame: 'gold',
    description: doc(p('奇瑞的商务礼赠需要同时照顾海外客户、经销商和内部员工三类人群。我们以品牌红和车身线条为视觉主线，做了一套可以按场景替换内容物的礼盒。'), p('外盒统一、内托可换，同一套包装覆盖拜访、年会与展会三个场景，采购只需要下一次单。'), process5),
  },
  {
    title: '晶合股份科技礼品', slug: 'nexchip-tech-gift', client: '晶合股份', category: 'brand',
    tagline: '以科技感视觉和办公场景为核心，打造适合会议、拜访与员工关怀的组合。',
    images: [imgTech],
    frame: 'float',
    description: doc(p('晶合集成的员工关怀礼品，需要既有科技公司的气质，又能放在办公桌上天天用。我们把园区四季的风景做成金属冰箱贴，用晶圆蓝做礼盒底色。'), p('礼盒内附一张园区手绘地图，新员工入职时也可以单独使用。'), process5),
  },
  {
    title: '新华书店文化衍生品', slug: 'xinhua-bookstore', client: '合肥市新华书店', category: 'culture',
    tagline: '围绕书店空间、阅读活动和城市文化，构建可陈列、可零售的产品系列。',
    images: [imgBookstore],
    frame: 'walnut',
    description: doc(p('合肥市新华书店希望文创区不只是收银台旁的小货架。我们从阅读活动和城市记忆出发，规划了书签、帆布袋、笔记本三条产品线，并设计了配套的陈列道具。'), p('产品按季度更新，陈列方案可以直接复制到其他门店。'), process5),
  },
  {
    title: '产品展厅选品体系', slug: 'showroom-selection', client: '飞然展厅', category: 'culture',
    tagline: '通过真实样品墙和组合展示，让客户在沟通初期就能判断材质、工艺和预算。',
    images: [imgShowroom, imgTable],
    frame: 'canvas',
    description: doc(
      p('展厅陈列高校文创、企业商务、IP 衍生品、节日礼盒等品类。客户可以现场判断手感、工艺、包装结构与预算区间，再进入方案深化。'),
    ),
  },
  {
    title: '商务礼品套装', slug: 'business-gift-set', client: '企业客户', category: 'brand',
    tagline: '适合客户拜访、企业年会、员工福利、展会活动和品牌周边定制。',
    images: [imgBusiness],
    frame: 'black',
    description: doc(p('为年会、客户拜访和展会准备的一套标准化商务礼品：剃须礼盒、保温杯与皮革笔记本，可以按预算组合成三个档位。'), p('全部单品都可以加印企业标识，30 套起即可定制。'), process5),
  },
  {
    title: '文创产品展示墙', slug: 'sample-wall', client: '飞然展厅', category: 'culture',
    tagline: '高校文创、企业商务、IP 衍生品与节日礼盒，在一面墙上看清品类与工艺。',
    images: [imgWall, imgShowroom],
    frame: 'glass',
    description: doc(p('展厅里有一整面样品墙，按高校文创、企业商务、IP 衍生品、节日礼盒分区陈列。'), p('客户第一次来访时，可以直接拿起样品对比材质与工艺，方案沟通从「想象」变成「挑选」。')),
  },
]
/** 按数组顺序写入后台的拖动顺序（新建的内容默认排到最前，所以要统一排一次） */
async function createInOrder(collection: 'works' | 'services' | 'case-sets' | 'products' | 'materials', list: object[]) {
  const ids: (number | string)[] = []
  for (const data of list) ids.push((await payload.create({ collection, data: data as never, context: ctx })).id)
  const keys = generateNKeysBetween(null, null, ids.length)
  for (const [i, id] of ids.entries()) {
    await payload.update({ collection, id, data: { _order: keys[i] } as never, context: ctx })
  }
  return ids
}

const workIds = await createInOrder('works', works)

/* ---------- 服务 ---------- */
payload.logger.info('创建服务…')
const services = [
  {
    title: '专项策划', icon: 'spark', summary: '场景先行：先想清楚在什么时候、送给谁、讲什么故事。',
    description: '围绕毕业季、开学季、樱花季、端午、中秋、校庆、司庆和主题大会，提炼文化主题与产品组合。',
    points: ['毕业季 · 开学季 · 樱花季', '端午 · 中秋等节庆', '校庆 · 司庆 · 主题大会'],
  },
  {
    title: '多元化设计', icon: 'brush', summary: '风格成系：让视觉能持续延展到真实产品。',
    description: '覆盖线条风格、全景手绘、色块组合与在地文化表达，让视觉能持续延展到真实产品。',
    points: ['线条风格', '全景手绘', '色块组合', '在地文化表达'],
  },
  {
    title: '供应链落地', icon: 'package', summary: '自营 + 联营：兼顾成本、工艺与品控。',
    description: '联动本册、礼盒、杯壶、文具、金属工艺、帆布包、箱包、服装等成熟工厂，兼顾成本、工艺与品控。',
    points: ['本册 · 礼盒 · 杯壶 · 文具', '金属工艺 · 帆布包 · 箱包 · 服装', '打样量产全程品控'],
  },
  {
    title: '数字化服务', icon: 'handshake', summary: '项目透明：进度、风险和下一步，一目了然。',
    description: '从需求、方案、打样、量产到物流售后建立统一节奏，让企业采购和活动负责人更容易掌握进度。',
    points: ['专属项目经理', '每周同步进度', '多轮审核确认'],
  },
]
await createInOrder('services', services)

/* ---------- 案例集 ---------- */
payload.logger.info('创建案例集…')
const caseSets = [
  {
    title: '高校文创合集', slug: 'campus-collection', frame: 'black',
    tagline: '把校园风物、节点活动与校友情感，做成可收藏、可传播的校园记忆。',
    works: [workIds[0], workIds[1]],
    description: doc(
      p('围绕开学季、毕业季、樱花季和校庆，为高校提炼文化主题，开发本册、徽章、明信片、场景周边等系列产品。'),
      p('从校园插画、IP 形象到礼盒包装，一套视觉延展到多个品类，让学校的文化内容持续被使用和传播。'),
    ),
  },
  {
    title: '企业礼品合集', slug: 'brand-collection', frame: 'navy',
    tagline: '品牌资产、商务礼赠场景与实用产品的组合方案。',
    works: [workIds[2], workIds[3], workIds[6]],
    description: doc(
      p('面向客户拜访、企业年会、员工关怀和展会活动，把企业视觉融入实用的商务礼品。'),
      p('从预算拆解、选品、打样到分批交付，一个项目经理全程跟进。'),
    ),
  },
  {
    title: '文化空间合集', slug: 'culture-collection', frame: 'ebony',
    tagline: '书店、展厅和城市文化空间里，可陈列、可零售的产品系列。',
    works: [workIds[4], workIds[5], workIds[7]],
    description: doc(p('围绕空间、阅读活动和城市文化构建产品系列，用真实陈列缩短客户的决策距离。')),
  },
]
const setIds = await createInOrder('case-sets', caseSets)

/* ---------- 商品（图片从演示照片中裁切） ---------- */
payload.logger.info('创建商品…')
const pNotebook = await crop('suda-kit.jpg', 560, 30, 550, 400, 'product-notebook.jpg', '校园风物精装笔记本')
const pGiftBox = await crop('suda-kit.jpg', 10, 420, 550, 340, 'product-stationery-box.jpg', '风物文具礼盒：笔记本、书签与保温杯')
const pStamp = await crop('tech-kit.jpg', 360, 115, 225, 230, 'product-stamp-magnet.jpg', '邮票造型金属冰箱贴')
const pTote = await crop('chery-gift.jpg', 330, 60, 270, 340, 'product-tote.jpg', '品牌定制帆布托特包')
const products = [
  {
    title: '校园风物精装笔记本', slug: 'campus-notebook', frame: 'shadowbox', price: '¥68',
    tagline: '全景手绘封面，烫金校徽，精装锁线，可平摊书写。',
    images: [pNotebook, imgSuda],
    material: '特种纸封面 · 80g 道林纸内页', size: 'A5（148 × 210 mm）', craft: '烫金 · 锁线精装',
    moreSpecs: '起订量：现货 1 本起；定制 200 本起',
    description: doc(p('封面取自校园全景手绘插画，内页为点阵与横线混排，适合课堂笔记与手账。'), p('可替换为贵校的插画与校徽，200 本起定制。')),
  },
  {
    title: '樱花季亚克力冰箱贴', slug: 'sakura-acrylic-magnet', frame: 'acrylic', price: '¥39',
    tagline: '透明亚克力叠印樱花与校园建筑，举起来就是一张樱花季照片。',
    images: [imgSakura],
    material: '亚克力 · 强力磁铁', size: '70 × 70 mm', craft: 'UV 彩印 · 双层叠印',
    description: doc(p('樱花季限定款，透明部分在不同背景下呈现不同的效果。')),
  },
  {
    title: '城市四季文创冰箱贴礼盒', slug: 'four-seasons-magnet-box', frame: 'linen', price: '¥168',
    tagline: '春樱、夏荷、秋枫、冬雪，四枚金属冰箱贴装进一个礼盒。',
    images: [imgTech, pStamp],
    material: '锌合金 · 滴胶', size: '礼盒 260 × 200 mm', craft: '压铸 · 电镀 · 滴胶上色',
    moreSpecs: '内含：冰箱贴 4 枚 + Logo 造型冰箱贴 1 枚',
    description: doc(p('以企业园区四季景色为题材的冰箱贴礼盒，适合员工关怀和来访伴手礼。')),
  },
  {
    title: '品牌定制帆布托特包', slug: 'brand-tote', frame: 'clip', price: '¥59 起',
    tagline: '撞色帆布拼接，丝印品牌图形，日常通勤也拿得出手。',
    images: [pTote, imgChery],
    material: '12 安帆布 · 牛皮纸拼接', size: '38 × 32 × 10 cm', craft: '丝网印刷',
    moreSpecs: '起订量：100 个起',
    description: doc(p('可按品牌色调整拼接配色，内侧可加印品牌标语。')),
  },
  {
    title: '风物文具礼盒', slug: 'stationery-gift-box', frame: 'walnut', price: '¥228',
    tagline: '笔记本、金属书签与保温杯，一套带着校园记忆的书桌礼物。',
    images: [pGiftBox, imgSuda],
    material: '礼盒：灰板 + 特种纸', size: '320 × 240 × 60 mm', craft: '烫金 · 磁吸翻盖',
    moreSpecs: '内含：精装笔记本 · 金属书签 · 保温杯',
    description: doc(p('适合毕业季、校庆和来访接待，可整套定制或替换其中单品。')),
  },
  {
    title: '高端商务剃须礼盒', slug: 'business-shaver-box', frame: 'champagne', price: '¥398',
    tagline: '黑色磁吸礼盒、烫金品牌名，给重要客户的一份体面礼物。',
    images: [imgBusiness],
    material: '礼盒：特种黑卡', size: '230 × 170 × 50 mm', craft: '烫金 · EVA 内托',
    description: doc(p('经典商务款，可替换为企业品牌标识，30 套起定制。')),
  },
]
const productIds = await createInOrder('products', products)

/* ---------- 定制素材（图案为程序生成的演示图，上线时替换为真实素材） ---------- */
payload.logger.info('创建定制素材…')
const sakuraBuf = await renderSakuraPattern()
const mCampus = await crop('suda-kit.jpg', 570, 420, 540, 340, 'material-campus.jpg', '校园全景手绘插画')
const mSakura = await mediaBuf(sakuraBuf, 'material-sakura.jpg', '樱花纹样')
const mSakuraMock = await mediaBuf(await renderNotebookMock(sakuraBuf), 'material-sakura-notebook.jpg', '樱花纹样做成的笔记本封面')
const meanderBuf = await renderMeanderPattern()
const mMeander = await mediaBuf(meanderBuf, 'material-meander.jpg', '回纹边饰纹样')
const mMeanderMock = await mediaBuf(await renderNotebookMock(meanderBuf), 'material-meander-notebook.jpg', '回纹做成的笔记本封面')
const mMascot = await mediaBuf(await renderMascotSheet(), 'material-mascot.jpg', 'IP 形象「然然」设定稿')
const mMascotTote = await mediaBuf(await renderToteMock(), 'material-mascot-tote.jpg', '「然然」印在帆布袋上')
const mLandmark = await mediaBuf(await renderLandmarkLines(), 'material-landmark.jpg', '合肥城市地标线稿')
const mStamp = await crop('tech-kit.jpg', 100, 120, 270, 250, 'material-seasons.jpg', '四季邮票插画')
const materials = [
  {
    title: '校园全景手绘插画', slug: 'campus-panorama', frame: 'scroll', kind: 'illustration',
    tagline: '国潮配色的校园全景，建筑、花木与飞鸟组成一张可以延展的长卷。',
    images: [mCampus, pNotebook],
    applications: ['笔记本', '明信片', '帆布袋', '礼盒包装'],
    relatedWorks: [workIds[0]],
    description: doc(p('可以按贵校的建筑和标志性景观重新绘制，一套插画可拆分成封面、明信片、包装等多个画面。')),
  },
  {
    title: '樱花纹样', slug: 'sakura-pattern', frame: 'pin', kind: 'pattern',
    tagline: '错落的五瓣樱花与飘落的花瓣，四方连续，可以无缝铺满任意尺寸。',
    images: [mSakuraMock, mSakura],
    applications: ['笔记本', '丝巾', '包装纸', '徽章'],
    relatedWorks: [workIds[1]],
    description: doc(p('四方连续纹样，适合大面积铺底；配色可按品牌色调整。')),
  },
  {
    title: 'IP 形象「然然」', slug: 'ip-ranran', frame: 'polaroid', kind: 'ip',
    tagline: '一颗从山后升起的小太阳，取自飞然标志，适合做系列周边。',
    images: [mMascot, mMascotTote],
    applications: ['徽章', '毛绒挂件', '帆布袋', '贴纸'],
    description: doc(p('包含主形象与三个表情，可以按活动主题延展动作和服装。'), p('IP 形象也可以为你的品牌或学校全新创作。')),
  },
  {
    title: '回纹边饰', slug: 'meander-border', frame: 'tape', kind: 'pattern',
    tagline: '传统器物上的连续回纹，用在礼盒和请柬上，稳重又有年节气氛。',
    images: [mMeanderMock, mMeander],
    applications: ['礼盒包装', '请柬', '书签'],
    relatedWorks: [workIds[2]],
    description: doc(p('线条粗细与间距可调，适合做边框、腰封和烫金图形。')),
  },
  {
    title: '合肥城市地标线稿', slug: 'hefei-landmarks', frame: 'scroll', kind: 'landmark',
    tagline: '楼阁、电视塔、拱桥与水面，用一支细线勾出城市轮廓。',
    images: [mLandmark],
    applications: ['明信片', '冰箱贴', '马克杯', '文件夹'],
    relatedWorks: [workIds[4]],
    description: doc(p('线稿适合单色印刷和激光雕刻，成本低、效果干净。')),
  },
  {
    title: '四季邮票插画', slug: 'four-seasons-stamps', frame: 'silver', kind: 'illustration',
    tagline: '把园区四季画进邮票的齿孔边框里，适合做成系列冰箱贴与贴纸。',
    images: [mStamp, imgTech],
    applications: ['冰箱贴', '贴纸', '明信片'],
    relatedWorks: [workIds[3]],
    description: doc(p('四季为一组，也可以按节气扩展到 24 张。')),
  },
]
const materialIds = await createInOrder('materials', materials)

/* ---------- 文章（由官网内容整理） ---------- */
payload.logger.info('创建文章…')
await payload.create({
  collection: 'posts',
  data: {
    title: '从策划到交付，一个团队全程负责', slug: 'from-idea-to-delivery', publishedAt: day(4), coverImage: imgTable,
    excerpt: '策划、设计、打样、生产、交付五个环节，每一步做什么、交付什么，写清楚了项目才走得稳。',
    relatedWorks: [workIds[2], workIds[3]],
    content: doc(
      p('飞然以「专项策划 + 多元创意设计 + 全自控供应链品控 + 全生命周期顾问服务」形成闭环能力，解决行业中', b('设计与落地脱节、创意与品控失衡'), '的问题。'),
      h2('01 策划'),
      p('品牌洞察、场景定义、礼赠策略与预算拆解。'),
      h2('02 设计'),
      p('视觉设计、产品设计、包装设计与系列化延展。'),
      img(imgChery),
      h2('03 打样'),
      p('实物打样、工艺确认、材质校准与成本复核。'),
      h2('04 生产'),
      p('批量生产、过程抽检、节点汇报与质量管理。'),
      h2('05 交付'),
      p('物流配送、分批到货、售后响应与复盘迭代。'),
      quote('把下一次活动、礼赠或 IP 更新做成可沉淀的内容资产。'),
    ),
  } as never,
  context: ctx,
})
await payload.create({
  collection: 'posts',
  data: {
    title: '交付即品控：每个环节都有标准', slug: 'delivery-standard', publishedAt: day(18), coverImage: imgWall,
    excerpt: '专属项目经理、周报机制、多轮审核、长期主义运营——四条标准，让采购和活动节点更可控。',
    relatedWorks: [workIds[0], workIds[1]],
    content: doc(
      h2('专属项目经理'),
      p('每个项目设置统一沟通窗口，减少多方传递造成的信息损耗。'),
      h2('周报机制'),
      p('按周同步进度、风险和下一步计划，让采购和活动节点更可控。'),
      h2('多轮审核'),
      p('设计方案、样品、工艺和量产节点逐级确认，确保最终结果一致。'),
      h2('长期主义运营'),
      p('围绕节日限定、季节限定和新品迭代，让 IP 与品牌内容保持活力。'),
      ul(['工作日 24 小时内响应', '服务高校与企业客户 100+', '覆盖产品品类 50+']),
    ),
  } as never,
  context: ctx,
})
await payload.create({
  collection: 'posts',
  data: {
    title: '用真实样品缩短决策距离', slug: 'showroom', publishedAt: day(41), coverImage: imgShowroom,
    excerpt: '展厅里陈列着高校文创、企业商务、IP 衍生品和节日礼盒。摸得到、看得清，方案沟通就快得多。',
    relatedWorks: [workIds[5], workIds[7]],
    content: doc(
      p('展厅陈列高校文创、企业商务、IP 衍生品、节日礼盒等品类。客户可以现场判断手感、工艺、包装结构与预算区间，再进入方案深化。'),
      img(imgTable),
      h2('我们服务过的客户'),
      p(b('政企与公共文化客户'), '：安徽交控、皖新传媒、合肥市新华书店、安徽省图书馆。'),
      p(b('企业品牌客户'), '：奇瑞汽车、江淮汽车、联宝科技、晶合集成。'),
      p(b('高校文创客户'), '：中国科学技术大学、武汉大学、新疆大学、中南大学。'),
    ),
  } as never,
  context: ctx,
})
await payload.create({
  collection: 'posts',
  data: {
    title: '年度节庆礼盒规划（草稿）', slug: 'festival-plan-draft', visible: false,
    excerpt: '这是一篇草稿，前台不会显示。',
    content: doc(p('还没写完。')),
  } as never,
  context: ctx,
})

/* ---------- 站点设置 ---------- */
await payload.updateGlobal({
  slug: 'site-settings',
  data: {
    brandName: '飞然',
    brandNameEn: 'FEIRAN',
    logo,
    tagline: '以文造物，\n为域赋新。',
    heroImage: imgWall,
    // 首页展厅：四种展品穿插排列
    galleryItems: [
      { item: { relationTo: 'case-sets', value: setIds[0] } },
      // 展厅里可以单独换边框，不影响内容本身
      { item: { relationTo: 'works', value: workIds[0] }, frame: 'oakfloat' },
      { item: { relationTo: 'products', value: productIds[0] } },
      { item: { relationTo: 'materials', value: materialIds[1] } },
      { item: { relationTo: 'works', value: workIds[2] } },
      { item: { relationTo: 'products', value: productIds[3] } },
      { item: { relationTo: 'case-sets', value: setIds[1] } },
      { item: { relationTo: 'materials', value: materialIds[2] } },
      { item: { relationTo: 'works', value: workIds[1] } },
      { item: { relationTo: 'products', value: productIds[1] } },
      { item: { relationTo: 'products', value: productIds[2] } },
      { item: { relationTo: 'materials', value: materialIds[4] } },
      { item: { relationTo: 'works', value: workIds[4] }, frame: 'museum' },
      { item: { relationTo: 'products', value: productIds[5] } },
      { item: { relationTo: 'case-sets', value: setIds[2] } },
    ],
    galleryKicker: '以文造物 · 为域赋新',
    galleryTitle: '让产品成为故事的载体',
    galleryTitleEn: 'The Gallery',
    galleryIntro: '安徽首家全链路礼品定制解决方案服务商。政企礼品、高校文创、企业文化 IP，从策划到交付一站完成。',
    storyTitle: '不止于定制产品，更是把文化内容做成可交付的品牌资产。',
    storyBody:
      '合肥飞然信息科技有限公司，安徽首家全链路礼品定制解决方案服务商，为政企礼品、高校文创、企业文化 IP、在地文旅与公益 IP 提供从策划到交付的一站式文创服务。\n\n飞然以「专项策划 + 多元创意设计 + 全自控供应链品控 + 全生命周期顾问服务」形成闭环能力，解决行业中设计与落地脱节、创意与品控失衡的问题。\n\n服务覆盖安徽交控、皖新传媒、奇瑞汽车、江淮汽车、联宝科技、晶合集成等知名企业，以及中国科学技术大学、武汉大学、新疆大学、中南大学等高校客户。',
    storyImage: imgTable,
    weidianQrCode: qr,
    weidianUrl: '',
    weidianHint: '微信扫码，咨询定制方案',
    phone: '153 9507 0871（徐健）',
    location: '合肥市瑶海区和平路与郎溪路交口 互联宝地徽园 B3 栋 110 室',
    socialLinks: [{ platform: '官网', handle: 'flyansolutions.com', url: 'https://www.flyansolutions.com/' }],
    contactNote: '从初步需求到正式方案，飞然可以先协助梳理预算、场景、人群和交付周期。企业文创、商务礼品、高校文创、节庆礼盒定制，欢迎留言咨询。',
    seoDescription: '合肥飞然信息科技有限公司，安徽首家全链路礼品定制解决方案服务商，提供文创 IP、商务礼品、高校文创、节庆礼盒与项目交付服务。',
  } as never,
  context: ctx,
})

/* ---------- 可选：管理员 ---------- */
const email = process.env.SEED_ADMIN_EMAIL
const password = process.env.SEED_ADMIN_PASSWORD
if (email && password) {
  const users = await payload.count({ collection: 'users' })
  if (users.totalDocs === 0) {
    await payload.create({ collection: 'users', data: { email, password, name: '站主' } })
    payload.logger.info(`已创建管理员 ${email}`)
  }
}

payload.logger.info('演示数据已就绪。')
process.exit(0)
