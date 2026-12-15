# Host API Reference & Permission Manual

The ReveriePaint sandbox is fail-closed by default: a script can only call whitelisted methods exposed through `host.invoke` or `window.reverie`, and the matching permission must already be declared in `manifest.json`.

## 1. Permission tier table (17 entries)

| Permission (`wireName`) | Risk | What it allows |
| :--- | :--- | :--- |
| `document_meta` | `LOW` | Read metadata for the document / project list (read-only), control view zoom, rotation and mirror, subscribe to coarse-grained events, query built-in filters and the brush list, re-enter declared scripts on a timer, run in-package WASM on demand (`wasm.run`) |
| `layer_read` | `LOW` | Read the layer tree / thumbnails / bounds / masks / text / animation state, read layer pixels, poll strokes, render canvas overlays |
| `selection_read` | `LOW` | Read the current selection and the engine's named selection list |
| `palette_read` | `LOW` | Read the palette list and the current foreground color |
| `collab_read` | `LOW` | Read online Collab members, cursors, layer ownership and the non-destructive derived event stream |
| `workspace` | `LOW` | A plugin-private app-level blob scratch area (`workspace.*`), isolated per plugin |
| `layer_write` | `HIGH` | Add, delete, rename, move and group layers; merge, stamp, properties, masks and text writes; filter and adjustment layers; pixel write-back; layer geometry transforms; fill; animation; brush-state and dab-level brush writes; undo / redo |
| `selection_write` | `HIGH` | Modify the selection, magic wand / similar-color selection by color, load and delete stored selections |
| `palette_write` | `HIGH` | CRUD on user palettes, plus palette / gradient / pattern / brush import from resource packs |
| `canvas_write` | `HIGH` | Resize, crop and flip the canvas, and write embedded project assets (forbidden in Collab mode) |
| `export` | `HIGH` | Save the project (`document.save`) and start an export (`export.request` / `export.encode`); the destination path is confirmed through SAF |
| `network` | `HIGH` | Synchronous or streaming HTTP / HTTPS requests (`net.*`) |
| `brush_write` | `HIGH` | Create / update / delete / duplicate user brush presets, register brush resources and write brush engine parameters (built-in presets are read-only) |
| `stylus_write` | `HIGH` | Modify the pressure curve, speed-simulated pressure, prediction, hover cursor, side-button mapping and gesture suppression (`gesture.*`) |
| `model_infer` | `HIGH` | Download the models declared in `models.json`, run inference and write the result back to a layer |
| `file_io` | `HIGH` | Bring up a SAF file picker or save-path picker and relay the byte stream (the plugin never sees a URI or a path) |
| `plugin_bus` | `HIGH` | Cross-plugin message broadcast and subscription (`bus.emit` / `bus.poll`); must be used together with the `manifest.bus` whitelist |

## 2. Call protocol and common error envelopes

- In QuickJS, consume the return value with `JSON.parse(host.invoke(method, argsObject))`
- In a WebView, call `window.reverie.invoke(method, args)` or asynchronously `await window.reverie.invokeAsync(method, args)`
- Uniform envelope: success returns `{"ok": true, "value": ...}`, failure returns `{"ok": false, "error": "..."}`
- Common errors: `permission denied`, `document changed during script run`, `script run superseded`, `engine timeout`, `main thread timeout`, `save restricted in collab`, `layer locked`, `plugin filter session active`

## 3. Full method catalog

### Document, viewport, events and export

