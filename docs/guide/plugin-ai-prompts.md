# AI 插件开发提示词与 Skill 指引

为了保证生成的插件目录结构、Manifest 校验、权限口径与打包产物完全统一，推荐采用 **「只读参考 ReveriePaint 官方仓库 + 新建独立插件仓库」** 的标准模式，不要把自己的插件源码直接写进 ReveriePaint 客户端源码仓库里

```text
~/workspace/
├─ ReveriePaint/           <- 官方源码仓库（仅只读参考 docs/plugin、plugin-samples 与 Skill）
└─ my-reverie-plugin/      <- AI 为你创建的独立插件项目仓库（git init + manifest.json + dist/*.revplugin）
```

## 方式一：AI 编程代理通用提示词（自动克隆参考仓库 + 创建独立插件仓库，推荐）

适用于具备终端与文件能力的 AI 编程助手（Antigravity、Claude Code、Codex、Cursor 等），点击复制后直接发送即可让 AI 完成「克隆官方源码作参考 → 读取 Skill 与文档 → 在独立目录创建统一规范的插件项目 → 校验并打包 `.revplugin`」全流程:

```markdown
请为 Android 绘画应用 ReveriePaint 创建一个全新的独立 `.revplugin` 插件项目，严格按以下步骤执行:

### 第一步：拉取 ReveriePaint 官方仓库作为只读参考（勿修改其中任何文件）
1. 检查当前工作区或父目录下是否已存在 ReveriePaint 源码仓库；如果不存在，请先执行:
   `git clone --depth 1 https://github.com/LanRhyme/ReveriePaint.git ./_reverie_ref`
   （若已有本地源码仓库可跳过克隆直接引用其路径；严禁向官方仓库内写入任何新插件代码或改动）
2. 优先阅读官方仓库中的以下权威资料，确保 100% 遵循最新规范:
   - Skill 规范: `.agents/skills/reverie-plugin-dev/SKILL.md`
   - 插件文档目录: `docs/plugin/README.md` 及相关子文档
   - 官方样例参考: `plugin-samples/`（特别是 `selftest`）

### 第二步：创建独立的统一标准插件项目仓库
1. 在参考仓库之外新建一个独立的插件项目目录（例如 `./my-reverie-plugin/`），执行 `git init` 建立独立 Git 仓库，并添加 `.gitignore`（忽略 `dist/`、`.DS_Store` 等产物）
2. 使用官方仓库的脚手架脚本初始化统一项目结构:
   `python3 <reverie_ref>/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --init . --type <script_js|filter_shader|pixel_wasm|resource_pack> --id <plugin_id> --name "<plugin_name>"`
3. 在独立项目内提供 `README.md`、`i18n/zh-CN.json` 中文本地化，以及一个一键构建脚本（如 `pack.sh`）用于调用 `<reverie_ref>/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --pack . --out ./dist/<plugin_id>.revplugin`

### 第三步：按我的具体需求编码并完成校验打包
- **插件 ID**: 【例如 org.example.myplugin】
- **插件名称**: 【填写插件名称】
- **插件类型**: 【让 AI 自动评估，或指定 script_js / filter_shader / pixel_wasm / resource_pack】
- **功能需求**:
  1. 【功能点 1】
  2. 【功能点 2】
- **UI 与交互需求**: 【params.json 参数面板 / 控件树面板 / WebView HTML 面板 / 独立工具与落笔调制 / 无】

### 第四步：交付验收
完成后在独立插件项目中运行 `pack_plugin.py --check .` 与 `--pack . --out ./dist/...revplugin` 确认零错误，输出项目目录树、所需权限清单与 `.revplugin` 产物路径
```

---

## 方式二：网页端对话 AI 系统提示词（无终端环境）

如果你正在使用网页端 AI（ChatGPT、Claude、Gemini、DeepSeek 等）无法自动执行 `git clone`，可将下方提示词直接发给它；它会为你设计独立的插件项目结构与全部文件，并附带「克隆官方仓库校验脚本 + 本地一键打包」的命令:

```markdown
你是一位资深 ReveriePaint 插件开发工程师，请帮我设计并创建一个**独立的 `.revplugin` 插件项目**（不要假设我在修改 ReveriePaint 客户端源码仓库），输出完整的独立项目目录树、全部文件内容、Git 初始化与打包命令

