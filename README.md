# 飞然 FEIRAN · 文创礼品品牌站

Next.js 16（App Router）+ Payload CMS 3 + Neon Postgres + Vercel Blob + Tailwind CSS 4。
前台与管理后台在同一个项目里，一起部署到 Vercel。

| 地址 | 说明 |
| --- | --- |
| `/` | **首页 3D 展厅**：环形走廊里挂着案例、案例集、商品、定制素材，滚动 / 拖动 / ← → 键行走，点展品走近，再点进入详情。`/?case=slug` 直接走到某个案例面前 |
| `/works` | 顶部导航「案例」：和首页是**同一个展厅**（同样的展品、同样的样式）。全部案例在 `/works/list` |
| `/works/list`、`/works/[slug]` | 案例列表（顶部是案例集；点案例直接进入详情；标题下「展厅 / 列表」可切换）/ 案例详情（左上的返回跟着来路走，见下） |
| `/collections/[slug]` | 案例集详情 |
| `/products`、`/materials` | 产品：商品 / 定制素材两个标签页，各有详情页 |
| `/services` | 服务 |
| `/journal`、`/journal/[slug]` | 文章列表 / 详情 |
| `/about` | 关于：品牌主图、品牌故事、服务、文章、微店 |
| `/contact` | 联系方式、微店二维码、留言表单 |
| **`/admin`** | **管理后台（需登录）** |

---

## 给站主：三件最常做的事

**更换微店二维码**：登录 `你的域名/admin` → 左侧「站点设置」→「联系与微店」→ 点「微店二维码」旁的 × 移除旧图，再上传新图 → 右上角「保存」。网站几秒内同步更新。

**商品的购买链接 / 二维码**：「商品」→ 打开一件商品 →「购买链接」粘贴商品网址（可以直接贴整段分享文字），保存后商品页会自动生成二维码。已有现成二维码图片时，传到旁边的「商品二维码」，会优先显示。两项都留空就显示店铺二维码。

**调整内容顺序**：打开「案例」（或商品、定制素材、案例集、服务）列表，按住每行最左侧的把手上下拖动，松手即保存，网站上的顺序与列表一致。新添加的内容自动排在最前面。

**布置首页展厅**：首页仪表板点「布置首页展厅」（即「站点设置 → 首页展厅 → 展厅展品」）→「添加展品」，从案例 / 案例集 / 商品 / 定制素材里选，每行前面有类型色标；拖动左侧把手调整顺序 → 保存。

**选边框**：共 23 种，分四组——木框与卡纸（黑 / 白细框、博物馆宽卡纸、原木、胡桃木、黑檀宽框、黛蓝、朱红漆框）、金属框（银色铝框、香槟金细框、金色古典框）、无卡纸 · 现代（黑色 / 原木浮框、无框画布、亚麻裱板、亚克力、玻璃夹框）、纸品与展示（纸张胶带、图钉海报、拍立得、木夹海报、原木展示盒、立轴装裱）。小样直接用这件内容的封面预览。有两处可以选：
- 内容自己的编辑页 →「展厅边框」：这件内容默认怎么挂。
- 「展厅展品」里展开某一行 →「在展厅里用的边框」：只改首页展厅里这一处的挂法，默认「跟随内容设置」。单独换过边框的行，标题后面会显示边框名。

**发文章**：后台「文章」→「创建新条目」→ 写好后点右上角「保存」。还没写完的，先把右侧「在网站上显示」关掉再保存，就是草稿；写完打开再保存即可发布。文章按发布日期从新到旧排列（第一次显示时自动填写，可手动改）。正文支持 Markdown 快捷输入：行首输入 `## ` 变标题、`- ` 变列表、`> ` 变引用。

> 所有内容只有一个「保存」按钮。想临时下架某条内容，关掉右侧「在网站上显示」→ 保存即可，不用删除；在首页展厅里挂着的也会自动跳过。
>
> 编辑页按「基本信息 / 规格 / 展厅边框」分成几个标签页，常用的都在第一页；「网址」留空会自动生成，一般不用管。

---

## 本地开发