| Method | Permission | Key parameters and semantics |
| :--- | :--- | :--- |
| `document.info` / `document.list` | `document_meta` | Read width, height, name, layer count, selection flag and the privacy-safe project count (no disk paths) |
| `document.save` | `export` | Reuse manual save to write a `.revp` to disk; intercepted by the Collab save restriction |
| `export.request` / `export.encode` | `export` | `{format}` (`png/jpg/jpeg/webp/kra/psd`) opens the painting screen's SAF export confirmation host |
| `events.poll` / `events.latest` | `document_meta` | Subscribe to `document.opened/saved/closed`, `layers.changed`, `layer.activeChanged`, `selection.changed`, `brush.changed/sizeChanged/opacityChanged/flowChanged`, `color.changed`, `tool.changed`, `tool.options.changed`, `guide.changed`, `viewport.changed`, `history.changed`, `filter.committed`, `stylus.changed/button`, `animation.frameChanged`, `canvas.resized`, `panel.opened/closed/collapsed/boundsChanged` and `shortcut.down/up` |
| `pointer.current` / `pointer.poll` | `document_meta` | Zero-alloc tracking for live stylus / pointer position, hover state, pressure, tilt and barrel buttons |
| `canvas.resize` / `crop` / `flip` | `canvas_write` | Size limit `16384`; forbidden in Collab mode |
| `canvas.zoomTo` / `setRotation` / `setMirror` / `setPan` | `document_meta` | Control the display viewport; `zoom` ranges `0.05..64`, `deg` ranges `-360..360`; rejected while gestures are locked |
| `view.holdRotate` / `holdPan` / `view.get` | `document_meta` | Set or release the rotation and pan hold states, or read a viewport snapshot |
| `tool.current` / `tool.list` / `tool.select` | `document_meta` | Query the current tool snapshot, list switchable built-in and own plugin tools, or switch tools and brush eraser mode |
| `tool.options.get` / `tool.options.set` | `document_meta` / `layer_write` | Read and modify non-brush tool options and stabilizer settings (`stabilizer`, `fill`, `encloseFill`, `selection`, `gradient`, `shapes`, `liquify`, `picker`, `measure`) |
| `guide.get` / `guide.set` | `document_meta` / `layer_write` | Read and configure drawing guide visibility, assisted drawing, symmetry axes and rotation, grid and perspective settings |

### Layers, masks, text and embedded project assets

| Method | Permission | Key parameters and semantics |
| :--- | :--- | :--- |
| `layers.list` / `info` / `tree` / `thumbnail` / `bounds` | `layer_read` | List, single-layer details, the parent / child tree, a base64 thumbnail and the effective pixel bounds |
| `layers.extras.struct` / `findByUuid` | `layer_read` | Query extended properties, or locate a flat index by stable UUID |
| `layers.create` / `rename` / `remove` / `duplicate` / `mergeDown` | `layer_write` | Create, rename, remove, duplicate above and merge down a layer (the background layer at index `0` is protected) |
| `layers.move` / `moveIntoGroup` / `extras.moveOut` / `group` | `layer_write` | Adjust the flat position, move into or out of a group, or build groups in bulk (`<= 64` layers per call) |
| `layers.setActive` / `setVisible` / `setOpacity` / `setBlendMode` | `layer_write` | Switch the active layer and change the base compositing properties |
| `layers.setAlphaLocked` / `setClipped` / `setLocked` / `setColorLabel` | `layer_write` | Alpha lock, clipping, the lock state and the `0..8` color label |
| `layers.setProps` / `extras.setAlphaInherited` / `extras.setPassThrough` / `extras.stamp` | `layer_write` | Bulk property writes re-checked by an engine read-back, group pass-through and visible-layer stamping |
| `layers.flip` / `layers.transform` / `layers.fill` | `layer_write` | Horizontal / vertical flip, 2D affine transform and `#RRGGBB` recoloring of fill layers |
| `layers.stampImage` | `layer_write` | Composites a Base64 PNG/WebP (`data`) or a plugin `workspace` key (`workspace`) onto the target layer; one image up to `2048` per edge and `16 MiB` encoded, with no document total-pixel limit; clips to the canvas, ignores the selection, and commits as a single undo step |
| `mask.add` / `remove` / `invert` / `apply` / `status` | `layer_write` / `layer_read` | Layer mask operations and status queries |
| `text.get` / `text.set` | `layer_read` / `layer_write` | Read and update text layer content, layout and style |
| `asset.list` / `asset.read` / `asset.write` | `document_meta` / `canvas_write` | Read and write plugin assets embedded in the `.revp` project; keys are force-isolated under `reverie.anim.plugin.<pluginId>.*` |
| `undo` / `redo` | `layer_write` | Single-step undo and redo |

### Pixels, fill, built-in filters, adjustment layers and warp

| Method | Permission | Key parameters and semantics |
| :--- | :--- | :--- |
| `pixels.read` / `pixels.write` | `layer_read` / `layer_write` | Base64 **premultiplied RGBA8** reads and writes; `<= 1M px` per region and `<= 4M px` per document, automatically clipped to the selection when one exists |
| `wasm.run` | `document_meta` | Load an in-package relative `.wasm` module (`<= 16 MiB`) and process a Base64 premultiplied RGBA8 buffer in place (`1..4096` side length, `<= 4M px`, `timeoutMs 100..4000`, default `2000`); returns `{width, height, format: "rgba8_premul", data}` |
| `fill.patterns` / `fill.gradient` / `fill.pattern` | `layer_read` / `layer_write` | Read the pattern list declared in the package and paint a gradient or pattern fill |
| `filters.list` / `filter.apply` / `applyType` / `curves` | `document_meta` / `layer_write` | Enumerate the 36 built-in filters (`reverie-f0..35`), apply basic / parameterized filters or a 256B RGB curve LUT |
| `adjust.create` / `adjust.get` / `adjust.set` | `layer_write` / `layer_read` | Non-destructive adjustment layers: create, get and set, with 768B (curve) and 1024B (gradient map) LUTs |
| `transform.perspective` / `transform.warp` | `layer_write` | Four-point perspective warp and `4..256` point grid warp |