### 一、独立项目结构与打包规范
请按以下统一标准布局创建独立项目（`manifest.json` 放在项目根目录以便直接打入 ZIP 根层，不套外层同名文件夹）:
```text
my-reverie-plugin/
├─ .gitignore          # 忽略 dist/、*.revplugin
├─ README.md           # 中文使用说明（<= 128 KiB）
├─ manifest.json       # 插件清单（<= 64 KiB）
├─ params.json         # 可选声明式参数（<= 64 KiB）
├─ i18n/zh-CN.json     # 中文本地化
├─ scripts/ | shaders/ | wasm/ | ui/ | palettes/
└─ pack.sh             # 一键校验并输出 dist/<id>.revplugin（可复用 ReveriePaint 官方仓库 pack_plugin.py）
```
并在最终说明中给出以下命令供我在本地校验打包:
1. `git clone --depth 1 https://github.com/LanRhyme/ReveriePaint.git ../ReveriePaint`（克隆官方参考仓库获取校验脚本）
2. `python3 ../ReveriePaint/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --pack . --out ./dist/<id>.revplugin`（无参考仓库时回退使用 `zip -r ./dist/<id>.revplugin . -x ".*" "dist/*" "pack.sh" "__MACOSX/*"`）

### 二、Manifest 与权限硬约束
1. `manifest.json` 必填字段: `schemaVersion: 1`、`apiVersion: 1`、`id`（3..128 位小写字母数字点/横线/下划线）、`name`、`version` (Semver `"1.0.0"`)、`minAppVersion` (`"1.12.0"`)、`type`（`"script_js"` | `"filter_shader"` | `"pixel_wasm"` | `"resource_pack"`）
2. 主入口字段必须真实存在: `script` / `shader` / `wasm` / (`palette`|`gradient`|`pattern`|`brushes`)；禁止路径出现 `..`、`.`、`/`、`\`、`~`
3. 最小权限原则，仅从以下白名单声明:
   - 低危: `"document_meta"`, `"layer_read"`, `"selection_read"`, `"palette_read"`, `"collab_read"`, `"workspace"`
   - 高危: `"layer_write"`, `"selection_write"`, `"palette_write"`, `"canvas_write"`, `"export"`, `"network"`, `"brush_write"`, `"stylus_write"`, `"model_infer"`, `"file_io"`, `"plugin_bus"`
4. `tools[]` / `panels[]` / `dialogs[]`（各 `<= 8` 条）仅限 `type: "script_js"` 声明

### 三、运行时规范
1. **QuickJS (`script_js`)**: 无 Node.js / DOM，仅提供 `host.invoke(method, argsObject)`、`host.log(...)` 与 `host.base64.{encode,decode}`；返回值是 JSON 字符串，必须 `const res = JSON.parse(host.invoke(...)); if (!res.ok) throw new Error(res.error);`；`pixels.read`/`pixels.write` 为预乘 RGBA8 Base64；工具 `stroke` 落笔回调内**禁止**调用 `host.invoke`（只读 `ctx.snapshot`，返回 `{size, opacity, flow, secondaryColor, overlay}`）
2. **控件树 / WebView**: 控件树 `select` 最多 16 项且为字符串数组，`slider` 值须严格处于 `[min, max]`；WebView HTML (`panels[].html`) 自动注入 `--rv-bg`/`--rv-panel`/`--rv-text`/`--rv-accent` 等莫兰迪 CSS 变量与 `window.reverie.{invoke, invokeAsync, log}` 异步桥
3. **Shader (`filter_shader`)**: GLES2 Fragment Shader，`varying vec2 vTexCoord;` 顶向下，`uInput`/`gl_FragColor` 为**预乘 RGBA**，调色须先 `src.rgb / max(src.a, 1e-5)` 还原再乘回 `src.a`
4. **WASM (`pixel_wasm`)**: 导出 `memory` 与 `int32_t process(w, h, paramsOffset, paramsLen)`，C/C++ 访问地址 `0` 处像素必须用 `volatile uint8_t *`

### 四、我的插件需求
- **插件目标**: 【用 1~3 句话描述需求】
- **预期交互与参数**: 【滑杆 / 选色 / 悬浮面板 / 工具 / 纯资源包】
```

---