```bash
# 1. 本地数据库（也可以直接用 Neon 的连接串）
docker run -d --name gallery-postgres -e POSTGRES_USER=gallery -e POSTGRES_PASSWORD=gallery \
  -e POSTGRES_DB=gallery -p 127.0.0.1:54329:5432 postgres:17-alpine

# 2. 环境变量
cp .env.example .env   # 填 DATABASE_URL、PAYLOAD_SECRET（openssl rand -hex 32）

# 3. 安装并启动
pnpm install
pnpm dev               # http://localhost:3000 ，后台 http://localhost:3000/admin

# 4.（可选）导入演示数据（内容取自飞然官网）：8 个案例、4 项服务、3 篇文章 + 1 篇草稿
pnpm seed
```

本地未设置 `BLOB_READ_WRITE_TOKEN` 时，上传的图片保存在 `./media`。

## 部署到 Vercel

1. 把代码推到 GitHub，在 Vercel 中 **Import Project**。
2. 项目 → **Storage**：
   - 新建 **Neon (Postgres)**，区域选 **Singapore**（与 `vercel.json` 中的 `sin1` 函数区域一致）。会自动注入 `DATABASE_URL`。
   - 新建 **Blob** store，会自动注入 `BLOB_READ_WRITE_TOKEN`。
3. 项目 → **Settings → Environment Variables** 添加：
   - `PAYLOAD_SECRET`：`openssl rand -hex 32` 生成的随机串
   - `NEXT_PUBLIC_SERVER_URL`：正式域名，如 `https://www.example.com`
4. Deploy。构建命令已在 `vercel.json` 中设为 `pnpm vercel-build`，即先执行数据库迁移 `payload migrate`，再 `next build`。
5. **Settings → Domains** 绑定自定义域名，Vercel 自动签发 HTTPS 证书。

### 初始化管理员

部署完成后访问 `https://你的域名/admin`。数据库里还没有用户时，会出现「创建第一个用户」页面，填写邮箱和密码即可，这就是站主账号。此后后台只能登录访问，新管理员只能由已登录的管理员在「管理员」里添加。

（也可以在执行 `pnpm seed` 前设置 `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` 来预先创建。）

如需把演示数据导入线上库：本地把 `.env` 的 `DATABASE_URL`、`BLOB_READ_WRITE_TOKEN` 换成线上值后执行 `pnpm seed`。

### 修改数据结构之后

改了 `src/collections` 或 `src/globals` 的字段后：

```bash
pnpm generate:types              # 更新 TS 类型
pnpm migrate:create 描述名         # 生成迁移文件，提交到 git
```

下次部署时迁移会自动执行。

新增展厅边框时，要同时改 `src/lib/frames.ts`（列表）、`src/components/gallery/scene.ts`（3D 造型）、`globals.css` 的 `.flat-frame-*`（平面展墙）和 `custom.scss` 的 `.fp-*`（后台小样）；边框是下拉选项，加了新值也需要按上面生成一次迁移。

---

## 实现说明

