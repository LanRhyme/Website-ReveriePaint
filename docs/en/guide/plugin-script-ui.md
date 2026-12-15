# QuickJS Scripts & Interactive UI Guide

## 1. QuickJS runtime & basic tools

ReveriePaint statically embeds `quickjs-ng` as the `script_js` runtime engine:

- **Resource quotas**: macro scripts / console get a `32 MiB` heap and a `1 MiB` stack (`eval 5s` / `call 10s`); resident widget-tree panels and stroke callbacks get a `16 MiB` heap and a `1 MiB` stack
- **Global bridge objects**:
  - `host.invoke(method, argsObject) -> string`: returns the JSON string `{"ok":bool,"value":...|"error":...}`; the script side must `JSON.parse` it to get the value. Passing `BigInt` or a circular reference throws a JS exception; when nothing is returned explicitly or `undefined` is returned, `value` falls back to `null`
  - `host.log(...args)`: writes to **Run log** in the plugin manager page; while running in **Script console** the message is also echoed to the output area synchronously and in real time as `[log] <msg>`
  - `console.log` / `info` / `warn` / `error`: global aliases that reuse `host.log` and the console's live echo
  - `host.base64.encode(Uint8Array)` / `host.base64.decode(string)`: built-in high-performance Base64 encoding and decoding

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

- **Calling WASM from a script (`wasm.run`)**: once `script_js` has requested the `document_meta` permission, it can call `invoke("wasm.run", { module: "wasm/main.wasm", width, height, data, params, timeoutMs })` to process a Base64 premultiplied RGBA8 buffer in place and get `{width, height, format: "rgba8_premul", data}` back
- **Large-canvas local stamping (`layers.stampImage`)**: when the canvas exceeds the `4M px` limit of `pixels.write`, call `invoke("layers.stampImage", { index?, x?, y?, data? | workspace? })` to composite one PNG/WebP up to `2048×2048` and `16 MiB` encoded directly onto the target layer (no document total-pixel limit, ignores the selection, single undo step); pass only one of `data` and `workspace`, and use `invokeAsync` from WebView

## 2. Restricted widget-tree DSL (`PluginWidgetTree`)

When `panels[]`, `dialogs[]` or `settings` has neither the `html` nor the `params` field, or when `homeWidgets[]` has no `html`, the host calls the declared entry point with `ctx = { surface, id, action, value, state }`, and the script returns `{ tree: { title?, width?, collapsedStatus?, items }, state? }`

::: tip Strict validation contract
Widget-tree validation follows a fail-closed policy: an out-of-range `slider` value is not clamped automatically, a missing `label` gets no fallback, and any over-limit value raises an error that blocks the whole tree
:::

### Structure budget

- **Whole-tree JSON**: `<= 512 KiB`
- **Regular node count**: `<= 64` (`list` inner nodes are counted separately: `<= 200` items per list, `<= 12` nodes per item, `<= 1600` nodes in total)
- **Nesting depth**: `<= 4` (top-level `items` is layer `1`)
- **Text length caps**: `title <= 60`, `label <= 100`, `text <= 500`, `input <= 200`, `badge <= 100`, `valueText <= 40`

### The 33 supported node types & collapsed status

- **Layout containers (6)**:
  `section` (`{label, items}`, non-empty), `row` (`{gap?, equal?, items}`), `column` (`{gap?, items}`), `grid` (`{columns, gap?, items}`), `card` (`{title?, items}`), `collapsible` (expandable section `{title, expanded?, items}`)
- **Basic & extended interactive widgets (24)**:
  - `text`, `button` (`style`: `default` / `primary` / `danger`), `slider`, `toggle`, `select` (options are a plain string array of `1..16` entries; `value` is the index), `color` (`#RRGGBB`), `spacer`, `divider`, `input` (focusing masks canvas shortcuts automatically so a layer is not deleted by accident), `progress`, `badge` (`tone`: `neutral` / `accent` / `warning` / `error`), `tabs` (`2..6` items), `swatches` (`1..24` color chips)
  - `stepper` (stepped counter), `range_slider` (dual-thumb range), `chips` (single / multi-select chips), `dropdown` (compact menu selector), `callout` (semantic banner), `stat` (large metric card), `kv` (key-value row), `textarea` (multi-line input with shortcut guard), `icon_button` (built-in or `pkg:` icon button), `curve` (interactive spline curve editor, tap blank to add and double-tap middle point to remove), `angle` (`0..360°` circular dial)
- **Self-drawn interactive canvas `canvas`**:
  supports up to `128` vector commands such as `rect`, `circle`, `line`, `path` (`<= 64` points), `arc`, `gradientRect` and `text`, plus an RGBA8888 pixel buffer of up to `256x256`; when an `id` is given it responds to tap / drag events `{ phase: "tap" | "move" | "end", x, y }`
- **Bitmap display `image`**:
  accepts only `{type:"workspace", key, rev?}` (recommended for large images; bump `rev` when updating the same key), `{type:"package", path, rev?}` or `{type:"inline", dataBase64}` (`<= 64 KiB`); `fit` supports `contain` / `cover` / `fill`
- **Virtualized list `list` & `collapsedStatus`**:
  `{ height (60..480), gap, items: [{ key?, nodes }] }` (nested `list` inside an item is forbidden); optional top-level `collapsedStatus: { text?, subText?, badge?, color?, progress?, progressColor? }` (or `panel.setStatus`) renders a progress ring, badge, and adaptive status capsule when collapsed

