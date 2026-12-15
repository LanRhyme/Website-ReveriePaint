# QuickJS 脚本与交互 UI 开发指南

## 1. QuickJS 运行环境与基础工具

ReveriePaint 静态内置 `quickjs-ng` 作为 `script_js` 运行引擎:

- **资源配额**: 宏脚本/控制台为 `32 MiB` 堆 / `1 MiB` 栈（`eval 5s` / `call 10s`）；常驻控件树面板与落笔回调为 `16 MiB` 堆 / `1 MiB` 栈
- **全局桥接对象**:
  - `host.invoke(method, argsObject) -> string`: 返回 JSON 字符串 `{"ok":bool,"value":...|"error":...}`，脚本侧须 `JSON.parse` 取值；入参包含 `BigInt` 或循环引用时会抛出 JS 异常，未显式返回值或返回 `undefined` 时 `value` 收口为 `null`
  - `host.log(...args)`: 输出至管理页「运行日志」，在「脚本控制台」运行期间同步以 `[log] <msg>` 实时回显至输出区
  - `console.log` / `info` / `warn` / `error`: 全局别名，复用 `host.log` 与控制台实时回显
  - `host.base64.encode(Uint8Array)` / `host.base64.decode(string)`: 内置高效 Base64 编解码

```js
function invoke(method, args) {
  const res = JSON.parse(host.invoke(method, args || {}));
  if (!res.ok) throw new Error(res.error || "host invoke failed");
  return res.value;
}

function main(params) {
  const doc = invoke("document.info");
  console.log("document:", doc.width, "x", doc.height, "params:", JSON.stringify(params));
  return { ok: true };
}
```

- **脚本内调用 WASM (`wasm.run`)**: `script_js` 申请 `document_meta` 权限后，可经 `invoke("wasm.run", { module: "wasm/main.wasm", width, height, data, params, timeoutMs })` 就地处理 Base64 预乘 RGBA8 缓冲并返回 `{width, height, format: "rgba8_premul", data}`
- **大画布局部贴图 (`layers.stampImage`)**: 当画布总像素超过 `pixels.write` 的 `4M px` 上限时，可用 `invoke("layers.stampImage", { index?, x?, y?, data? | workspace? })` 把单张 `<= 2048×2048`、编码 `<= 16 MiB` 的 PNG/WebP 原位合成进目标图层（不限制画布总像素，不按选区裁剪，单步撤销）；`data` 与 `workspace` 只能传一个，WebView 请走 `invokeAsync`

## 2. 受限控件树 DSL (`PluginWidgetTree`)

当 `panels[]`、`dialogs[]` 或 `settings` 不含 `html` 与 `params` 字段时，以及 `homeWidgets[]` 不含 `html` 时，宿主通过 `ctx = { surface, id, action, value, state }` 调用声明入口，脚本返回 `{ tree: { title?, width?, collapsedStatus?, items }, state? }`

::: tip 严格校验约定
控件树校验遵循 fail-closed 策略: `slider` 数值超限不自动钳制，缺失 `label` 不回落，任何超限将报错阻断整棵树
:::

### 结构预算

- **整树 JSON**: `<= 512 KiB`
- **常规节点数**: `<= 64`（`list` 内部节点独立计数，单列表 `<= 200` 项、单项 `<= 12` 节点、合计 `<= 1600` 节点）
- **嵌套深度**: `<= 4`（顶层 `items` 为第 `1` 层）
- **文本长度上限**: `title <= 60`、`label <= 100`、`text <= 500`、`input <= 200`、`badge <= 100`、`valueText <= 40`

### 支持的 33 种节点类型与收起态状态

- **布局容器 (6 种)**:
  `section`（`{label, items}`，非空）、`row`（`{gap?, equal?, items}`）、`column`（`{gap?, items}`）、`grid`（`{columns, gap?, items}`）、`card`（`{title?, items}`）、`collapsible`（可折叠组，`{title, expanded?, items}`）
