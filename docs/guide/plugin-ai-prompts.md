# AI 插件开发提示词与 Skill 指引

为了保证每一个第三方插件都拥有 **可自包含检出、版本锁定且完全统一的工程结构**，推荐在每个插件自己的独立 Git 仓库中把 ReveriePaint 官方仓库作为 **浅克隆 + 稀疏检出子模块 (`vendor/reverie-paint`)** 接入，插件代码统一置于 `plugin/` 目录并通过 `./pack.sh` 打包到 `dist/`，绝不污染或直接改动官方客户端源码目录

```text
my-reverie-plugin/                <- 独立的插件 Git 仓库
├─ .gitmodules                    # 记录 vendor/reverie-paint 子模块
├─ .gitignore                     # 忽略 dist/、*.revplugin、.DS_Store
├─ README.md                      # 仓库说明（含子模块同步与打包命令）
├─ pack.sh                        # 一键调用子模块内的 pack_plugin.py 打包 plugin/
├─ vendor/reverie-paint/          # git submodule（--depth 1 + sparse-checkout，仅数 MB）
│  ├─ .agents/skills/reverie-plugin-dev/
│  ├─ docs/plugin/
│  ├─ plugin-samples/
│  └─ app/src/main/java/com/reverie/paint/model/plugin/
├─ plugin/                        # 真正打入 .revplugin 根目录的源码
│  ├─ manifest.json
│  ├─ params.json
│  ├─ i18n/zh-CN.json
│  ├─ README.md
│  └─ scripts/ | shaders/ | wasm/ | ui/ | palettes/
└─ dist/                          # 打包输出的 .revplugin 产物（不入 git）
```

::: tip 为什么推荐浅克隆 + 稀疏检出子模块？
ReveriePaint 主仓库完整历史达 `1.6 GB`，且 `third_party` 含 `264 MB` Android 原生 `.so` 库；使用 `--depth 1` + `sparse-checkout` 仅检出 Skill、文档、样例与 `model/plugin` 接口源码，下载体积仅 **数 MB**，既能秒级克隆又让每个插件仓库随时自带官方校验器与权威规格
:::

---

## 方式一：AI 编程代理通用提示词（建独立仓库 + 挂官方子模块，推荐）

适用于具备终端与文件能力的 AI 编程助手（Antigravity、Claude Code、Codex、Cursor 等），点击复制后直接发送，AI 会自动完成「新建独立插件仓库 → 挂载官方稀疏子模块 → 读取 Skill 与文档 → 用 `--init` 生成统一布局 → 编码并打包验证」全流程:

````markdown
请为 Android 绘画应用 ReveriePaint 创建一个全新的独立 `.revplugin` 插件仓库，将 ReveriePaint 官方仓库作为浅克隆稀疏子模块接入，严禁向子模块内部写入任何插件文件

### 第一步：初始化独立插件仓库并接入官方子模块
1. 在当前工作区新建一个独立的插件项目目录（例如 `./my-reverie-plugin/`），进入后执行 `git init`
2. 把 ReveriePaint 官方仓库作为浅克隆子模块挂到 `vendor/reverie-paint/`，并配置稀疏检出（只拉取插件 Skill、文档、样例与纯模型契约，跳过大体积原生二进制）：
   ```bash
   git submodule add --depth 1 https://github.com/LanRhyme/ReveriePaint.git vendor/reverie-paint
   if [ ! -f vendor/reverie-paint/.agents/skills/reverie-plugin-dev/SKILL.md ]; then
     git -C vendor/reverie-paint fetch --depth 1 origin feat/plugin-system
     git -C vendor/reverie-paint checkout -B feat/plugin-system origin/feat/plugin-system
   fi
   git -C vendor/reverie-paint sparse-checkout set --no-cone \
     .agents/skills docs/plugin plugin-samples app/src/main/java/com/reverie/paint/model/plugin app/src/main/java/com/reverie/paint/model/PluginMethodPermissions.kt
   ```
3. 先完整阅读子模块中的以下资料再动手写代码:
   - `vendor/reverie-paint/.agents/skills/reverie-plugin-dev/SKILL.md`
   - `vendor/reverie-paint/docs/plugin/README.md` 及对应子文档
   - `vendor/reverie-paint/plugin-samples/` 相关样例与 `selftest`