## 3. Sandboxed WebView HTML UI (`PluginWebViewHost`)

When `panels[]`, `dialogs[]`, `settings` or `homeWidgets[]` declares `"html": "ui/index.html"`, the host loads the local HTML inside an isolated virtual origin (`https://<sanitized>-<hash16>.plugin.reverie.local/`):

- **Isolation policy**: `domStorage` is disabled, all external requests and cross-plugin navigation are strictly blocked, `CSP` and `nosniff` response headers are force-injected, and canvas shortcuts are masked automatically while the view has focus
- **Morandi theme CSS variables**:
  `--rv-bg`, `--rv-panel`, `--rv-panel-hi`, `--rv-text`, `--rv-sub-text`, `--rv-accent`, `--rv-accent-hi`, `--rv-on-accent`, `--rv-hairline`, `--rv-warning`, `--rv-error`, `--rv-radius-panel` and `--rv-radius-card` are synced automatically, and a `reverie-theme-change` event is dispatched when the theme changes
- **Host bridge `window.reverie`**:
  - `window.reverie.invoke(method, argsObject)` — synchronously returns the already-parsed object `{ok, value|error}`
  - `await window.reverie.invokeAsync(method, argsObject)` — runs on a background IO coroutine and returns a `Promise`
  - `window.reverie.on(type, handler)` / `off(type, handler)` — subscribe to host events and `"pointer"` live stylus tracking (`document_meta` required); `on()` returns an unsubscribe callback
  - `window.reverie.closePanel()` — close the host floating panel directly from HTML (home widgets have no floating panel to close, so the call is a no-op)
  - `window.reverie.log(...args)` — writes diagnostic logs

### Home page widgets (`homeWidgets[]`)

`script_js` can declare up to `8` `homeWidgets[]` entries in `manifest.json`, which the host registers as customizable Studio Home cards:

- **Declaration fields**: `id`, `name`, `description?`, `icon?`, plus at least one of `entry` (widget-tree entry) or `html` (sandboxed HTML entry; `html` takes precedence); `html` may set `height` (`96..480`, content-area height); `icon` is used for the card header and edit-tray icon
- **Adding and layout**: add widgets from the Studio Home **Edit layout** → **Hidden cards** tray; they are dragged, reordered and hidden alongside built-in cards and persisted in `home_card_layout` (key `plugin:<pluginId>:<widgetId>`); at most `4` plugin widgets are shown at once
- **Widget-tree entry**: the host calls `entry` with `{ surface: "home_widget", id: "<widgetId>", action, value, state }` and the script returns `{ tree, state }`; `tree.width` is ignored (the card fills its column), and interactive controls return `(id, value)` just like panels
- **HTML entry**: reuses the same sandboxed WebView, CSP, `--rv-*` theme variables and `window.reverie` bridge as panels, with the page filling the declared content height; the WebView unmounts in edit-layout mode or when scrolled out of view and reloads on return
- **Refresh and lifecycle**: the card's refresh button calls the widget-tree entry again (`action = null`) or reloads the HTML WebView; only widgets that scroll into view keep a resident sandbox — scrolling out destroys the sandbox but keeps the widget-tree cache, while hiding the card or leaving the home page cleans everything up; disabling or uninstalling the plugin hides and cleans it up in sync, and an in-place upgrade refreshes the widget tree or reloads the WebView
- **Runtime context**: the home page has no open canvas document, so document APIs such as `document.*`, `layers.*` and `pixels.*` may fail or return empty; prefer app-level APIs such as `store.*`, `settings.*`, `palette.*` and `net.*` and always check the `ok` field; networking requires the `network` permission, and direct `fetch()` inside HTML is blocked by CSP — call host networking through `window.reverie.invokeAsync("net.fetch" | "net.request", ...)`

## 4. Tool stroke callbacks (`tools[].stroke`)

After `script_js` declares `"stroke": { "onStart", "onMove", "onEnd", "intervalMs"? }` in `manifest.tools[]`, it can respond frame by frame while a brush stroke is being laid down:

- **Zero-blocking dispatch**: runs on a dedicated `reverie-plugin-stroke-dispatch` thread and never blocks the touch or ink threads
- **`host.invoke` disabled**: while the callback runs the run token is locked to `STROKE_CALLBACK_TOKEN`, so every `host.invoke` is intercepted and returns `script run superseded`
- **Read-only sensing through `ctx.snapshot`**: on each stroke frame the host injects the `doc`, `view`, `brush` and `selection` groups straight into `ctx.snapshot` (groups it cannot fetch are absent)
- **Return-value whitelist**: you may return nothing, or `{ size?, opacity?, flow?, secondaryColor?, overlay? }`; `overlay` can draw separate callback helper graphics live before the pen lifts. After several consecutive failures the tool disconnects safely on its own and keeps the strokes already on the canvas

## 5. Cross-plugin message bus & scheduled jobs

- **Bus (`bus.emit` / `bus.poll`)**: requires both the `plugin_bus` permission and explicit `publish` and `subscribe` topic sets in `manifest.bus`; the host automatically stamps each message with the real `from` sender
- **Timers (`jobs.after` / `jobs.afterScript` / `jobs.cancel`)**: delays up to `10` minutes (at most `8` at the same time per plugin); when a plugin is disabled, upgraded or uninstalled, or the document switches, they are cleaned up in a targeted way by `pluginId` without touching other plugins