- **排序**：案例、案例集、商品、定制素材、服务开启 Payload 的 `orderable`（隐藏字段 `_order`，分数索引），后台列表可直接拖动排序，前台统一按 `_order` 读取。`src/lib/ordering.ts` 的 `putNewOnTop` 钩子让新建内容的键排在当前第一条之前，所以“默认按时间（新的在前）+ 可手动拖动干预”。文章按 `publishedAt` 倒序。
- **显示状态**：不再使用 Payload 草稿/版本（对非技术用户按钮太多），统一改为一个 `visible` 勾选框「在网站上显示」。前台查询加了 `visible = true` 条件，访客权限（`authenticatedOrVisible`）也只放行可见内容，隐藏内容不会从公开 API 泄露。
- **后台品牌**：登录页和左上角使用站点设置里的 Logo / 品牌名（未设置时用 `public/brand/feiran-logo.png`），不再出现 Payload 标识；仪表板顶部是“添加案例 / 添加商品 / 布置首页展厅 / 查看留言”四个快捷入口（`src/components/admin/`），样式在 `src/app/(payload)/custom.scss`。
- **即时生效**：页面是静态生成的（访问快、Lighthouse 友好），内容保存后由 `afterChange` / `afterDelete` 钩子调用 `revalidatePath` 刷新，无需重新部署。
- **图片**：上传时生成 20px 模糊占位图（`blurDataURL`）；前台用 `next/image` 输出 AVIF/WebP 响应式尺寸并懒加载；所有图片容器预设宽高比，避免布局抖动。线上图片走浏览器直传 Vercel Blob（`clientUploads`），绕过函数 4.5MB 的请求体限制。
- **删除保护**：正在使用的图片不能删除（`src/hooks/mediaInUse.ts`，会提示用在哪里）；删掉已挂在展厅的内容，展厅里那一行会自动去掉；唯一的管理员不能删除。
- **网址不重复**：同名或重复复制的内容，网址自动加 `-2`、`-3`（`src/lib/slug.ts`）。
- **引用安全**：文章「相关作品」中被删除或下架的作品会自动隐藏，不影响文章。
- **正文格式**：文章与作品介绍使用 Payload 的 Lexical 编辑器。它支持 Markdown 快捷输入，同时是所见即所得，非技术用户也能直接编辑和插图。
- **首页 3D 展厅**：three.js 环形走廊（`src/components/gallery/scene.ts`），只在首页按需加载。整体是明亮的白盒子展厅：暖白墙、浅橡木地板、古铜色标语；灯光、光池、天花灯槽都“烘焙”在画布贴图里（不做实时光照）；大屏有地面倒影，手机关闭倒影和多重采样。场景分步构建，着色器异步编译、贴图逐张上传，静止时不重绘。案例贴图走 Next 图片优化（手机 828px / 大屏 1080px），第一张图在 HTML 里预加载。案例少时在环上循环挂出，多时自动加大圆环。从详情页返回时回到离开时的位置。
- **3D 降级**：页面先创建 WebGL 上下文（`src/components/gallery/env.ts`，带 `failIfMajorPerformanceCaveat`）再决定加载 three.js。不支持 WebGL 或只有软件渲染（没有 GPU 加速）的设备直接显示可横向滑动的展墙，连 three.js 都不下载，不会出现“3D 不可用”的提示；页面里另有给读屏软件和搜索引擎的案例链接清单。
- **中文字体**：标题用思源宋体（Noto Serif SC Medium，OFL 授权，`fonts/`）。渲染页面时只抽取当页标题用到的字，生成约 8–10KB 的子集内联进 HTML（`src/lib/brandFont.tsx`），代替按切片下载的 0.5–1MB。
- **详情页的返回**（`src/components/NavOrigin.tsx`）：在本标签页里记住每个详情页是从哪儿点进来的。从展厅进来显示「返回展厅」，回去后直接站在刚才那件展品面前（`?focus=` 参数，读取后自动从网址去掉）；从列表进来显示「返回案例列表 / 商品列表 / …」，回到原来的滚动位置；案例集 → 案例时显示「返回案例集」；详情页之间横向跳转（更多案例）不改变来路；直接打开详情页时显示默认的「全部…」。从展厅进来的案例详情不再重复显示「在展厅中查看」。
- **动效**：滚动进入动画使用 CSS 滚动时间线（`animation-timeline: view()`），不支持的浏览器直接显示内容。页面切换用浏览器 View Transitions（React `<ViewTransition>`，`src/components/PageTransition.tsx`）：旧页快速淡出、新页轻轻上浮，页眉保持不动；首次加载和浏览器前进/后退不做动画，不影响首屏。点开商品 / 素材 / 案例集卡片或首页展厅里的展品时，图片会平滑移到详情页首图的位置（`src/components/ArtMorph.tsx`：链接加 `data-art`、图片加 `data-art-src`，详情页首图加 `data-art-target`）。另有 3D 加载提示、看大图淡入、表单提交中 / 成功反馈、页眉滚动阴影等细节。全部尊重系统的「减少动态效果」设置。

## 验收与性能（本地生产构建实测）

`next build && next start` 后对照需求第 9 节逐项自动验证，全部通过：新建内容排在最前、拖动排序后前台同步；新建案例出现、修改介绍即时生效、更换二维码同步、关掉「在网站上显示」后不可见（公开 API 也读不到）、下架案例不破坏文章引用。

Lighthouse 移动端（模拟中端手机 + 慢速 4G，2026-12-21，测试机负载较高）Performance：首页 3D 展厅 87–92（有 GPU，走 3D）/ 88–94（无 GPU，走平面展墙），案例列表 90，案例详情 94，服务 92，关于 90，联系 94，文章 94；Best Practices、SEO 100，Accessibility 96–100，CLS 均为 0。

> 注：如果强制 Chrome 用软件模拟 WebGL（`--use-angle=swiftshader --enable-unsafe-swiftshader`），首页只有约 40 分，因为 CPU 在模拟 GPU。真实手机有 GPU，不会这样运行；没有 GPU 加速的环境会被识别为软件渲染，自动走平面展墙。
