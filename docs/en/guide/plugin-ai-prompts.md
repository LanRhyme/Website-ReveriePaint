# AI Plugin-Dev Prompts & Skill Guide

To guarantee that every third-party plugin has **a self-contained checkout, a version-locked and fully uniform project structure**, the recommended setup is to attach the official ReveriePaint repository to each plugin's own standalone Git repository as a **shallow-clone + sparse-checkout submodule (`vendor/reverie-paint`)**; plugin code always lives in the `plugin/` directory and is packaged into `dist/` with `./pack.sh`, so the official client source tree is never polluted or modified directly.

```text
my-reverie-plugin/                <- standalone plugin Git repository
├─ .gitmodules                    # records the vendor/reverie-paint submodule
├─ .gitignore                     # ignores dist/, *.revplugin, .DS_Store
├─ README.md                      # repo notes (submodule sync and packaging commands)
├─ pack.sh                        # one command that calls pack_plugin.py in the submodule to package plugin/
├─ vendor/reverie-paint/          # git submodule (--depth 1 + sparse-checkout, only a few MB)
│  ├─ .agents/skills/reverie-plugin-dev/
│  ├─ docs/plugin/
│  ├─ plugin-samples/
│  └─ app/src/main/java/com/reverie/paint/model/plugin/
├─ plugin/                        # the source actually packaged into the .revplugin root
│  ├─ manifest.json
│  ├─ params.json
│  ├─ i18n/zh-CN.json
│  ├─ README.md
│  └─ scripts/ | shaders/ | wasm/ | ui/ | palettes/
└─ dist/                          # packaged .revplugin artifacts (not committed to git)
```

::: tip Why a shallow-clone + sparse-checkout submodule?
The full history of the main ReveriePaint repository is `1.6 GB`, and `third_party` alone holds `264 MB` of Android native `.so` libraries; with `--depth 1` + `sparse-checkout` only the Skill, the docs, the samples and the `model/plugin` interface sources are checked out, so the download is just **a few MB** — cloning takes seconds, and every plugin repository always carries the official validator and the authoritative spec.
:::

---

## Approach 1: universal prompt for AI coding agents (standalone repo + official submodule, recommended)

This prompt suits AI coding assistants with terminal and file access (Antigravity, Claude Code, Codex, Cursor and similar). Copy it and send it as-is, and the AI will complete the whole flow by itself: "create a standalone plugin repository → attach the official sparse submodule → read the Skill and docs → generate the uniform layout with `--init` → write the code, package and validate".

````markdown
Create a brand-new standalone `.revplugin` plugin repository for the Android painting app ReveriePaint, attach the official ReveriePaint repository as a shallow-clone sparse submodule, and never write any plugin file inside the submodule.

### Step 1: Initialize the standalone plugin repository and attach the official submodule
1. Create a standalone plugin project directory in the current workspace (e.g. `./my-reverie-plugin/`), then run `git init` inside it
2. Attach the official ReveriePaint repository as a shallow-clone submodule at `vendor/reverie-paint/`, and configure sparse checkout (pull only the plugin Skill, docs, samples and the pure model contract, skipping the large native binaries):
   ```bash
   git submodule add --depth 1 https://github.com/LanRhyme/ReveriePaint.git vendor/reverie-paint
   if [ ! -f vendor/reverie-paint/.agents/skills/reverie-plugin-dev/SKILL.md ]; then
     git -C vendor/reverie-paint fetch --depth 1 origin feat/plugin-system
     git -C vendor/reverie-paint checkout -B feat/plugin-system origin/feat/plugin-system
   fi
   git -C vendor/reverie-paint sparse-checkout set --no-cone \
     .agents/skills docs/plugin plugin-samples app/src/main/java/com/reverie/paint/model/plugin app/src/main/java/com/reverie/paint/model/PluginMethodPermissions.kt
   ```
3. Read the following material in the submodule in full before writing any code:
   - `vendor/reverie-paint/.agents/skills/reverie-plugin-dev/SKILL.md`
   - `vendor/reverie-paint/docs/plugin/README.md` and the matching sub-documents
   - the relevant samples in `vendor/reverie-paint/plugin-samples/` and `selftest`

