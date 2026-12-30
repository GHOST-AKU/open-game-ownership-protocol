# OGOP 品牌资产 / Brand Assets

[中文](#中文) | [English](#english)

## 中文

### 动态标志

[首页透明 SVG](motion/OGOP-Cycle.svg) 每 24 秒循环一次。钥匙归位后，完整标志拆成方块，重新落位，再散成 512 个环绕的粒子。粒子聚回字形后，钥匙退出，接回开场。

首页沿用 [15 秒原版合辑](motion/OGOP-Motion-Reel.mp4)的六段编排，三次完整标志各多停留 1.4 秒，粒子多用 4.8 秒环绕一周。启用“减少动态效果”时显示静态全标。在仓库根目录运行 `python tools/build_motion_cycle.py` 可用下列三份独立 SVG 重新生成首页动画。

OGOP 正式采用以下三套动效。它们共用[彩色 SVG](ogop-cover-logo.svg) 的字形、配色和透明镂空，定格时均显示完整的 OGOP 标志与英文全称。

| [Key Exchange](motion/SVG/01-Key-Exchange.svg) | [Hard Drop](motion/SVG/02-Hard-Drop.svg) | [Particle Orbit](motion/SVG/03-Particle-Orbit.svg) |
|:---:|:---:|:---:|
| ![钥匙归位](motion/SVG/01-Key-Exchange.svg) | ![方块落位](motion/SVG/02-Hard-Drop.svg) | ![粒子轨道](motion/SVG/03-Particle-Orbit.svg) |
| 钥匙嵌入 P，向左展开字标。用于项目首页和品牌开场。 | 字形拆成竖条落下，触地后回弹。用于 OGOP Blocks 商店和游戏宣传。 | 512 个像素沿轨道聚成字标，再散回轨道。适合展会和待机循环。 |
| [透明 SVG](motion/SVG/01-Key-Exchange.svg) · [MP4](motion/MP4/01-Key-Exchange.mp4) | [透明 SVG](motion/SVG/02-Hard-Drop.svg) · [MP4](motion/MP4/02-Hard-Drop.mp4) | [透明 SVG](motion/SVG/03-Particle-Orbit.svg) · [MP4](motion/MP4/03-Particle-Orbit.mp4) |

[观看 15 秒合辑](motion/OGOP-Motion-Reel.mp4) · [本地预览页](motion/Preview.html)

- 网页优先使用独立 SVG，每轮 6 秒，画布 1448 × 1086。启用“减少动态效果”时显示静态全标。若阅读器只显示静帧，可下载后用浏览器打开。
- 视频为深色背景、1920 × 1440、60 fps 的无声 H.264 MP4。保留整个 `motion/` 目录的相对路径，在浏览器中打开 `Preview.html` 可以切换、重播和逐帧查看。
- 印刷和文档使用静态图。彩色与黑色 SVG 各自保留原稿比例，叠加或切换时轮廓不会完全重合。

### 静态标志

| 版本 | 矢量图 | 原始图片 |
|---|---|---|
| 彩色 | [SVG](ogop-cover-logo.svg) | [PNG](ogop-cover-logo.png) |
| 黑色 | [SVG](ogop-black-logo.svg) | [PNG](ogop-black-logo.png) |

#### 白皮书封面（2026-09-07 确认）

- 白色背景，使用用户提供的 OGOP 图片：`ogop-cover-logo.png`。
- 来源：用户提供的 1448×1086 RGBA 原始 PNG，原样保存，未重绘或修改像素。
- SHA-256：`C02753642F4B214DC3F635189641E456FE052E96E64D0B78BC1769278F1B0CE8`。
- 封面不显示 `BY OGO`，去除“钱包控制 · License NFT · 限时本地能力 · 开放生态”口号。
- 作者署名 `GHOST_AKU`，联系邮箱 `ghost.aku.ai@gmail.com`；保留白皮书标题、版本和日期。
- 本次仅确认白皮书封面用途；原 OGO 母版、公开项目名称和组织关系不变。

#### OGOP 黑色 Logo（2026-09-08）

- `ogop-black-logo.png`：用户放入品牌目录的黑色 OGOP Logo，原样纳入 Git 保存。
- 与彩色封面图片分别保留，不替换现有白皮书封面。

#### OGOP SVG 精修版（2026-09-08）

- `ogop-black-logo.svg`、`ogop-cover-logo.svg`：分别以同名 AI 生成 PNG 为参考重建的黑色和彩色矢量版。
- 保留各自的字形比例与布局，主字标采用规整直角路径，英文全称转为轮廓；清除杂点、毛边及不均匀色块。
- 全部为矢量路径，无嵌入位图、外部字体或外部资源。画布保持 1448×1086，可无损缩放；各字母与英文路径设有独立 ID，便于编辑。
- 背景、O 的内孔和 P 内钥匙形区域均为透明镂空；P 内的小方块保留字标本色。白底预览中的白色来自预览背景。
- 原始 PNG 保留。SVG 为清洁重建版本，不保留原始 AI 纹理，尚未替换白皮书封面引用。

### OGO 项目内资产

[`OGO1.0.png`](OGO1.0.png) 是项目内保留的 OGO 预览资产。原始可编辑母版和未纳入项目的素材不随仓库分发；后续修改应以用户确认的原始母版为准。

#### 已确认资产

| 文件 | 尺寸/格式 | 已观察内容 | 项目内状态 |
|---|---|---|---|
| `未标题-1.psd` | Photoshop，约 15.9 MB | 可编辑源文件；尚未检查图层和字体依赖 | 不复制，保留在权威目录 |
| `OGO1.0.png` | 9600×9600 RGBA | 黑底三行 RGB 字标，另含三个白色矩形构图元素 | 已复制到本目录 |
| `OGO1.png` | 9600×9600 RGBA | 白底三行 RGB 字标，下方有黑色 `.COM` 横排字标 | 不复制，保留在权威目录 |
| `OGO横板透明.png` | 15000×3600 RGBA | 单行横版，OPEN 红、GAMING 蓝、OASIS 绿，透明背景 | 不复制，保留在权威目录 |
| `OGO横板透明2.png` | 11184×1224 RGBA | 更紧凑的单行透明横版 RGB 字标 | 不复制，保留在权威目录 |
| `阿里云手册.pdf` | PDF，约 22.6 MB | 未被确认是品牌设计资产 | 不纳入项目 |

### 视觉语言

- 自定义粗重像素字形，轮廓和字腔均由直角阶梯构成；
- 基础色序固定为红色 OPEN、亮蓝色 GAMING、荧光绿色 OASIS；
- 黑底版本具有早期电脑、街机和地下开源运动感；
- 不要重做成常见 Web3 渐变、玻璃拟态、六边形或金融科技品牌；
- OGO 可以保持高饱和、富表现力；OGOP 规范视觉应从同一字形/网格语言派生更克制的黑白或单色子系统。

### 尚未确认

- PSD 图层结构、所用字体或是否全部为手工字形；
- 白色矩形元素的正式语义；
- 哪个横版是当前首选；
- 精确色值、网格单位、最小尺寸、保护区和反白规则；
- Logo、名称和认证标志的商标状态。

静态与动态品牌资产用于项目识别、数字展示和白皮书出版。收录这些文件不自动授予商标、认证或背书权限，详见[商标说明](../TRADEMARKS.md)。

## English

The [transparent README animation](motion/OGOP-Cycle.svg) loops every 24 seconds. The key locks into place, the logo breaks into strips and drops back together, then dissolves into 512 orbiting particles. As they reassemble, the key slides out to meet the opening frame.

The loop follows the six cuts of the [original 15-second reel](motion/OGOP-Motion-Reel.mp4). Each of the three full logo holds lasts 1.4 seconds longer, and the particles take an extra 4.8 seconds to complete a revolution. Reduced motion shows the static logo. Run `python tools/build_motion_cycle.py` from the repository root to rebuild the loop from the three standalone SVGs below.

### Motion identities

OGOP uses three official animations. Each preserves the lettering, colors, and transparent cutouts of the [color SVG](ogop-cover-logo.svg) and resolves to the complete OGOP mark and English name.

| Animation | Motion and use | Files |
|---|---|---|
| Key Exchange | The key fits into the P, revealing the lettering to its left. Project home page and brand openings. | [Transparent SVG](motion/SVG/01-Key-Exchange.svg) · [MP4](motion/MP4/01-Key-Exchange.mp4) |
| Hard Drop | Vertical strips fall into place and bounce on impact. OGOP Blocks storefront and game promotions. | [Transparent SVG](motion/SVG/02-Hard-Drop.svg) · [MP4](motion/MP4/02-Hard-Drop.mp4) |
| Particle Orbit | 512 pixels gather into the lettering and return to orbit. Exhibition displays and idle loops. | [Transparent SVG](motion/SVG/03-Particle-Orbit.svg) · [MP4](motion/MP4/03-Particle-Orbit.mp4) |

[15-second reel](motion/OGOP-Motion-Reel.mp4) · [Local preview](motion/Preview.html)

- Use the standalone SVGs on the web. Each loops every six seconds on a 1448 × 1086 canvas and shows the complete static mark when reduced motion is enabled. If a viewer shows only a still, download the SVG and open it in a browser.
- The silent H.264 MP4s use a dark background at 1920 × 1440 and 60 fps. Keep the `motion/` directory intact and open `Preview.html` locally to switch clips, replay, or step through individual frames.
- Use static artwork for print and documents. The color and black SVGs retain their respective source proportions, so their outlines do not align exactly when overlaid or swapped.

### Static logos

| Variant | Vector | Original |
|---|---|---|
| Color | [SVG](ogop-cover-logo.svg) | [PNG](ogop-cover-logo.png) |
| Black | [SVG](ogop-black-logo.svg) | [PNG](ogop-black-logo.png) |

#### Whitepaper cover (approved 2026-09-07)

The white cover uses the original 1448 × 1086 RGBA PNG supplied by the user, with no redrawing or pixel changes. Its SHA-256 is `C02753642F4B214DC3F635189641E456FE052E96E64D0B78BC1769278F1B0CE8`.

The cover retains the whitepaper title, version, and author credit (GHOST_AKU, ghost.aku.ai@gmail.com). It omits “BY OGO” and the slogan “钱包控制 · License NFT · 限时本地能力 · 开放生态”. This approval covers the whitepaper only. The OGO master, public project name, and organizational relationship remain unchanged.

#### Black OGOP logo and vector artwork (2026-09-08)

The user-supplied black PNG is preserved alongside the color cover. Each SVG was reconstructed from its corresponding AI-generated PNG, retaining the original layout and proportions. The main letters use clean right angles and the English name is outlined. The vectors omit stray pixels, uneven fills, and the original AI texture.

Both SVGs use a 1448 × 1086 canvas, individually identified paths, and no embedded bitmaps, external fonts, or other dependencies. The background, O counters, and key in the P are transparent. The small square in the P retains the letter color. Any white showing through comes from the preview background. The whitepaper still uses the original color PNG.

### OGO assets

[`OGO1.0.png`](OGO1.0.png) is the OGO preview kept in this repository. The editable master and other source materials remain outside the repository. Use the user-confirmed master for future edits.

| File | Format | Contents | Location |
|---|---|---|---|
| `未标题-1.psd` | Photoshop, about 15.9 MB | Editable source. Layers and font dependencies have not been checked. | Original directory only |
| `OGO1.0.png` | 9600 × 9600 RGBA | Three rows of RGB lettering and three white rectangles on black | In this directory |
| `OGO1.png` | 9600 × 9600 RGBA | Three rows of RGB lettering on white with black .COM below | Original directory only |
| `OGO横板透明.png` | 15000 × 3600 RGBA | Single transparent row with red OPEN, blue GAMING, and green OASIS | Original directory only |
| `OGO横板透明2.png` | 11184 × 1224 RGBA | More compact single-row RGB lettering | Original directory only |
| `阿里云手册.pdf` | PDF, about 22.6 MB | Unconfirmed as a project design asset | Excluded |

### Visual language

The heavy custom pixel lettering has stepped right angles in both outlines and counters. OGO uses red OPEN, bright blue GAMING, and neon green OASIS. On black it evokes early computers, arcades, and underground open-source culture. Avoid generic Web3 gradients, glass effects, hexagons, and financial technology motifs. The OGOP specifications use a restrained monochrome treatment derived from the same lettering and grid.

### Open questions

The PSD layer structure, use of fonts or hand-drawn lettering, meaning of the white rectangles, preferred horizontal version, exact brand colors, grid unit, minimum size, clear space, reverse-color rules, and trademark status of names, logos, and certification marks remain unconfirmed.

Static and animated brand assets identify the project in digital presentations and publications. Including these files grants no automatic trademark, certification, or endorsement rights. See the [Trademark Guide](../TRADEMARKS.md#english).