- **基础与扩展交互组件 (24 种)**:
  - `text`、`button`（`style`: `default` / `primary` / `danger`）、`slider`、`toggle`、`select`（选项 `1..16`）、`color`（`#RRGGBB`）、`spacer`、`divider`、`input`（聚焦自动屏蔽画布快捷键）、`progress`、`badge`（`tone`: `neutral` / `accent` / `warning` / `error`）、`tabs`（`2..6` 项）、`swatches`（`1..24` 色块）
  - `stepper`（步进计数器）、`range_slider`（双滑块范围选择）、`chips`（单/多选标签片）、`dropdown`（紧凑下拉选择器）、`callout`（语义提示块）、`stat`（大字号数值指标卡）、`kv`（键值行）、`textarea`（多行输入，聚焦屏蔽快捷键）、`icon_button`（内置或 `pkg:` 图标按钮）、`curve`（交互样条曲线编辑器，点空处加点、双击删中间点）、`angle`（`0..360°` 圆形角度旋钮）
- **自绘交互画布 `canvas`**:
  支持 `rect`、`circle`、`line`、`path`（`<= 64` 点）、`arc`、`gradientRect`、`text` 等最多 `128` 条矢量指令与最大 `256x256` RGBA8888 像素缓冲；指定 `id` 时响应点击/拖拽事件 `{ phase: "tap" | "move" | "end", x, y }`
- **位图显示 `image`**:
  仅接受 `{type:"workspace", key, rev?}`（推荐大图，更新同 key 时须换 `rev`）、`{type:"package", path, rev?}` 或 `{type:"inline", dataBase64}`（`<= 64 KiB`），`fit` 支持 `contain` / `cover` / `fill`
- **虚拟化列表 `list` 与收起态 `collapsedStatus`**:
  `{ height (60..480), gap, items: [{ key?, nodes }] }`，列表项内禁止继续嵌套 `list`；顶层可选 `collapsedStatus: { text?, subText?, badge?, color?, progress?, progressColor? }`（或在任意面板调用 `panel.setStatus`）控制收起态圆球/自适应状态胶囊

## 3. 沙盒 WebView HTML UI (`PluginWebViewHost`)

当 `panels[]`、`dialogs[]`、`settings` 或 `homeWidgets[]` 声明 `"html": "ui/index.html"` 时，宿主在隔离虚拟源（`https://<sanitized>-<hash16>.plugin.reverie.local/`）内加载本地 HTML:

- **隔离策略**: 禁用 `domStorage`，严格拦截一切外网请求与跨插件跳转，强制注入 `CSP` 与 `nosniff` 响应头，并在聚焦时自动屏蔽画布快捷键
- **莫兰迪主题 CSS 变量**:
  自动同步 `--rv-bg`、`--rv-panel`、`--rv-panel-hi`、`--rv-text`、`--rv-sub-text`、`--rv-accent`、`--rv-accent-hi`、`--rv-on-accent`、`--rv-hairline`、`--rv-warning`、`--rv-error`、`--rv-radius-panel`、`--rv-radius-card` 并在主题切换时派发 `reverie-theme-change` 事件
- **宿主桥 `window.reverie`**:
  - `window.reverie.invoke(method, argsObject)` — 同步返回已解析对象 `{ok, value|error}`
  - `await window.reverie.invokeAsync(method, argsObject)` — 在后台 IO 协程执行并返回 `Promise`
  - `window.reverie.on(type, handler)` / `off(type, handler)` — 订阅宿主推送事件与 `"pointer"` 实时笔尖追踪（需 `document_meta` 权限），`on()` 返回取消订阅函数
  - `window.reverie.closePanel()` — 从 WebView 内主动关闭宿主浮动面板（主页小组件没有浮动面板，调用为空操作）
  - `window.reverie.log(...args)` — 输出诊断日志

