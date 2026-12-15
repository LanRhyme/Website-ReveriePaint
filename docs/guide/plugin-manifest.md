# 包结构、Manifest 与声明式参数规范

`.revplugin` 是标准 ZIP 压缩包，根目录下必须直接放置 `manifest.json`（切勿额外套一层同名文件夹），全部内部资源均以包内安全相对路径声明

## 安装包安全预算 (`PluginPackageLimits`)

| 校验项 | 硬性上限 | 说明 |
| :--- | :--- | :--- |
| ZIP 条目总数 | `512` | 含目录与文件条目 |
| 单条目解压大小 | `32 MiB` | 安装期按实际写出字节实时记账 |
| 整包解压总量 | `64 MiB` | 防止压缩炸弹撑爆存储 |
| 压缩膨胀比 | `100x` | 实际写出 > 声明 `compressedSize * 100` 判为压缩炸弹 |
| 路径最大长度 | `256` 字符 | 禁绝对路径、`..`、`.`、反斜杠、控制字符及尾部点或空格 |
| `manifest.json` / `params.json` / 资源清单 | `64 KiB` | — |
| `README.md` | `128 KiB` | 支持在详情页渲染 Markdown，可随 `i18n` 本地化覆盖 |
| 图标文件 | `1 MiB` | 超限将跳过加载 |
| 脚本 / Shader 源码运行时读取 | `256 KiB` | — |
| WASM 模块运行时读取 | `16 MiB` | — |

## `manifest.json` 完整字段示例

```json
{
  "schemaVersion": 1,
  "apiVersion": 1,
  "id": "org.example.studio",
  "name": "Example Studio",
  "version": "1.0.0",
  "minAppVersion": "1.12.0",
  "maxAppVersion": "2.0.0",
  "type": "script_js",
  "author": "Author",
  "description": "Plugin summary",
  "license": "GPL-3.0",
  "homepage": "https://example.com",
  "category": "Utility",
  "tags": ["macro", "ui"],
  "permissions": ["document_meta", "layer_read", "layer_write"],
  "script": "scripts/main.js",
  "params": "params.json",
  "icon": "icon.png",
  "readme": "README.md",
  "i18n": {
    "zh-CN": "i18n/zh-CN.json"
  },
  "bus": {
    "publish": ["org.example.state"],
    "subscribe": ["org.other.signal"]
  },
  "actions": [
    { "id": "runStep", "name": "Run Step", "entry": "runStep", "description": "Execute step", "shortcut": "Ctrl+Shift+P", "mode": "tap", "stylus": true },
    { "id": "holdTool", "name": "Hold Action", "entry": "onHoldStart", "mode": "hold", "onRelease": "onHoldEnd", "shortcut": "H" }
  ],
  "tools": [
    {
      "id": "inkHelper",
      "name": "Ink Helper",
      "icon": "icons/tool.png",
      "entry": "onToolRun",
      "params": "tool_params.json",
      "shortcut": "Alt+I",
      "holdTemporary": true,
      "stylus": true,
      "stroke": { "onStart": "onStrokeStart", "onMove": "onStrokeMove", "onEnd": "onStrokeEnd", "intervalMs": 16 }
    }
  ],
  "panels": [
    { "id": "mainPanel", "name": "Studio Panel", "html": "ui/panel.html", "width": 260, "height": 320, "holdMode": false, "stylus": true }
  ],
  "dialogs": [
    { "id": "exportDlg", "name": "Settings", "entry": "renderDialog", "width": 320, "height": 280, "stylus": false }
  ],
  "homeWidgets": [
    { "id": "palette", "name": "Home Palette", "description": "Quick swatches", "entry": "homePalette", "icon": "icons/palette.png" },
    { "id": "note", "name": "Quick Note", "html": "ui/note.html", "height": 180 }
  ],
  "settings": {
    "params": "settings.json",
    "height": 320
  },
  "listeners": [
    { "event": "tool.changed", "entry": "onToolChanged", "throttleMs": 120 }
  ]
}
```

## 顶层字段与入口要求

| 字段 | 必填 | 格式与范围限制 |
| :--- | :--- | :--- |
| `schemaVersion` / `apiVersion` | 可选 | 缺省均为 `1`，当前仅允许 `1` |
| `id` | 是 | `3..128` 字符，小写字母/数字开头，仅允许 `[a-z0-9._-]`，禁连续点与首尾点 |
| `name` | 是 | 非空，`<= 100` 字符 |
| `version` / `minAppVersion` | 是 | Semver 格式 `^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$` |
| `maxAppVersion` | 否 | 相同 Semver 格式 |
| `type` | 是 | `filter_shader` / `script_js` / `pixel_wasm` / `resource_pack` |
| `permissions` | 否 | 权限数组，详见 [Host API 手册](/guide/plugin-api)，未知权限直接拒绝 |
| `author` / `description` | 否 | `<= 100` / `<= 2000` 字符 |
| `license` / `homepage` / `category` / `tags` | 否 | `license` 建议填 SPDX 标识（许可边界见 [许可例外与合规政策](/guide/plugin-policy)），`homepage` 须为 `http://` 或 `https://`，`tags` 去重后 `<= 8` 条 |
| `i18n` | 否 | 最多 `16` 个 locale 键，匹配 `^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$` |

按类型对应的主入口:

- `filter_shader` → 必填 `shader`
- `pixel_wasm` → 必填 `wasm`
- `script_js` → 必填 `script`
- `resource_pack` → `palette`、`gradient`、`pattern`、`brushes` 四者至少其一

::: warning 类型限定
`tools`、`panels`、`dialogs`、`homeWidgets` 仅允许 `script_js` 类型声明，其余类型声明它们会直接导致安装解析失败
:::