### Selection, palettes, brushes and stylus

| Method | Permission | Key parameters and semantics |
| :--- | :--- | :--- |
| `selection.info` / `list` | `selection_read` | Query the active selection and up to 16 engine-named stored selections |
| `selection.selectAll` / `clear` / `invert` / `fromLayer` | `selection_write` | Select all, clear, invert and build a selection from a layer's alpha |
| `selection.feather` / `grow` / `shrink` / `smooth` | `selection_write` | `1..250 px` selection feather, grow, shrink and smooth |
| `selection.color.contiguous` / `similar` | `selection_write` | Magic wand and similar-color pixel selection |
| `selection.save` / `load` / `delete` | `selection_write` | Save, load or delete a named stored selection |
| `selection.copy` / `cut` / `paste` | `selection_write` / `layer_write` | Copy or cut the current selection to the document clipboard, or paste clipboard contents as a new layer |
| `palettes.list` / `colors.current` / `colors.recent` / `colors.set` / `palettes.create` / `rename` / `delete` / `addColor` / `removeColor` | `palette_read` / `palette_write` | Read palettes, foreground color and recent colors, set foreground color without `layer_write`, and manage user palettes and color swatches |
| `brush.setSize` / `setOpacity` / `setFlow` / `setColor` / `selectPreset` | `layer_write` | Change the live brush sliders and switch brush presets |
| `brush.presets.list` / `get` / `create` / `update` / `delete` / `duplicate` | `document_meta` / `brush_write` | Manage user-defined brush presets (built-in presets are read-only) |
| `brush.engine.get` / `set` / `outline` / `secondaryColor` | `document_meta` / `brush_write` | Read and write the live parameters and outline of the current brush engine |
| `brush.resource.register` / `list` / `preset.import` / `export` | `brush_write` / `document_meta` | Content-addressed brush tip resource registration and KPP preset import / export |
| `stroke.latest` / `stroke.poll` | `layer_read` | Poll recent stroke events from a 256-entry side channel throttled to 32ms |
| `stroke.draw.begin` / `add` / `end` / `cancel` / `path` | `layer_write` | Drive the current brush to lay real ink from a sequence of document-coordinate points; one stroke counts as a single undo step |
| `stylus.settings.get` / `setPressureCurve` / `setSpeedPressure` / `setPrediction` / `setFeedback` / `setCursor` / `setPenMode` / `setButton` | `document_meta` / `stylus_write` | Read and write the stylus response curves and the side-button settings for 7 brands |
| `gesture.suppress` / `unsuppress` / `suppressed` | `stylus_write` | Suppress host gestures such as long-press eyedropper per tool while that tool is active |

### Animation, Collab, overlays and async infrastructure

