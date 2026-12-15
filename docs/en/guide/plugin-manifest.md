# Package Structure, Manifest & Declarative Params

A `.revplugin` is a standard ZIP archive with `manifest.json` placed directly at the root (never wrapped in an extra folder of the same name), and every internal resource is declared with a safe relative path inside the package.

## Install package security budget (`PluginPackageLimits`)

| Check | Hard limit | Notes |
| :--- | :--- | :--- |
| Total ZIP entries | `512` | Includes directory and file entries |
| Uncompressed size per entry | `32 MiB` | Metered live against the bytes actually written during install |
| Total uncompressed package size | `64 MiB` | Keeps a compression bomb from blowing up storage |
| Compression expansion ratio | `100x` | Writing more bytes than the declared `compressedSize * 100` counts as a compression bomb |
| Maximum path length | `256` characters | Absolute paths, `..`, `.`, backslashes, control characters and trailing dots or spaces are rejected |
| `manifest.json` / `params.json` / resource manifest | `64 KiB` | — |
| `README.md` | `128 KiB` | Rendered as Markdown on the details page, and localizable through `i18n` overrides |
| Icon file | `1 MiB` | Loading is skipped when over the limit |
| Script / shader source read at runtime | `256 KiB` | — |
| WASM module read at runtime | `16 MiB` | — |

## Full `manifest.json` field example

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

## Top-level fields and entry requirements

| Field | Required | Format and range constraints |
| :--- | :--- | :--- |
| `schemaVersion` / `apiVersion` | Optional | Both default to `1`, and only `1` is allowed for now |
| `id` | Yes | `3..128` characters, starts with a lowercase letter or digit, only `[a-z0-9._-]` is allowed, with no consecutive dots and no leading or trailing dot |
| `name` | Yes | Non-empty, `<= 100` characters |
| `version` / `minAppVersion` | Yes | Semver format `^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$` |
| `maxAppVersion` | No | Same semver format |
| `type` | Yes | `filter_shader` / `script_js` / `pixel_wasm` / `resource_pack` |
| `permissions` | No | Permission array, see the [Host API manual](/en/guide/plugin-api); unknown permissions are rejected outright |
| `author` / `description` | No | `<= 100` / `<= 2000` characters |
| `license` / `homepage` / `category` / `tags` | No | `license` should use an SPDX identifier (see [License Exception & Policy](/en/guide/plugin-policy)); `homepage` must be `http://` or `https://`; `tags` holds `<= 8` entries after de-duplication |
| `i18n` | No | At most `16` locale keys, each matching `^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$` |

Main entry point by type:

- `filter_shader` → `shader` is required
- `pixel_wasm` → `wasm` is required
- `script_js` → `script` is required
- `resource_pack` → at least one of `palette`, `gradient`, `pattern` or `brushes`

::: warning Type restriction
`tools`, `panels`, `dialogs` and `homeWidgets` may only be declared by the `script_js` type; declaring them on any other type makes install parsing fail outright
:::

## Sub-entries (`actions` / `tools` / `panels` / `dialogs` / `homeWidgets`), `settings`, `listeners` and `bus`

- Each of the five lists declares at most `8` entries, and every `id` must be unique within its array and be an ASCII identifier (`^[A-Za-z_][A-Za-z0-9_]{0,63}$`)
- `actions` / `tools` / `panels` / `dialogs` accept an optional `description` (`<= 200` characters), a recommended `shortcut` (`<= 64` printable ASCII characters; built-in and user-defined bindings are not overridden) and `stylus` boolean (default `true`; set to `false` to omit the entry from stylus button mappers); `homeWidgets[]` accepts an optional `description` and `icon` (safe in-package relative path, `<= 1 MiB`) and does not use `shortcut` / `stylus`
- `actions[].mode` / `onRelease`: `mode` accepts `"tap"` (default) or `"hold"` (press-and-hold); `onRelease` is only allowed when `mode == "hold"`
- `tools[].holdTemporary`: boolean (default `false`); holding the shortcut switches to the tool temporarily and reverts on release
- `tools[].stroke`: `{ onStart, onMove, onEnd, intervalMs? }`, where `intervalMs` ranges `1..32 ms` (default `32`)
- `panels[]` declares initial `width` `160..420` and `height` `120..480` (dynamically resizable at runtime to `120..560` x `96..640` via `panel.setBounds`), plus `holdMode: true` and `holdAnchor` (`"cursor" | "center" | "last"`); `dialogs[]` allows `width` `220..460` and `height` `140..480`; both may add `html` or `params`
- `homeWidgets[]`: declare home page widgets; at least one of `entry` or `html` is required (`html` takes precedence), and `html` may add `height` (`96..480`; the widget-tree form adapts to content height); `icon` is used for the card and edit-tray icon; the widget key is `plugin:<pluginId>:<widgetId>`
- `settings`: optional top-level `{ params?, entry?, html?, height? }` (at least one UI source required; `entry` and `html` require `script_js`; `height` in `140..480`), mounted inside the plugin details dialog as a persistent **Settings** tab
- `listeners`: optional array (up to `16` items, `script_js` with `document_meta` permission); each `{ event, entry, throttleMs? }` throttles within `50..5000 ms` (default `120`) and triggers asynchronously while idle; `event` must be one of `document.opened` / `saved` / `closed`, `layers.changed`, `layer.activeChanged`, `selection.changed`, `brush.changed` / `sizeChanged` / `opacityChanged` / `flowChanged`, `color.changed`, `tool.changed` / `tool.options.changed`, `guide.changed`, `viewport.changed`, `history.changed`, `filter.committed`, `stylus.changed` / `stylus.button`, `animation.frameChanged`, `canvas.resized`, `panel.opened` / `closed` / `collapsed` / `boundsChanged`, `shortcut.down` / `up`
- `bus`: only the two string arrays `publish` and `subscribe` are allowed (`<= 32` entries each), the `plugin_bus` permission must be requested as well, and topics must match `^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$` (no `*` and no whitespace)

## The `params.json` declarative parameter form

Used by filter plugins, script main entries, standalone tools and declarative panels / dialogs; the host renders it automatically as Morandi-style controls:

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

- At most `64` controls, and `key` is an ASCII identifier unique across the whole table
- `float` / `int` require `min < max` (`int.step >= 1`, `float.step >= 0`), `select` accepts `1..64` options, `color` is `#RRGGBB` / `#AARRGGBB`, and `point2d` uses normalized coordinates with the `y` axis pointing down

## The `models.json` on-device ONNX model manifest and `i18n`

- **On-device models (`models.json`)**: to keep the plugin package under 64 MiB, large ONNX models do not travel inside the package. Instead, place a `models.json` at the root (`format: "reverie-models"`, at most `8` entries); once the user grants `model_infer`, each model is downloaded and verified under these constraints: `https://` only, a plain DNS hostname, `sha256`, and `sizeBytes <= 128 MiB`. v1 supports `float32` tensors only and forbids external data
- **Localization (`i18n/<locale>.json`)**: can override the copy for `"name"`, `"description"`, `"readme"`, `"params"`, `"options"`, `"actions"`, `"tools"`, `"panels"`, `"dialogs"` and `"homeWidgets"`; the full language tag is matched first, then it falls back to the primary language tag and finally the default text; keys in `homeWidgets` match the declared widget `id`