### Step 2: Generate the uniform standard structure with the official Skill script
1. Run the scaffold command at the root of the standalone plugin project to generate the uniform layout (`plugin/`, `pack.sh`, `.gitignore`, `README.md` and `plugin/i18n/zh-CN.json`; `pixel_wasm` can also pass `--lang <c|rust|zig>` to generate a C / Rust `#![no_std]` / Zig skeleton):
   `python3 vendor/reverie-paint/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --init . --type <script_js|filter_shader|pixel_wasm|resource_pack> [--lang c|rust|zig] --id <plugin_id> --name "<plugin_name>"`
2. Every file in the plugin package (`manifest.json`, source code, assets, `params.json`, `i18n/`, `README.md`) goes under the `plugin/` directory

### Step 3: Implement my requirements, then package and validate
- **Plugin ID**: 【e.g. org.example.myplugin】
- **Plugin name**: 【fill in the plugin name】
- **Plugin type**: 【let the AI decide automatically, or specify script_js / filter_shader / pixel_wasm / resource_pack】
- **Functional requirements**:
  1. 【feature 1】
  2. 【feature 2】
- **UI and interaction requirements**: 【params.json parameter panel / widget-tree panel / WebView HTML panel / standalone tool with stroke modulation / none】

### Step 4: Validate and package the output
When the code is complete, run `./pack.sh` (which calls `pack_plugin.py --pack .` in the submodule), confirm that `plugin/` passes validation, and check that `./dist/<plugin_id>.revplugin` is produced successfully.
````

---

## Approach 2: system prompt for web-based chat AI (no terminal)

If you use a web-based chat AI (ChatGPT, Claude, Gemini, DeepSeek and similar), send it the prompt below; the AI will follow exactly the same `vendor/reverie-paint + plugin/ + pack.sh + dist/` standard to create the standalone project files for you and give you the initialization commands:

````markdown
You are a senior ReveriePaint plugin engineer. Design and output a standalone `.revplugin` plugin project that uses the "official source as a Git submodule" architecture: list the complete file tree, the contents of every file, and the Bash commands for creating the repository and attaching the submodule.

### 1. Uniform project repository structure
```text
my-reverie-plugin/
├─ .gitignore                     # dist/  *.revplugin  .DS_Store
├─ README.md                      # project notes (submodule checkout and ./pack.sh packaging guide)
├─ pack.sh                        # calls vendor/reverie-paint/.../pack_plugin.py --pack .
├─ vendor/reverie-paint/          # git submodule (--depth 1 + sparse-checkout)
├─ plugin/                        # only this directory is packaged into the .revplugin root
│  ├─ manifest.json               # <= 64 KiB
│  ├─ params.json                 # optional, <= 64 KiB
│  ├─ i18n/zh-CN.json             # Chinese localization
│  ├─ README.md                   # plugin detail-page description, <= 128 KiB
│  └─ scripts/ | shaders/ | wasm/ | ui/ | palettes/
└─ dist/                          # outputs <id>.revplugin
```
Then guide me through running the following commands locally to attach the submodule and package:
1. `git init && git submodule add --depth 1 https://github.com/LanRhyme/ReveriePaint.git vendor/reverie-paint`
2. If the main branch does not contain `.agents/skills/reverie-plugin-dev` yet, switch to `feat/plugin-system`, then run `git -C vendor/reverie-paint sparse-checkout set --no-cone .agents/skills docs/plugin plugin-samples app/src/main/java/com/reverie/paint/model/plugin app/src/main/java/com/reverie/paint/model/PluginMethodPermissions.kt`
3. Run `./pack.sh` to validate and package (outputs `dist/<id>.revplugin`)

