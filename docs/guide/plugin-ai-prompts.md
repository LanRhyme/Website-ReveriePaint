# AI 插件开发提示词与 Skill 指引

无论是使用桌面端的 AI 编程代理（如 Antigravity、Claude Code、Codex），还是直接打开网页端对话 AI（ChatGPT、Claude、Gemini、DeepSeek 等），都可以直接复制下方提示词快速生成符合 ReveriePaint 规范的 `.revplugin` 插件

## 方式一：已克隆源码仓库（调用内置 Skill）

ReveriePaint 仓库已在 `.agents/skills/reverie-plugin-dev/` 内置了专用 Skill 与脚手架打包脚本，让你的 AI 代理直接读取并执行即可:

```text
请先阅读仓库中的 .agents/skills/reverie-plugin-dev/SKILL.md 与 docs/plugin/README.md，然后按以下需求为 ReveriePaint 设计并打包一个 .revplugin 插件，最后使用 .agents/skills/reverie-plugin-dev/scripts/pack_plugin.py 完成静态校验与 ZIP 打包：

- 插件 ID: org.example.myplugin
- 插件名称: 【填写插件名称】
- 目标形态: 【自动化宏脚本 / 悬浮控制面板 / WebView HTML 面板 / GPU 滤镜 / WASM 像素处理 / 资源包】
- 具体功能需求:
  1. 【功能点 1】
  2. 【功能点 2】
- 期望 UI 控件与交互: 【滑杆 / 选色器 / 列表 / 画布交互 / 无】
```

---

## 方式二：零环境通用系统提示词（直接发给网页端 AI）

如果你没有在本地克隆源码仓库，可将下面这份自带完整架构协议的提示词复制发送给任意 AI，它就能一次性生成结构正确的全部文件与打包命令:

```markdown
你是一位资深 ReveriePaint 插件开发工程师，请帮我为 Android 原生绘画应用 ReveriePaint 设计并实现一个可直接安装的 `.revplugin` 插件，输出完整的目录结构、所有文件源代码、以及打包成 `.revplugin` ZIP 的命令

### 一、打包与目录铁律
1. `.revplugin` 是标准 ZIP 压缩包，根目录必须直接包含 `manifest.json`（禁止套一层外层父目录、禁止符号链接、单文件 <= 32 MiB、整包 <= 64 MiB）
2. 所有路径字段必须是安全相对路径（`<= 256` 字符，禁 `/`、`\`、`..`、`.`、尾部空格）
3. `manifest.json` 基础字段:
   - `schemaVersion`: 1，`apiVersion`: 1
   - `id`: 3..128 字符小写字母/数字/`.`/`-`/`_`，字母或数字开头
   - `name` (`<= 100`)、`version` (Semver 如 `"1.0.0"`)、`minAppVersion` (`"1.12.0"`)
   - `type`: 四选一 `"script_js"` | `"filter_shader"` | `"pixel_wasm"` | `"resource_pack"`
   - 对应主入口字段: `"script"` / `"shader"` / `"wasm"` / (`"palette"`|`"gradient"`|`"pattern"`|`"brushes"`)
   - `permissions`: 按最小权限原则仅从以下白名单选择:
     - 低危: `"document_meta"`, `"layer_read"`, `"selection_read"`, `"palette_read"`, `"collab_read"`, `"workspace"`
     - 高危: `"layer_write"`, `"selection_write"`, `"palette_write"`, `"canvas_write"`, `"export"`, `"network"`, `"brush_write"`, `"stylus_write"`, `"model_infer"`, `"file_io"`, `"plugin_bus"`
   - `tools[]` / `panels[]` / `dialogs[]`（各最多 8 个）**仅允许**在 `type: "script_js"` 时声明

### 二、运行时规范
1. **QuickJS (`script_js`)**:
   - 不含 Node.js / DOM / 文件系统 API，仅提供 `host.invoke(method, argsObject)`、`host.log(...)` 与 `host.base64.{encode,decode}`
   - `host.invoke` 返回 JSON **字符串**，脚本内必须 `const res = JSON.parse(host.invoke(method, args)); if (!res.ok) throw new Error(res.error);`
   - 像素读取/写回 (`pixels.read` / `pixels.write`) 使用 **Base64 预乘 RGBA8**（`rgb <= a`）
   - 若工具声明了 `stroke: {onStart, onMove, onEnd}`，落笔回调内**禁止**调用 `host.invoke`（只读 `ctx.snapshot`，返回值可包含 `{size, opacity, flow, secondaryColor, overlay}`）
2. **UI 形态（三选一）**:
   - `params.json` 表单: `{ "params": [ { "key", "type": "float"|"int"|"toggle"|"color"|"select"|"point2d", "label", "default", ... } ] }`
   - 控件树 DSL（无 `html`/`params` 的 `panels[]`/`dialogs[]`）: 入口接收 `{surface, id, action, value, state}` 并返回 `{tree: {title?, width?, items}, state}`；`select` 选项最多 16 项且为字符串数组，`slider` 值必须严格处于 `[min, max]`，`image` 优先使用 `{type:"workspace", key, rev}` 或 `{type:"package", path, rev}`
   - WebView HTML（声明 `"html": "ui/index.html"`）: 自动注入莫兰迪主题变量 `--rv-bg`/`--rv-panel`/`--rv-text`/`--rv-accent` 等，以及 `window.reverie.{invoke, invokeAsync, log}` 桥（返回已解析对象 `{ok, value|error}`）
3. **GLES Fragment Shader (`filter_shader`)**:
   - 固定顶向下 `varying vec2 vTexCoord;`
   - Built-in Uniforms: `uniform sampler2D uInput; uniform vec2 uResolution; uniform float uTime; uniform float uSeed;`
   - 参数 Uniform: `u<key>`（`float`/`int`/`toggle`/`select` -> `float`，`color` -> `vec4`，`point2d` -> `vec2`）
   - 源纹理 `uInput` 与输出 `gl_FragColor` 均为**预乘 RGBA**，调色计算须先 `src.rgb / max(src.a, 1e-5)` 还原再乘回 `src.a`
4. **WASM (`pixel_wasm`)**:
   - 导出 `memory` 与 `int32_t process(int32_t w, int32_t h, int32_t paramsOffset, int32_t paramsLen)`，返回 0 为成功
   - C/C++ 访问偏移 `0` 处预乘 RGBA8 像素必须使用 `volatile uint8_t *`，防止 `-O2` 将空指针读写优化消除

### 三、请为我实现以下插件需求
- **插件目标**: 【用 1~3 句话描述你希望插件实现的效果】
- **推荐插件类型**: 【让 AI 自动判断，或指定 script_js / filter_shader / pixel_wasm / resource_pack】
- **预期参数或界面**: 【例如：强度滑杆、颜色选择器、一个常驻快速操作面板等】
- **额外要求**: 包含 `README.md` 与 `i18n/zh-CN.json` 中文本地化，最后给出验证清单与打包 `.revplugin` 命令
```

