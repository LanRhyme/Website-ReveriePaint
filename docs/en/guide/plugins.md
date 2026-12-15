# Plugin System & Security Model

ReveriePaint ships a native sandboxed plugin system (`.revplugin` packages) that lets creators and developers extend it without modifying the host source: automation scripts, custom tools, real-time per-stroke brush modulation, floating control panels and dialogs, studio-home widgets, GPU real-time image filters, high-performance WASM pixel algorithms, and palette / gradient / pattern / brush resource packs.

::: tip Want an AI to write plugins for you?
The repo ships a companion Skill at `.agents/skills/reverie-plugin-dev/`, plus a complete system prompt and per-type templates that need no clone to use. Tap the copy button at the top right of a code block to copy it in one tap and send it to any AI assistant:
[See the prompt templates you can send straight to an AI](/en/guide/plugin-ai-prompts)
:::

## Docs map

| Page | What it covers |
| :--- | :--- |
| **Plugin System Overview** (this page) | Install entry points, security boundaries, the four plugin forms, and the threading / undo model |
| [AI Development Prompts](/en/guide/plugin-ai-prompts) | Ready-to-use AI prompts, either through the in-repo Skill or a zero-setup web AI chat |
| [Package Spec & Manifest](/en/guide/plugin-manifest) | `.revplugin` ZIP layout, `manifest.json`, `params.json`, `models.json`, `i18n` and the security budget |
| [Host API & Permissions](/en/guide/plugin-api) | The 17 permission tiers, every `host.invoke` whitelist method signature and their combined gating |
| [QuickJS Scripts & Interactive UI](/en/guide/plugin-script-ui) | QuickJS sandbox, the 33-widget tree DSL, the WebView HTML host, home page widgets, stroke callbacks, the bus and scheduled jobs |
| [Shaders, WASM & Resource Packs](/en/guide/plugin-shader-wasm) | GLES shader contract, wasm3 memory layout, resource-pack import and the local self-test / packaging tooling |
| [Plugin Marketplace & Distribution](/en/guide/plugin-market) | Official index-only marketplace `ReverieNook/ReveriePaint-Plugins`, custom sources, two-step install and submission workflow |
| [License Exception & Policy](/en/guide/plugin-policy) | Plugin license exception, commercial and asset-pack boundaries, security redlines and official distribution rules |

## The four plugin forms

| Plugin type (`type`) | Use cases | Core engine and sandbox |
| :--- | :--- | :--- |
| `script_js` | Layer / selection / animation / brush automation, custom tools, floating panels and dialogs, studio-home widgets, network requests, file byte exchange, on-device ONNX inference | `quickjs-ng` (statically linked, with a separate heap / stack and an interrupt timeout budget) + an optional isolated WebView |
| `filter_shader` | Real-time GPU color grading, optical effects, convolution filters, procedural generation | A dedicated offscreen EGL pbuffer + a GLES2 fragment shader |
| `pixel_wasm` | Compute-heavy pixel algorithms (built from C / C++ / Rust / Zig) | The `wasm3` pure interpreter + atomic timeout interruption + a dedicated worker thread |
| `resource_pack` | Shipping palettes (`.json` / `.gpl`), gradients, patterns and `.kpp` / `.abr` brush preset collections | Hardened extraction + import validated by the host pipeline |

## Install and everyday entry points