### 2. Manifest and permission hard constraints
1. Required fields in `plugin/manifest.json`: `schemaVersion: 1`, `apiVersion: 1`, `id` (3..128 lowercase letters, digits, dots/hyphens/underscores), `name`, `version` (Semver `"1.0.0"`), `minAppVersion` (`"1.12.0"`), `type` (`"script_js"` | `"filter_shader"` | `"pixel_wasm"` | `"resource_pack"`)
2. Entry-path fields are required per `type`: `script` / `shader` / `wasm` / (`palette`|`gradient`|`pattern`|`brushes`); in-package paths must not contain `..`, `.`, `/`, `\`, or `~`
3. Principle of least privilege: declare only from the following allowlist:
   - Low risk: `"document_meta"`, `"layer_read"`, `"selection_read"`, `"palette_read"`, `"collab_read"`, `"workspace"`
   - High risk: `"layer_write"`, `"selection_write"`, `"palette_write"`, `"canvas_write"`, `"export"`, `"network"`, `"brush_write"`, `"stylus_write"`, `"model_infer"`, `"file_io"`, `"plugin_bus"`
4. `tools[]` / `panels[]` / `dialogs[]` / `homeWidgets[]` (`<= 8` entries each) may only be declared under `type: "script_js"`

### 3. Runtime rules
1. **QuickJS (`script_js`)**: no Node.js / DOM; provides `host.invoke(method, argsObject)`, `host.log(...)` / `console.{log,info,warn,error}` and `host.base64.{encode,decode}`; the return value is a JSON string, so you must use `const res = JSON.parse(host.invoke(...)); if (!res.ok) throw new Error(res.error);`; private KV uses `store.{get,set,delete,keys,clear}`; `pixels.read`/`pixels.write` and `wasm.run` (`document_meta` permission, calls the packaged `.wasm` on demand) all use premultiplied RGBA8 Base64; calling `host.invoke` inside a tool's `stroke` callback is **forbidden** (read `ctx.snapshot` only, and return `{size, opacity, flow, secondaryColor, overlay}`)
2. **Widget tree / WebView**: a widget-tree `select` accepts at most 16 entries and must be a string array; `slider` values must stay strictly within `[min, max]`; WebView HTML (`panels[].html` / `homeWidgets[].html`) automatically injects Morandi CSS variables such as `--rv-bg`/`--rv-panel`/`--rv-text`/`--rv-accent` and the `window.reverie.{invoke, invokeAsync, log}` async bridge; a home widget's widget-tree entry receives `ctx.surface == "home_widget"`
3. **Shader (`filter_shader`)**: GLES2 fragment shader; `varying vec2 vTexCoord;` is normalized top-down; `uInput`/`gl_FragColor` are **premultiplied RGBA**, so color grading must first recover straight alpha with `src.rgb / max(src.a, 1e-5)` and then multiply by `src.a` again
4. **WASM (`pixel_wasm`)**: prefer exporting the non-zero-pointer protocol `rv_alloc(size)->i32` + `process_buf(ptr, w, h, paramsPtr, paramsLen)->i32` (recommended for Rust `#![no_std]` / C++ to avoid null-pointer UB at address `0`), and `process(w, h, paramsOffset, paramsLen)` is also accepted (for offset `0` you must use `volatile`); all pixels are premultiplied RGBA8 (inversion should use `a - px[...]`), importing `env.{rv_log,sinf,cosf,tanf,sqrtf,powf,expf,logf,atan2f,floorf,ceilf}` on demand is safe (no WASI), and `--lang c|rust|zig` scaffolding plus truly atomic timeout interruption are supported

### 4. My plugin requirements
- **Plugin goal**: 【describe the requirement in 1–3 sentences】
- **Expected interaction and parameters**: 【slider / color picking / floating panel / tool / resource pack only】
````

---

## Approach 3: scenario-specific prompt templates

Every template below asks the AI to create a standalone plugin repository and attach the `vendor/reverie-paint` sparse submodule:

### 1. Script macros / automation workflows (`script_js` + `actions[]`)

```text
Create a standalone ReveriePaint `script_js` plugin repository, attach https://github.com/LanRhyme/ReveriePaint.git as a shallow-clone sparse submodule at `vendor/reverie-paint/` (read the SKILL.md and docs/plugin/ inside it), then generate `plugin/` and `pack.sh` with `pack_plugin.py --init .` and implement:
- Requirement: 【e.g. one tap to add a flat-color group and a Multiply shadow clipping-mask layer under the current line-art layer】
- Constraints:
  1. Minimal permission set (layer_read + document_meta for reads, layer_write for writing groups and clipping masks)
  2. Expose multiple actions through `actions[]` in `plugin/manifest.json`, and strictly validate `res.ok` with `JSON.parse(host.invoke(...))`
  3. When done, run `./pack.sh` to output `./dist/<id>.revplugin`
```