### 第二步：用官方 Skill 脚本生成统一标准结构
1. 在独立插件项目根目录运行脚手架命令，生成统一布局（`plugin/`、`pack.sh`、`.gitignore`、`README.md` 与 `plugin/i18n/zh-CN.json`；`pixel_wasm` 可追加 `--lang <c|rust|zig>` 生成 C / Rust `#![no_std]` / Zig 骨架）:
   `python3 vendor/reverie-paint/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --init . --type <script_js|filter_shader|pixel_wasm|resource_pack> [--lang c|rust|zig] --id <plugin_id> --name "<plugin_name>"`
2. 所有插件包内文件（`manifest.json`、源码、资源、`params.json`、`i18n/`、`README.md`）都放在 `plugin/` 目录下

### 第三步：按我的需求开发实现并打包验收
- **插件 ID**: 【例如 org.example.myplugin】
- **插件名称**: 【填写插件名称】
- **插件类型**: 【让 AI 自动评估，或指定 script_js / filter_shader / pixel_wasm / resource_pack】
- **功能需求**:
  1. 【功能点 1】
  2. 【功能点 2】
- **UI 与交互需求**: 【params.json 参数面板 / 控件树面板 / WebView HTML 面板 / 独立工具与落笔调制 / 无】

### 第四步：校验并打包输出
完成编码后运行 `./pack.sh`（即调用子模块里的 `pack_plugin.py --pack .`），确认 `plugin/` 通过校验并成功产出 `./dist/<plugin_id>.revplugin`
````

---

## 方式二：网页端对话 AI 系统提示词（无终端环境）

如果你使用的是网页端对话 AI（ChatGPT、Claude、Gemini、DeepSeek 等），可将下方提示词发给它；AI 会严格按相同的 `vendor/reverie-paint + plugin/ + pack.sh + dist/` 标准为你创建独立项目文件并给出初始化命令:

````markdown
你是一位资深 ReveriePaint 插件开发工程师，请帮我设计并输出一个采用「官方源码作为 Git Submodule」架构的独立 `.revplugin` 插件项目，列出完整文件树、所有文件内容，以及创建仓库与挂载子模块的 Bash 命令

### 一、统一项目仓库结构
```text
my-reverie-plugin/
├─ .gitignore                     # dist/  *.revplugin  .DS_Store
├─ README.md                      # 项目说明（含 submodule 拉取与 ./pack.sh 打包指南）
├─ pack.sh                        # 调用 vendor/reverie-paint/.../pack_plugin.py --pack .
├─ vendor/reverie-paint/          # git submodule（--depth 1 + sparse-checkout）
├─ plugin/                        # 仅本目录打包进 .revplugin 根目录
│  ├─ manifest.json               # <= 64 KiB
│  ├─ params.json                 # 可选 <= 64 KiB
│  ├─ i18n/zh-CN.json             # 中文本地化
│  ├─ README.md                   # 插件详情页说明 <= 128 KiB
│  └─ scripts/ | shaders/ | wasm/ | ui/ | palettes/
└─ dist/                          # 输出 <id>.revplugin
```
并指导我在本地执行以下命令挂入子模块并打包:
1. `git init && git submodule add --depth 1 https://github.com/LanRhyme/ReveriePaint.git vendor/reverie-paint`
2. 若主分支尚未包含 `.agents/skills/reverie-plugin-dev`，切至 `feat/plugin-system`，再执行 `git -C vendor/reverie-paint sparse-checkout set --no-cone .agents/skills docs/plugin plugin-samples app/src/main/java/com/reverie/paint/model/plugin app/src/main/java/com/reverie/paint/model/PluginMethodPermissions.kt`
3. 运行 `./pack.sh` 完成校验与打包（输出 `dist/<id>.revplugin`）