- **Import, market and manage**: Home settings → Tools group → **Plugin manager**, or painting-screen settings → Advanced → **Plugin manager**, with direct access to the **Plugin Market** at the top to browse, install and update catalog plugins; tap a card to see its summary, `README.md` documentation, runnable actions, granted permissions and the persistent per-plugin **Settings** tab (when `settings` is declared in `manifest.json`); you can also open a `.revplugin` file with ReveriePaint straight from the system file manager
- **Bulk enabling and high-risk permission confirmation**: plugin permissions come in two tiers, `LOW` and `HIGH`. Plugins that include high-risk permissions are disabled by default, and enabling one requires explicit authorization through a confirmation dialog. Tapping **Enable All** enables the low-risk entries right away and queues the high-risk plugins through one confirmation dialog each
- **Plugin filters**: open **Plugin Filters** at the end of the filter categories on the painting screen to tweak parameters with a live preview, reset, cancel, or commit as a single undo step
- **Standalone tools, panels, press-and-hold shortcuts and stylus buttons**: once enabled, `tools[]`, `panels[]`, `dialogs[]` and `actions[]` register into the **Plugin Tools** section of every toolbar (with `panel.setIcon` dynamic icon updates), the floating panel slots (at most two open at once, with collapsed status capsules, live resize/positioning and panel evasion), the global shortcut catalog (with press-and-hold callbacks and temporary tool revert) and every brand's stylus barrel-button / S Pen Air Actions mapper
- **Studio-home widgets (`homeWidgets[]`)**: widgets declared by an enabled plugin appear in the Studio Home **Edit layout** → **Hidden cards** tray and can be tapped to add to the home page; they support either a widget tree (`surface = "home_widget"`) or a sandboxed WebView HTML, can be dragged, reordered and hidden alongside built-in cards, and at most 4 plugin widgets are shown at once; only widgets that scroll into view keep a resident sandbox — scrolling out destroys the sandbox and unmounts the HTML WebView, while hiding a card or leaving the home page cleans everything up
- **Script console and run log**: the manager page includes a **Script console** (bind an enabled plugin and inherit its permissions to try scripts out) and a **Run log** (`PluginDiagnostics` live log buffer for troubleshooting)

## Security boundaries and core protections

1. **No dynamic loading of uncontrolled binaries**: external `.dex`, `.apk` or arbitrary `.so` files are never loaded, and plugins cannot build arbitrary native UI. `quickjs-ng` and `wasm3` are statically linked into the core library, so there is no `JIT` or `W^X` risk, and QuickJS does not link `quickjs-libc`, so it has no OS filesystem or subprocess capability
2. **Fail-closed by default**: an unknown field, unknown permission name, unsafe path or out-of-range parameter in the manifest rejects the install outright, and every path passes a two-layer defense — `PluginPathGuard` plus a normalized prefix check before anything hits disk — that blocks Zip Slip attacks
3. **No exposure of local paths or URIs**: when a plugin exports through `export.*` or reads and writes files through `file.*`, only in-memory bytes cross the host, and the user always specifies the save / read target in person through the system SAF picker
4. **Isolated private storage and a controlled bus**: `store.*` and `workspace.*` are strictly partitioned by the `pluginId` the host assigns, and cross-plugin communication only happens through `bus.*` once both the `plugin_bus` permission and an exact topic whitelist are in place
5. **The painting hot path stays off-limits**: all document reads and writes run under the engine thread's serialization guard, tool stroke callbacks run on a dedicated dispatch thread and may not call `host.invoke`, and no script exception ever blocks touch sampling or drops ink that has already been laid

## Threading model, guards and undo semantics

- **Thread isolation**: the render engine stays on the `reverie-render` thread, while shaders, WASM, QuickJS, stroke callbacks and the network / scheduled queues each get their own worker thread or executor, synchronized through bounded timeouts and atomic tokens
- **Three-part run guard**: the host uses a **run token (`runSeq`)**, a **document generation (`docGeneration`)** and an **authorization epoch (`authEpoch`)** to make sure that queued writes from before a document switch, a disable, an uninstall or an over-the-top upgrade abort immediately
- **Synchronous wait budgets**: regular Host API calls wait `2500 ms` for the engine and `1500 ms` for the main thread, while large pixel and geometry operations are relaxed to `8000 ms`; the JS runtime defaults to `eval 5s` / `call 10s`; WASM uses a native atomic timeout of `4s` (with a `5s` watchdog as a backstop)
- **Undo behavior**: filter plugins commit as a single undo step through the engine's three-stage preview protocol. At the script level, structural and pixel writes are wrapped into one undo step by a host macro, while viewport zoom / rotation, `brush.*` and palette-management operations never pollute the document undo stack