### 2. WebView HTML / widget-tree floating panels (`script_js` + `panels[]`)

```text
Create a standalone ReveriePaint floating-panel plugin repository, attach the `vendor/reverie-paint/` shallow-clone sparse submodule and read `SKILL.md` and `docs/plugin/SCRIPT-AND-UI-GUIDE.md`, generate the `plugin/` structure with `pack_plugin.py --init .`, then implement:
- Requirement: 【e.g. a floating window for color reference and one-tap palette extraction / a fine-tuning panel for symmetry guide parameters】
- UI choice: WebView HTML (written under `plugin/ui/` and declared via `panels[].html`), using the `--rv-bg`, `--rv-panel`, `--rv-text`, `--rv-accent` Morandi CSS variables and `await window.reverie.invokeAsync(method, args)`; if you use the widget-tree DSL instead, keep nodes <= 64 and slider values strictly within [min, max]
- Constraints: no external network loading and no localStorage; finally run `./pack.sh` to produce the `.revplugin`
```

### 3. Real-time GPU filters (`filter_shader`)

```text
Create a standalone ReveriePaint `filter_shader` real-time filter plugin repository, attach the `vendor/reverie-paint/` shallow-clone sparse submodule and read `SKILL.md`, `docs/plugin/SHADER-WASM-AND-ASSETS.md` and `plugin-samples/sample-tint-filter/`, initialize with `pack_plugin.py --init . --type filter_shader`, then implement inside `plugin/`:
- Visual effect: 【e.g. an anime cel-shading filter with chromatic aberration and soft glow / a binary halftone-dot filter】
- Requirements:
  1. Design 2–4 parameters in `plugin/params.json` (float / toggle / color / select / point2d)
  2. Follow the GLES2 premultiplied RGBA convention (divide by `max(src.a, 1e-5)` to recover straight alpha before the math, then multiply by `src.a` again before output)
  3. Request only the `["layer_read", "layer_write"]` permissions, fill in `plugin/i18n/zh-CN.json`, then run `./pack.sh` to package into `dist/`
```

### 4. Palette / gradient / pattern / brush resource packs (`resource_pack`)

```text
Create a standalone ReveriePaint `resource_pack` plugin repository, attach the `vendor/reverie-paint/` shallow-clone sparse submodule and consult `docs/plugin/SHADER-WASM-AND-ASSETS.md`, initialize with `pack_plugin.py --init . --type resource_pack`, then organize the following under `plugin/`:
- Content: 【e.g. a Morandi autumn palette (12 colors) + paper-texture overlay gradient presets】
- Requirements: request only `["palette_write"]` in `permissions`, follow the reverie-palette / reverie-gradients / reverie-patterns format specs, and finally run `./pack.sh` to generate `dist/<id>.revplugin`
```

### 5. Studio-home widgets (`script_js` + `homeWidgets[]`)

```text
Create a standalone ReveriePaint home-widget plugin repository, attach the `vendor/reverie-paint/` shallow-clone sparse submodule and read `SKILL.md`, `docs/plugin/SCRIPT-AND-UI-GUIDE.md` and `docs/plugin/MANIFEST-AND-PACKAGING.md`, generate the `plugin/` structure with `pack_plugin.py --init .`, then implement:
- Requirement: 【e.g. a daily quote card / today's palette / a pomodoro timer / an online todo list】
- Form choice: use the widget-tree `homeWidgets[].entry` for lightweight static or interactive controls (`ctx.surface == "home_widget"`, returning `{tree, state}`); use `homeWidgets[].html` + `height` (`96..480`) when you need Canvas or complex layout; if networking is needed, request `"network"` in `permissions` and use `window.reverie.invokeAsync("net.fetch", ...)` instead of calling `fetch()` directly
- Constraints: the home page has no open canvas document, so depend only on app-level APIs such as `store.*`, `settings.*`, `palette.*` and `net.*` and check `ok`; when done, run `./pack.sh` to produce the `.revplugin`, then verify adding, dragging and hiding it under Studio Home → Edit layout → Hidden cards
```