| Method | Permission | Key parameters and semantics |
| :--- | :--- | :--- |
| `animation.info` / `animation.keyframes.list` / `tracks.list` / `exposure.list` / `storyboard.get` / `audio.list` / `camera.list` / `cycles.list` / `animation.onionSkin.get` | `layer_read` | Read-only queries over the animation timeline, tracks, storyboard, audio and cameras |
| `animation.setFps` / `setCurrentTime` / `setPlaybackRange` / `setLength` / `keyframe.*` / `onionSkin.set` | `layer_write` | Modify animation parameters and keyframes (rejected during playback, mid-stroke or in the storyboard guard window) |
| `collab.state` / `layers` / `cursors` / `events` | `collab_read` | Query the online state and layer ownership of a multiplayer Collab room |
| `overlay.set` / `clear` / `get` | `layer_read` | Render canvas vector / pixel overlays in document coordinates (capped at 128 commands, throttled to 33ms) |
| `panel.open` / `panel.close` / `panel.list` / `dialog.open` / `dialog.close` | None | Proactively open, close or list declared panels and dialogs, with optional positioning at `cursor`, `center`, corners or explicit coordinates |
| `panel.setBounds` / `panel.getBounds` | None | Resize or move a floating panel at runtime (`120..560` x `96..640 dp`), toggle collapse state with optional `persist`, or query bounds |
| `panel.setIcon` / `panel.setStatus` / `ui.toast` | None (`workspace` source requires `workspace`) | Dynamically update a floating panel's icon (including vector commands and `persist` / `reset`), update collapsed pill status/progress, or show a canvas toast |
| `store.get` / `set` / `delete` / `keys` / `clear` | None | Plugin-private string KV store (`key <= 64B`, `value <= 8KB`, `<= 64KB` in total); `delete` returns `{deleted}`, `keys` returns `{keys}` and `clear` returns `{cleared}` |
| `settings.get` / `set` / `getAll` / `reset` | None | Persistent per-plugin typed JSON settings (`plugin_settings_<pluginId>`), merged with `settings.params` defaults and synced to the detail Settings tab |
| `workspace.put` / `get` / `list` / `delete` | `workspace` | App-level private workspace for large byte blocks, directly referenceable by the `image` widget |
| `file.pick` / `read` / `save` / `cancel` | `file_io` | Read and write bytes with the user choosing the source / destination through the SAF picker |
| `net.fetch` / `request` / `stream` / `result` / `cancel` | `network` | Synchronous `<= 4 MiB` (`<= 5s`) or asynchronous `<= 32 MiB` (`<= 30s`) HTTP / HTTPS (no cookies, 3 redirect hops max) |
| `jobs.after` / `jobs.cancel` / `jobs.afterScript` | None / `document_meta` | Delayed callbacks of up to 10 minutes, at most 8 pending jobs per plugin, with permissions and generation re-checked when they fire |
| `model.list` / `fetch` / `infer` / `result` / `cancel` / `apply` | `model_infer` | Download and verify ONNX models per `models.json`, run inference and write the result back to a layer |
| `bus.emit` / `bus.poll` | `plugin_bus` | Send and receive cross-plugin messages on topics whitelisted in `manifest.bus` |

> `panel.*` and `dialog.*` only apply to floating panels and dialogs declared in `panels[]` / `dialogs[]`; `homeWidgets[]` has no runtime open/close or size API and its refresh is managed by the home card host (tapping refresh calls the widget-tree entry again with `action = null` or reloads the HTML widget)

### `tool.options.*` and `guide.*` parameter sections

- **`tool.options.get({ section? })` / `tool.options.set({ section?, ... })`** accepts the 9 sections below (either single-section `{ section, ... }` or batched `{ fill: {...}, stabilizer: {...} }`):
  - `stabilizer`: `type` (`0..2`), `amount` (`0..1`), `distanceMin` / `distanceMax` (`1..300`), `distanceLocked`, `smoothPressure`, `scalableDistance`, `tailAggressiveness`
  - `fill`: `tolerance` (`1..100`), `sampleLayers` (`0..1`), `expand` (`-32..64`), `feather` (`0..32`), `closeGap` (`0..32`), `opacity` (`0..1`), `compositeOp`
  - `encloseFill`: `tolerance`, `sampleLayers`, `expand`, `feather`, `closeGap`, `regionMode` (`"all"|"transparent"|"specific_color"|"except_specific_color"`), `includeContour`, `erase`, `specificColor`
  - `selection`: `mode` (`0..3`), `lassoSubMode` (`0..2`), `tolerance`, `sampleLayers`, `feather`, `closeGap`, `expand`, `smooth`
  - `gradient`: `type` (`0..2`), `repeat` (`0..2`), `reverse`
  - `shapes`: `strokeWidth` (`0.5..200`), `fillMode` (`0..2`), `keepAspect`
  - `liquify`: `mode` (`0..6`), `brushSize` (`8..1000`), `strength` (`0.05..1`), `hardness` (`0..1`)
  - `picker`: `sampleLayers` (`0..1`); `measure`: `strokeWidth` (`0.5..20`)
- **`guide.get()` / `guide.set({ ... })`** exposes `visible`, `mode` (`"off"|"grid_2d"|"isometric"|"perspective"|"symmetry"`), `assistedDrawing`, `opacity`, `colorHex`, `gridSize` / `gridOffsetX` / `gridOffsetY` / `gridRotationDeg`, `symmetryType` / `symmetryCenterX` / `symmetryCenterY` / `symmetryRotationDeg` / `symmetryRayCount` / `symmetryRotational`, and 3D / fisheye perspective fields (`perspectiveRayCount` / `perspective3d` / `perspectiveYawDeg` / `perspectivePitchDeg` / `perspectiveRollDeg` / `perspectiveFovDeg` / `perspectiveShowGround` / `perspectiveShowCube` / `perspectiveGridDensity` / `perspectiveFisheye` / `fisheyeCenterX` / `fisheyeCenterY` / `fisheyeRadius`)
