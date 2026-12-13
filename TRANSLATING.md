# Documentation Localization Guide

The documentation site (`docs/`, VitePress) is built in a locale-per-directory layout:

| Locale | Source directory | URL |
| :--- | :--- | :--- |
| 简体中文 (default) | `docs/` (`docs/index.md`, `docs/guide/*.md`) | `https://reveriepaint.lanrhyme.top/docs/…` |
| English | `docs/en/` (`docs/en/index.md`, `docs/en/guide/*.md`) | `https://reveriepaint.lanrhyme.top/docs/en/…` |

A locale directory mirrors the Chinese tree one-to-one. Locale settings live in
`docs/.vitepress/config.mjs` (`locales.root` / `locales.en`); each locale owns its
`nav`, `sidebar`, UI labels and search translations. The default theme's language
switcher automatically maps the current page to its counterpart in the other
locale, as long as the file paths match.

Adding another language later (ja, zh-TW, …):

1. Copy `docs/` into `docs/<locale>/` (or start from `docs/en/`).
2. Add a `locales.<locale>` block in `docs/.vitepress/config.mjs` with `label`,
   `lang`, `title`, `description` and a translated `themeConfig` (`nav`,
   `sidebar` rooted at `/<locale>/`, `docFooter`, `outline`, `lastUpdated`,
   `editLink.text`, search translations, and the custom `docI18n` strings used
   by the theme components).
3. Translate every page, then run `node scripts/check-docs-i18n.mjs` (the script
   currently walks the `en` locale; parameterize `TARGET_LOCALE` when adding one).

## Page map

Sidebar labels are deliberately shorter than page titles, matching the Chinese site.

| Source | English | Page title (H1) | Sidebar label |
| :--- | :--- | :--- | :--- |
| `index.md` | `en/index.md` | ReveriePaint User Manual | Overview & Docs Map |
| `guide/install.md` | `en/guide/install.md` | Installation & First Painting | Installation & First Painting |
| `guide/interface.md` | `en/guide/interface.md` | Main Interface & Toolbar Customization | Interface Tour |
| `guide/gestures.md` | `en/guide/gestures.md` | Touch Gestures & Shortcuts | Gestures & Shortcuts |
| `guide/brush.md` | `en/guide/brush.md` | Brushes & Pressure | Brush & Pressure |
| `guide/stylus.md` | `en/guide/stylus.md` | Multi-Brand Styluses & Pressure Acoustics | Stylus & Pressure Acoustics |
| `guide/brush-studio.md` | `en/guide/brush-studio.md` | Brush Studio, Engines & Krita Import | Brush Studio, Engines & Import |
| `guide/color.md` | `en/guide/color.md` | Color, Picking & Region Fill | Color, Picking & Region Fill |
| `guide/shapes-guides.md` | `en/guide/shapes-guides.md` | Shapes, Perspective, Text & Comic Panels | Shapes, Perspective, Text & Panels |
| `guide/selection-transform.md` | `en/guide/selection-transform.md` | Marching-Ants Selection & Liquify | Selection, Transform & Liquify |
| `guide/filters.md` | `en/guide/filters.md` | 35+ Filters & Line-Art Extraction | Filters & Line-Art Extraction |
| `guide/layers.md` | `en/guide/layers.md` | Layer System & Blend Modes | Layer System & Blend Modes |
| `guide/clipping.md` | `en/guide/clipping.md` | Clipping Masks & Inherit Alpha | Clipping Masks & Inherit Alpha |
| `guide/alpha-lock.md` | `en/guide/alpha-lock.md` | Alpha Lock & Layer Isolation | Alpha Lock & Layer Isolation |
| `guide/layer-3d.md` | `en/guide/layer-3d.md` | 3D Reference Layers | 3D Reference Layers |
| `guide/animation.md` | `en/guide/animation.md` | Frame-by-Frame Animation & Onion Skin | Frame Animation & Onion Skin |
| `guide/export.md` | `en/guide/export.md` | Export & Timelapse | Export & Timelapse |
| `guide/collab.md` | `en/guide/collab.md` | Multiplayer Collab (Beta) | Multiplayer Collab (Beta) |
| `guide/project.md` | `en/guide/project.md` | Projects, Gallery & WebDAV Backup | Projects, Backup & WebDAV |
| `guide/settings.md` | `en/guide/settings.md` | Settings & Performance | Settings & Performance |
| `guide/plugins.md` | `en/guide/plugins.md` | Plugin System & Security Model | Plugin System Overview |
| `guide/plugin-ai-prompts.md` | `en/guide/plugin-ai-prompts.md` | AI Plugin-Dev Prompts & Skill Guide | AI Development Prompts |
| `guide/plugin-manifest.md` | `en/guide/plugin-manifest.md` | Package Structure, Manifest & Declarative Params | Package Spec & Manifest |
| `guide/plugin-api.md` | `en/guide/plugin-api.md` | Host API Reference & Permission Manual | Host API & Permissions |
| `guide/plugin-script-ui.md` | `en/guide/plugin-script-ui.md` | QuickJS Scripts & Interactive UI Guide | QuickJS Scripts & Interactive UI |
| `guide/plugin-shader-wasm.md` | `en/guide/plugin-shader-wasm.md` | Shaders, WASM, Resource Packs & Packaging Guide | Shaders, WASM & Resource Packs |
| `guide/faq.md` | `en/guide/faq.md` | FAQ | FAQ |
| `guide/community.md` | `en/guide/community.md` | Feedback Tutorials & Creator Community | Feedback & Community |
| `guide/contributing.md` | `en/guide/contributing.md` | Contributing to the Documentation | Contributing to the Docs |