## 子条目 (`actions` / `tools` / `panels` / `dialogs` / `homeWidgets`)、`settings`、`listeners` 与 `bus`

- 五类列表均最多声明 `8` 条，要求每条 `id` 在数组内唯一且为 ASCII 标识符（`^[A-Za-z_][A-Za-z0-9_]{0,63}$`）
- `actions` / `tools` / `panels` / `dialogs` 支持可选 `description`（`<= 200` 字符）、推荐 `shortcut`（`<= 64` 可打印 ASCII，不覆盖内置及用户自定义绑定）以及 `stylus` 布尔值（缺省 `true`，设为 `false` 时隐藏不进笔身按键绑定器）；`homeWidgets[]` 支持可选 `description` 与 `icon`（包内安全相对路径，`<= 1 MiB`），不使用 `shortcut` / `stylus`
- `actions[].mode` / `onRelease`: `mode` 可选 `"tap"`（默认）或 `"hold"`（按住触发），仅 `mode == "hold"` 允许指定 `onRelease` 松开回调
- `tools[].holdTemporary`: 布尔值（缺省 `false`），开启后支持按住快捷键临时切换并在松开后恢复原工具
- `tools[].stroke`: `{ onStart, onMove, onEnd, intervalMs? }`，`intervalMs` 范围 `1..32 ms`（缺省 `32`）
- `panels[]` 初始声明 `width` `160..420`、`height` `120..480`（运行期可用 `panel.setBounds` 实时扩调至 `120..560` x `96..640`），支持 `holdMode: true` 与 `holdAnchor` (`"cursor" | "center" | "last"`)；`dialogs[]` 允许 `width` `220..460`、`height` `140..480`，二者均可附加 `html` 或 `params`
- `homeWidgets[]`: 声明主页小组件，`entry` 与 `html` 至少给出其一（`html` 优先），`html` 可附带 `height`（`96..480`，控件树形态自适应内容高度）；`icon` 用作卡片与编辑托盘图标；小组件键为 `plugin:<pluginId>:<widgetId>`
- `settings`: 可选顶层对象 `{ params?, entry?, html?, height? }`（至少给出前三种形态之一，`entry` 与 `html` 限 `script_js`，`height` 限 `140..480`），自动挂载为插件详情对话框内的独立持久化「设置」标签页
- `listeners`: 可选数组（最多 `16` 条，限 `script_js` 且须申请 `document_meta` 权限），每条 `{ event, entry, throttleMs? }` 按 `50..5000 ms`（缺省 `120`）节流并在宿主空闲时异步回调；`event` 白名单包含 `document.opened` / `saved` / `closed`、`layers.changed`、`layer.activeChanged`、`selection.changed`、`brush.changed` / `sizeChanged` / `opacityChanged` / `flowChanged`、`color.changed`、`tool.changed` / `tool.options.changed`、`guide.changed`、`viewport.changed`、`history.changed`、`filter.committed`、`stylus.changed` / `stylus.button`、`animation.frameChanged`、`canvas.resized`、`panel.opened` / `closed` / `collapsed` / `boundsChanged`、`shortcut.down` / `up`
- `bus`: 仅允许 `publish` 与 `subscribe` 两个字符串数组（各 `<= 32` 条），须同时申请 `plugin_bus` 权限，主题命名必须为 `^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$`（禁 `*` 与空白）

## `params.json` 声明式参数表单

用于滤镜插件、脚本主入口、独立工具及声明式面板/对话框，宿主自动渲染为莫兰迪风格控件:

```json
{
  "params": [
    { "key": "amount", "type": "float", "label": "Amount", "default": 0.5, "min": 0, "max": 1, "step": 0.01 },
    { "key": "radius", "type": "int",   "label": "Radius", "default": 4, "min": 1, "max": 64, "step": 2 },
    { "key": "invert", "type": "toggle","label": "Invert", "default": false },
    { "key": "tint",   "type": "color", "label": "Tint",   "default": "#FF8A65" },
    { "key": "mode",   "type": "select","label": "Mode",   "default": "soft",
      "options": [ { "value": "soft", "label": "Soft" }, { "value": "hard", "label": "Hard" } ] },
    { "key": "center", "type": "point2d","label": "Center","default": [0.5, 0.5], "min": [0, 0], "max": [1, 1] }
  ]
}
```

- 最多 `64` 个控件，`key` 为全表唯一的 ASCII 标识符
- `float` / `int` 要求 `min < max`（`int.step >= 1`、`float.step >= 0`），`select` 支持 `1..64` 条选项，`color` 为 `#RRGGBB` / `#AARRGGBB`，`point2d` 使用 `y` 轴向下归一化坐标

## `models.json` 端侧 ONNX 模型清单与 `i18n`

- **端侧模型 (`models.json`)**: 为避免插件包超过 64 MiB，大体积 ONNX 模型不在包内随行，而是在根目录放置 `models.json`（`format: "reverie-models"`，最多 `8` 条），由用户授权 `model_infer` 后按 `https://` + 纯 DNS 主机名 + `sha256` + `sizeBytes <= 128 MiB` 下载校验，v1 仅支持 `float32` 张量并禁止 external data
- **国际化 (`i18n/<locale>.json`)**: 支持覆盖 `"name"`、`"description"`、`"readme"`、`"params"`、`"options"`、`"actions"`、`"tools"`、`"panels"`、`"dialogs"` 与 `"homeWidgets"` 文案，先匹配完整语言标签再回落语言主标签与默认文本；`homeWidgets` 映射键与声明中的小组件 `id` 一致