### 主页小组件 (`homeWidgets[]`)

`script_js` 可在 `manifest.json` 声明最多 `8` 个 `homeWidgets[]`，宿主将其注册为画室主页可自定义卡片:

- **声明字段**: `id`、`name`、`description?`、`icon?`，以及 `entry`（控件树入口）或 `html`（沙盒 HTML 入口）至少其一（`html` 优先）；`html` 可配 `height`（`96..480`，内容区高度）；`icon` 用作卡片头部与编辑托盘图标
- **添加与布局**: 用户在主页「编辑布局」→「已隐藏卡片」托盘中添加；小组件与内建卡片一起拖拽排序、隐藏并持久化到 `home_card_layout`（键 `plugin:<pluginId>:<widgetId>`）；最多同时展示 `4` 个插件小组件
- **控件树入口**: 宿主以 `{ surface: "home_widget", id: "<widgetId>", action, value, state }` 调用 `entry`，脚本返回 `{ tree, state }`；`tree.width` 被忽略（卡片铺满所在列），交互控件回传 `(id, value)` 与面板一致
- **HTML 入口**: 复用与面板相同的沙盒 WebView、CSP、`--rv-*` 主题变量与 `window.reverie` 桥接，页面填满声明高度的内容区；进入编辑布局或滚出视口时卸载 WebView，回到视口后重新加载
- **刷新与生命周期**: 卡片右上角刷新按钮对控件树重新调用入口（`action = null`），对 HTML 重新载入 WebView；只有滚动进入视口的小组件才保留常驻沙盒，滚出视口会销毁沙盒并保留控件树缓存，隐藏或离开主页则完全清理；插件停用/卸载同步隐藏并清理，覆盖升级自动刷新控件树或重载 WebView
- **运行上下文**: 主页没有打开的画布文档，`document.*` / `layers.*` / `pixels.*` 等文档接口可能失败或返回空，请优先使用 `store.*` / `settings.*` / `palette.*` / `net.*` 等应用级接口并检查返回值的 `ok`；联网须申请 `network` 权限，HTML 内直接 `fetch()` 会被 CSP 拦截，应通过 `window.reverie.invokeAsync("net.fetch" | "net.request", ...)` 调用宿主网络能力

## 4. 工具落笔回调 (`tools[].stroke`)

`script_js` 在 `manifest.tools[]` 中声明 `"stroke": { "onStart", "onMove", "onEnd", "intervalMs"? }` 后，可对画笔落笔过程做出逐帧响应:

- **零阻塞派发**: 运行于独立 `reverie-plugin-stroke-dispatch` 线程，绝不阻塞触摸与出墨线程
- **禁用 `host.invoke`**: 回调执行时运行令牌锁定为 `STROKE_CALLBACK_TOKEN`，所有 `host.invoke` 均被拦截返回 `script run superseded`
- **通过 `ctx.snapshot` 只读感知**: 宿主在落笔帧将 `doc`、`view`、`brush`、`selection` 分组直接注入 `ctx.snapshot`（未取到的分组缺席）
- **返回值白名单**: 可省略或返回 `{ size?, opacity?, flow?, secondaryColor?, overlay? }`，其中 `overlay` 可在抬笔前实时绘制独立回调辅助图形，连续失败多次后工具自动安全断开且保留画布已有笔迹

## 5. 跨插件消息总线与定时任务

- **总线 (`bus.emit` / `bus.poll`)**: 须同时申请 `plugin_bus` 权限并在 `manifest.bus` 中明确声明 `publish` 与 `subscribe` 主题集合，消息体由宿主自动打上真实 `from` 发送者标识
- **定时器 (`jobs.after` / `jobs.afterScript` / `jobs.cancel`)**: 支持最长 `10` 分钟延时（每插件同时最多 `8` 个），插件停用、升级、卸载或切换文档时按 `pluginId` 定向清理，不波及其他插件