## Translation rules

### 1. Structure must stay identical

- Keep the same heading levels and the same number of headings. Translate the
  text, never merge, split, add or drop a section.
- Keep the same tables (same columns and the same number of rows) and the same
  row order. Translate headers and cells; keep code values and numbers.
- Keep every `:::` block (`tip`, `info`, `warning`, `details`) at the same place,
  of the same type.
- Keep every image, in the same position, with the **same path** (screenshots are
  shared with the Chinese site). Translate only the alt text.
- Keep every fenced code block (same order and language tag). Do not add or
  remove blocks.
- Do not add editorial notes, disclaimers, or extra examples.

### 2. Links and anchors

- Internal doc links point at the English page: `/guide/layers` → `/en/guide/layers`.
- A cross-page anchor must use the slug of the **English** heading:
  `/guide/gestures#外接实体键盘快捷键` → `/en/guide/gestures#external-keyboard-shortcuts`.
  Slugs are lowercase, punctuation and spaces collapse to `-`, and backticks are dropped.
- External links, `mailto:` links and download URLs stay byte-identical.
- Image paths keep the `/docs/…` prefix and are never rewritten.

### 3. Code and terminal output

- Never translate identifiers, API names, file paths, commands, flags, JSON keys,
  permission names, CSS variables or code syntax.
- Translate Chinese **comments** inside code when they explain the snippet
  (`# 打包`, `// 预乘 RGBA`).
- `text` blocks (file trees, diagrams, protocol sketches) are content: translate
  their labels and comments, keep the tree drawing characters.
- Keep string literals that are sample data as-is unless the literal is a
  human-readable message shown to the user; in that case a faithful translation is
  fine, but never change its quotes or escaping.

### 4. Voice and style

- Match the Chinese voice: direct, technical, explanatory. Prefer short clauses
  over marketing superlatives.
- Headings use sentence case (`## Layer types`, not `## Layer Types`), except
  proper nouns and acronyms. Do not end headings with a period.
- Use the second person sparingly; the Chinese is largely impersonal
  ("点击创建画布" → "Tap **Create Canvas**").
- Touch-first vocabulary: *tap*, *long-press*, *pinch*, *two-finger pan*,
  *drag*, *swipe*. Avoid *click* and *mouse*.