### 二、Manifest 与权限硬约束
1. `plugin/manifest.json` 必填字段: `schemaVersion: 1`、`apiVersion: 1`、`id`（3..128 位小写字母数字点/横线/下划线）、`name`、`version` (Semver `"1.0.0"`)、`minAppVersion` (`"1.12.0"`)、`type`（`"script_js"` | `"filter_shader"` | `"pixel_wasm"` | `"resource_pack"`）
2. 入口路径字段按 `type` 必填: `script` / `shader` / `wasm` / (`palette`|`gradient`|`pattern`|`brushes`)；包内路径禁止 `..`、`.`、`/`、`\`、`~`
3. 最小权限原则，仅从以下白名单声明:
   - 低危: `"document_meta"`, `"layer_read"`, `"selection_read"`, `"palette_read"`, `"collab_read"`, `"workspace"`
   - 高危: `"layer_write"`, `"selection_write"`, `"palette_write"`, `"canvas_write"`, `"export"`, `"network"`, `"brush_write"`, `"stylus_write"`, `"model_infer"`, `"file_io"`, `"plugin_bus"`
4. `tools[]` / `panels[]` / `dialogs[]` / `homeWidgets[]`（各 `<= 8` 条）仅限 `type: "script_js"` 声明

### 三、运行时规范
1. **QuickJS (`script_js`)**: 无 Node.js / DOM，提供 `host.invoke(method, argsObject)`、`host.log(...)` / `console.{log,info,warn,error}` 与 `host.base64.{encode,decode}`；返回值是 JSON 字符串，必须 `const res = JSON.parse(host.invoke(...)); if (!res.ok) throw new Error(res.error);`；私有 KV 用 `store.{get,set,delete,keys,clear}`；`pixels.read`/`pixels.write` 与 `wasm.run`（`document_meta` 权限，按需调用包内 `.wasm`）均为预乘 RGBA8 Base64；工具 `stroke` 落笔回调内**禁止**调用 `host.invoke`（只读 `ctx.snapshot`，返回 `{size, opacity, flow, secondaryColor, overlay}`）
2. **控件树 / WebView**: 控件树 `select` 最多 16 项且为字符串数组，`slider` 值须严格处于 `[min, max]`；WebView HTML (`panels[].html` / `homeWidgets[].html`) 自动注入 `--rv-bg`/`--rv-panel`/`--rv-text`/`--rv-accent` 等莫兰迪 CSS 变量与 `window.reverie.{invoke, invokeAsync, log}` 异步桥；主页小组件控件树入口的 `ctx.surface` 为 `"home_widget"`
3. **Shader (`filter_shader`)**: GLES2 Fragment Shader，`varying vec2 vTexCoord;` 顶向下，`uInput`/`gl_FragColor` 为**预乘 RGBA**，调色须先 `src.rgb / max(src.a, 1e-5)` 还原再乘回 `src.a`
4. **WASM (`pixel_wasm`)**: 优先导出 `rv_alloc(size)->i32` + `process_buf(ptr, w, h, paramsPtr, paramsLen)->i32` 非零指针协议（Rust `#![no_std]` / C++ 避免地址 `0` 空指针 UB 推荐），亦兼容 `process(w, h, paramsOffset, paramsLen)`（偏移 `0` 须用 `volatile`）；像素均为预乘 RGBA8（反色应按 `a - px[...]`），可安全按需导入 `env.{rv_log,sinf,cosf,tanf,sqrtf,powf,expf,logf,atan2f,floorf,ceilf}`（无 WASI），支持 `--lang c|rust|zig` 脚手架与真实原子超时中断

### 四、我的插件需求
- **插件目标**: 【用 1~3 句话描述需求】
- **预期交互与参数**: 【滑杆 / 选色 / 悬浮面板 / 工具 / 纯资源包】
````

---

## 方式三：按场景细分的专用提示词模板

以下模板均要求 AI 创建独立插件仓库并挂载 `vendor/reverie-paint` 稀疏子模块:

### 1. 脚本宏 / 自动化工作流 (`script_js` + `actions[]`)

```text
请创建一个独立的 ReveriePaint `script_js` 插件仓库，并将 https://github.com/LanRhyme/ReveriePaint.git 作为浅克隆稀疏子模块挂在 `vendor/reverie-paint/`（读其中的 SKILL.md 与 docs/plugin/），再用 `pack_plugin.py --init .` 生成 `plugin/` 与 `pack.sh` 后实现:
- 需求: 【例如：一键为当前线稿图层下新建铺色组与阴影正片叠底剪切蒙版层】
- 约束:
  1. 最小权限集（读用 layer_read + document_meta，写组与剪切蒙版加 layer_write）
  2. 多动作通过 `plugin/manifest.json` 的 `actions[]` 暴露，用 `JSON.parse(host.invoke(...))` 严格校验 `res.ok`
  3. 完成后执行 `./pack.sh` 输出 `./dist/<id>.revplugin`
```