---

## 方式三：按场景细分的专用提示词模板

### 1. 脚本宏 / 自动化工作流 (`script_js` + `actions[]`)

```text
请帮我编写一个 ReveriePaint `script_js` 自动化插件:
- 需求: 【例如：一键为当前线稿图层下新建铺色组与阴影正片叠底剪切蒙版层】
- 约束:
  1. 使用最小权限集（仅读取用 layer_read + document_meta，建组建层与剪切蒙版加 layer_write）
  2. 多动作通过 `manifest.actions[]` 暴露，每个动作对应 JS 全局函数，使用 `JSON.parse(host.invoke(...))` 检查返回值与 `res.ok`
  3. 需要操作图层属性时使用 `layers.info` / `layers.tree` / `layers.create` / `layers.setClipped` / `layers.setBlendMode` / `layers.moveIntoGroup`
  4. 输出完整 `manifest.json`、`scripts/main.js`、`i18n/zh-CN.json` 与 ZIP 打包命令
```

### 2. WebView HTML / 控件树悬浮面板 (`script_js` + `panels[]`)

```text
请帮我编写一个 ReveriePaint 悬浮面板插件:
- 需求: 【例如：配色参考与一键色卡提取悬浮窗 / 对称辅助线参数微调面板】
- 界面选型: 【请选用 WebView HTML（声明 panels[].html），使用宿主注入的 `--rv-bg`、`--rv-panel`、`--rv-text`、`--rv-accent` 等莫兰迪主题 CSS 变量，并通过 `await window.reverie.invokeAsync(method, args)` 与宿主通信；如用控件树 DSL 请确保节点数 <= 64 且滑杆值严格落在 [min, max] 内】
- 约束: 遵守单文件 <= 32 MiB、禁用外网加载与 localStorage，给出完整目录文件与 `.revplugin` 打包命令
```

### 3. 实时 GPU 滤镜 (`filter_shader`)

```text
请帮我编写一个 ReveriePaint `filter_shader` 实时滤镜插件:
- 视觉效果: 【例如：日式赛璐璐色差与柔光辉光滤镜 / 二值网点半调滤镜】
- 要求:
  1. 在 `params.json` 设计 2~4 个直观调节参数（float / toggle / color / select / point2d）
  2. 严格遵循 GLES2 Fragment Shader 规范: `varying vec2 vTexCoord;` 顶向下，`uInput` 与 `gl_FragColor` 为预乘 RGBA，所有色彩运算先除以 `max(src.a, 1e-5)` 还原直通色并在输出前乘回 `src.a`
  3. 仅申请 `["layer_read", "layer_write"]` 权限，提供完整 `manifest.json`、`params.json`、`shaders/main.frag` 与 `i18n/zh-CN.json`
```

### 4. 色板 / 渐变 / 图案 / 笔刷资源包 (`resource_pack`)

```text
请帮我整理生成一份 ReveriePaint `resource_pack` 资源包插件配置与文件结构:
- 内容: 【例如：莫兰迪秋日配色板（12 色）+ 纸纹叠加渐变presets】
- 要求:
  1. `type` 为 `"resource_pack"`，`permissions` 为 `["palette_write"]`
  2. 色板使用 `{"palettes":[{"name":"...","colors":["#RRGGBB"]}]}`，渐变使用 `{"format":"reverie-gradients","gradients":[...]}`，图案使用 `{"format":"reverie-patterns","patterns":[{"name":"...","file":"patterns/xxx.png"}]}`
  3. 提供 `manifest.json`、资源 JSON 文件与将全部文件打入 `.revplugin` 根目录的命令
```