- Use `—`/`–` sparingly and consistently; ranges use `–` (`0.5x–4x`).
- Use straight ASCII punctuation. No CJK punctuation (，、。「」) in English pages.
- Bold (`**…**`) marks UI labels and key terms, matching the source's emphasis.
  Chinese corner brackets 「…」 that name a button/menu item become **bold**; if
  they quote a phrase rather than a control, use double quotes.
- Inline code (`` `…` ``) is reserved for literal values, paths, keys, filter
  names, permission names and parameters — not for UI labels.

### 5. Titles and product names

Keep as-is: ReveriePaint, Krita, MyPaint, QuickJS, GLES2, WebGL, WASM, OKLCH,
HSV, HSL, HSI, PSD, KRA, `.revp`, `.revplugin`, WebDAV, SRT, GIF, MP4, APK, DPI,
GitHub, MirrorChyan, Discord, Android, HarmonyOS NEXT, OPPO Pencil 2 Pro,
HUAWEI M-Pencil, HONOR Magic-Pencil, Samsung S Pen, Xiaomi Stylus.

## Terminology

English UI labels below follow the app's official `values-en` string resources,
so the docs match what users actually see in the English interface.

### App & documents

| 中文 | English |
| :--- | :--- |
| 文档 / 使用手册 | documentation / user manual |
| 概览 | overview |
| 界面 | interface |
| 顶栏（TopBar） | top bar (Top Bar) |
| 工具栏（左侧） | tool rail |
| 快捷操作 / 快捷操作条 | quick actions / quick action bar |
| 悬浮面板 | floating panel |
| 侧边栏 | sidebar |
| 主题与外观 | theme & appearance |
| 左手模式 | left-hand mode |
| 防误触 | palm rejection |
| 沉浸式全屏 | immersive fullscreen |
| 界面语言 | interface language |

### Canvas & painting

| 中文 | English |
| :--- | :--- |
| 画布 | canvas |
| 新建画布 | new canvas |
| 画布信息 | canvas info |
| 运行内存 | runtime memory |
| 视图翻转 / 完全翻转 | view flip / full flip |
| 抓手 | pan |
| 缩放 | zoom |
| 旋转 | rotate |
| 像素网格 | pixel grid |
| 放大插值 | interpolate zoom |
| 快捷滑块 | quick sliders |
| 浮动撤回条 | floating undo bar |
| 撤销 / 重做 | undo / redo |
| 最大撤销步数 | max undo steps |
| 笔刷 | brush |
| 画笔 | brush |
| 笔刷条 | brush strip |
| 笔刷大小 | brush size |
| 笔尖 | brush tip |
| 笔尖外形 | Tip & Shape |
| 动态曲线 | Dynamics |
| 纹理材质 | Texture |
| 描边散布 | Stroke |
| 双重画笔 | Dual Brush |
| 预设引擎 | Preset |
| 贴图应用模式 | Tip Application |
| 笔刷工坊 | Brush Studio |
| 笔刷库 | brush library |
| 不透明度 | opacity |
| 流量 | flow |
| 压感 | pressure |
| 压感曲线 | pressure curve |
| 速度模拟压感 | speed-simulated pressure |
| 笔身旋转 | barrel rotation |
| 抖动修正 | Stabilizer |
| 平滑 | smoothing |
| 手写笔 | stylus |
| 笔模式 | Stylus Mode |
| 超低延迟笔迹预测 | ultra-low latency stroke prediction |
| 取色 / 吸色 | color picking / eyedropper |
| 色轮 | color wheel |
| 色卡 | palette |
| 和谐色轮 | harmonies |
| 色相 / 饱和度 / 明度 | hue / saturation / value |
| 渐变映射 | gradient map |
| 图案填充 | pattern fill |

### Layers & compositing