## 方式三：按场景细分的专用提示词模板

以下模板默认搭配 **方式一** 使用（要求 AI 先只读克隆 ReveriePaint 参考仓库，再在外部创建独立插件仓库并用 `pack_plugin.py` 打包）:

### 1. 脚本宏 / 自动化工作流 (`script_js` + `actions[]`)

```text
请先克隆 https://github.com/LanRhyme/ReveriePaint.git 作为只读参考仓库（读取 .agents/skills/reverie-plugin-dev/SKILL.md 与 docs/plugin/），然后在仓库外新建独立的 Git 插件项目目录（不要在 ReveriePaint 源码内新建文件），用 pack_plugin.py --init 初始化后帮我实现一个 `script_js` 自动化插件:
- 需求: 【例如：一键为当前线稿图层下新建铺色组与阴影正片叠底剪切蒙版层】
- 约束:
  1. 使用最小权限集（仅读取用 layer_read + document_meta，建组建层与剪切蒙版加 layer_write）
  2. 多动作通过 `manifest.actions[]` 暴露，使用 `JSON.parse(host.invoke(...))` 检查 `res.ok`
  3. 完成后使用 `pack_plugin.py --check .` 与 `--pack . --out ./dist/...revplugin` 校验并打包
```

### 2. WebView HTML / 控件树悬浮面板 (`script_js` + `panels[]`)

```text
请先克隆 https://github.com/LanRhyme/ReveriePaint.git 作为只读参考仓库（读取 .agents/skills/reverie-plugin-dev/SKILL.md 与 docs/plugin/SCRIPT-AND-UI-GUIDE.md），然后在仓库外新建独立的插件项目仓库，用 pack_plugin.py --init 初始化后帮我编写一个悬浮面板插件:
- 需求: 【例如：配色参考与一键色卡提取悬浮窗 / 对称辅助线参数微调面板】
- 界面选型: WebView HTML（声明 panels[].html），使用宿主注入的 `--rv-bg`、`--rv-panel`、`--rv-text`、`--rv-accent` 等莫兰迪主题 CSS 变量与 `await window.reverie.invokeAsync(method, args)`；若采用控件树 DSL 则确保节点 <= 64 且滑杆值严格处于 [min, max] 内
- 约束: 禁止外网加载与 localStorage，最后用 `pack_plugin.py --pack . --out ./dist/...revplugin` 验证打包
```

### 3. 实时 GPU 滤镜 (`filter_shader`)

```text
请先克隆 https://github.com/LanRhyme/ReveriePaint.git 作为只读参考仓库（读取 .agents/skills/reverie-plugin-dev/SKILL.md、docs/plugin/SHADER-WASM-AND-ASSETS.md 与 plugin-samples/sample-tint-filter/），然后在仓库外新建独立的插件项目仓库，用 pack_plugin.py --init --type filter_shader 初始化后实现以下实时滤镜:
- 视觉效果: 【例如：日式赛璐璐色差与柔光辉光滤镜 / 二值网点半调滤镜】
- 要求:
  1. 在 `params.json` 设计 2~4 个调节参数（float / toggle / color / select / point2d）
  2. 严格遵循 GLES2 预乘 RGBA 约定（运算前先除以 `max(src.a, 1e-5)` 还原直通色，输出前乘回 `src.a`）
  3. 仅申请 `["layer_read", "layer_write"]` 权限，提供 `i18n/zh-CN.json` 并通过 `pack_plugin.py --pack` 打包到 `./dist/`
```

### 4. 色板 / 渐变 / 图案 / 笔刷资源包 (`resource_pack`)

```text
请先克隆 https://github.com/LanRhyme/ReveriePaint.git 作为只读参考仓库（读取 .agents/skills/reverie-plugin-dev/SKILL.md 与 docs/plugin/SHADER-WASM-AND-ASSETS.md），然后在仓库外新建独立的插件项目仓库，用 pack_plugin.py --init --type resource_pack 初始化后整理生成以下资源包插件:
- 内容: 【例如：莫兰迪秋日配色板（12 色）+ 纸纹叠加渐变presets】
- 要求: `permissions` 仅申请 `["palette_write"]`，遵循 reverie-palette / reverie-gradients / reverie-patterns 格式规范，最后通过 `pack_plugin.py --pack` 打包至 `./dist/`
```