### 2. WebView HTML / 控件树悬浮面板 (`script_js` + `panels[]`)

```text
请创建一个独立的 ReveriePaint 悬浮面板插件仓库，挂载 `vendor/reverie-paint/` 浅克隆稀疏子模块并阅读 `SKILL.md` 与 `docs/plugin/SCRIPT-AND-UI-GUIDE.md`，通过 `pack_plugin.py --init .` 生成 `plugin/` 结构后实现:
- 需求: 【例如：配色参考与一键色卡提取悬浮窗 / 对称辅助线参数微调面板】
- 界面选型: WebView HTML（在 `plugin/ui/` 下编写并声明 `panels[].html`），使用 `--rv-bg`、`--rv-panel`、`--rv-text`、`--rv-accent` 莫兰迪 CSS 变量与 `await window.reverie.invokeAsync(method, args)`；若用控件树 DSL 则节点 <= 64 且滑杆值严格处于 [min, max] 内
- 约束: 禁止外网加载与 localStorage，最后执行 `./pack.sh` 产出 `.revplugin`
```

### 3. 实时 GPU 滤镜 (`filter_shader`)

```text
请创建一个独立的 ReveriePaint `filter_shader` 实时滤镜插件仓库，挂载 `vendor/reverie-paint/` 浅克隆稀疏子模块并阅读 `SKILL.md`、`docs/plugin/SHADER-WASM-AND-ASSETS.md` 与 `plugin-samples/sample-tint-filter/`，用 `pack_plugin.py --init . --type filter_shader` 初始化后在 `plugin/` 实现:
- 视觉效果: 【例如：日式赛璐璐色差与柔光辉光滤镜 / 二值网点半调滤镜】
- 要求:
  1. 在 `plugin/params.json` 设计 2~4 个参数（float / toggle / color / select / point2d）
  2. 遵循 GLES2 预乘 RGBA 约定（运算前先除以 `max(src.a, 1e-5)` 还原直通色，输出前乘回 `src.a`）
  3. 仅申请 `["layer_read", "layer_write"]` 权限，补全 `plugin/i18n/zh-CN.json` 后运行 `./pack.sh` 打包至 `dist/`
```

### 4. 色板 / 渐变 / 图案 / 笔刷资源包 (`resource_pack`)

```text
请创建一个独立的 ReveriePaint `resource_pack` 资源包插件仓库，挂载 `vendor/reverie-paint/` 浅克隆稀疏子模块并参考 `docs/plugin/SHADER-WASM-AND-ASSETS.md`，用 `pack_plugin.py --init . --type resource_pack` 初始化后在 `plugin/` 下整理:
- 内容: 【例如：莫兰迪秋日配色板（12 色）+ 纸纹叠加渐变预设】
- 要求: `permissions` 仅申请 `["palette_write"]`，遵循 reverie-palette / reverie-gradients / reverie-patterns 格式规范，最后运行 `./pack.sh` 生成 `dist/<id>.revplugin`
```

### 5. 画室主页小组件 (`script_js` + `homeWidgets[]`)

```text
请创建一个独立的 ReveriePaint 主页小组件插件仓库，挂载 `vendor/reverie-paint/` 浅克隆稀疏子模块并阅读 `SKILL.md`、`docs/plugin/SCRIPT-AND-UI-GUIDE.md` 与 `docs/plugin/MANIFEST-AND-PACKAGING.md`，用 `pack_plugin.py --init .` 生成 `plugin/` 结构后实现:
- 需求: 【例如：每日一言卡片 / 今日色板 / 番茄钟 / 在线待办清单】
- 形态选择: 轻量静态或交互控件用控件树 `homeWidgets[].entry`（`ctx.surface == "home_widget"`，返回 `{tree, state}`）；需要 Canvas 或复杂排版用 `homeWidgets[].html` + `height`（`96..480`）；若需联网在 `permissions` 中申请 `"network"` 并通过 `window.reverie.invokeAsync("net.fetch", ...)` 访问，不要直接 `fetch()`
- 约束: 主页没有打开的画布文档，只应依赖 `store.*` / `settings.*` / `palette.*` / `net.*` 等应用级接口并检查返回值的 `ok`；最后执行 `./pack.sh` 产出 `.revplugin`，并在主页「编辑布局」→「已隐藏卡片」中验证添加、拖拽与隐藏
```