| 中文 | English |
| :--- | :--- |
| 图层 | layer |
| 图层组 | group |
| 图层属性 | layer properties |
| 混合模式 | blend mode |
| 正片叠底 | Multiply |
| 滤色 | Screen |
| 叠加 | Overlay |
| 柔光 | Soft Light |
| 强光 | Hard Light |
| 颜色减淡 | Color Dodge |
| 差值 | Difference |
| 排除 | Exclusion |
| 剪贴蒙版 | clipping mask |
| 继承透明度 / 剪切蒙版 | inherit alpha / clipping mask |
| Alpha 锁定 | Alpha Lock |
| 蒙版 | mask |
| 透明蒙版 | transparency mask |
| 描边层 | stroke layer |
| 填充层 | fill layer |
| 调整层 | adjustment layer |
| 滤镜层 | filter layer |
| 克隆层 | clone layer |
| 栅格化 | rasterize |
| 合并向下 | merge down |
| 图层孤立 | layer isolation |
| 可见性 | visibility |
| 透明度 | transparency |
| 锁定 | lock |

### Tools, selections & filters

| 中文 | English |
| :--- | :--- |
| 选区 | selection |
| 反选 | invert selection |
| 流动蚂蚁线 | marching ants |
| 羽化 | feather |
| 容差 | tolerance |
| 变换 | transform |
| 吸附 | snap |
| 液化 | Liquify |
| 滤镜 | filter |
| 线稿提取 | line-art extraction |
| 渐变 | gradient |
| 对称 | symmetry |
| 透视 | perspective |
| 辅助线 | guides |
| 绘图辅助 | drawing guides |
| 智能阴影 | Shading Assist |
| 漫画分格 | comic panel / panel |
| 文本图层 | text layer |
| 字体 | font |
| 矢量 | vector |

### Animation & export

| 中文 | English |
| :--- | :--- |
| 逐帧动画 | frame-by-frame animation |
| 时间轴 | timeline |
| 帧 | frame |
| 关键帧 | keyframe |
| 洋葱皮 | onion skin |
| 分镜 | storyboard |
| 字幕 / SRT | subtitles / SRT |
| 导出 | export |
| 延时摄影 | timelapse |
| 缩时回放 | time-lapse playback |
| 分辨率 / DPI | resolution / DPI |

### Projects, gallery & collab

| 中文 | English |
| :--- | :--- |
| 工程 | project |
| 画廊 | gallery |
| 画集 | stack |
| 模板 | template |
| 自动保存 | auto-save |
| 草稿 | draft |
| 快照 | snapshot |
| 备份 | backup |
| 同步 | sync |
| 多人茶绘 / 茶绘 | multiplayer collab / Collab |
| 房间 | room |
| 房间码 | room code |
| 房主 | host |
| 成员 | member |
| 邀请 | invite |
| 提出 / 移出 | remove |
| 审批 | approval |

### Plugins

| 中文 | English |
| :--- | :--- |
| 插件 | plugin |
| 沙盒 | sandbox |
| 清单 / Manifest | manifest |
| 包规范 | package spec |
| 权限 | permission |
| 宿主 / Host API | host / Host API |
| 结算 / 校验 | validate |
| 打包 | package |
| 资源包 | resource pack |
| 脚手架 | scaffold |
| 稀疏检出 | sparse checkout |
| 浅克隆 | shallow clone |
| 子模块 | submodule |
| 预乘 RGBA | premultiplied RGBA |
| 直通色 | straight alpha |
| 控件树 | widget tree |
| 提示词 | prompt |

## Verification

```bash
# structural parity, link/anchor rewriting, CJK leaks
node scripts/check-docs-i18n.mjs

# full site build (also fails on dead internal links)
npm run build:docs
```

`check-docs-i18n.mjs` compares each Chinese page with its English counterpart:
heading levels, images, links, fences, containers and table rows must all match;
English links must stay inside `/en/`; anchors must resolve to an English heading;
and no CJK may remain outside code blocks. Pass `--only guide/layers.md` (repeat
or comma-separate) to check specific pages, and `--no-parity` to run only the
English-side lint.

## Tone examples

| 中文 | English |
| :--- | :--- |
| 这一页走完从下载到保存的全流程 | This page walks through everything from download to save. |
| 画错了：**双指轻点**撤销，**三指轻点**重做 | Messed up? **Two-finger tap** to undo, **three-finger tap** to redo. |
| 图层越多、可用内存越紧张 | More layers means tighter memory. |
| 想怎么画就怎么画 | Paint the way you want. |
